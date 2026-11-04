// Explainable, personalized placement preparation guidance.
// Focuses on skills the student does not yet have, prioritized from foundational to advanced.

export const PLACEMENT_TRACKS = [
  {
    id: 'dsa',
    name: 'DSA',
    foundationRank: 1, // Foundational: coding & algorithmic thinking
    terms: ['DSA', 'data structures', 'algorithms', 'arrays', 'binary search', 'linked list', 'dynamic programming', 'trees', 'graphs', 'stack', 'queue', 'recursion', 'sorting', 'two pointers', 'sliding window'],
    defaultLearn: 'Start with arrays and strings, then hashing, binary search and time complexity.',
    proof: 'Add a project or problem-solving example that explains your approach and complexity.'
  },
  {
    id: 'sql',
    name: 'SQL & databases',
    foundationRank: 2, // Foundational: relational data & queries
    terms: ['SQL', 'MySQL', 'PostgreSQL', 'SQLite', 'DBMS', 'database management', 'relational database', 'database', 'queries', 'joins', 'schema design', 'normalization'],
    defaultLearn: 'Learn SELECT, filtering, joins, GROUP BY and database keys; write queries on sample tables.',
    proof: 'Describe a database project and the queries or tables you designed.'
  },
  {
    id: 'oops',
    name: 'Object-oriented programming',
    foundationRank: 3, // Core engineering: software modularity & patterns
    terms: ['OOP', 'OOPs', 'object-oriented', 'object oriented', 'inheritance', 'polymorphism', 'encapsulation', 'abstraction', 'classes', 'interfaces', 'design patterns', 'SOLID'],
    defaultLearn: 'Learn classes, objects, inheritance, encapsulation and polymorphism with small examples.',
    proof: 'Explain where you used classes or interfaces in a project.'
  },
  {
    id: 'os',
    name: 'Operating systems',
    foundationRank: 4, // Systems: concurrency, processes, memory
    terms: ['operating system', 'operating systems', 'OS', 'process scheduling', 'virtual memory', 'deadlock', 'multithreading', 'concurrency', 'semaphores', 'paging'],
    defaultLearn: 'Study processes, threads, scheduling, memory and deadlocks, then try conceptual MCQs.',
    proof: 'Prepare a clear real-world example for processes versus threads.'
  },
  {
    id: 'cn',
    name: 'Computer networks',
    foundationRank: 5, // Systems: protocols, web architecture, transport
    terms: ['computer networks', 'computer networking', 'TCP', 'IP', 'HTTP', 'HTTPS', 'DNS', 'subnetting', 'LAN', 'WAN', 'routing', 'socket'],
    defaultLearn: 'Cover LAN/WAN, TCP/IP, DNS, HTTP and subnetting using everyday network examples.',
    proof: 'Explain how a browser request reaches a server, using your own web project.'
  },
  {
    id: 'cc',
    name: 'Cloud computing',
    foundationRank: 6, // Applied: scalable infrastructure & deployment
    terms: ['cloud computing', 'AWS', 'Azure', 'GCP', 'IaaS', 'PaaS', 'SaaS', 'virtualization', 'docker', 'containers', 'kubernetes', 'cloud storage', 'serverless'],
    defaultLearn: 'Learn service models, virtualization, cloud storage, scaling and access control.',
    proof: 'If you have deployed a project, name the service and describe your contribution.'
  },
  {
    id: 'apt',
    name: 'Aptitude & reasoning',
    foundationRank: 7, // Placement evaluation: quantitative & logical aptitude
    terms: ['aptitude', 'logical reasoning', 'quantitative reasoning', 'quantitative aptitude', 'puzzles', 'data interpretation'],
    defaultLearn: 'Practise mixed sets covering percentages, ratios, work, speed and logical reasoning.',
    proof: 'Use timed practice results to guide preparation; listing aptitude on your resume is optional.'
  }
];

