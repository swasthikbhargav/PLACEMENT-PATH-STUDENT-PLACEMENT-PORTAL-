import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import {
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  Play,
  RotateCcw,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  Clock,
  ArrowRight,
  Send,
  Square,
  HelpCircle,
  Award,
  TrendingUp,
  BarChart3,
  ThumbsUp,
  Target,
  User,
  Bot,
  Copy,
  Check,
  Zap,
  ShieldAlert,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';

// ─── Realistic Question Sets & Fallback Brain for All Difficulties ────────────
const INTERVIEW_STAGES = [
  { id: 'intro', name: 'Introduction & Background', icon: User },
  { id: 'tech_core', name: 'Technical Fundamentals', icon: Target },
  { id: 'tech_applied', name: 'Practical Engineering & Systems', icon: Zap },
  { id: 'behavioral', name: 'Situational & Teamwork (STAR)', icon: ThumbsUp },
  { id: 'closing', name: 'Culture Fit & Closing', icon: Award },
];

const STAGE_QUESTIONS = {
  easy: [
    "Hello! Welcome to your technical HR mock interview. I'm Alex, your interviewer today. To get started, could you introduce yourself and tell me what sparked your passion for software development?",
    "Thank you for sharing that background! Let's touch on some fundamental technical concepts. Could you explain the difference between an Array and a Linked List, and when you would choose one over the other?",
    "Great explanation! In your recent academic or personal projects, could you describe a challenging bug or error you encountered, and how you tracked down its root cause?",
    "Now let's talk about collaboration. Can you share an example of working in a group or team where you and a classmate had differing opinions on a project? How did you reach a consensus?",
    "We're coming to the end of our discussion today. Where do you see your engineering skills growing over the next two years, and what questions do you have for me about our engineering culture?",
  ],
  medium: [
    "Welcome! I'm Alex, your technical interviewer. Let's start with a high-level walkthrough of your engineering journey: what technologies do you feel most comfortable building with, and what is the most technically complex project you've completed so far?",
    "Let's dive deeper into system design and core CS. Could you walk me through how hash tables achieve average O(1) lookups, what happens during hash collisions, and how you prevent degradation under heavy load?",
    "Imagine you're designing a REST API for a high-traffic student placement portal. What strategies would you use for authentication, caching, and database indexing to handle concurrent users during a placement drive?",
    "Tell me about a time you had to deliver a critical project under a tight deadline with incomplete requirements. How did you prioritize tasks and communicate progress to stakeholders?",
    "To wrap up our interview: what is an emerging technology or architectural pattern you've been exploring recently, and what questions do you have for me about our engineering practices and expectations?",
  ],
  hard: [
    "Welcome to the senior technical interview. I'm Alex. Let's begin: walk me through the architecture of a system you built or studied. What were the critical performance bottlenecks and architectural trade-offs you had to navigate?",
    "Let's test distributed systems and concurrency fundamentals. How do you design for strong consistency versus eventual consistency under network partition (CAP theorem), and how would you prevent distributed deadlocks or race conditions in a microservice ecosystem?",
    "Suppose our core database latency spikes from 15ms to 1200ms during peak campus hiring season. Walk me step-by-step through your incident response, diagnostics, mitigation, and long-term architectural resolution.",
    "Tell me about a high-stakes disagreement you had with a senior teammate or project lead on technical architecture. How did you present your case with data, and how did you handle the outcome if your approach wasn't chosen?",
    "Finally, looking at large-scale engineering systems, how do you balance technical debt reduction with aggressive product roadmap delivery, and what questions do you have for our team?",
  ],
};

// ─── Free AI Interviewer Engine (Pollinations.ai with Infallible Intelligent Fallback) ──
async function fetchAIInterviewResponse({ history, studentAnswer, difficulty, stageIndex, focusArea }) {
  const currentStage = INTERVIEW_STAGES[stageIndex] || INTERVIEW_STAGES[0];
  const nextStage = INTERVIEW_STAGES[stageIndex + 1] || null;

  const systemPrompt = `You are Alex, an expert Technical HR Interviewer conducting a realistic mock interview for a college placement student.
Interview Details:
- Difficulty Level: ${difficulty.toUpperCase()} (easy = entry/intern, medium = associate engineer, hard = senior specialist).
- Focus Area: ${focusArea}.
- Current Stage: ${currentStage.name} (Question ${stageIndex + 1} of 5).

Your Task:
1. Natural Conversation: Briefly acknowledge or constructively critique what the candidate just said (1-2 sentences). Highlight a specific strength or ask a brief probing follow-up if their answer lacked detail.
2. Advance the Round: Seamlessly transition to the next question for ${nextStage ? nextStage.name : 'Wrap-up & Candidate Questions'}.
3. Tone & Brevity: Keep your entire response under 75 words (3-4 sentences maximum). Speak professionally, empathetically, and clearly so it sounds natural when read aloud via text-to-speech. Never give bullet points. Speak directly to the student ("You mentioned...", "Now, let's explore...").`;

  const messages = [
    { role: 'system', content: systemPrompt },
    ...history.slice(-6).map((m) => ({
      role: m.sender === 'ai' ? 'assistant' : 'user',
      content: m.text,
    })),
    { role: 'user', content: studentAnswer },
  ];

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 9000); // 9-second timeout

    const res = await fetch('https://text.pollinations.ai/openai', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        messages,
        model: 'openai',
        temperature: 0.65,
        max_tokens: 150,
      }),
      signal: controller.signal,
    });
    clearTimeout(timeoutId);

    if (res.ok) {
      const data = await res.json();
      const aiText = data.choices?.[0]?.message?.content?.trim();
      if (aiText && aiText.length > 20) {
        return aiText;
      }
    }
  } catch (_err) {
    // Graceful fallback to built-in conversational brain
  }

  // Fallback intelligent conversation synthesis
  return generateLocalAIResponse(studentAnswer, difficulty, stageIndex);
}

