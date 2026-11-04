import { demoRegistrations, presentationRegistrations } from '../../shared/companyExperiences.js';
import {
  registrationDetails,
  driveFields,
  initialApplication,
  trackedApplication,
  transitionApplication,
} from '../../shared/driveTracking.js';
import { mergeContent, detailedResume } from '../../shared/academy.js';
import { handbookMaterials } from '../../shared/handbooks.js';
import { materialsSeed, tutorAnswer } from '../../shared/curriculum.js';
import { students, companies, admin, match, analyze } from '../../shared/data.js';

export const live = !!import.meta.env?.VITE_API_URL;
let backendOffline = false;

const read = (key, fallback) => {
  try {
    const store = key === 'pp-session' ? sessionStorage : localStorage;
    const value = store.getItem(key);
    return value === null ? fallback : JSON.parse(value);
  } catch {
    return fallback;
  }
};

const write = (key, value) => {
  const store = key === 'pp-session' ? sessionStorage : localStorage;
  store.setItem(key, JSON.stringify(value));
};

const defaultCompanyPrep = [
  {
    _id: 'demo-company-1',
    companyName: 'Google',
    role: 'Software Engineer',
    requiredSkills: [
      { skill: 'Data Structures', weight: 3, priority: 'high' },
      { skill: 'System Design', weight: 2, priority: 'high' },
      { skill: 'JavaScript', weight: 2, priority: 'medium' },
    ],
    aptitudeTopics: [
      { topic: 'Percentages', weight: 2, priority: 'high' },
      { topic: 'Speed & Accuracy', weight: 2, priority: 'medium' },
      { topic: 'Logical Reasoning', weight: 2, priority: 'high' },
    ],
    interviewPatterns: [
      {
        roundName: 'Technical',
        pattern: 'Coding + problem solving',
        focusAreas: ['Arrays', 'Trees'],
        sampleQuestions: ['Explain your approach to optimized search.'],
      },
      {
        roundName: 'HR',
        pattern: 'Discussion',
        focusAreas: ['Motivation', 'Teamwork'],
        sampleQuestions: ['Why do you want to join Google?'],
      },
    ],
  },
  {
    _id: 'demo-company-2',
    companyName: 'Microsoft',
    role: 'Software Development Engineer',
    requiredSkills: [
      { skill: 'DSA', weight: 3, priority: 'high' },
      { skill: 'OOP', weight: 2, priority: 'medium' },
      { skill: 'Database Concepts', weight: 2, priority: 'high' },
    ],
    aptitudeTopics: [
      { topic: 'Averages', weight: 2, priority: 'medium' },
      { topic: 'Number Series', weight: 2, priority: 'medium' },
      { topic: 'Profit & Loss', weight: 2, priority: 'high' },
    ],
    interviewPatterns: [
      {
        roundName: 'Round 1',
        pattern: 'Aptitude + coding',
        focusAreas: ['Reasoning', 'Debugging'],
        sampleQuestions: ['Write a solution for a missing number problem.'],
      },
      {
        roundName: 'Round 2',
        pattern: 'Managerial',
        focusAreas: ['Leadership', 'Conflict'],
        sampleQuestions: ['Describe a time you solved a conflict in your team.'],
      },
    ],
  },
];

const normalizeCompanyPrep = (input = {}) => {
  const makeRecords = (items, keyName) => {
    const source = Array.isArray(items)
      ? items
      : typeof items === 'string'
        ? items.split(',')
        : [];

    return source
      .map((item) => {
        if (typeof item === 'string') {
          const entry = item.trim();
          if (!entry) return null;
          return { [keyName]: entry, weight: 1, priority: 'medium' };
        }

        const value = item && (item[keyName] || item.skill || item.topic || '');
        const name = String(value || '').trim();
        if (!name) return null;

        const parsedWeight = Number(item && item.weight !== undefined ? item.weight : 1) || 1;
        const priority = ['low', 'medium', 'high'].includes(item && item.priority) ? item.priority : 'medium';

        return { [keyName]: name, weight: parsedWeight, priority };
      })
      .filter(Boolean);
  };

  return {
    _id: input._id || input.id || crypto.randomUUID(),
    companyName: String(input.companyName || '').trim(),
    role: String(input.role || '').trim(),
    domain: String(input.domain || 'Software Engineering').trim() || 'Software Engineering',
    requiredSkills: makeRecords(input.requiredSkills, 'skill'),
    aptitudeTopics: makeRecords(input.aptitudeTopics, 'topic'),
    interviewPatterns: Array.isArray(input.interviewPatterns)
      ? input.interviewPatterns
          .map((pattern) => ({
            roundName: String(pattern && pattern.roundName ? pattern.roundName : 'Round').trim(),
            pattern: String(pattern && pattern.pattern ? pattern.pattern : '').trim(),
            focusAreas: Array.isArray(pattern && pattern.focusAreas)
              ? pattern.focusAreas.map(String).filter(Boolean)
              : [],
            sampleQuestions: Array.isArray(pattern && pattern.sampleQuestions)
              ? pattern.sampleQuestions.map(String).filter(Boolean)
              : [],
          }))
          .filter((pattern) => pattern.roundName)
      : [],
  };
};