export const ADVANCED_SPECIALIZATIONS = {
  dsa: {
    learn: 'Master advanced graph algorithms (Dijkstra, Floyd-Warshall), Trie, Segment Trees, and dynamic programming on trees for competitive rounds.',
    proof: 'Document high-rated competitive contest solutions or custom data structure implementations in a public repository.'
  },
  sql: {
    learn: 'Master query execution plans (EXPLAIN), B-Tree & Hash indexing internals, database sharding, connection pooling, and ACID distributed transactions.',
    proof: 'Profile and optimize slow-running complex queries and benchmark response latency before and after index tuning.'
  },
  oops: {
    learn: 'Practice low-level system design (LLD), Gang of Four design patterns, SOLID principles, and clean dependency-injection architecture.',
    proof: 'Build a modular, extensible object-oriented simulation (e.g. parking lot, elevator system, or chess engine) with comprehensive unit tests.'
  },
  os: {
    learn: 'Deep dive into Linux kernel primitives, system calls (epoll, fork, exec), lock-free data structures, custom memory allocators, and thread-pool concurrency.',
    proof: 'Implement a multithreaded network server or thread pool benchmark that handles high concurrent workloads.'
  },
  cn: {
    learn: 'Explore HTTP/3 (QUIC), gRPC protocol buffers, WebSockets, load balancing algorithms, and reverse-proxy caching architectures.',
    proof: 'Deploy an API gateway with rate limiting, SSL/TLS termination, and keep-alive connection reuse.'
  },
  cc: {
    learn: 'Master Kubernetes container orchestration, Infrastructure as Code (Terraform), serverless event streaming, and cloud observability (OpenTelemetry).',
    proof: 'Deploy a multi-tier containerized application to AWS/GCP with automated CI/CD pipelines, autoscaling, and secret management.'
  },
  apt: {
    learn: 'Master rapid mental calculation shortcuts, complex multi-variable data interpretation, syllogism Venn methods, and high-pressure timed section strategy.',
    proof: 'Consistently achieve >85% accuracy on 50-question mixed placement aptitude diagnostic tests under strict time constraints.'
  }
};

const escaped = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * Extracts and normalizes skills from user analysis, profile, and extracted text.
 */
export function extractStudentSkills(analysis = {}, fallbackSkills = []) {
  const list = [];
  if (Array.isArray(analysis?.skills)) list.push(...analysis.skills);
  if (Array.isArray(analysis?.extraction?.skills)) list.push(...analysis.extraction.skills);
  if (Array.isArray(fallbackSkills)) list.push(...fallbackSkills);
  else if (typeof fallbackSkills === 'string') list.push(...fallbackSkills.split(','));

  const seen = new Set();
  const result = [];
  for (const s of list) {
    if (typeof s === 'string') {
      const clean = s.trim();
      const lower = clean.toLowerCase();
      if (clean && !seen.has(lower)) {
        seen.add(lower);
        result.push(clean);
      }
    }
  }
  return result;
}

/**
 * Explicit skill comparison against the canonical placement tracks.
 */
export function compareSkillsWithTracks(studentSkills = [], resumeFullText = '') {
  const combinedText = [resumeFullText, ...studentSkills].join('\n');
  const matched = [];
  const missing = [];

  for (const track of PLACEMENT_TRACKS) {
    const evidence = track.terms.filter(term =>
      new RegExp('(^|[^a-z0-9])' + escaped(term) + '($|[^a-z0-9])', 'i').test(combinedText)
    );
    const detected = evidence.length > 0;
    const item = {
      ...track,
      evidence,
      detected
    };
    if (detected) matched.push(item);
    else missing.push(item);
  }

  return { matched, missing };
}

/**
 * Generates tailor-made learning guidance for a student based on their unique skill mix.
 */
