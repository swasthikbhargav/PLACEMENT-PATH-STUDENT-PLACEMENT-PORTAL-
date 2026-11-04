import assert from 'node:assert/strict';
import {
  resumeGuidance,
  compareSkillsWithTracks,
  getRoadmapFingerprint,
  getClientPersonalizedRoadmap,
  PLACEMENT_TRACKS,
  ADVANCED_SPECIALIZATIONS
} from '../shared/resumeGuidance.js';

console.log('--- Testing Personalized Roadmap Engine ---');

// Test 1: Explicit skill comparison
{
  const skills = ['Python', 'SQL', 'FastAPI'];
  const text = 'Projects: Built an inventory management database using PostgreSQL and SQL queries.';
  const { matched, missing } = compareSkillsWithTracks(skills, text);
  
  assert.equal(matched.some(m => m.id === 'sql'), true, 'SQL must be matched from skills & text');
  assert.equal(missing.some(m => m.id === 'dsa'), true, 'DSA must be identified as missing');
  assert.equal(missing.some(m => m.id === 'oops'), true, 'OOPS must be identified as missing');
  assert.equal(missing.some(m => m.id === 'os'), true, 'OS must be identified as missing');
  assert.equal(missing.some(m => m.id === 'cn'), true, 'CN must be identified as missing');
  assert.equal(missing.some(m => m.id === 'cc'), true, 'CC must be identified as missing');
  console.log('✓ Test 1 Passed: Explicit skill comparison classifies detected vs missing correctly.');
}

// Test 2: Missing skills prioritized foundational-to-advanced, followed by detected skills
{
  const student = {
    skills: ['Python', 'SQL'],
    analysis: {
      skills: ['Python', 'SQL'],
      extraction: { fullText: 'Skills: Python, SQL. Built queries using relational DBMS.' }
    }
  };
  const roadmap = resumeGuidance(student.analysis, student.skills);
  
  // SQL should be detected
  const sqlTrack = roadmap.recommendations.find(r => r.id === 'sql');
  assert.equal(sqlTrack.detected, true);
  
  // DSA should be missing
  const dsaTrack = roadmap.recommendations.find(r => r.id === 'dsa');
  assert.equal(dsaTrack.detected, false);

  // Missing tracks must appear before detected tracks
  const firstDetectedIndex = roadmap.recommendations.findIndex(r => r.detected === true);
  const lastMissingIndex = roadmap.recommendations.map(r => r.detected).lastIndexOf(false);
  assert.ok(lastMissingIndex < firstDetectedIndex, 'All missing skills must be prioritized before detected skills');

  // Missing tracks order check: DSA (1) -> OOPS (3) -> OS (4) -> CN (5) -> CC (6) -> Aptitude (7)
  const missingIds = roadmap.recommendations.filter(r => !r.detected).map(r => r.id);
  assert.deepEqual(missingIds, ['dsa', 'oops', 'os', 'cn', 'cc', 'apt'], 'Missing skills must follow foundational order');

  // Detected tracks come at the end
  assert.equal(roadmap.recommendations.at(-1).id, 'sql', 'Detected SQL track must be at the end for validation');
  console.log('✓ Test 2 Passed: Missing skills prioritized foundational-to-advanced, detected follow.');
}

// Test 3: Per-student differentiation (Student A vs Student B get different roadmaps)
{
  const studentA = {
    id: 'student_a',
    skills: ['Python', 'SQL'],
    analysis: { skills: ['Python', 'SQL'], extraction: { fullText: 'Python developer with SQL database projects' } }
  };
  const studentB = {
    id: 'student_b',
    skills: ['Java', 'OOP', 'Spring Boot'],
    analysis: { skills: ['Java', 'OOP'], extraction: { fullText: 'Java developer with OOP classes, inheritance, and interfaces' } }
  };

  const roadmapA = resumeGuidance(studentA.analysis, studentA.skills);
  const roadmapB = resumeGuidance(studentB.analysis, studentB.skills);

  const orderA = roadmapA.recommendations.map(r => r.id);
  const orderB = roadmapB.recommendations.map(r => r.id);

  assert.notDeepEqual(orderA, orderB, 'Student A and Student B must receive different roadmap orders based on their skills');
  
  // Student A has SQL detected, OOP missing
  assert.equal(roadmapA.recommendations.find(r => r.id === 'sql').detected, true);
  assert.equal(roadmapA.recommendations.find(r => r.id === 'oops').detected, false);

  // Student B has OOP detected, SQL missing
  assert.equal(roadmapB.recommendations.find(r => r.id === 'oops').detected, true);
  assert.equal(roadmapB.recommendations.find(r => r.id === 'sql').detected, false);

  // Student A's missing SQL is NOT missing, whereas Student B's SQL IS missing and prioritized early
  assert.ok(orderB.indexOf('sql') < orderB.indexOf('oops'), 'Student B must have missing SQL prioritized before OOP');
  assert.ok(orderA.indexOf('oops') < orderA.indexOf('sql'), 'Student A must have missing OOP prioritized before SQL');

  // Verify learning objective customization
  const learnA_DSA = roadmapA.recommendations.find(r => r.id === 'dsa').learn;
  assert.ok(learnA_DSA.toLowerCase().includes('python'), 'Student A DSA guidance must reference Python context');

  console.log('✓ Test 3 Passed: Distinct roadmaps generated for students with different skill backgrounds.');
}