export async function api(path, method = 'GET', body) {
  if (live && !backendOffline) {
    let serverAvailable = true;
    try {
      const isForm = body instanceof FormData;
      const response = await fetch(import.meta.env.VITE_API_URL + path, {
        method,
        headers: {
          ...(!isForm ? { 'Content-Type': 'application/json' } : {}),
          Authorization: 'Bearer ' + (sessionStorage.getItem('token') || ''),
        },
        ...(method !== 'GET' ? { body: isForm ? body : JSON.stringify(body) } : {}),
      });

      if (response.status === 502 || response.status === 503 || response.status === 504) {
        serverAvailable = false;
        backendOffline = true;
      } else {
        const data = await response.json().catch(() => ({}));
        if (!response.ok) {
          throw new Error(data.message || (response.status === 401 ? 'Check your register number/email and password.' : 'Something went wrong'));
        }
        return data;
      }
    } catch (err) {
      if (err.message === 'Check your register number/email and password.' || err.message === 'Invalid credentials.' || (err.message && !err.message.includes('fetch') && !err.message.includes('Network') && err.message !== 'Something went wrong')) {
        throw err;
      }
      serverAvailable = false;
      backendOffline = true;
    }
  }

  await new Promise((resolve) => setTimeout(resolve, 80));

  let users = read('pp-users', students);
  let drives = read('pp-drives', companies);
  let apps = read('pp-apps', []);
  let user = read('pp-session', null);

  if (!read('pp-v2-companies', false)) {
    drives = [...drives.filter((d) => !['c3', 'c5'].includes(d.id)), ...companies.filter((c) => !drives.some((d) => d.id === c.id))];
    write('pp-drives', drives);
    write('pp-v2-companies', true);
  }

  if (!read('pp-seven-departments', false)) {
    users = users.map((u) => {
      const seed = students.find((s) => s.id === u.id);
      const candidates = ['CSD', 'CSE', 'IT', 'ECE', 'EEE'];
      if (seed && u.email === seed.email && u.department === candidates[(Number(u.id) - 1) % 5]) {
        return { ...u, department: seed.department };
      }
      return u;
    });
    write('pp-users', users);
    if (user?.role === 'student') {
      user = users.find((u) => u.id === user.id) || user;
      write('pp-session', user);
    }
    write('pp-seven-departments', true);
  }

  if (!read('pp-v5-department-roster', false)) {
    const ids = new Set(users.map((u) => String(u.id)));
    const regNos = new Set(users.map((u) => String(u.regNo)));
    const additions = students.filter((u) => !ids.has(String(u.id)) && !regNos.has(String(u.regNo)));
    users = [...users, ...additions];
    write('pp-users', users);
    if (user?.role === 'student') {
      user = users.find((u) => String(u.id) === String(user.id)) || user;
      write('pp-session', user);
    }
    write('pp-v5-department-roster', true);
  }

  if (!read('pp-registration-demo-v1', false)) {
    users = users.map((u) => {
      const seed = students.find((s) => s.regNo === u.regNo && s.email === u.email);
      return seed
        ? {
            ...u,
            branch: u.branch ?? seed.branch,
            section: u.section ?? seed.section,
            tenthPercentage: u.tenthPercentage ?? seed.tenthPercentage,
            twelfthPercentage: u.twelfthPercentage ?? seed.twelfthPercentage,
          }
        : u;
    });
    apps = [...apps, ...demoRegistrations(users, drives, apps)];
    write('pp-users', users);
    write('pp-apps', apps);
    write('pp-registration-demo-v1', true);
  }

  if (!read('pp-presentation-two-drives-v1', false)) {
    apps = presentationRegistrations(users, drives, apps);
    write('pp-apps', apps);
    write('pp-presentation-two-drives-v1', true);
  }

  if (!read('pp-csd-master-class-v1', false)) {
    users = students;
    write('pp-users', users);
    write('pp-csd-master-class-v1', true);
  }

  if (path === '/auth/login') {
    const target = body.identifier === 'admin@placement.edu' ? admin : users.find((u) => u.regNo === body.identifier || u.email === body.identifier);
    if (!target || body.password !== (target.demoPassword || 'Placement@123')) {
      throw new Error('Check your register number/email and password.');
    }
    write('pp-session', target);
    return { user: target, token: 'demo' };
  }

  if (path === '/auth/signup') {
    if (users.some((u) => u.regNo === body.regNo || u.email === body.email)) {
      throw new Error('This account already exists.');
    }
    const userRecord = {
      ...body,
      id: crypto.randomUUID(),
      role: 'student',
      skills: [],
      completed: [],
      results: [],
      cgpa: null,
      backlogs: null,
      batch: '2027',
      demoPassword: body.password,
    };
    users.push(userRecord);
    write('pp-users', users);
    write('pp-session', userRecord);
    return { user: userRecord, token: 'demo' };
  }

  if (path === '/content' && method === 'GET') {
    return mergeContent(read('pp-content', {}));
  }

  if (!user) throw new Error('Please sign in.');

  if (path === '/content' && method === 'PUT') {
    if (user.role !== 'admin') throw new Error('Coordinator access required');
    write('pp-content', body);
    return mergeContent(body);
  }

  if (!read('pp-handbooks-v3', false)) {
    write('pp-materials', [...handbookMaterials, ...read('pp-materials', materialsSeed)]);
    write('pp-handbooks-v3', true);
  }

  if (path === '/assistant' && method === 'POST') {
    return tutorAnswer(body.message, body.history);
  }

  if (path === '/materials' && method === 'GET') {
    let items = read('pp-materials', null);
    if (!items || !items.length) {
      items = [...handbookMaterials, ...materialsSeed];
      write('pp-materials', items);
    }
    return items;
  }

  if (path === '/materials' && method === 'POST') {
    if (user.role !== 'admin') throw new Error('Coordinator access required');
    const material = { ...body, id: crypto.randomUUID(), createdAt: new Date().toISOString() };
    try {
      write('pp-materials', [material, ...read('pp-materials', materialsSeed)]);
    } catch {
      throw new Error('This browser’s demo storage is full. Remove an upload or use a smaller file.');
    }
    return material;
  }

  if (path.startsWith('/materials/') && method === 'PATCH') {
    if (user.role !== 'admin') throw new Error('Coordinator access required');
    const materialId = path.split('/')[2];
    const items = read('pp-materials', materialsSeed).map((m) =>
      m.id === materialId ? { ...m, ...body, id: m.id, pdfUrl: undefined } : m,
    );
    write('pp-materials', items);
    return items.find((m) => m.id === materialId);
  }

  if (path.startsWith('/materials/') && method === 'DELETE') {
    if (user.role !== 'admin') throw new Error('Coordinator access required');
    write('pp-materials', read('pp-materials', materialsSeed).filter((m) => m.id !== path.split('/')[2]));
    return { ok: true };
  }

  if (path.startsWith('/students/') && method === 'DELETE') {
    if (user.role !== 'admin') throw new Error('Coordinator access required');
    write('pp-users', users.filter((s) => s.id !== path.split('/')[2]));
    return { ok: true };
  }

  if (path.startsWith('/students/') && method === 'PATCH') {
    if (user.role !== 'admin') throw new Error('Coordinator access required');
    const allowed = ['name', 'department', 'cgpa', 'backlogs'];
    const data = Object.fromEntries(allowed.filter((key) => key in body).map((key) => [key, body[key]]));
    users = users.map((s) => (s.id === path.split('/')[2] ? { ...s, ...data } : s));
    write('pp-users', users);
    return users.find((s) => s.id === path.split('/')[2]);
  }

  if (path.startsWith('/drives/') && method === 'PATCH') {
    if (user.role !== 'admin') throw new Error('Coordinator access required');
    const fields = driveFields(body);
    drives = drives.map((d) => (d.id === path.split('/')[2] ? { ...d, ...fields, id: d.id } : d));
    write('pp-drives', drives);
    return drives.find((d) => d.id === path.split('/')[2]);
  }

  if (path === '/me' && method === 'GET') {
    return users.find((u) => u.id === user.id) || user;
  }

  if (path === '/me' && method === 'PATCH') {
    user = { ...user, ...body, id: user.id, role: user.role };
    write('pp-users', users.map((u) => (u.id === user.id ? user : u)));
    write('pp-session', user);
    return user;
  }

  if (path === '/drives' && method === 'GET') return drives;
  if (path === '/students') {
    if (user.role !== 'admin') throw new Error('Coordinator access required');
    return users;
  }

  if (path === '/drives' && method === 'POST') {
    if (user.role !== 'admin') throw new Error('Coordinator access required');
    const d = { ...driveFields(body), id: crypto.randomUUID(), initial: body.name[0], color: '#7757d8', type: 'Full-time' };
    drives.push(d);
    write('pp-drives', drives);
    return d;
  }

  if (path.startsWith('/drives/') && method === 'DELETE') {
    if (user.role !== 'admin') throw new Error('Coordinator access required');
    write('pp-drives', drives.filter((d) => d.id !== path.split('/')[2]));
    return { ok: true };
  }

  if (/^\/drives\/[^/]+\/applications$/.test(path) && method === 'GET') {
    if (user.role !== 'admin') throw new Error('Coordinator access required');
    if (!drives.some((d) => d.id === path.split('/')[2])) throw new Error('Drive not found.');
    return apps.filter((a) => a.driveId === path.split('/')[2]).map(trackedApplication);
  }

  if (path === '/applications' && method === 'GET') {
    return (user.role === 'admin' ? apps : apps.filter((a) => a.studentId === user.id)).map(trackedApplication);
  }

  if (path === '/applications' && method === 'POST') {
    if (user.role !== 'student') throw new Error('Student access required');
    const d = drives.find((drive) => drive.id === body.driveId);
    if (!d) throw new Error('Drive not found.');
    const details = registrationDetails(users.find((student) => student.id === user.id) || user, body.registrationDetails);
    if (!match({ ...user, ...details }, d).eligible) {
      throw new Error('You do not meet this drive’s eligibility criteria.');
    }
    if (new Date(d.date + 'T23:59:59Z') < new Date()) {
      throw new Error('This drive has closed.');
    }
    if (apps.some((a) => a.studentId === user.id && a.driveId === d.id)) {
      throw new Error('You already applied to this drive.');
    }
    const application = { id: crypto.randomUUID(), ...initialApplication({ ...user, ...details }, d) };
    apps.push(application);
    write('pp-apps', apps);
    return application;
  }

  if (path.startsWith('/applications/') && method === 'PATCH') {
    if (user.role !== 'admin') throw new Error('Coordinator access required');
    const current = apps.find((a) => a.id === path.split('/')[2]);
    if (!current) throw new Error('Application not found.');
    const next = transitionApplication(current, body);
    apps = apps.map((a) => (a.id === next.id ? next : a));
    write('pp-apps', apps);
    return next;
  }

  if (path === '/resume/text') {
    return { ...analyze(body.text), extraction: detailedResume(body.text) };
  }

  if (path === '/company-prep') {
    if (!read('pp-company-prep', null)) write('pp-company-prep', defaultCompanyPrep);
    const companyList = read('pp-company-prep', defaultCompanyPrep);
    if (method === 'GET') return companyList;
    if (method === 'POST') {
      if (user.role !== 'admin') throw new Error('Coordinator access required');
      const company = normalizeCompanyPrep(body);
      const next = [company, ...companyList.filter((item) => (item._id || item.id) !== company._id)];
      write('pp-company-prep', next);
      return company;
    }
    return companyList;
  }

  if (path.startsWith('/company-prep/')) {
    const companyId = path.split('/')[2];
    const companyList = read('pp-company-prep', defaultCompanyPrep);
    const company = companyList.find((item) => (item._id || item.id) === companyId) || null;

    if (path.includes('/sets/') && path.split('/').length >= 5) {
      const setId = path.split('/')[4];
      const sets = read('pp-company-practice-sets', {});
      const set = (sets[companyId] || []).find((item) => item._id === setId) || null;
      if (path.endsWith('/attempt')) {
        const attempt = { _id: crypto.randomUUID(), companyId, setId, score: 72, totalMarks: 100, percentage: 72, correctCount: 18, incorrectCount: 7, unansweredCount: 2, weakTopics: ['Operating Systems'], evaluation: [] };
        const existing = read('pp-company-practice-attempts', {});
        existing[companyId] = [...(existing[companyId] || []), attempt];
        write('pp-company-practice-attempts', existing);
        return { attempt, summary: { score: 72, totalMarks: 100, percentage: 72, correctCount: 18, incorrectCount: 7, unansweredCount: 2, weakTopics: ['Operating Systems'], evaluation: [] } };
      }
      return { company, set };
    }

    if (path.endsWith('/sets')) {
      const defaultSets = [
        { _id: 'demo-set-1', setNumber: 1, title: 'Aptitude Basics', category: 'Quantitative Aptitude', questionCount: 5 },
        { _id: 'demo-set-2', setNumber: 2, title: 'Logical Sequences', category: 'Logical Reasoning', questionCount: 5 },
      ];
      return { company, categories: [{ category: 'Quantitative Aptitude', sets: defaultSets.filter((item) => item.category === 'Quantitative Aptitude') }, { category: 'Logical Reasoning', sets: defaultSets.filter((item) => item.category === 'Logical Reasoning') }] };
    }

    if (path.endsWith('/attempts')) {
      return read(`pp-company-prep-attempts-${companyId}`, []);
    }

    if (path.includes('/materials')) {
      const parts = path.split('/materials');
      const matId = parts[1] ? parts[1].replace(/^\//, '') : '';
      if (!Array.isArray(company.materials)) company.materials = [];

      if (method === 'POST') {
        const newMat = {
          _id: 'mat-' + Date.now(),
          title: body.title,
          filename: body.filename || 'material.pdf',
          fileType: body.fileType || 'application/pdf',
          fileData: body.fileData,
          fileSize: body.fileSize || 0,
          uploadedAt: new Date().toISOString(),
        };
        company.materials.push(newMat);
        const nextList = companyList.map((item) => (item._id === companyId || item.id === companyId ? company : item));
        write('pp-company-prep', nextList);
        return company;
      }

      if (method === 'PATCH' && matId) {
        const mat = company.materials.find((m) => m._id === matId);
        if (mat && body.title) mat.title = body.title;
        const nextList = companyList.map((item) => (item._id === companyId || item.id === companyId ? company : item));
        write('pp-company-prep', nextList);
        return company;
      }

      if (method === 'DELETE' && matId) {
        company.materials = company.materials.filter((m) => m._id !== matId);
        const nextList = companyList.map((item) => (item._id === companyId || item.id === companyId ? company : item));
        write('pp-company-prep', nextList);
        return company;
      }
    }

    if (path.includes('/questions')) {
      const parts = path.split('/questions');
      const qId = parts[1] ? parts[1].replace(/^\//, '') : '';
      const allQuestions = read('pp-company-questions', {});
      const companyQuestions = allQuestions[companyId] || [];

      if (method === 'GET') {
        return companyQuestions;
      }
      if (method === 'POST') {
        const newQ = { ...body, _id: 'cq-' + Date.now(), companyId, createdAt: new Date().toISOString() };
        allQuestions[companyId] = [...companyQuestions, newQ];
        write('pp-company-questions', allQuestions);
        return newQ;
      }
      if (method === 'PATCH' && qId) {
        allQuestions[companyId] = companyQuestions.map((q) => (q._id === qId ? { ...q, ...body, isSeeded: false } : q));
        write('pp-company-questions', allQuestions);
        return allQuestions[companyId].find((q) => q._id === qId);
      }
      if (method === 'DELETE' && qId) {
        allQuestions[companyId] = companyQuestions.filter((q) => q._id !== qId);
        write('pp-company-questions', allQuestions);
        return { ok: true };
      }
    }

    if (path.endsWith('/progress')) {
      const progress = read('pp-company-prep-progress', {});
      const selected = progress[companyId] || { completedSkills: [], completedTopics: [], readinessPercentage: 0 };
      if (method === 'PATCH') {
        const next = {
          completedSkills: Array.isArray(body.completedSkills) ? body.completedSkills : [],
          completedTopics: Array.isArray(body.completedTopics) ? body.completedTopics : [],
          readinessPercentage: 0,
        };
        const totalSkills = company?.requiredSkills?.length || 1;
        const totalTopics = company?.aptitudeTopics?.length || 1;
        const skillPct = totalSkills ? (next.completedSkills.filter((item) => company.requiredSkills.some((skill) => skill.skill === item)).length / totalSkills) * 100 : 100;
        const topicPct = totalTopics ? (next.completedTopics.filter((item) => company.aptitudeTopics.some((topic) => topic.topic === item)).length / totalTopics) * 100 : 100;
        next.readinessPercentage = Math.round((skillPct + topicPct) / 2);
        progress[companyId] = next;
        write('pp-company-prep-progress', progress);
        return next;
      }
      return {
        company,
        progress: {
          ...selected,
          readinessPercentage: Math.min(100, Math.max(0, selected.readinessPercentage || 0)),
        },
      };
    }

    if (method === 'PATCH') {
      if (user.role !== 'admin') throw new Error('Coordinator access required');
      const updated = normalizeCompanyPrep({ ...company, ...body });
      const nextList = companyList.map((item) => (item._id === companyId || item.id === companyId ? updated : item));
      write('pp-company-prep', nextList);
      return updated;
    }

    if (method === 'DELETE') {
      if (user.role !== 'admin') throw new Error('Coordinator access required');
      write('pp-company-prep', companyList.filter((item) => (item._id || item.id) !== companyId));
      return { ok: true };
    }

    return company;
  }

  if (path === '/interview/sessions' && method === 'GET') {
    return read('pp-interview-sessions', []);
  }

  if (path.startsWith('/admin/company-prep/')) {
    if (path.includes('/sets')) {
      return [];
    }
    return { ok: true };
  }

  if (path === '/interview/generate' && method === 'POST') {
    const companyName = body.companyName || 'Target Company';
    const role = body.role || 'Software Engineer';
    return {
      interviewId: `demo-interview-${Date.now()}`,
      questions: [
        { questionId: 'q1', type: 'technical', prompt: `Explain your approach to a ${role} role at ${companyName}.`, expectedSkills: ['communication', 'problem solving'] },
        { questionId: 'q2', type: 'hr', prompt: `Why do you want to work at ${companyName}?`, expectedSkills: ['motivation', 'communication'] },
        { questionId: 'q3', type: 'behavioral', prompt: 'Describe a project where you handled a challenge under pressure.', expectedSkills: ['teamwork', 'ownership'] },
      ],
    };
  }

  if (path.startsWith('/interview/') && method === 'GET') {
    const interviewId = path.split('/')[2];
    return {
      _id: interviewId,
      companyName: 'Target Company',
      role: 'Software Engineer',
      questions: [
        { questionId: 'q1', type: 'technical', prompt: 'Explain your process for debugging a production issue.', expectedSkills: ['debugging', 'communication'] },
        { questionId: 'q2', type: 'hr', prompt: 'Tell us about your strengths and goals.', expectedSkills: ['communication', 'self-awareness'] },
        { questionId: 'q3', type: 'behavioral', prompt: 'Describe a time you improved a process at work or study.', expectedSkills: ['initiative', 'teamwork'] },
      ],
    };
  }

  if (path.startsWith('/interview/') && method === 'POST' && path.includes('/submit')) {
    const interviewId = path.split('/')[2];
    return {
      _id: interviewId,
      companyName: 'Target Company',
      role: 'Software Engineer',
      questions: [
        { questionId: 'q1', type: 'technical', prompt: 'Explain your process for debugging a production issue.', expectedSkills: ['debugging', 'communication'] },
        { questionId: 'q2', type: 'hr', prompt: 'Tell us about your strengths and goals.', expectedSkills: ['communication', 'self-awareness'] },
        { questionId: 'q3', type: 'behavioral', prompt: 'Describe a time you improved a process at work or study.', expectedSkills: ['initiative', 'teamwork'] },
      ],
      feedback: {
        overallScore: 84,
        strengths: ['Clear structure', 'Good examples'],
        improvements: ['Add more metrics or impact', 'Keep answers more concise'],
        summary: 'Strong answer quality with room to improve specificity and brevity.',
      },
    };
  }

  throw new Error('This feature needs the connected server.');
}

export async function downloadDriveRegistrations(drive) {
  const { registrationWorkbook, registrationFilename, XLSX_MIME } = await import('../../shared/registrationWorkbook.js');

  let blob;
  let exportedFromServer = false;
  if (live) {
    try {
      const response = await fetch(import.meta.env.VITE_API_URL + '/drives/' + encodeURIComponent(drive.id) + '/applications/export', {
        headers: { Authorization: 'Bearer ' + (sessionStorage.getItem('token') || '') },
      });
      if (response.ok) {
        blob = await response.blob();
        exportedFromServer = true;
      }
    } catch {
      exportedFromServer = false;
    }
  }

  if (!exportedFromServer) {
    const { registrationRows } = await import('../../shared/driveTracking.js');
    const applications = await api('/drives/' + drive.id + '/applications');
    const studentsList = await api('/students');
    blob = new Blob([await registrationWorkbook(registrationRows(applications, studentsList), drive.name)], { type: XLSX_MIME });
  }

  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = registrationFilename(drive.name);
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