function buildStudentTailoredLearn(trackId, isMissing, knownSkills = [], allKnown = false) {
  if (allKnown && ADVANCED_SPECIALIZATIONS[trackId]) {
    return ADVANCED_SPECIALIZATIONS[trackId].learn;
  }

  const knownLower = knownSkills.map(s => String(s).toLowerCase());
  const hasPython = knownLower.some(s => s.includes('python'));
  const hasJava = knownLower.some(s => s.includes('java') && !s.includes('javascript'));
  const hasCpp = knownLower.some(s => s.includes('c++') || s.includes('cpp'));
  const hasWeb = knownLower.some(s => s.includes('react') || s.includes('html') || s.includes('node') || s.includes('javascript') || s.includes('web'));
  const hasSql = knownLower.some(s => s.includes('sql') || s.includes('database') || s.includes('dbms') || s.includes('mongo'));

  if (isMissing) {
    // Missing skill: guide the student to build this missing foundation using what they already know where relevant.
    switch (trackId) {
      case 'dsa':
        if (hasPython) return 'Bridge your Python skills into problem-solving: master arrays, two pointers, binary search, and tree traversals for placement coding rounds.';
        if (hasJava) return 'Leverage Java Collections (ArrayList, HashMap, PriorityQueue) to practice arrays, recursion, trees, and dynamic programming.';
        if (hasCpp) return 'Use C++ STL (vector, map, set, unordered_map) to implement arrays, two-pointer algorithms, trees, and graph traversals.';
        return 'Build your core coding foundation: start with array manipulation, two pointers, hashing, and binary search before advancing to trees.';
      case 'sql':
        if (hasWeb) return 'Connect your web development background to relational databases: master SELECT queries, inner/left joins, GROUP BY, and schema normalisation.';
        if (hasPython) return 'Complement your Python scripting with structured queries: learn SELECT, multi-table joins, subqueries, and ACID transaction rules.';
        return 'Learn essential relational database skills: practice SELECT, WHERE filtering, joins, aggregates, and database keys on real datasets.';
      case 'oops':
        if (hasJava || hasCpp) return 'Strengthen your core class design: review encapsulation, runtime polymorphism, abstract classes, and SOLID principles for technical interviews.';
        if (hasPython) return 'Transition from scripting to structured design: master Python classes, inheritance, dunder methods, and design patterns.';
        return 'Master object-oriented concepts: classes, inheritance, encapsulation, and polymorphism with practical, reusable code examples.';
      case 'os':
        if (hasCpp || hasJava) return 'Connect your programming knowledge to the OS: master process scheduling, multithreading synchronization, mutexes, deadlocks, and virtual memory.';
        return 'Understand how code runs under the hood: study process states, CPU scheduling, thread concurrency, deadlocks, and memory management.';
      case 'cn':
        if (hasWeb) return 'Deepen your client-server understanding: trace DNS lookups, TCP 3-way handshakes, HTTP/HTTPS request lifecycles, and subnet routing.';
        return 'Cover essential networking fundamentals: the OSI and TCP/IP models, DNS flow, HTTP headers, and IP subnet calculations.';
      case 'cc':
        if (hasWeb) return 'Level up your web projects: learn cloud deployment models (IaaS/PaaS), containerize apps with Docker, and manage scalable cloud storage.';
        return 'Learn fundamental cloud concepts: cloud service models, virtualization, scalable storage, access control, and container basics.';
      case 'apt':
        return 'Practise daily aptitude drills: focus on speed math, percentages, ratios, work-time, speed-distance, and logical reasoning puzzles.';
      default:
        return PLACEMENT_TRACKS.find(t => t.id === trackId)?.defaultLearn || 'Focus on foundational concepts and practice with hands-on questions.';
    }
  } else {
    // Detected skill: validate and elevate to interview-ready status.
    switch (trackId) {
      case 'dsa':
        return 'Validate your DSA readiness: practice medium-difficulty LeetCode-style problems on trees, graphs, and dynamic programming under timed conditions.';
      case 'sql':
        return 'Sharpen your database knowledge: practice complex multi-table joins, window functions (ROW_NUMBER, RANK), and query indexing optimizations.';
      case 'oops':
        return 'Elevate your OOP skills: prepare clear real-world examples of polymorphism, design patterns (Factory, Singleton), and SOLID principles.';
      case 'os':
        return 'Solidify your OS concepts: practice explaining thread synchronization, semaphore vs mutex, and virtual memory paging in interview rounds.';
      case 'cn':
        return 'Polish your networking explanations: practice walking through what happens when you type a URL into a browser from DNS to TCP and HTTP.';
      case 'cc':
        return 'Strengthen your cloud profile: prepare to discuss your architecture choices, security practices, and cost/performance trade-offs.';
      case 'apt':
        return 'Maintain your aptitude sharpness: practice speed test sets to minimize time per question while sustaining high accuracy.';
      default:
        return PLACEMENT_TRACKS.find(t => t.id === trackId)?.defaultLearn || 'Validate your understanding with practice problems and assessments.';
    }
  }
}

