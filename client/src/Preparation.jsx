import {AnalysisProgress,ResumeSuggestions} from './ResumeGuidance.jsx';
import {StudyCards} from './StudyVisuals.jsx';
import {resumeUpdates} from '../../shared/academy.js';
import {materialPdf} from './pdf.js';
import React,{useEffect,useRef,useState}from'react';import{Upload,FileText,Download,Trash2,Search,Send,MessageCircle,Sparkles,ArrowRight,CheckCircle2,Loader2,Target,BookOpen,X,RotateCcw,Copy,Check,RefreshCw}from'lucide-react';import*as Dialog from'@radix-ui/react-dialog';import{api,live}from'./api.js';import{roadmap,readiness,topics,topicScore}from'../../shared/curriculum.js';import{Progress}from'./Learning.jsx';
async function pdfText(file){const pdfjs=await import('pdfjs-dist');const worker=await import('pdfjs-dist/build/pdf.worker.min.mjs?url');pdfjs.GlobalWorkerOptions.workerSrc=worker.default;const document=await pdfjs.getDocument({data:new Uint8Array(await file.arrayBuffer()),isEvalSupported:false}).promise;try{if(document.numPages>20)throw Error('Please use a resume with no more than 20 pages.');let text='';for(let i=1;i<=document.numPages;i++){const page=await document.getPage(i);const content=await page.getTextContent();text+=content.items.map(x=>x.str+(x.hasEOL?'\n':' ')).join('')+'\n'}return text}finally{await document.destroy()}}
export function ResumeStudio({user,save,notify,go}){const[file,setFile]=useState(null),[text,setText]=useState(''),[result,setResult]=useState(()=>(user.analysis?.checks?user.analysis:null)),[phase,setPhase]=useState(0),[busy,setBusy]=useState(false),[url,setUrl]=useState(''),[error,setError]=useState(''),[consent,setConsent]=useState(false),[mismatchModal,setMismatchModal]=useState(null);useEffect(()=>()=>{if(url)URL.revokeObjectURL(url)},[url]);async function analyze(){setBusy(true);setPhase(0);setError('');try{let input=text;if(file)input=await pdfText(file);if(input.trim().length<80)throw Error('Not enough readable text. For a scanned PDF, paste its text below or upload a text-based PDF.');setPhase(1);const [r]=await Promise.all([api('/resume/text','POST',{text:input,useAI:consent}),new Promise(resolve=>setTimeout(resolve,1200))]);setPhase(2);const updates=resumeUpdates(r.extraction);delete updates.name;delete updates.cgpa;const saved=await save({...updates,analysis:r,onboarded:true,skills:[...new Set([...(user.skills||[]),...r.skills])]});if(saved===false)throw Error('Analysis finished, but saving failed. Please try again.');setResult(r);notify('Resume analyzed. Your personalized roadmap is ready.')}catch(e){if(e.nameMismatch||e.message?.includes('Identity Verification')||e.message?.includes('not your resume')){setMismatchModal({expectedName:user?.name||'Registered Student'});}setError(e.message)}finally{setBusy(false)}}return <>{!user.onboarded&&<div className="onboarding-note"><span className="stat-icon"><Sparkles/></span><div><b>Start with your story.</b><p>Upload your resume first. We’ll identify skills, show gaps and build a preparation roadmap. You can explore learning topics at any time.</p></div></div>}<div className="two-col" aria-busy={busy}><section className="panel"><h2 className="card-title">Your resume → your preparation plan</h2><p>Text-based PDF · up to 5 MB · no more than 20 pages</p><label className="upload-zone"><Upload size={32}/><span>Choose a resume PDF</span><input type="file" accept="application/pdf" aria-label="Upload resume PDF" onChange={e=>{const f=e.target.files?.[0];if(!f)return;if(f.type!=='application/pdf'||f.size>5*1024*1024){setError('Choose a PDF smaller than 5 MB.');return}setError('');setFile(f);setUrl(URL.createObjectURL(f))}}/></label>{file&&<div className="between"><p>{file.name}</p><a href={url} target="_blank" rel="noreferrer">Preview PDF (new tab)</a><button className="text-btn" onClick={()=>{setFile(null);setUrl('')}}>Remove</button></div>}<details><summary>Use pasted resume text instead</summary><label>Resume text<textarea rows={8} value={text} placeholder="Education, skills, projects and experience…" onChange={e=>{setText(e.target.value);setFile(null);setUrl('')}}/></label></details>{live&&<label className="option"><input type="checkbox" checked={consent} onChange={e=>setConsent(e.target.checked)}/>Send extracted text to the configured AI service for additional roadmap advice.</label>}{error&&<p className="error" role="alert">{error}</p>}<button className="primary wide" disabled={busy||(!file&&text.trim().length<80)} onClick={analyze}>{busy?<Loader2 className="spin"/>:<Sparkles size={18}/>} {busy?'Reading and analyzing…':'Analyze & build my roadmap'}</button><p className="mode-note">{live?'AI advice is used only when you opt in and the server has an AI service configured.':'Your PDF is read in this browser. This demo uses explainable skill extraction and roadmap rules; no AI service is connected.'} Original files are not saved. Detected skills and scores are saved to your profile.</p></section><section className="panel"><h2 className="card-title">Your readiness starts here</h2>{busy?<AnalysisProgress phase={phase}/>:(result&&Array.isArray(result.checks))?<><div><strong>{result.score}<span>/100</span></strong><p>Resume completeness · not an ATS prediction</p></div>{(result.checks||[]).map(([title,ok])=><div className="check-row" key={title}><span>{title}</span><b className={ok?'success':'muted'}>{ok?'✓ Detected':'Not detected'}</b></div>)}<h3>Detected skills</h3><div className="tags">{(result.skills||[]).length?(result.skills||[]).map(s=><span className="tag" key={s}>{s}</span>):<p>No recognized skills yet. Review your profile manually.</p>}</div><p>Review detected skills in My profile to correct any extraction mistakes.</p>{result.extraction&&<details className="resume-extraction"><summary>Review all extracted resume content</summary><p>Recognized phone and experience fields are filled automatically when detected. Name and CGPA remain locked to your verified institutional record.</p>{Object.entries(result.extraction.sections).filter(([,lines])=>lines.length).map(([name,lines])=><section key={name}><h3>{name}</h3><p className="preserve-lines">{lines.join('\n')}</p></section>)}<h3>Links & contacts</h3><p className="preserve-lines">{Object.values(result.extraction.contacts).flat().join('\n')}</p><details><summary>Complete extracted text</summary><pre className="preserve-lines">{result.extraction.fullText}</pre></details><p>Text extraction cannot guarantee full capture of images, columns or scanned pages. Compare with your original PDF.</p></details>}{result.aiAdvice&&<div className="callout"><b>AI roadmap advice</b><p className="preserve-lines">{result.aiAdvice}</p></div>}{result.aiNotice&&<p className="callout">{result.aiNotice}</p>}<button className="primary wide" onClick={()=>go('My roadmap')}>Open my personalized roadmap<ArrowRight size={17}/></button></>:<div className="empty"><FileText size={35}/><p>Upload your resume to see skills, completeness checks and a suggested starting point.</p></div>}</section></div>{result&&Array.isArray(result.checks)&&!busy&&<ResumeSuggestions result={result} go={go}/>}<Dialog.Root open={!!mismatchModal} onOpenChange={open=>!open&&setMismatchModal(null)}><Dialog.Portal><Dialog.Overlay className="overlay"/><Dialog.Content className="modal" style={{maxWidth:'480px',textAlign:'center'}}><Dialog.Title style={{color:'#ef4444',display:'flex',alignItems:'center',justifyContent:'center',gap:'8px'}}>Identity Verification Failed</Dialog.Title><Dialog.Description className="sr-only">Resume name mismatch</Dialog.Description><p style={{margin:'16px 0',fontSize:'1rem',lineHeight:'1.6'}}><b>This is not your resume.</b> The name detected on the uploaded resume does not match your registered name:</p><div style={{background:'var(--surface-soft)',padding:'14px',borderRadius:'8px',margin:'12px 0',textAlign:'center',fontSize:'1.05rem'}}>Registered Name: <b style={{color:'var(--accent)'}}>{mismatchModal?.expectedName}</b></div><p style={{fontSize:'0.875rem',color:'var(--muted)',margin:'12px 0 20px'}}>For placement integrity, you may only upload your own resume. No data has been saved to your profile.</p><button className="primary wide" onClick={()=>setMismatchModal(null)}>Understood</button></Dialog.Content></Dialog.Portal></Dialog.Root></>}
export function Roadmap({user,go,openTopic}){const plan=roadmap(user),score=readiness(user);return <><div className="learning-summary panel"><div><span className="eyebrow">PERSONALIZED FROM YOUR PROFILE</span><h2>Your next four weeks, with direction.</h2><p>Missing resume skills come first, followed by topics with lower practice scores. Weeks are a suggested pace, not a deadline.</p></div><div><Progress value={score.total} label="Preparation readiness"/><small>20% resume + 50% learning mastery + 30% best mock score. A preparation indicator, not a hiring prediction.</small></div></div><div className="stats"><div className="stat"><span>Resume completeness</span><strong>{score.resume}%</strong></div><div className="stat"><span>Learning mastery</span><strong>{score.learning}%</strong></div><div className="stat"><span>Best mock score</span><strong>{score.mock}%</strong></div><div className="stat"><span>Topics at 100%</span><strong>{topics.filter(t=>topicScore(user,t.id)===100).length}/{topics.length}</strong></div></div>{!user.analysis&&<div className="callout">This plan uses your profile skills. <button className="text-btn" onClick={()=>go('Resume studio')}>Analyze your resume to refine it</button></div>}<div className="roadmap-grid">{[1,2,3,4].map(week=><section className="panel" key={week}><span className="badge">WEEK {week}</span><h2 className="card-title">{['Build your foundation','Strengthen the gaps','Practice with intent','Connect & revise'][week-1]}</h2>{plan.filter(t=>t.week===week).map(t=><button className="roadmap-item" key={t.id} onClick={()=>openTopic(t.id)}><span><b>{t.title}</b><small>{t.reason}</small></span><span className="badge">{topicScore(user,t.id)}%</span></button>)}</section>)}</div><div className="prep-banner"><MessageCircle/><div><h3>Make interview practice part of your week.</h3><p>Combine technical tests with spoken HR responses.</p></div><button className="outline" onClick={()=>go('Mock interviews')}>Practice an interview</button></div></>}
export function Materials({admin,notify}){const[items,setItems]=useState([]),[busy,setBusy]=useState(true),[error,setError]=useState(''),[query,setQuery]=useState(''),[category,setCategory]=useState('All'),[view,setView]=useState(null),[create,setCreate]=useState(false),[remove,setRemove]=useState(null),[saving,setSaving]=useState(false),[editing,setEditing]=useState(null),[f,setF]=useState({title:'',category:'DSA',source:'',year:'',text:'',fileData:'',filename:'',kind:'Guide'});async function load(){try{setItems(await api('/materials'));setError('')}catch(e){setError(e.message)}finally{setBusy(false)}}useEffect(()=>{load()},[]);async function choose(file){if(!file)return;if(file.size>2*1024*1024||!['application/pdf','text/plain'].includes(file.type)){notify('Choose a PDF or TXT file up to 2 MB.');return}const reader=new FileReader();reader.onload=()=>setF(s=>({...s,fileData:String(reader.result),filename:file.name}));reader.readAsDataURL(file)}async function submit(e){e.preventDefault();if(!f.text.trim()&&!f.fileData)return notify('Add notes or choose a file.');setSaving(true);try{await api(editing?'/materials/'+editing:'/materials',editing?'PATCH':'POST',f);await load();setCreate(false);setEditing(null);setF({title:'',category:'DSA',source:'',year:'',text:'',fileData:'',filename:'',kind:'Guide'});notify('Material published to the student library.')}catch(e){notify(e.message)}finally{setSaving(false)}}function download(m){if(m.pdfUrl){const a=document.createElement('a');a.href=m.pdfUrl;a.download=m.title+'.pdf';a.click();return}if(!m.fileData)return materialPdf(m);let blob;if(m.fileData){const type=m.fileData.slice(5,m.fileData.indexOf(';'));const bytes=Uint8Array.from(atob(m.fileData.split(',')[1]),c=>c.charCodeAt(0));blob=new Blob([bytes],{type})}else blob=new Blob([m.text],{type:'text/plain'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=m.filename||m.title.replace(/[^a-z0-9]+/gi,'-')+'.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}const filtered=items.filter(m=>(admin||!['guide-os','guide-networks'].includes(m.seedId||m.id))&&(category==='All'||m.category===category)&&(m.title+' '+m.source).toLowerCase().includes(query.toLowerCase()));return <><div className="toolbar"><div className="search"><Search size={18}/><input aria-label="Search preparation materials" placeholder="Search study guides, papers or sources…" value={query} onChange={e=>setQuery(e.target.value)}/></div>{admin&&<button className="primary" onClick={()=>{setEditing(null);setF({title:'',category:'DSA',kind:'Guide',text:'',source:'',year:'',filename:'',fileData:''});setCreate(true)}}><Upload size={18}/>Upload material</button>}</div><div className="section-tabs">{['All',...new Set(items.map(m=>m.category)),'PYQ'].filter((x,i,a)=>a.indexOf(x)===i).map(c=><button key={c} aria-pressed={c===category} className={c===category?'selected':''} onClick={()=>setCategory(c)}>{c}</button>)}</div>{busy?<p role="status">Loading materials…</p>:error?<div className="error" role="alert">{error}<button onClick={load}>Retry</button></div>:<><p className="results-count">{filtered.length} resources · Guides, revision notes and coordinator uploads</p><div className="cards-grid">{filtered.map(m=><article className="panel material-card" key={m.id}><div className="between"><span className="stat-icon"><FileText/></span><span className="badge">{m.kind}</span></div><h2 className="card-title">{m.title}</h2><p>{m.category}{m.year?' · '+m.year:''}</p><small>Source: {m.source||'Coordinator upload — source not provided'}</small><div className="material-actions"><button className="outline" onClick={()=>m.fileData?download(m):setView(m)}>{m.fileData?<Download size={16}/>:<BookOpen size={16}/>} {m.fileData?'Download':'Read guide'}</button>{!m.fileData&&<button className="icon-btn" aria-label={'Download '+m.title} onClick={()=>download(m)}><Download size={18}/></button>}{admin&&<button className="text-btn" onClick={()=>{setF({...m,text:m.text||'',source:m.source||'',year:m.year||'',filename:m.filename||'',fileData:m.fileData||''});setEditing(m.id);setCreate(true)}}>Edit</button>}{admin&&<button className="icon-btn danger" aria-label={'Remove '+m.title} onClick={()=>setRemove(m)}><Trash2 size={18}/></button>}</div></article>)}</div>{!filtered.length&&<div className="empty"><FileText/><p>No materials in this view.{category==='PYQ'?' Your coordinator can upload verified papers with source and year.':''}</p></div>}</>}<Dialog.Root open={!!view||create||!!remove} onOpenChange={open=>{if(!open){setView(null);setCreate(false);setRemove(null)}}}><Dialog.Portal><Dialog.Overlay className="overlay"/><Dialog.Content className="modal"><Dialog.Title>{view?.title|| (remove?'Remove material?':'Publish a preparation resource')}</Dialog.Title><Dialog.Description>{remove?'Students will no longer see this material.':view?'Study guide and worked examples.':'Add your own notes or upload a PDF or TXT file. Include source and year for previous-year papers.'}</Dialog.Description><Dialog.Close className="close" aria-label="Close material dialog"><X/></Dialog.Close>{view&&<><button className="primary" onClick={()=>download(view)}><Download size={17}/>Download PDF</button>{['cn','cc','oops','os','sql'].includes(view.domain)?<StudyCards domain={view.domain}/>:<div className="guide-text">{view.text}</div>}</>}{remove&&<><p>{remove.title}</p><button className="primary" onClick={async()=>{try{await api('/materials/'+remove.id,'DELETE');setRemove(null);await load();notify('Material removed.')}catch(e){notify(e.message)}}}>Remove material</button></>}{create&&<form onSubmit={submit}><label>Title<input required value={f.title} onChange={e=>setF({...f,title:e.target.value})}/></label><div className="form-grid"><label>Category<select value={f.category} onChange={e=>setF({...f,category:e.target.value})}>{['DSA','Programming','CS fundamentals','Aptitude','Communication','PYQ'].map(c=><option key={c}>{c}</option>)}</select></label><label>Resource type<select value={f.kind} onChange={e=>setF({...f,kind:e.target.value})}>{['Guide','Question paper','Interview questions','Revision notes'].map(c=><option key={c}>{c}</option>)}</select></label><label>Source / institution<input required={f.category==='PYQ'} value={f.source} onChange={e=>setF({...f,source:e.target.value})}/></label><label>Year<input type="number" min="2000" max="2100" required={f.category==='PYQ'} value={f.year} onChange={e=>setF({...f,year:e.target.value})}/></label></div><label>Study notes<textarea rows={5} value={f.text} onChange={e=>setF({...f,text:e.target.value})}/></label><label>Or upload PDF / TXT (up to 2 MB)<input type="file" accept="application/pdf,text/plain" onChange={e=>choose(e.target.files?.[0])}/></label>{f.filename&&<p>Selected: {f.filename}</p>}<p className="mode-note">{live?'Uploaded material is shared through the connected server.':'Demo uploads stay in this browser and are visible when switching to student mode here. Browser storage limits apply.'}</p><button className="primary wide" disabled={saving}>{saving?'Publishing…':'Publish material'}</button></form>}</Dialog.Content></Dialog.Portal></Dialog.Root></>}
function FormattedMessage({ text }) {
  const [copiedIndex, setCopiedIndex] = useState(null);
  const parts = [];
  const regex = /```([a-zA-Z0-9+#]*)\n([\s\S]*?)```/g;
  let lastIndex = 0;
  let match;
  let idx = 0;

  while ((match = regex.exec(text || '')) !== null) {
    if (match.index > lastIndex) {
      parts.push({ type: 'text', content: text.slice(lastIndex, match.index), id: idx++ });
    }
    parts.push({ type: 'code', lang: match[1] || 'code', content: match[2].trim(), id: idx++ });
    lastIndex = regex.lastIndex;
  }
  if (lastIndex < (text || '').length) {
    parts.push({ type: 'text', content: text.slice(lastIndex), id: idx++ });
  }

  const copyCode = (code, index) => {
    navigator.clipboard?.writeText(code);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  return (
    <div className="message-content">
      {parts.map((p, i) => {
        if (p.type === 'code') {
          return (
            <div className="code-block-container" key={i}>
              <div className="code-header">
                <span>{p.lang}</span>
                <button
                  type="button"
                  className="copy-btn"
                  onClick={() => copyCode(p.content, i)}
                  aria-label="Copy code to clipboard"
                >
                  {copiedIndex === i ? <><Check size={13} style={{ color: 'var(--good)' }} /> Copied!</> : <><Copy size={13} /> Copy code</>}
                </button>
              </div>
              <pre><code>{p.content}</code></pre>
            </div>
          );
        }

        const lines = p.content.split('\n');
        return (
          <div key={i} className="prose-segment">
            {lines.map((line, lineIdx) => {
              const trimmed = line.trim();
              if (trimmed.startsWith('### ')) {
                return <h3 key={lineIdx} style={{ fontSize: '1.05rem', margin: '14px 0 6px', color: 'var(--accent)', fontWeight: 700 }}>{trimmed.replace('### ', '')}</h3>;
              }
              if (trimmed.startsWith('• ') || trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
                const itemText = trimmed.replace(/^[•\-\*]\s*/, '');
                return <li key={lineIdx} style={{ margin: '4px 0 4px 18px', listStyleType: 'disc' }}>{renderInlineFormatting(itemText)}</li>;
              }
              if (/^\d+\.\s/.test(trimmed)) {
                return <p key={lineIdx} style={{ margin: '6px 0 6px 12px' }}>{renderInlineFormatting(trimmed)}</p>;
              }
              if (!trimmed) {
                return <div key={lineIdx} style={{ height: '8px' }} />;
              }
              return <p key={lineIdx} style={{ margin: '6px 0', lineHeight: 1.65 }}>{renderInlineFormatting(trimmed)}</p>;
            })}
          </div>
        );
      })}
    </div>
  );
}

function renderInlineFormatting(str) {
  const parts = [];
  const regex = /(\*\*[^*]+\*\*|`[^`]+`)/g;
  let last = 0;
  let match;
  let k = 0;
  while ((match = regex.exec(str)) !== null) {
    if (match.index > last) {
      parts.push(str.slice(last, match.index));
    }
    const token = match[0];
    if (token.startsWith('**') && token.endsWith('**')) {
      parts.push(<strong key={k++}>{token.slice(2, -2)}</strong>);
    } else if (token.startsWith('`') && token.endsWith('`')) {
      parts.push(<code key={k++} style={{ background: 'var(--surface-soft)', padding: '2px 5px', borderRadius: '4px', fontSize: '0.85em', color: 'var(--purple)' }}>{token.slice(1, -1)}</code>);
    }
    last = regex.lastIndex;
  }
  if (last < str.length) {
    parts.push(str.slice(last));
  }
  return parts.length ? parts : str;
}

export function StudyAssistant({openTopic}){
  const welcomeMessage = {
    role: 'assistant',
    content: `Hello! 👋 I am your **PlacementPath AI Study Assistant**.\n\nI am here to help you prepare for technical interviews, coding assessments, and campus recruitment drives.\n\n### What we can explore together:\n• **Programming Languages:** Python, Java, C, C++, and JavaScript syntax and concepts.\n• **Data Structures & Algorithms:** Arrays, strings, binary search, trees, DP, and time complexities.\n• **Core CS Subjects:** Operating Systems, Computer Networks, DBMS & SQL, and Cloud Computing.\n• **Quantitative Aptitude:** Fast arithmetic formulas, percentages, probability, and logical reasoning.\n• **HR & Interview Strategy:** STAR-method structuring, behavioral questions, and project walkthroughs.\n\nWhat would you like to explore today?`,
    mode: live ? 'AI Study Assistant' : 'Study-guide assistant'
  };

  const [messages, setMessages] = useState(() => {
    try {
      const saved = sessionStorage.getItem('pp_study_chat_history');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {}
    return [welcomeMessage];
  });

  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [lastError, setLastError] = useState(null);
  const end = useRef(null);
  const textareaRef = useRef(null);

  useEffect(() => {
    try {
      sessionStorage.setItem('pp_study_chat_history', JSON.stringify(messages));
    } catch {}
    end.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [messages, busy]);

  const clearChat = () => {
    setMessages([welcomeMessage]);
    setLastError(null);
    try {
      sessionStorage.removeItem('pp_study_chat_history');
    } catch {}
  };

  async function send(e, explicitQuery) {
    if (e && e.preventDefault) e.preventDefault();
    const q = (explicitQuery !== undefined ? explicitQuery : input).trim();
    if (!q || busy) return;

    setInput('');
    setLastError(null);
    const newMessages = [...messages, { role: 'user', content: q }];
    setMessages(newMessages);
    setBusy(true);

    try {
      const historyPayload = newMessages.slice(-6).map(m => ({ role: m.role, content: m.content }));
      const r = await api('/assistant', 'POST', { message: q, history: historyPayload });
      setMessages(s => [...s, { role: 'assistant', content: r.answer, sources: r.sources || [], mode: r.mode || 'AI Study Assistant' }]);
    } catch (err) {
      setLastError(q);
      setMessages(s => [
        ...s,
        {
          role: 'assistant',
          content: 'Could not connect to the study assistant right now: ' + err.message + '. Please try again.',
          mode: 'Connection error',
          isError: true
        }
      ]);
    } finally {
      setBusy(false);
    }
  }

  const suggestedQuestions = [
    { label: '👋 Greetings', query: 'Hello! What can you teach me for placements?' },
    { label: '🔍 Binary Search', query: 'Explain binary search with an example and code' },
    { label: '🗄️ SQL Joins', query: 'How do SQL INNER and LEFT joins work with examples?' },
    { label: '☕ OOPs in Java', query: 'What are the 4 OOPs concepts in Java with real examples?' },
    { label: '⚙️ OS: Process vs Thread', query: 'Explain the difference between a process and a thread in OS' },
    { label: '☁️ Cloud Models', query: 'Explain IaaS, PaaS, and SaaS with real-world examples' },
    { label: '📊 Aptitude Formulas', query: 'Help me with percentages and profit/loss formulas' },
    { label: '🎯 HR Interview (STAR)', query: 'How do I answer HR questions using the STAR method?' },
  ];

  return (
    <section className="panel assistant-page">
      <div className="section-head between" style={{ alignItems: 'flex-start' }}>
        <div>
          <h2 className="card-title"><Sparkles size={20} /> A study partner for your next step</h2>
          <p>{live ? 'Connected: Uses the configured external AI service when available, combined with institutional materials.' : 'Demo: answers are retrieved from the 250+ built-in concepts and study guides. Open-ended AI needs a server AI key.'}</p>
        </div>
        <button className="outline" onClick={clearChat} title="Start a fresh conversation" aria-label="Clear chat conversation" style={{ minHeight: '38px', padding: '0 12px' }}>
          <RotateCcw size={15} /> <span>Clear chat</span>
        </button>
      </div>

      <div className="suggestion-chips" aria-label="Suggested study questions">
        {suggestedQuestions.map(item => (
          <button
            className="outline"
            key={item.label}
            onClick={() => send(null, item.query)}
            disabled={busy}
            title={item.query}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="chat-log" role="log" aria-label="Study assistant conversation" aria-live="polite">
        {messages.map((m, i) => (
          <article className={'chat-message ' + m.role + (m.isError ? ' error-bubble' : '')} key={i}>
            <div className="between" style={{ marginBottom: '4px' }}>
              <b>{m.role === 'user' ? 'You' : m.mode}</b>
              {m.role === 'assistant' && !m.isError && (
                <span className="badge" style={{ fontSize: '0.7rem' }}>Placement Assistant</span>
              )}
            </div>
            <FormattedMessage text={m.content} />
            {m.sources?.length > 0 && (
              <div className="source-links" style={{ marginTop: '10px', paddingTop: '8px', borderTop: '1px dashed var(--line)' }}>
                <small style={{ display: 'block', marginBottom: '4px', color: 'var(--muted)' }}>Relevant Study Guides:</small>
                {m.sources.map(s => (
                  <button className="text-btn" key={s.id} onClick={() => openTopic(s.id)}>
                    Open guide: {s.title} <ArrowRight size={14} />
                  </button>
                ))}
              </div>
            )}
            {m.isError && lastError && (
              <button className="outline danger" style={{ marginTop: '8px', minHeight: '34px', fontSize: '0.8rem' }} onClick={() => send(null, lastError)}>
                <RefreshCw size={14} /> Retry question
              </button>
            )}
          </article>
        ))}

        {busy && (
          <article className="chat-message assistant typing" role="status">
            <b>PlacementPath AI Assistant</b>
            <div className="typing-indicator">
              <Loader2 size={16} className="spin" style={{ color: 'var(--accent)' }} />
              <span>Thinking & formulating step-by-step explanation...</span>
            </div>
          </article>
        )}
        <div ref={end} />
      </div>

      <form className="chat-form" onSubmit={send}>
        <label className="sr-only" htmlFor="study-question">Your placement preparation question</label>
        <textarea
          ref={textareaRef}
          id="study-question"
          rows={2}
          maxLength={2000}
          placeholder="Ask any programming, DSA, SQL, OS, networks, aptitude, or HR question... (Enter to send, Shift + Enter for new line)"
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              send(e);
            }
          }}
          disabled={busy}
        />
        <button className="primary" disabled={busy || !input.trim()} aria-label="Send question">
          <Send size={18} />
          <span>Send</span>
        </button>
      </form>
      <div className="between" style={{ fontSize: '0.75rem', color: 'var(--muted)' }}>
        <small>Press <b>Enter</b> to send, <b>Shift + Enter</b> for new line. Avoid sharing sensitive personal details.</small>
        <small>{input.length}/2000</small>
      </div>
    </section>
  );
}