function generateLocalAIResponse(answer, difficulty, stageIndex) {
  const wordCount = (answer || '').trim().split(/\s+/).filter(Boolean).length;
  const lower = (answer || '').toLowerCase();

  let acknowledgment = '';
  if (wordCount < 15) {
    acknowledgment = "Thank you. That's a concise start, though in a real interview sharing more specific context or examples helps demonstrate depth.";
  } else if (lower.includes('project') || lower.includes('team') || lower.includes('build') || lower.includes('code')) {
    acknowledgment = "That's a solid response—I appreciate how you tied your answer to your hands-on engineering experience and practical decision-making.";
  } else if (lower.includes('learn') || lower.includes('challenge') || lower.includes('problem')) {
    acknowledgment = "Good reflection. Demonstrating problem-solving methodology and a learning mindset is exactly what hiring teams look for.";
  } else {
    acknowledgment = "Well articulated. You structured your thoughts clearly and touched on the core aspects of the topic.";
  }

  const nextQuestions = STAGE_QUESTIONS[difficulty] || STAGE_QUESTIONS.medium;
  const nextQ = nextQuestions[stageIndex + 1] || "Thank you for that thorough explanation. That gives me a very clear picture of your readiness. Let's conclude our interview and review your performance breakdown.";

  return `${acknowledgment} ${nextQ}`;
}

// ─── Free AI Evaluation Engine ───────────────────────────────────────────────
async function generateAIEvaluation({ conversationHistory, difficulty, focusArea }) {
  const exchanges = conversationHistory
    .filter((m) => m.sender === 'user')
    .map((m, idx) => `Q${idx + 1}: ${m.questionAsked}\nCandidate Answer: ${m.text}`)
    .join('\n\n');

  const prompt = `Analyze this candidate's placement mock interview:
Difficulty: ${difficulty}
Focus Area: ${focusArea}
Candidate Transcript:
${exchanges}

Provide a JSON evaluation strictly formatted as:
{
  "overallScore": number (0-100),
  "technicalScore": number (0-100),
  "situationalScore": number (0-100),
  "communicationScore": number (0-100),
  "technicalFeedback": "1-2 sentences on technical depth and accuracy",
  "situationalFeedback": "1-2 sentences on STAR structure and teamwork",
  "communicationFeedback": "1-2 sentences on clarity, conciseness, and confidence",
  "strengths": ["strength 1", "strength 2", "strength 3"],
  "improvements": ["improvement area 1", "improvement area 2"]
}`;

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000);

    const res = await fetch('https://text.pollinations.ai/openai', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        messages: [
          { role: 'system', content: 'You are an objective hiring manager evaluation system. Return only valid JSON.' },
          { role: 'user', content: prompt },
        ],
        model: 'openai',
        temperature: 0.3,
        jsonMode: true,
      }),
      signal: controller.signal,
    });
    clearTimeout(timeoutId);

    if (res.ok) {
      const data = await res.json();
      const raw = data.choices?.[0]?.message?.content || '';
      const cleaned = raw.replace(/```json/g, '').replace(/```/g, '').trim();
      const parsed = JSON.parse(cleaned);
      if (parsed.overallScore && parsed.technicalScore) {
        return parsed;
      }
    }
  } catch (_e) {
    // Fallback to deterministic heuristic evaluation
  }

  return generateLocalEvaluation(conversationHistory, difficulty);
}

function generateLocalEvaluation(history, difficulty) {
  const userMessages = history.filter((m) => m.sender === 'user');
  let totalWords = 0;
  let starKeywordsCount = 0;
  let techKeywordsCount = 0;

  const starKeywords = ['situation', 'task', 'action', 'result', 'because', 'team', 'resolved', 'learned', 'outcome', 'impact'];
  const techKeywords = ['data', 'structure', 'algorithm', 'system', 'api', 'database', 'complexity', 'index', 'test', 'scale', 'async', 'object'];

  for (const m of userMessages) {
    const words = m.text.toLowerCase().split(/\s+/).filter(Boolean);
    totalWords += words.length;
    for (const w of words) {
      if (starKeywords.includes(w)) starKeywordsCount++;
      if (techKeywords.includes(w)) techKeywordsCount++;
    }
  }

  const avgWordsPerAnswer = userMessages.length > 0 ? totalWords / userMessages.length : 0;
  const baseDifficultyModifier = difficulty === 'hard' ? 0.9 : difficulty === 'medium' ? 1.0 : 1.05;

  let commScore = Math.min(95, Math.max(55, Math.round((avgWordsPerAnswer > 30 ? 82 : avgWordsPerAnswer > 15 ? 70 : 55) * baseDifficultyModifier)));
  let techScore = Math.min(96, Math.max(50, Math.round((techKeywordsCount >= 6 ? 86 : techKeywordsCount >= 3 ? 75 : 62) * baseDifficultyModifier)));
  let sitScore = Math.min(94, Math.max(52, Math.round((starKeywordsCount >= 5 ? 84 : starKeywordsCount >= 2 ? 74 : 60) * baseDifficultyModifier)));

  const overall = Math.round((techScore * 0.45) + (sitScore * 0.3) + (commScore * 0.25));

  return {
    overallScore: Math.min(98, Math.max(50, overall)),
    technicalScore: techScore,
    situationalScore: sitScore,
    communicationScore: commScore,
    technicalFeedback: techKeywordsCount >= 4
      ? 'Demonstrated sound comprehension of core principles and effectively related theory to practical project decisions.'
      : 'Solid foundational awareness, but recommend elaborating more on trade-offs, complexity, and internal mechanisms.',
    situationalFeedback: starKeywordsCount >= 3
      ? 'Strong use of structured storytelling: clearly articulated the context, your specific contributions, and the final outcome.'
      : 'Good situational instincts; try structuring your behavioral responses using the STAR method (Situation, Task, Action, Result) for maximum impact.',
    communicationFeedback: avgWordsPerAnswer >= 25
      ? 'Clear, well-paced communication with good confidence and thoughtful structure.'
      : 'Communicated clearly, though expanding your points with 1-2 concrete examples will leave a stronger impression.',
    strengths: [
      'Articulated background and technical interests clearly and professionally.',
      'Demonstrated high coachability, self-awareness, and readiness for campus drives.',
      'Maintained consistent focus and positive engagement across the conversation.',
    ],
    improvements: [
      'Cite quantifiable metrics or concrete project results when answering situational questions.',
      'Anticipate follow-up probing by explicitly stating trade-offs for technical design decisions.',
    ],
  };
}