/**
 * Builds a deterministic, cacheable fingerprint for a student's resume/skills profile.
 */
export function getRoadmapFingerprint(user = {}, analysis = {}) {
  const id = user?.id || user?._id || user?.regNo || 'student';
  const profileSkills = Array.isArray(user?.skills) ? [...user.skills].sort().join(',') : '';
  const analysisSkills = Array.isArray(analysis?.skills) ? [...analysis.skills].sort().join(',') : '';
  const textLen = (analysis?.extraction?.fullText || '').length;
  return `fp_v2_${id}_${profileSkills}_${analysisSkills}_${textLen}`;
}

/**
 * Core explainable resume guidance and personalized roadmap generator.
 * Fully backwards-compatible with existing tests, while powering per-student personalization.
 */
export function resumeGuidance(analysis = {}, fallbackSkills = [], options = {}) {
  const studentSkills = extractStudentSkills(analysis, fallbackSkills);
  const fullText = analysis?.extraction?.fullText || '';
  const { matched, missing } = compareSkillsWithTracks(studentSkills, fullText);

  const hasAnyResumeOrSkills = studentSkills.length > 0 || fullText.trim().length > 0;
  const isAllKnown = hasAnyResumeOrSkills && missing.length === 0;

  let recommendations = [];

  if (!hasAnyResumeOrSkills) {
    // Edge Case 1: No resume and no skills uploaded yet.
    // Sensible default foundational progression (Rank 1 -> 7).
    recommendations = PLACEMENT_TRACKS.slice()
      .sort((a, b) => a.foundationRank - b.foundationRank)
      .map((track, index) => ({
        ...track,
        evidence: [],
        detected: false,
        order: index,
        learn: track.defaultLearn,
        specialization: null
      }));
  } else if (isAllKnown) {
    // Edge Case 2: Student has all target placement skills in their resume.
    // Focus on Advanced Specializations instead of an empty roadmap.
    recommendations = PLACEMENT_TRACKS.slice()
      .sort((a, b) => a.foundationRank - b.foundationRank)
      .map((track, index) => {
        const adv = ADVANCED_SPECIALIZATIONS[track.id];
        const matchItem = matched.find(m => m.id === track.id);
        return {
          ...track,
          evidence: matchItem?.evidence || track.terms.slice(0, 2),
          detected: true,
          order: index,
          learn: adv?.learn || track.defaultLearn,
          proof: adv?.proof || track.proof,
          specialization: 'Advanced Specialization'
        };
      });
  } else {
    // Standard Personalized Roadmap:
    // Missing skills are prioritized FIRST, ordered from foundational to advanced (Rank 1 -> 7).
    const sortedMissing = missing.slice().sort((a, b) => a.foundationRank - b.foundationRank);
    // Detected skills follow afterwards for validation.
    const sortedMatched = matched.slice().sort((a, b) => a.foundationRank - b.foundationRank);

    const orderedTracks = [...sortedMissing, ...sortedMatched];

    recommendations = orderedTracks.map((track, index) => {
      const isMissing = !track.detected;
      const customLearn = buildStudentTailoredLearn(track.id, isMissing, studentSkills, false);
      return {
        ...track,
        evidence: track.evidence || [],
        detected: track.detected,
        order: index,
        learn: options.customLearnMap?.[track.id] || customLearn,
        specialization: null
      };
    });
  }

  // Section improvements checklist
  const improvements = (analysis.checks || [])
    .filter(([, ok]) => !ok)
    .map(([name]) => ({
      name,
      action: ({
        'Contact information': 'Add a professional email and a reachable phone number.',
        'Education': 'Add your degree, college, graduation year and accurate CGPA.',
        'Skills': 'Group skills you can demonstrate; avoid adding unfamiliar technologies.',
        'Projects': 'Add one or two projects with your contribution, technology and outcome.',
        'Experience': 'If you have internship or relevant work experience, describe your own contribution.',
        'Certifications': 'Include relevant certifications only if you have earned them.'
      })[name] || 'Review this section and add accurate supporting details.'
    }));

  return {
    recommendations,
    improvements,
    detected: matched.length,
    gaps: missing.length,
    isAllKnown,
    hasResume: hasAnyResumeOrSkills,
    studentSkills
  };
}

