import assert from 'node:assert/strict';

const BASE_URL = 'http://localhost:4001';

async function testRoadmapApi() {
  console.log('--- Starting Personalized Roadmap API Tests ---');

  // Step 1: Login as student
  const loginRes = await fetch(`${BASE_URL}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ identifier: '61782323112001', password: 'Placement@123' })
  });
  assert.equal(loginRes.status, 200, 'Student login must succeed');
  const { token, user } = await loginRes.json();
  assert.ok(token, 'Must receive auth token');
  console.log(`✓ Student authenticated: ${user.name} (${user.regNo})`);

  // Step 2: Request personalized roadmap from /api/roadmap/personalized
  const roadmapRes = await fetch(`${BASE_URL}/api/roadmap/personalized`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify({})
  });
  assert.equal(roadmapRes.status, 200, 'Roadmap API must return 200');
  const roadmap = await roadmapRes.json();

  assert.ok(Array.isArray(roadmap.recommendations), 'Must return recommendations array');
  assert.equal(roadmap.recommendations.length, 7, 'Must cover all 7 tracks');
  assert.ok(roadmap.fingerprint, 'Must return fingerprint');
  console.log(`✓ Personalized roadmap received with fingerprint: ${roadmap.fingerprint}`);

  // Step 3: Verify structure of recommendations
  for (const r of roadmap.recommendations) {
    assert.ok(r.id, 'Every recommendation must have an id');
    assert.ok(r.name, 'Every recommendation must have a name');
    assert.ok(r.learn, 'Every recommendation must have tailored learn guidance');
    assert.ok(r.proof, 'Every recommendation must have proof instructions');
    assert.equal(typeof r.detected, 'boolean', 'Detected must be boolean');
  }

  // Step 4: Verify that missing skills are prioritized before detected skills
  const firstDetected = roadmap.recommendations.findIndex(r => r.detected === true);
  const lastMissing = roadmap.recommendations.map(r => r.detected).lastIndexOf(false);
  if (firstDetected !== -1 && lastMissing !== -1) {
    assert.ok(lastMissing < firstDetected, 'All missing skills must be prioritized before detected skills');
    console.log('✓ Missing skills successfully prioritized ahead of detected skills');
  }

  // Step 5: Verify persistence in /api/me
  const meRes = await fetch(`${BASE_URL}/api/me`, {
    headers: { Authorization: `Bearer ${token}` }
  });
  const me = await meRes.json();
  assert.ok(me.analysis?.personalizedRoadmap, 'Personalized roadmap must be persisted in user analysis');
  assert.equal(me.analysis.personalizedRoadmap.fingerprint, roadmap.fingerprint, 'Persisted fingerprint must match');
  console.log('✓ Personalized roadmap verified persisted in user.analysis in database');

  console.log('ALL PERSONALIZED ROADMAP API TESTS PASSED SUCCESSFULLY!');
}

testRoadmapApi().catch(err => {
  console.error('API Test Failed:', err);
  process.exit(1);
});

