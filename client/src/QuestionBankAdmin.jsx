import React, { useState, useEffect } from 'react';
import {
  Code2, Plus, Trash2, Edit3, Eye, CheckCircle2, XCircle,
  FileJson, ArrowLeft, Clock, Sparkles, AlertCircle, RefreshCw, Layers
} from 'lucide-react';
import { api } from './api.js';

const CATEGORIES = [
  'Quantitative Aptitude',
  'Logical Reasoning',
  'Verbal Ability',
  'Technical MCQs',
  'Programming Fundamentals',
  'Pseudocode',
  'Coding Problems',
  'SQL and DBMS',
  'Operating Systems',
  'Computer Networks',
  'OOP',
  'Technical Interview Preparation'
];

export function QuestionBankAdmin({ prepCompanies = [], notify }) {
  const [selectedCompanyId, setSelectedCompanyId] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(CATEGORIES[0]);
  const [sets, setSets] = useState([]);
  const [loadingSets, setLoadingSets] = useState(false);
  const [activeSet, setActiveSet] = useState(null); // full set with questions
  const [loadingActiveSet, setLoadingActiveSet] = useState(false);

  // Question editing / adding modal
  const [questionModal, setQuestionModal] = useState(null); // { mode: 'create' | 'edit', question?: {...} }
  const [qForm, setQForm] = useState({
    type: 'mcq',
    topic: '',
    prompt: '',
    options: ['', '', '', ''],
    answer: 'A',
    explanation: '',
    difficulty: 'medium',
    marks: 1,
    sampleInput: '',
    sampleOutput: '',
    constraints: '',
    codeTemplate: ''
  });

  // JSON Import modal
  const [importModal, setImportModal] = useState(false);
  const [importJsonText, setImportJsonText] = useState('');
  const [busy, setBusy] = useState(false);

  // Initialize selected company
  useEffect(() => {
    if (prepCompanies.length > 0 && !selectedCompanyId) {
      setSelectedCompanyId(String(prepCompanies[0]._id || prepCompanies[0].id));
    }
  }, [prepCompanies, selectedCompanyId]);

  // Load sets when company or category changes
  const loadSets = async () => {
    if (!selectedCompanyId) return;
    setLoadingSets(true);
    try {
      const data = await api(`/admin/company-prep/${selectedCompanyId}/sets`);
      // Filter by category
      const filtered = Array.isArray(data) ? data.filter(s => s.category === selectedCategory) : [];
      setSets(filtered);
    } catch (err) {
      if (notify) notify(err.message || 'Failed to load practice sets');
    } finally {
      setLoadingSets(false);
    }
  };

  useEffect(() => {
    loadSets();
    setActiveSet(null);
  }, [selectedCompanyId, selectedCategory]);

  // Load single set with questions for preview/editing
  const openSet = async (setId) => {
    if (!selectedCompanyId || !setId) return;
    setLoadingActiveSet(true);
    try {
      const fullSet = await api(`/admin/company-prep/${selectedCompanyId}/sets/${setId}`);
      setActiveSet(fullSet);
    } catch (err) {
      if (notify) notify(err.message || 'Failed to load set details');
    } finally {
      setLoadingActiveSet(false);
    }
  };

  // Toggle publish
  const togglePublish = async (set) => {
    try {
      const updated = await api(`/admin/company-prep/${selectedCompanyId}/sets/${set._id}`, 'PATCH', {
        published: !set.published
      });
      setSets(prev => prev.map(s => s._id === set._id ? { ...s, published: updated.published } : s));
      if (activeSet && activeSet._id === set._id) {
        setActiveSet(prev => ({ ...prev, published: updated.published }));
      }
      if (notify) notify(`Set ${updated.published ? 'published' : 'unpublished'}`);
    } catch (err) {
      if (notify) notify(err.message || 'Failed to update set');
    }
  };

  // Create new set
  const createNewSet = async () => {
    try {
      const nextNum = sets.length + 1;
      const created = await api(`/admin/company-prep/${selectedCompanyId}/sets`, 'POST', {
        category: selectedCategory,
        setNumber: nextNum,
        title: `${selectedCategory} - Set ${nextNum}`,
        instructions: `Instructions for Set ${nextNum}. Answer all questions within the time limit.`,
        published: true,
        timeLimitMinutes: 25,
        questions: []
      });
      setSets(prev => [...prev, created]);
      if (notify) notify(`Created Set ${nextNum}`);
      openSet(created._id);
    } catch (err) {
      if (notify) notify(err.message || 'Failed to create set');
    }
  };

  // Delete set
  const deleteSet = async (setId) => {
    if (!window.confirm('Are you sure you want to delete this practice set and all its questions?')) return;
    try {
      await api(`/admin/company-prep/${selectedCompanyId}/sets/${setId}`, 'DELETE');
      setSets(prev => prev.filter(s => s._id !== setId));
      if (activeSet && activeSet._id === setId) setActiveSet(null);
      if (notify) notify('Practice set deleted');
    } catch (err) {
      if (notify) notify(err.message || 'Failed to delete set');
    }
  };

  // Open question modal
  const openCreateQuestion = () => {
    setQForm({
      type: 'mcq',
      topic: selectedCategory,
      prompt: '',
      options: ['', '', '', ''],
      answer: 'A',
      explanation: '',
      difficulty: 'medium',
      marks: 1,
      sampleInput: '',
      sampleOutput: '',
      constraints: '',
      codeTemplate: ''
    });
    setQuestionModal({ mode: 'create' });
  };

  const openEditQuestion = (q) => {
    setQForm({
      type: q.type || 'mcq',
      topic: q.topic || selectedCategory,
      prompt: q.prompt || '',
      options: Array.isArray(q.options) && q.options.length ? q.options : ['', '', '', ''],
      answer: q.answer || '',
      explanation: q.explanation || '',
      difficulty: q.difficulty || 'medium',
      marks: q.marks || 1,
      sampleInput: q.sampleInput || '',
      sampleOutput: q.sampleOutput || '',
      constraints: q.constraints || '',
      codeTemplate: q.codeTemplate || ''
    });
    setQuestionModal({ mode: 'edit', question: q });
  };

  // Save question (create or patch)
  const saveQuestion = async (e) => {
    e.preventDefault();
    if (!activeSet) return;
    setBusy(true);
    try {
      if (questionModal.mode === 'create') {
        const payload = {
          ...qForm,
          questionId: `${selectedCategory.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-q-${Date.now()}`
        };
        const updatedSet = await api(`/admin/company-prep/${selectedCompanyId}/sets/${activeSet._id}/questions`, 'POST', payload);
        setActiveSet(updatedSet);
        if (notify) notify('Question added to set');
      } else {
        const qId = questionModal.question._id || questionModal.question.questionId;
        const updatedSet = await api(`/admin/company-prep/${selectedCompanyId}/sets/${activeSet._id}/questions/${qId}`, 'PATCH', qForm);
        setActiveSet(updatedSet);
        if (notify) notify('Question updated');
      }
      setQuestionModal(null);
      // refresh sets list counts
      loadSets();
    } catch (err) {
      if (notify) notify(err.message || 'Failed to save question');
    } finally {
      setBusy(false);
    }
  };

  // Delete question
  const deleteQuestion = async (qId) => {
    if (!window.confirm('Delete this question?')) return;
    try {
      const updatedSet = await api(`/admin/company-prep/${selectedCompanyId}/sets/${activeSet._id}/questions/${qId}`, 'DELETE');
      setActiveSet(updatedSet);
      if (notify) notify('Question removed');
      loadSets();
    } catch (err) {
      if (notify) notify(err.message || 'Failed to delete question');
    }
  };

  // Bulk JSON Import
  const handleImportJson = async () => {
    if (!importJsonText.trim()) return;
    try {
      const parsed = JSON.parse(importJsonText);
      const items = Array.isArray(parsed) ? parsed : (parsed.questions || []);
      if (!items.length) {
        if (notify) notify('No questions found in provided JSON');
        return;
      }

      setBusy(true);
      for (const item of items) {
        await api(`/admin/company-prep/${selectedCompanyId}/sets/${activeSet._id}/questions`, 'POST', {
          topic: item.topic || selectedCategory,
          type: item.type || 'mcq',
          prompt: item.prompt || '',
          options: item.options || [],
          answer: item.answer || '',
          explanation: item.explanation || '',
          difficulty: item.difficulty || 'medium',
          marks: item.marks || 1,
          sampleInput: item.sampleInput || '',
          sampleOutput: item.sampleOutput || '',
          constraints: item.constraints || '',
          codeTemplate: item.codeTemplate || ''
        });
      }

      const refreshed = await api(`/admin/company-prep/${selectedCompanyId}/sets/${activeSet._id}`);
      setActiveSet(refreshed);
      setImportModal(false);
      setImportJsonText('');
      loadSets();
      if (notify) notify(`Imported ${items.length} questions successfully`);
    } catch (err) {
      if (notify) notify('Invalid JSON: ' + err.message);
    } finally {
      setBusy(false);
    }
  };

  const selectedCompany = prepCompanies.find(c => String(c._id || c.id) === String(selectedCompanyId));

  return (
    <div className="space-y-6">
      {/* Top Banner / Callout */}
      <div className="callout" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <b>Question Bank Management</b>
          <p style={{ margin: '0.25rem 0 0', opacity: 0.85 }}>
            Manage company-specific practice sets, publish sets to students, and edit questions, explanations, difficulty and marks.
          </p>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
          <label style={{ margin: 0, fontWeight: 600 }}>Company:</label>
          <select
            value={selectedCompanyId}
            onChange={e => setSelectedCompanyId(e.target.value)}
            style={{ padding: '0.4rem 0.8rem', borderRadius: '6px', border: '1px solid var(--border)' }}
          >
            {prepCompanies.map(c => (
              <option key={String(c._id || c.id)} value={String(c._id || c.id)}>
                {c.companyName || c.name} ({c.role})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Category Tabs */}
      <div className="section-tabs" style={{ overflowX: 'auto', display: 'flex', gap: '0.5rem', paddingBottom: '0.25rem' }}>
        {CATEGORIES.map(cat => (
          <button
            key={cat}
            className={selectedCategory === cat ? 'selected' : ''}
            onClick={() => {
              setSelectedCategory(cat);
              setActiveSet(null);
            }}
            style={{ whiteSpace: 'nowrap', fontSize: '0.85rem' }}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Main Content Area */}
      {!activeSet ? (
        /* SETS LIST VIEW */
        <div className="space-y-4">
          <div className="toolbar" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <h3 style={{ margin: 0 }}>
                {selectedCategory} Sets for {selectedCompany?.companyName || selectedCompany?.name || 'Company'}
              </h3>
              <small style={{ color: 'var(--text-muted)' }}>
                {sets.length} sets configured · Only published sets are accessible to students
              </small>
            </div>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button className="outline" onClick={loadSets}>
                <RefreshCw size={15} /> Refresh
              </button>
              <button className="primary" onClick={createNewSet}>
                <Plus size={16} /> Add Set
              </button>
            </div>
          </div>

          {loadingSets ? (
            <div className="panel" style={{ padding: '2rem', textAlign: 'center' }}>
              <RefreshCw className="spin" size={24} style={{ margin: '0 auto 0.5rem' }} />
              <p>Loading practice sets...</p>
            </div>
          ) : sets.length === 0 ? (
            <div className="panel" style={{ textAlign: 'center', padding: '3rem 1rem' }}>
              <Code2 size={40} style={{ opacity: 0.3, margin: '0 auto 1rem' }} />
              <h4>No practice sets found for this category</h4>
              <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem' }}>
                Create Set 1 or refresh to populate from the question bank.
              </p>
              <button className="primary" onClick={createNewSet}>
                <Plus size={16} /> Create Set 1
              </button>
            </div>
          ) : (
            <div className="cards-grid">
              {sets.map(set => (
                <div key={set._id} className="panel company-card" style={{ display: 'flex', flexDirection: 'column' }}>
                  <div className="between" style={{ marginBottom: '0.75rem' }}>
                    <span className="eyebrow" style={{ margin: 0 }}>Set {set.setNumber}</span>
                    <button
                      className={`badge ${set.published ? 'green' : 'gray'}`}
                      style={{ cursor: 'pointer', border: 'none' }}
                      onClick={() => togglePublish(set)}
                      title="Click to toggle publish status"
                    >
                      {set.published ? 'Published' : 'Draft (Hidden)'}
                    </button>
                  </div>
                  <h4 style={{ margin: '0 0 0.5rem' }}>{set.title || `Set ${set.setNumber}`}</h4>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', flex: 1, marginBottom: '1rem' }}>
                    {set.instructions || 'Standard practice set instructions.'}
                  </p>

                  <div className="company-facts" style={{ marginBottom: '1rem' }}>
                    <span><Layers size={14} style={{ display: 'inline', marginRight: '4px' }} /> {set.questionCount || (set.questions ? set.questions.length : 0)} questions</span>
                    <span><Clock size={14} style={{ display: 'inline', marginRight: '4px' }} /> {set.timeLimitMinutes || 25} min</span>
                  </div>

                  <div className="card-foot" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <button className="primary" style={{ fontSize: '0.85rem', padding: '0.4rem 0.8rem' }} onClick={() => openSet(set._id)}>
                      <Eye size={15} /> Preview & Edit ({set.questionCount || (set.questions ? set.questions.length : 0)})
                    </button>
                    <button className="text-btn danger" onClick={() => deleteSet(set._id)} title="Delete Set">
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        /* ACTIVE SET DETAILS & QUESTIONS VIEW */
        <div className="space-y-4">
          <div className="toolbar" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <button className="outline" onClick={() => setActiveSet(null)}>
                <ArrowLeft size={16} /> Back to Sets
              </button>
              <div>
                <h3 style={{ margin: 0 }}>{activeSet.title || `Set ${activeSet.setNumber}`}</h3>
                <small style={{ color: 'var(--text-muted)' }}>
                  {activeSet.category} · {activeSet.questions?.length || 0} questions · {activeSet.published ? 'Published' : 'Draft'}
                </small>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
              <button className="outline" onClick={() => togglePublish(activeSet)}>
                {activeSet.published ? <XCircle size={15} /> : <CheckCircle2 size={15} />}
                {activeSet.published ? 'Unpublish' : 'Publish'}
              </button>
              <button className="outline" onClick={() => setImportModal(true)}>
                <FileJson size={15} /> Import JSON
              </button>
              <button className="primary" onClick={openCreateQuestion}>
                <Plus size={16} /> Add Question
              </button>
            </div>
          </div>

          {loadingActiveSet ? (
            <div className="panel" style={{ padding: '2rem', textAlign: 'center' }}>
              <RefreshCw className="spin" size={24} style={{ margin: '0 auto 0.5rem' }} />
              <p>Loading questions...</p>
            </div>
          ) : !activeSet.questions || activeSet.questions.length === 0 ? (
            <div className="panel" style={{ textAlign: 'center', padding: '3rem 1rem' }}>
              <AlertCircle size={36} style={{ opacity: 0.4, margin: '0 auto 1rem' }} />
              <h4>No questions in this set yet</h4>
              <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem' }}>
                Add your first question or import a batch from JSON.
              </p>
              <button className="primary" onClick={openCreateQuestion}>
                <Plus size={16} /> Add Question
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {activeSet.questions.map((q, idx) => (
                <div key={q._id || q.questionId || idx} className="panel" style={{ padding: '1rem 1.25rem' }}>
                  <div className="between" style={{ alignItems: 'flex-start', marginBottom: '0.5rem' }}>
                    <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', flexWrap: 'wrap' }}>
                      <span className="eyebrow" style={{ margin: 0 }}>Q{idx + 1}</span>
                      <span className="badge" style={{ textTransform: 'uppercase', fontSize: '0.7rem' }}>{q.type || 'MCQ'}</span>
                      <span className="badge gray" style={{ fontSize: '0.7rem' }}>{q.difficulty || 'medium'}</span>
                      <span className="badge gray" style={{ fontSize: '0.7rem' }}>{q.marks || 1} mk</span>
                      {q.topic && <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>· {q.topic}</span>}
                    </div>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <button className="outline" style={{ padding: '0.25rem 0.5rem' }} onClick={() => openEditQuestion(q)}>
                        <Edit3 size={14} /> Edit
                      </button>
                      <button className="text-btn danger" style={{ padding: '0.25rem 0.5rem' }} onClick={() => deleteQuestion(q._id || q.questionId)}>
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>

                  <p style={{ margin: '0.5rem 0', fontWeight: 500, whiteSpace: 'pre-wrap' }}>{q.prompt}</p>

                  {/* Options if MCQ or Pseudocode */}
                  {Array.isArray(q.options) && q.options.length > 0 && (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '0.4rem', margin: '0.75rem 0' }}>
                      {q.options.map((opt, oIdx) => {
                        const optLetter = String.fromCharCode(65 + oIdx);
                        const isAns = String(q.answer).toUpperCase() === optLetter || String(q.answer) === opt;
                        return (
                          <div
                            key={oIdx}
                            style={{
                              padding: '0.4rem 0.6rem',
                              borderRadius: '4px',
                              background: isAns ? 'rgba(34, 197, 94, 0.12)' : 'var(--bg-subtle, #f8fafc)',
                              border: isAns ? '1px solid #22c55e' : '1px solid var(--border)',
                              fontSize: '0.85rem'
                            }}
                          >
                            <b style={{ color: isAns ? '#16a34a' : 'inherit' }}>{optLetter})</b> {opt}
                            {isAns && <span style={{ marginLeft: '6px', color: '#16a34a', fontSize: '0.75rem' }}>✓ Correct</span>}
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {/* Coding / Subjective details */}
                  {q.type === 'coding' && (
                    <div style={{ fontSize: '0.8rem', background: 'var(--bg-subtle, #f8fafc)', padding: '0.5rem', borderRadius: '4px', margin: '0.5rem 0' }}>
                      {q.sampleInput && <div><b>Sample Input:</b> <code>{q.sampleInput}</code></div>}
                      {q.sampleOutput && <div><b>Sample Output:</b> <code>{q.sampleOutput}</code></div>}
                      {q.constraints && <div><b>Constraints:</b> {q.constraints}</div>}
                    </div>
                  )}

                  {/* Explanation */}
                  {q.explanation && (
                    <div style={{ fontSize: '0.825rem', color: 'var(--text-muted)', marginTop: '0.5rem', borderTop: '1px dashed var(--border)', paddingTop: '0.4rem' }}>
                      <b>Explanation:</b> {q.explanation}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* QUESTION MODAL (Add / Edit) */}
      {questionModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}>
          <div className="panel" style={{ width: '100%', maxWidth: '640px', maxHeight: '90vh', overflowY: 'auto', padding: '1.5rem' }}>
            <div className="between" style={{ marginBottom: '1rem' }}>
              <h3 style={{ margin: 0 }}>{questionModal.mode === 'create' ? 'Add Question' : 'Edit Question'}</h3>
              <button className="icon-btn" onClick={() => setQuestionModal(null)}>✕</button>
            </div>

            <form onSubmit={saveQuestion} className="space-y-3">
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.75rem' }}>
                <label>
                  Type
                  <select value={qForm.type} onChange={e => setQForm({ ...qForm, type: e.target.value })}>
                    <option value="mcq">MCQ</option>
                    <option value="pseudocode">Pseudocode</option>
                    <option value="sql">SQL Query / MCQ</option>
                    <option value="coding">Coding Problem</option>
                    <option value="subjective">Subjective / Interview</option>
                  </select>
                </label>
                <label>
                  Difficulty
                  <select value={qForm.difficulty} onChange={e => setQForm({ ...qForm, difficulty: e.target.value })}>
                    <option value="easy">Easy</option>
                    <option value="medium">Medium</option>
                    <option value="hard">Hard</option>
                  </select>
                </label>
                <label>
                  Marks
                  <input
                    type="number"
                    min="1"
                    max="10"
                    value={qForm.marks}
                    onChange={e => setQForm({ ...qForm, marks: Number(e.target.value) })}
                  />
                </label>
              </div>

              <label>
                Topic
                <input
                  value={qForm.topic}
                  placeholder="e.g. Percentages, Joins, Arrays..."
                  onChange={e => setQForm({ ...qForm, topic: e.target.value })}
                  required
                />
              </label>

              <label>
                Prompt / Problem Statement
                <textarea
                  rows={4}
                  value={qForm.prompt}
                  placeholder="Enter the question statement..."
                  onChange={e => setQForm({ ...qForm, prompt: e.target.value })}
                  required
                />
              </label>

              {/* Options for MCQ / Pseudocode / SQL */}
              {['mcq', 'pseudocode', 'sql'].includes(qForm.type) && (
                <div className="space-y-2">
                  <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>Options:</span>
                  {['A', 'B', 'C', 'D'].map((letter, i) => (
                    <div key={letter} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <span style={{ fontWeight: 'bold', width: '20px' }}>{letter}</span>
                      <input
                        value={qForm.options[i] || ''}
                        placeholder={`Option ${letter}`}
                        onChange={e => {
                          const nextOpts = [...(qForm.options || ['', '', '', ''])];
                          nextOpts[i] = e.target.value;
                          setQForm({ ...qForm, options: nextOpts });
                        }}
                      />
                    </div>
                  ))}
                  <label>
                    Correct Option
                    <select value={qForm.answer} onChange={e => setQForm({ ...qForm, answer: e.target.value })}>
                      <option value="A">A</option>
                      <option value="B">B</option>
                      <option value="C">C</option>
                      <option value="D">D</option>
                    </select>
                  </label>
                </div>
              )}

              {/* Coding specific fields */}
              {qForm.type === 'coding' && (
                <div className="space-y-2">
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                    <label>
                      Sample Input
                      <input
                        value={qForm.sampleInput}
                        placeholder="[1, 2, 3]"
                        onChange={e => setQForm({ ...qForm, sampleInput: e.target.value })}
                      />
                    </label>
                    <label>
                      Sample Output
                      <input
                        value={qForm.sampleOutput}
                        placeholder="6"
                        onChange={e => setQForm({ ...qForm, sampleOutput: e.target.value })}
                      />
                    </label>
                  </div>
                  <label>
                    Constraints
                    <input
                      value={qForm.constraints}
                      placeholder="1 <= N <= 10^5"
                      onChange={e => setQForm({ ...qForm, constraints: e.target.value })}
                    />
                  </label>
                  <label>
                    Expected Answer / Solution Approach
                    <textarea
                      rows={2}
                      value={qForm.answer}
                      placeholder="Describe correct solution or provide reference code..."
                      onChange={e => setQForm({ ...qForm, answer: e.target.value })}
                    />
                  </label>
                </div>
              )}

              {/* Subjective answer */}
              {qForm.type === 'subjective' && (
                <label>
                  Model Answer / Rubric
                  <textarea
                    rows={2}
                    value={qForm.answer}
                    placeholder="Key points expected in the answer..."
                    onChange={e => setQForm({ ...qForm, answer: e.target.value })}
                  />
                </label>
              )}

              <label>
                Explanation
                <textarea
                  rows={3}
                  value={qForm.explanation}
                  placeholder="Detailed explanation of the solution..."
                  onChange={e => setQForm({ ...qForm, explanation: e.target.value })}
                />
              </label>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem', marginTop: '1rem' }}>
                <button type="button" className="outline" onClick={() => setQuestionModal(null)}>Cancel</button>
                <button type="submit" className="primary" disabled={busy}>
                  {busy ? 'Saving...' : 'Save Question'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* JSON IMPORT MODAL */}
      {importModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}>
          <div className="panel" style={{ width: '100%', maxWidth: '580px', maxHeight: '90vh', overflowY: 'auto', padding: '1.5rem' }}>
            <div className="between" style={{ marginBottom: '1rem' }}>
              <h3 style={{ margin: 0 }}>Import Questions (JSON)</h3>
              <button className="icon-btn" onClick={() => setImportModal(false)}>✕</button>
            </div>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
              Paste a JSON array of questions to bulk-add them to <b>{activeSet?.title}</b>.
            </p>
            <textarea
              rows={10}
              style={{ fontFamily: 'monospace', fontSize: '0.8rem', width: '100%' }}
              placeholder={`[\n  {\n    "topic": "Percentages",\n    "type": "mcq",\n    "prompt": "What is 10% of 50?",\n    "options": ["A) 5", "B) 10", "C) 15", "D) 20"],\n    "answer": "A",\n    "explanation": "10% of 50 is 5.",\n    "difficulty": "easy",\n    "marks": 1\n  }\n]`}
              value={importJsonText}
              onChange={e => setImportJsonText(e.target.value)}
            />
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem', marginTop: '1rem' }}>
              <button className="outline" onClick={() => setImportModal(false)}>Cancel</button>
              <button className="primary" onClick={handleImportJson} disabled={busy || !importJsonText.trim()}>
                {busy ? 'Importing...' : 'Import Questions'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