/**
 * Builds the AI prompt for generating tailored learning milestones.
 */
export function buildPersonalizationAIPrompt(knownSkills, missingTracks, matchedTracks) {
  return `You are a senior placement preparation coach.
Student's verified skills from resume: ${knownSkills.length ? knownSkills.join(', ') : 'None yet (beginner)'}.
Missing placement target areas (must be prioritized first, foundational to advanced): ${missingTracks.map(t => t.name).join(', ')}.
Already known areas (for validation and interview readiness): ${matchedTracks.map(t => t.name).join(', ')}.

Return a JSON array of objects with exactly 7 items, covering each domain: "dsa", "sql", "oops", "os", "cn", "cc", "apt".
Format:
[
  {
    "id": "track_id",
    "learn": "One practical, 1-sentence learning objective tailored specifically to bridge this student's gaps using their existing background.",
    "proof": "How to demonstrate this in projects or interviews."
  }
]
Respond ONLY with the JSON array.`;
}

/**
 * Client-side cached personalized roadmap helper.
 * Checks memory, localStorage, and triggers async AI personalization if needed.
 */
export function getClientPersonalizedRoadmap(user = {}) {
  const analysis = user.analysis || {};
  const fallbackSkills = user.skills || [];
  const fingerprint = getRoadmapFingerprint(user, analysis);

  // 1. Check if user object already has the cached roadmap matching the fingerprint
  if (analysis.personalizedRoadmap && analysis.personalizedRoadmap.fingerprint === fingerprint) {
    return analysis.personalizedRoadmap;
  }

  // 2. Check localStorage in browser
  if (typeof window !== 'undefined' && window.localStorage) {
    try {
      const stored = localStorage.getItem('pp_roadmap_' + (user.id || user._id || user.regNo));
      if (stored) {
        const parsed = JSON.parse(stored);
        if (parsed?.fingerprint === fingerprint && Array.isArray(parsed?.recommendations)) {
          return parsed;
        }
      }
    } catch {}
  }

  // 3. Deterministically generate the personalized roadmap immediately
  const base = resumeGuidance(analysis, fallbackSkills);
  const result = {
    ...base,
    fingerprint,
    timestamp: new Date().toISOString()
  };

  // Cache in localStorage
  if (typeof window !== 'undefined' && window.localStorage) {
    try {
      localStorage.setItem('pp_roadmap_' + (user.id || user._id || user.regNo), JSON.stringify(result));
    } catch {}
  }

  return result;
}