// ─── Main Component: Rebuilt AI Mock Interview Experience ─────────────────────
export function InterviewSimulation({ companies = [], interviewId = '', onSelectInterview }) {
  // Screen state: 'start' | 'live' | 'end'
  const [screen, setScreen] = useState('start');

  // Configuration options
  const [difficulty, setDifficulty] = useState('medium'); // 'easy' | 'medium' | 'hard'
  const [focusArea, setFocusArea] = useState('Software Engineering & Full Stack');
  const [voiceEnabled, setVoiceEnabled] = useState(true);

  // Live interview state
  const [stageIndex, setStageIndex] = useState(0); // 0 to 4 (5 rounds)
  const [messages, setMessages] = useState([]); // [{ id, sender: 'ai'|'user', text, time, questionAsked }]
  const [inputText, setInputText] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isAiThinking, setIsAiThinking] = useState(false);
  const [timerSeconds, setTimerSeconds] = useState(0);
  const [interimSpeech, setInterimSpeech] = useState('');
  const [micError, setMicError] = useState('');
  const [confirmEndModal, setConfirmEndModal] = useState(false);

  // Evaluation results state
  const [evaluation, setEvaluation] = useState(null);
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [copiedReport, setCopiedReport] = useState(false);
  const [expandedExchange, setExpandedExchange] = useState(null);

  // Audio / Speech Recognition Refs
  const recognitionRef = useRef(null);
  const timerRef = useRef(null);
  const messagesEndRef = useRef(null);
  const synthRef = useRef(typeof window !== 'undefined' ? window.speechSynthesis : null);

  // Auto-scroll chat to bottom
  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, isAiThinking, interimSpeech, scrollToBottom]);

  // Session timer
  useEffect(() => {
    if (screen === 'live') {
      timerRef.current = setInterval(() => {
        setTimerSeconds((prev) => prev + 1);
      }, 1000);
    } else {
      clearInterval(timerRef.current);
    }
    return () => clearInterval(timerRef.current);
  }, [screen]);

  // Clean up speech synthesis & recognition on unmount
  useEffect(() => {
    return () => {
      synthRef.current?.cancel();
      if (recognitionRef.current) {
        recognitionRef.current.abort();
      }
      clearInterval(timerRef.current);
    };
  }, []);

  // ─── Browser Text-To-Speech (AI speaks to student) ──────────────────────────
  const speakText = useCallback(
    (text) => {
      if (!voiceEnabled || !synthRef.current) return;
      synthRef.current.cancel();

      // Clean markdown asterisks or special characters for smooth voice synthesis
      const clean = text.replace(/[*#_`]/g, '').trim();
      const utterance = new SpeechSynthesisUtterance(clean);
      utterance.rate = 1.0;
      utterance.pitch = 1.0;
      utterance.lang = 'en-US';

      // Pick best natural voice if available
      const voices = synthRef.current.getVoices?.() || [];
      const naturalVoice = voices.find(
        (v) => (v.name.includes('Natural') || v.name.includes('Google') || v.name.includes('Samantha') || v.name.includes('Alex')) && v.lang.startsWith('en')
      ) || voices.find((v) => v.lang.startsWith('en'));
      if (naturalVoice) utterance.voice = naturalVoice;

      utterance.onstart = () => setIsSpeaking(true);
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => setIsSpeaking(false);

      synthRef.current.speak(utterance);
    },
    [voiceEnabled]
  );

  // ─── Browser Speech Recognition (Student speaks to AI) ──────────────────────
  const toggleRecording = useCallback(() => {
    if (isRecording) {
      recognitionRef.current?.stop();
      setIsRecording(false);
      return;
    }

    setMicError('');
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setMicError('Speech recognition is not supported in this browser. Please type your answer in the box below.');
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = 'en-US';

      recognition.onstart = () => {
        setIsRecording(true);
        setMicError('');
      };

      recognition.onresult = (event) => {
        let interim = '';
        let final = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const transcript = event.results[i][0].transcript;
          if (event.results[i].isFinal) {
            final += transcript + ' ';
          } else {
            interim += transcript;
          }
        }
        setInterimSpeech(interim);
        if (final) {
          setInputText((prev) => (prev ? prev.trim() + ' ' + final.trim() : final.trim()));
          setInterimSpeech('');
        }
      };

      recognition.onerror = (event) => {
        if (event.error === 'not-allowed') {
          setMicError('Microphone permission was denied. Please allow microphone access in your browser settings or type your answer.');
        } else if (event.error !== 'no-speech') {
          setMicError(`Audio input error: ${event.error}. You can also type your response below.`);
        }
        setIsRecording(false);
      };

      recognition.onend = () => {
        setIsRecording(false);
        setInterimSpeech('');
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch (err) {
      setMicError('Unable to activate microphone. Please type your answer below.');
      setIsRecording(false);
    }
  }, [isRecording]);

  // ─── Start Interview Action ────────────────────────────────────────────────
  const handleStartInterview = () => {
    setMessages([]);
    setStageIndex(0);
    setTimerSeconds(0);
    setEvaluation(null);
    setInputText('');
    setMicError('');
    setScreen('live');

    // Initial question from AI interviewer
    const firstQuestions = STAGE_QUESTIONS[difficulty] || STAGE_QUESTIONS.medium;
    const initialQuestion = firstQuestions[0];

    const initialMsg = {
      id: 'msg-' + Date.now(),
      sender: 'ai',
      text: initialQuestion,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages([initialMsg]);
    setTimeout(() => {
      speakText(initialQuestion);
    }, 400);
  };

  // ─── Submit Student Response ───────────────────────────────────────────────
  const handleSendMessage = async () => {
    const trimmed = (inputText + (interimSpeech ? ' ' + interimSpeech : '')).trim();
    if (!trimmed || isAiThinking) return;

    if (isRecording) {
      recognitionRef.current?.stop();
      setIsRecording(false);
    }
    synthRef.current?.cancel();

    // Get current question asked by AI
    const lastAiMsg = [...messages].reverse().find((m) => m.sender === 'ai');
    const currentQText = lastAiMsg ? lastAiMsg.text : 'Introductory question';

    const userMsg = {
      id: 'user-' + Date.now(),
      sender: 'user',
      text: trimmed,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      questionAsked: currentQText,
    };

    const nextMessages = [...messages, userMsg];
    setMessages(nextMessages);
    setInputText('');
    setInterimSpeech('');
    setIsAiThinking(true);

    const nextStage = stageIndex + 1;

    // Check if interview is completed (all 5 stages answered)
    if (nextStage >= INTERVIEW_STAGES.length) {
      setIsAiThinking(false);
      await finishInterview(nextMessages);
      return;
    }

    // Call AI Interviewer to formulate dynamic response & next question
    try {
      const aiReply = await fetchAIInterviewResponse({
        history: nextMessages,
        studentAnswer: trimmed,
        difficulty,
        stageIndex,
        focusArea,
      });

      const aiMsg = {
        id: 'ai-' + Date.now(),
        sender: 'ai',
        text: aiReply,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      setMessages((prev) => [...prev, aiMsg]);
      setStageIndex(nextStage);
      setIsAiThinking(false);

      speakText(aiReply);
    } catch (_err) {
      setIsAiThinking(false);
      const fallbackReply = generateLocalAIResponse(trimmed, difficulty, stageIndex);
      const aiMsg = {
        id: 'ai-' + Date.now(),
        sender: 'ai',
        text: fallbackReply,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, aiMsg]);
      setStageIndex(nextStage);
      speakText(fallbackReply);
    }
  };

  // ─── Finish & Evaluate Interview ───────────────────────────────────────────
  const finishInterview = async (finalMessages = messages) => {
    synthRef.current?.cancel();
    if (isRecording) recognitionRef.current?.stop();
    setScreen('end');
    setIsEvaluating(true);

    try {
      const evalResult = await generateAIEvaluation({
        conversationHistory: finalMessages,
        difficulty,
        focusArea,
      });
      setEvaluation(evalResult);
    } catch (_err) {
      setEvaluation(generateLocalEvaluation(finalMessages, difficulty));
    } finally {
      setIsEvaluating(false);
    }
  };

  // Format timer seconds into mm:ss
  const formatTimer = (secs) => {
    const mins = Math.floor(secs / 60);
    const remainder = secs % 60;
    return `${String(mins).padStart(2, '0')}:${String(remainder).padStart(2, '0')}`;
  };

  // Copy evaluation report to clipboard
  const handleCopyReport = () => {
    if (!evaluation) return;
    const reportText = `PLACEMENTPATH AI MOCK INTERVIEW EVALUATION
=================================================
Difficulty: ${difficulty.toUpperCase()} | Focus: ${focusArea}
Duration: ${formatTimer(timerSeconds)}
Overall Performance: ${evaluation.overallScore}/100

SCORE BREAKDOWN:
- Technical Competence: ${evaluation.technicalScore}/100
  Feedback: ${evaluation.technicalFeedback}

- Situational & Behavioral: ${evaluation.situationalScore}/100
  Feedback: ${evaluation.situationalFeedback}

- Communication & Delivery: ${evaluation.communicationScore}/100
  Feedback: ${evaluation.communicationFeedback}

KEY STRENGTHS:
${(evaluation.strengths || []).map((s) => '• ' + s).join('\n')}

AREAS FOR IMPROVEMENT:
${(evaluation.improvements || []).map((i) => '• ' + i).join('\n')}
=================================================`;

    navigator.clipboard?.writeText(reportText);
    setCopiedReport(true);
    setTimeout(() => setCopiedReport(false), 3000);
  };

  // ═══════════════════════════════════════════════════════════════════════════
  // SCREEN 1: START & CONFIGURATION SCREEN
  // ═══════════════════════════════════════════════════════════════════════════
  if (screen === 'start') {
    return (
      <div style={{ maxWidth: '960px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        {/* Banner */}
        <section
          className="hero"
          style={{
            minHeight: '220px',
            padding: '2rem 2.25rem',
            borderRadius: '16px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '1.5rem',
          }}
        >
          <div style={{ maxWidth: '580px' }}>
            <span className="hero-pill" style={{ marginBottom: '0.75rem' }}>
              <Sparkles size={14} /> AI-POWERED INTERVIEW SIMULATOR
            </span>
            <h2 style={{ margin: '0.5rem 0', fontSize: '1.85rem', fontWeight: 800, letterSpacing: '-0.5px' }}>
              Practice Technical & HR Interviews Aloud
            </h2>
            <p style={{ margin: 0, opacity: 0.95, fontSize: '0.95rem', lineHeight: 1.6 }}>
              Speak naturally with Alex, our intelligent technical interviewer. Get real-time audio questions, practice voice or typed responses, and receive multi-dimensional performance feedback.
            </p>
          </div>

          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              background: 'rgba(255,255,255,0.12)',
              border: '1px solid rgba(255,255,255,0.25)',
              padding: '1.25rem 1.75rem',
              borderRadius: '14px',
              backdropFilter: 'blur(8px)',
              textAlign: 'center',
            }}
          >
            <div style={{ width: '48px', height: '48px', borderRadius: '50%', background: '#fff', color: '#6840b2', display: 'grid', placeItems: 'center', marginBottom: '0.5rem' }}>
              <Mic size={24} />
            </div>
            <b style={{ fontSize: '1rem', color: '#fff' }}>Interactive Voice & Chat</b>
            <small style={{ color: 'rgba(255,255,255,0.85)', fontSize: '0.75rem', marginTop: '2px' }}>
              Web Speech API + Free AI Engine
            </small>
          </div>
        </section>

        {/* Configuration Panel */}
        <div className="panel" style={{ padding: '2rem', borderRadius: '14px' }}>
          <div className="section-head" style={{ marginBottom: '1.5rem' }}>
            <div>
              <h3 className="card-title">Configure Your Mock Round</h3>
              <p>Customize the difficulty, technical domain, and voice settings to match your upcoming placement drives.</p>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            {/* 1. Difficulty Selector */}
            <div>
              <label style={{ display: 'block', fontWeight: 600, fontSize: '0.9rem', marginBottom: '0.5rem', color: 'var(--ink)' }}>
                Target Difficulty Level
              </label>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '0.85rem' }}>
                {[
                  {
                    id: 'easy',
                    title: 'Easy (Intern / Entry)',
                    desc: 'Foundational CS, standard OOP & basic DSA, core self-introduction & motivation.',
                    badge: 'Beginner Friendly',
                    color: 'var(--good, #10b981)',
                  },
                  {
                    id: 'medium',
                    title: 'Medium (Associate Engineer)',
                    desc: 'Algorithm trade-offs, database optimization, REST APIs, situational STAR teamwork.',
                    badge: 'Recommended',
                    color: 'var(--accent, #6840b2)',
                  },
                  {
                    id: 'hard',
                    title: 'Hard (Senior / Specialist)',
                    desc: 'Distributed systems, concurrency bottlenecks, high-stakes trade-offs & crisis handling.',
                    badge: 'Challenging',
                    color: '#e11d48',
                  },
                ].map((item) => {
                  const isSelected = difficulty === item.id;
                  return (
                    <div
                      key={item.id}
                      onClick={() => setDifficulty(item.id)}
                      style={{
                        padding: '1.15rem',
                        borderRadius: '10px',
                        cursor: 'pointer',
                        border: isSelected ? '2px solid var(--accent)' : '1px solid var(--line)',
                        background: isSelected ? 'var(--surface-soft)' : 'var(--surface)',
                        transition: 'all 0.15s ease',
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
                        <b style={{ fontSize: '0.95rem', color: isSelected ? 'var(--accent)' : 'var(--ink)' }}>
                          {item.title}
                        </b>
                        <span className="badge" style={{ fontSize: '0.7rem' }}>
                          {item.badge}
                        </span>
                      </div>
                      <p style={{ fontSize: '0.825rem', margin: 0, color: 'var(--muted)', lineHeight: 1.5 }}>
                        {item.desc}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* 2. Target Technical Role / Domain */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem' }}>
              <div>
                <label style={{ display: 'block', fontWeight: 600, fontSize: '0.9rem', marginBottom: '0.5rem', color: 'var(--ink)' }}>
                  Technical Focus Area
                </label>
                <select
                  value={focusArea}
                  onChange={(e) => setFocusArea(e.target.value)}
                  style={{ width: '100%', borderRadius: '8px', padding: '0.65rem 0.85rem' }}
                >
                  <option value="Software Engineering & Full Stack">Software Engineering & Full Stack</option>
                  <option value="Frontend & Web Technologies">Frontend (React, JavaScript, Web UI)</option>
                  <option value="Backend, Cloud & Databases">Backend, Cloud & Databases (Java/Python, SQL)</option>
                  <option value="Data Structures & Algorithms">Data Structures & Core CS Fundamentals</option>
                  <option value="General Technical HR & Behavioral">General Technical HR & Campus Placement</option>
                </select>
              </div>

              {/* 3. Audio / Voice Preference */}
              <div>
                <label style={{ display: 'block', fontWeight: 600, fontSize: '0.9rem', marginBottom: '0.5rem', color: 'var(--ink)' }}>
                  Interviewer Speech Output
                </label>
                <button
                  type="button"
                  className={voiceEnabled ? 'primary' : 'outline'}
                  onClick={() => setVoiceEnabled(!voiceEnabled)}
                  style={{ width: '100%', justifyContent: 'center', minHeight: '44px', borderRadius: '8px' }}
                >
                  {voiceEnabled ? <Volume2 size={18} /> : <VolumeX size={18} />}
                  <span>{voiceEnabled ? 'Interviewer Speaks Aloud (Enabled)' : 'Muted (Text Chat Only)'}</span>
                </button>
              </div>
            </div>

            {/* 4. Stages Walkthrough */}
            <div style={{ background: 'var(--surface-soft)', padding: '1.25rem', borderRadius: '10px', border: '1px solid var(--line)' }}>
              <b style={{ fontSize: '0.85rem', color: 'var(--ink)', display: 'block', marginBottom: '0.75rem' }}>
                Structured 5-Stage Placement Interview Flow:
              </b>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '0.75rem' }}>
                {INTERVIEW_STAGES.map((stg, i) => {
                  const Icon = stg.icon;
                  return (
                    <div key={stg.id} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.825rem', color: 'var(--ink)' }}>
                      <span style={{ width: '24px', height: '24px', borderRadius: '50%', background: 'var(--surface)', display: 'grid', placeItems: 'center', fontWeight: 700, fontSize: '0.75rem', color: 'var(--accent)', border: '1px solid var(--line)' }}>
                        {i + 1}
                      </span>
                      <span>{stg.name}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Start Button */}
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '0.5rem' }}>
              <button
                className="primary"
                onClick={handleStartInterview}
                style={{ padding: '0.85rem 2rem', fontSize: '1rem', fontWeight: 700, borderRadius: '9px', minHeight: '48px' }}
              >
                <Play size={18} /> Begin Mock Interview
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // SCREEN 2: LIVE INTERVIEW CONVERSATION SCREEN
  // ═══════════════════════════════════════════════════════════════════════════
  if (screen === 'live') {
    const currentStageObj = INTERVIEW_STAGES[stageIndex] || INTERVIEW_STAGES[0];
    const progressPercent = Math.min(100, Math.round(((stageIndex + 1) / INTERVIEW_STAGES.length) * 100));

    return (
      <div style={{ maxWidth: '980px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {/* Top Control Bar */}
        <div
          className="panel"
          style={{
            padding: '1rem 1.5rem',
            borderRadius: '12px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '1rem',
            margin: 0,
          }}
        >
          {/* Interviewer Persona & Status */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
            <div
              style={{
                width: '44px',
                height: '44px',
                borderRadius: '50%',
                background: isSpeaking ? 'var(--accent)' : 'var(--surface-soft)',
                color: isSpeaking ? '#fff' : 'var(--accent)',
                display: 'grid',
                placeItems: 'center',
                boxShadow: isSpeaking ? '0 0 0 4px rgba(104, 64, 178, 0.25)' : 'none',
                transition: 'all 0.2s ease',
              }}
            >
              <Bot size={24} />
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <b style={{ fontSize: '0.95rem', color: 'var(--ink)' }}>Alex · Technical HR Interviewer</b>
                <span className={`badge ${isSpeaking ? 'green' : isRecording ? 'rose' : ''}`} style={{ fontSize: '0.7rem' }}>
                  {isSpeaking ? 'Speaking…' : isRecording ? 'Listening to you…' : isAiThinking ? 'Evaluating…' : 'Ready'}
                </span>
              </div>
              <small style={{ color: 'var(--muted)', fontSize: '0.75rem' }}>
                Difficulty: <span style={{ textTransform: 'capitalize', fontWeight: 600 }}>{difficulty}</span> · Focus: {focusArea}
              </small>
            </div>
          </div>

          {/* Session Progress & Controls */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div style={{ textAlign: 'right' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.85rem', fontWeight: 600, color: 'var(--ink)' }}>
                <Clock size={15} color="var(--accent)" />
                {formatTimer(timerSeconds)}
              </div>
              <small style={{ color: 'var(--muted)', fontSize: '0.75rem' }}>
                Stage {stageIndex + 1} of {INTERVIEW_STAGES.length}
              </small>
            </div>

            {/* Audio Toggle */}
            <button
              className="icon-btn"
              onClick={() => {
                setVoiceEnabled(!voiceEnabled);
                if (voiceEnabled) synthRef.current?.cancel();
              }}
              title={voiceEnabled ? 'Mute Interviewer Voice' : 'Unmute Interviewer Voice'}
              aria-label={voiceEnabled ? 'Mute Interviewer Voice' : 'Unmute Interviewer Voice'}
            >
              {voiceEnabled ? <Volume2 size={18} /> : <VolumeX size={18} />}
            </button>

            {/* End Early Button */}
            <button
              className="outline"
              onClick={() => setConfirmEndModal(true)}
              style={{ fontSize: '0.8rem', padding: '0.4rem 0.85rem', minHeight: '36px' }}
            >
              End Interview
            </button>
          </div>
        </div>

        {/* Stage Progress Bar */}
        <div style={{ background: 'var(--surface-soft)', borderRadius: '6px', height: '6px', overflow: 'hidden' }}>
          <div
            style={{
              width: `${progressPercent}%`,
              background: 'var(--accent)',
              height: '100%',
              transition: 'width 0.3s ease',
            }}
          />
        </div>

        {/* Live Conversation Chat Log */}
        <div
          className="chat-log"
          style={{
            height: '460px',
            background: 'var(--surface)',
            border: '1px solid var(--line)',
            borderRadius: '14px',
            padding: '1.25rem',
            overflowY: 'auto',
            display: 'flex',
            flexDirection: 'column',
            gap: '1rem',
          }}
        >
          {messages.map((msg) => {
            const isUser = msg.sender === 'user';
            return (
              <div
                key={msg.id}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignSelf: isUser ? 'flex-end' : 'flex-start',
                  maxWidth: '82%',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.4rem',
                    marginBottom: '0.25rem',
                    alignSelf: isUser ? 'flex-end' : 'flex-start',
                  }}
                >
                  <small style={{ fontSize: '0.7rem', color: 'var(--muted)', fontWeight: 600 }}>
                    {isUser ? 'You' : 'Alex (Interviewer)'} · {msg.time}
                  </small>
                  {!isUser && voiceEnabled && (
                    <button
                      className="icon-btn"
                      onClick={() => speakText(msg.text)}
                      title="Replay question audio"
                      style={{ padding: '2px', minWidth: '24px', minHeight: '24px' }}
                    >
                      <Volume2 size={13} />
                    </button>
                  )}
                </div>

                <div
                  style={{
                    padding: '0.85rem 1.15rem',
                    borderRadius: isUser ? '14px 14px 2px 14px' : '14px 14px 14px 2px',
                    background: isUser ? 'var(--accent)' : 'var(--surface-soft)',
                    color: isUser ? '#fff' : 'var(--ink)',
                    fontSize: '0.925rem',
                    lineHeight: 1.6,
                    border: isUser ? 'none' : '1px solid var(--line)',
                    whiteSpace: 'pre-line',
                  }}
                >
                  {msg.text}
                </div>
              </div>
            );
          })}

          {/* AI Thinking / Evaluating indicator */}
          {isAiThinking && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', alignSelf: 'flex-start', color: 'var(--muted)' }}>
              <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--accent)', animation: 'pulse 1s infinite' }} />
              <small style={{ fontSize: '0.8rem' }}>Alex is listening and preparing the next question…</small>
            </div>
          )}

          {/* Live speech transcription bubble while recording */}
          {isRecording && interimSpeech && (
            <div
              style={{
                alignSelf: 'flex-end',
                maxWidth: '82%',
                padding: '0.75rem 1rem',
                borderRadius: '12px',
                background: 'rgba(104, 64, 178, 0.12)',
                border: '1px dashed var(--accent)',
                color: 'var(--ink)',
                fontSize: '0.875rem',
                fontStyle: 'italic',
              }}
            >
              🎙 {interimSpeech}…
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Microphone Error Alert */}
        {micError && (
          <div
            className="error"
            style={{
              padding: '0.75rem 1rem',
              borderRadius: '8px',
              fontSize: '0.85rem',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              margin: 0,
            }}
          >
            <AlertCircle size={16} />
            <span>{micError}</span>
          </div>
        )}

        {/* Input & Voice Controls Dock */}
        <div
          className="panel"
          style={{
            padding: '1rem',
            borderRadius: '14px',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.75rem',
            margin: 0,
          }}
        >
          <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-end' }}>
            {/* Big Voice Speaking Button */}
            <button
              type="button"
              onClick={toggleRecording}
              style={{
                width: '52px',
                height: '52px',
                borderRadius: '50%',
                flexShrink: 0,
                display: 'grid',
                placeItems: 'center',
                background: isRecording ? '#e11d48' : 'var(--surface-soft)',
                color: isRecording ? '#fff' : 'var(--accent)',
                border: isRecording ? '2px solid #e11d48' : '1px solid var(--line)',
                boxShadow: isRecording ? '0 0 0 6px rgba(225, 29, 72, 0.25)' : 'none',
                transition: 'all 0.2s ease',
              }}
              title={isRecording ? 'Stop speaking & review answer' : 'Click to speak your answer with microphone'}
              aria-label={isRecording ? 'Stop microphone recording' : 'Start microphone recording'}
            >
              {isRecording ? <Square size={20} /> : <Mic size={22} />}
            </button>

            {/* Textarea for Typed or Voice-transcribed response */}
            <div style={{ flex: 1, position: 'relative' }}>
              <textarea
                rows={2}
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSendMessage();
                  }
                }}
                placeholder={
                  isRecording
                    ? 'Listening to your voice... Speak clearly into your mic.'
                    : 'Speak using the microphone, or type your answer here (Press Enter to send)...'
                }
                style={{
                  width: '100%',
                  borderRadius: '10px',
                  padding: '0.75rem 1rem',
                  fontSize: '0.925rem',
                  minHeight: '52px',
                  maxHeight: '130px',
                  resize: 'none',
                  margin: 0,
                }}
              />
            </div>

            {/* Send Answer Button */}
            <button
              className="primary"
              disabled={(!inputText.trim() && !interimSpeech.trim()) || isAiThinking}
              onClick={handleSendMessage}
              style={{
                height: '52px',
                padding: '0 1.25rem',
                borderRadius: '10px',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.4rem',
                fontSize: '0.9rem',
                flexShrink: 0,
              }}
            >
              <Send size={16} />
              <span>Send Answer</span>
            </button>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.75rem', color: 'var(--muted)', padding: '0 0.25rem' }}>
            <span>
              {isRecording
                ? '🔴 Recording voice transcript... Click square button when finished speaking.'
                : '💡 Tip: You can speak your answer first, refine the text if needed, and click Send.'}
            </span>
            <span>{inputText.length} characters</span>
          </div>
        </div>

        {/* End Interview Confirmation Modal */}
        {confirmEndModal && (
          <div
            style={{
              position: 'fixed',
              inset: 0,
              background: 'rgba(0,0,0,0.5)',
              zIndex: 9999,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '1rem',
            }}
          >
            <div className="panel" style={{ width: '100%', maxWidth: '440px', padding: '1.75rem', borderRadius: '14px', textAlign: 'center' }}>
              <h3 style={{ margin: '0 0 0.5rem', color: 'var(--ink)' }}>End Interview Early?</h3>
              <p style={{ color: 'var(--muted)', fontSize: '0.9rem', marginBottom: '1.5rem' }}>
                You've completed {stageIndex} of {INTERVIEW_STAGES.length} rounds. Do you want to evaluate your answers so far, or abandon this session?
              </p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                <button
                  className="primary"
                  onClick={() => {
                    setConfirmEndModal(false);
                    finishInterview();
                  }}
                  style={{ width: '100%', justifyContent: 'center' }}
                >
                  Evaluate Responses & View Report
                </button>
                <button
                  className="outline"
                  onClick={() => {
                    setConfirmEndModal(false);
                    setScreen('start');
                  }}
                  style={{ width: '100%', justifyContent: 'center' }}
                >
                  Abandon & Return to Start
                </button>
                <button
                  className="text-btn"
                  onClick={() => setConfirmEndModal(false)}
                  style={{ width: '100%', textAlign: 'center', justifyContent: 'center' }}
                >
                  Continue Interview
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // SCREEN 3: POST-INTERVIEW EVALUATION & FEEDBACK SCREEN
  // ═══════════════════════════════════════════════════════════════════════════
  if (screen === 'end') {
    if (isEvaluating || !evaluation) {
      return (
        <div style={{ maxWidth: '600px', margin: '4rem auto', textAlign: 'center' }}>
          <div className="panel" style={{ padding: '3rem 2rem', borderRadius: '16px' }}>
            <div style={{ width: '56px', height: '56px', borderRadius: '50%', background: 'var(--surface-soft)', color: 'var(--accent)', display: 'grid', placeItems: 'center', margin: '0 auto 1.25rem' }}>
              <Sparkles size={28} className="spin" />
            </div>
            <h3 style={{ margin: '0 0 0.5rem', color: 'var(--ink)' }}>Analyzing Interview Performance</h3>
            <p style={{ color: 'var(--muted)', fontSize: '0.925rem' }}>
              Alex is evaluating your technical depth, situational reasoning, and communication clarity against campus placement standards…
            </p>
          </div>
        </div>
      );
    }

    const {
      overallScore,
      technicalScore,
      situationalScore,
      communicationScore,
      technicalFeedback,
      situationalFeedback,
      communicationFeedback,
      strengths = [],
      improvements = [],
    } = evaluation;

    const userExchanges = messages
      .filter((m) => m.sender === 'user')
      .map((m, idx) => ({
        index: idx + 1,
        question: m.questionAsked || `Round Question #${idx + 1}`,
        answer: m.text,
      }));

    return (
      <div style={{ maxWidth: '980px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        {/* Top Result Banner */}
        <div
          className="hero"
          style={{
            padding: '2rem 2.25rem',
            borderRadius: '16px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '1.5rem',
          }}
        >
          <div>
            <span className="hero-pill" style={{ marginBottom: '0.75rem' }}>
              <Award size={14} /> MOCK ROUND EVALUATION COMPLETE
            </span>
            <h2 style={{ margin: '0.5rem 0', fontSize: '1.85rem', fontWeight: 800 }}>
              {overallScore >= 80 ? 'Excellent Interview Readiness!' : overallScore >= 65 ? 'Solid Performance with Clear Growth Paths' : 'Good Practice Round · Keep Honing Your Technique'}
            </h2>
            <p style={{ margin: 0, opacity: 0.95, fontSize: '0.925rem' }}>
              Completed in {formatTimer(timerSeconds)} · Difficulty: <strong style={{ textTransform: 'capitalize' }}>{difficulty}</strong> · Focus: {focusArea}
            </p>
          </div>

          {/* Overall Score Dial */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              background: 'rgba(255,255,255,0.15)',
              border: '1px solid rgba(255,255,255,0.3)',
              padding: '1.25rem 2rem',
              borderRadius: '16px',
              backdropFilter: 'blur(10px)',
            }}
          >
            <span style={{ fontSize: '2.5rem', fontWeight: 900, color: '#fff', lineHeight: 1 }}>
              {overallScore}
              <span style={{ fontSize: '1.25rem', opacity: 0.8 }}>/100</span>
            </span>
            <span style={{ fontSize: '0.75rem', letterSpacing: '1px', textTransform: 'uppercase', marginTop: '0.35rem', color: 'rgba(255,255,255,0.9)' }}>
              Readiness Score
            </span>
          </div>
        </div>

        {/* 3 Core Competency Cards */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.25rem' }}>
          {/* 1. Technical Competence */}
          <div className="panel" style={{ padding: '1.5rem', borderRadius: '12px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
              <span style={{ fontWeight: 700, fontSize: '0.95rem', color: 'var(--ink)' }}>Technical Competence</span>
              <span className="badge" style={{ fontSize: '0.8rem', fontWeight: 700 }}>{technicalScore}%</span>
            </div>
            <div style={{ background: 'var(--surface-soft)', height: '6px', borderRadius: '4px', overflow: 'hidden', marginBottom: '0.85rem' }}>
              <div style={{ width: `${technicalScore}%`, background: 'var(--accent)', height: '100%' }} />
            </div>
            <p style={{ fontSize: '0.85rem', color: 'var(--muted)', margin: 0, lineHeight: 1.55 }}>
              {technicalFeedback}
            </p>
          </div>

          {/* 2. Situational & Behavioral */}
          <div className="panel" style={{ padding: '1.5rem', borderRadius: '12px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
              <span style={{ fontWeight: 700, fontSize: '0.95rem', color: 'var(--ink)' }}>Situational & Teamwork</span>
              <span className="badge" style={{ fontSize: '0.8rem', fontWeight: 700 }}>{situationalScore}%</span>
            </div>
            <div style={{ background: 'var(--surface-soft)', height: '6px', borderRadius: '4px', overflow: 'hidden', marginBottom: '0.85rem' }}>
              <div style={{ width: `${situationalScore}%`, background: 'var(--good, #10b981)', height: '100%' }} />
            </div>
            <p style={{ fontSize: '0.85rem', color: 'var(--muted)', margin: 0, lineHeight: 1.55 }}>
              {situationalFeedback}
            </p>
          </div>

          {/* 3. Communication & Delivery */}
          <div className="panel" style={{ padding: '1.5rem', borderRadius: '12px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
              <span style={{ fontWeight: 700, fontSize: '0.95rem', color: 'var(--ink)' }}>Communication & Delivery</span>
              <span className="badge" style={{ fontSize: '0.8rem', fontWeight: 700 }}>{communicationScore}%</span>
            </div>
            <div style={{ background: 'var(--surface-soft)', height: '6px', borderRadius: '4px', overflow: 'hidden', marginBottom: '0.85rem' }}>
              <div style={{ width: `${communicationScore}%`, background: '#3b82f6', height: '100%' }} />
            </div>
            <p style={{ fontSize: '0.85rem', color: 'var(--muted)', margin: 0, lineHeight: 1.55 }}>
              {communicationFeedback}
            </p>
          </div>
        </div>

        {/* Strengths and Growth Areas */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem' }}>
          {/* Key Strengths */}
          <div className="panel" style={{ padding: '1.5rem', borderRadius: '12px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem', color: 'var(--good, #10b981)' }}>
              <CheckCircle2 size={18} />
              <b style={{ fontSize: '0.95rem', color: 'var(--ink)' }}>Observed Strengths</b>
            </div>
            <ul style={{ margin: 0, paddingLeft: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
              {strengths.map((str, idx) => (
                <li key={idx} style={{ fontSize: '0.875rem', color: 'var(--ink)', lineHeight: 1.5 }}>
                  {str}
                </li>
              ))}
            </ul>
          </div>

          {/* Priority Growth Areas */}
          <div className="panel" style={{ padding: '1.5rem', borderRadius: '12px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem', color: 'var(--accent)' }}>
              <TrendingUp size={18} />
              <b style={{ fontSize: '0.95rem', color: 'var(--ink)' }}>Priority Growth Opportunities</b>
            </div>
            <ul style={{ margin: 0, paddingLeft: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
              {improvements.map((imp, idx) => (
                <li key={idx} style={{ fontSize: '0.875rem', color: 'var(--ink)', lineHeight: 1.5 }}>
                  {imp}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Question-By-Question Transcript & Review */}
        <div className="panel" style={{ padding: '1.5rem', borderRadius: '12px' }}>
          <h3 className="card-title" style={{ marginBottom: '1rem' }}>
            Exchange Transcript & Responses ({userExchanges.length} Question{userExchanges.length !== 1 ? 's' : ''})
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {userExchanges.map((item) => {
              const isExpanded = expandedExchange === item.index;
              return (
                <div
                  key={item.index}
                  style={{
                    border: '1px solid var(--line)',
                    borderRadius: '8px',
                    background: 'var(--surface-soft)',
                    overflow: 'hidden',
                  }}
                >
                  <div
                    onClick={() => setExpandedExchange(isExpanded ? null : item.index)}
                    style={{
                      padding: '0.85rem 1rem',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      cursor: 'pointer',
                    }}
                  >
                    <b style={{ fontSize: '0.875rem', color: 'var(--ink)' }}>
                      Round {item.index}: {item.question}
                    </b>
                    {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                  </div>

                  {isExpanded && (
                    <div style={{ padding: '1rem', borderTop: '1px solid var(--line)', background: 'var(--surface)' }}>
                      <label style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--muted)', display: 'block', marginBottom: '0.35rem' }}>
                        Your Answer:
                      </label>
                      <p style={{ fontSize: '0.875rem', color: 'var(--ink)', whiteSpace: 'pre-line', margin: 0, lineHeight: 1.6 }}>
                        {item.answer}
                      </p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Action Buttons: Restart or Copy */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
          <button
            className="outline"
            onClick={handleCopyReport}
            style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', minHeight: '44px' }}
          >
            {copiedReport ? <Check size={16} color="var(--good)" /> : <Copy size={16} />}
            <span>{copiedReport ? 'Report Copied to Clipboard!' : 'Copy Evaluation Report'}</span>
          </button>

          <button
            className="primary"
            onClick={() => setScreen('start')}
            style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', padding: '0.75rem 1.75rem', minHeight: '44px', fontWeight: 700 }}
          >
            <RotateCcw size={16} /> Start Another Mock Interview
          </button>
        </div>
      </div>
    );
  }

  return null;
}