// Test 4: Edge Case - Student with NO resume / NO skills
{
  const emptyStudent = { skills: [], analysis: {} };
  const roadmapEmpty = resumeGuidance(emptyStudent.analysis, emptyStudent.skills);

  assert.equal(roadmapEmpty.recommendations.length, 7, 'Should produce a complete 7-domain roadmap');
  assert.equal(roadmapEmpty.detected, 0, 'No tracks should be marked detected');
  assert.equal(roadmapEmpty.gaps, 7, 'All 7 tracks should be marked as growth gaps');
  
  // Foundation rank order: dsa, sql, oops, os, cn, cc, apt
  const emptyOrder = roadmapEmpty.recommendations.map(r => r.id);
  assert.deepEqual(emptyOrder, ['dsa', 'sql', 'oops', 'os', 'cn', 'cc', 'apt'], 'Beginner roadmap should follow natural foundational order');
  assert.ok(roadmapEmpty.recommendations.every(r => typeof r.learn === 'string' && r.learn.length > 10));
  console.log('✓ Test 4 Passed: Edge case with no resume / no skills produces sensible foundational roadmap.');
}

// Test 5: Edge Case - Student with ALL target placement skills
{
  const allSkills = [
    'DSA', 'algorithms', 'trees',
    'SQL', 'MySQL', 'database management',
    'OOP', 'inheritance', 'polymorphism',
    'Operating Systems', 'multithreading', 'deadlock',
    'Computer Networks', 'TCP/IP', 'DNS',
    'Cloud Computing', 'AWS', 'Docker',
    'Quantitative Aptitude', 'logical reasoning'
  ];
  const expertStudent = {
    skills: allSkills,
    analysis: {
      skills: allSkills,
      extraction: { fullText: allSkills.join('. ') }
    }
  };
  const roadmapExpert = resumeGuidance(expertStudent.analysis, expertStudent.skills);

  assert.equal(roadmapExpert.recommendations.length, 7, 'Should produce all 7 tracks');
  assert.equal(roadmapExpert.gaps, 0, 'Gaps should be 0');
  assert.equal(roadmapExpert.isAllKnown, true, 'isAllKnown flag should be true');
  assert.ok(roadmapExpert.recommendations.every(r => r.detected === true), 'All tracks must be detected');
  assert.ok(roadmapExpert.recommendations.every(r => r.specialization === 'Advanced Specialization'), 'All tracks must have Advanced Specialization');
  
  // Check that learn objectives are advanced
  const dsaLearn = roadmapExpert.recommendations.find(r => r.id === 'dsa').learn;
  assert.ok(dsaLearn.includes('Dijkstra') || dsaLearn.includes('Trie') || dsaLearn.includes('Segment Trees'), 'Expert DSA must feature advanced algorithms');

  const sqlLearn = roadmapExpert.recommendations.find(r => r.id === 'sql').learn;
  assert.ok(sqlLearn.includes('indexing') || sqlLearn.includes('sharding') || sqlLearn.includes('EXPLAIN'), 'Expert SQL must feature database internals');
  console.log('✓ Test 5 Passed: Edge case with all skills produces Advanced Specialization roadmap.');
}

// Test 6: Caching and Fingerprint Invalidation
{
  const student = {
    id: 'user_123',
    skills: ['Python'],
    analysis: { skills: ['Python'], extraction: { fullText: 'Python engineer' } }
  };
  const fp1 = getRoadmapFingerprint(student, student.analysis);

  // Calling with same state should produce identical fingerprint
  const fp2 = getRoadmapFingerprint(student, student.analysis);
  assert.equal(fp1, fp2, 'Fingerprints must match for unchanged student data');

  // When student updates resume (adds SQL)
  const updatedStudent = {
    id: 'user_123',
    skills: ['Python', 'SQL'],
    analysis: { skills: ['Python', 'SQL'], extraction: { fullText: 'Python engineer with SQL databases' } }
  };
  const fpUpdated = getRoadmapFingerprint(updatedStudent, updatedStudent.analysis);
  assert.notEqual(fp1, fpUpdated, 'Fingerprint must change when skills or resume change, invalidating cache');

  console.log('✓ Test 6 Passed: Fingerprinting and cache invalidation operate deterministically.');
}

console.log('ALL PERSONALIZED ROADMAP TESTS PASSED SUCCESSFULLY!');

