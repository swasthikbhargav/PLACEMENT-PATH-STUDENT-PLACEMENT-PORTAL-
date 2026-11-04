import assert from 'node:assert/strict';

const API_BASE = 'http://localhost:4001/api';

async function request(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
  });
  const data = await res.json().catch(() => ({}));
  return { status: res.status, ok: res.ok, data };
}

async function runTests() {
  console.log('--- Starting Profile & Resume Verification Tests ---');

  // 1. Login as student
  const studentLogin = await request('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ identifier: '61782323112001', password: 'Placement@123' }),
  });
  assert.equal(studentLogin.status, 200, 'Student login should succeed');
  const studentToken = studentLogin.data.token;
  const initialStudent = studentLogin.data.user;
  const originalName = initialStudent.name;
  const originalCgpa = initialStudent.cgpa;
  console.log(`✓ Student authenticated: ${originalName} (${initialStudent.regNo}), CGPA: ${originalCgpa}`);

  // 2. Student attempts to directly write / modify name and CGPA via PATCH /api/me
  const studentEditAttempt = await request('/me', {
    method: 'PATCH',
    headers: { Authorization: `Bearer ${studentToken}` },
    body: JSON.stringify({
      name: 'Hacked Name Attempt',
      cgpa: 9.99,
      phone: '9876543210',
    }),
  });
  assert.equal(studentEditAttempt.status, 200, 'PATCH /api/me should succeed for allowed fields');
  assert.equal(studentEditAttempt.data.name, originalName, 'Student name must remain unchanged');
  assert.equal(studentEditAttempt.data.cgpa, originalCgpa, 'Student CGPA must remain unchanged');
  assert.equal(studentEditAttempt.data.phone, '9876543210', 'Allowed field (phone) should be updated');
  console.log('✓ Student direct write to name and CGPA correctly ignored/protected.');

  // 3. Coordinator logs in and updates student CGPA via PATCH /api/students/:id
  const adminLogin = await request('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ identifier: 'admin@placement.edu', password: 'Placement@123' }),
  });
  assert.equal(adminLogin.status, 200, 'Coordinator login should succeed');
  const adminToken = adminLogin.data.token;

  const coordinatorCgpaUpdate = await request(`/students/${initialStudent._id || initialStudent.id}`, {
    method: 'PATCH',
    headers: { Authorization: `Bearer ${adminToken}` },
    body: JSON.stringify({ cgpa: 8.75 }),
  });
  assert.equal(coordinatorCgpaUpdate.status, 200, 'Coordinator CGPA update should succeed');
  assert.equal(coordinatorCgpaUpdate.data.cgpa, 8.75, 'Coordinator must be able to update CGPA');
  console.log('✓ Placement coordinator successfully updated student CGPA to 8.75.');

  // 4. Student attempts to upload a resume with a mismatched name
  const mismatchedResumeText = `
Johnathan Doe
johndoe@example.com
Phone: 9876543210
Education: B.Tech Computer Science, CGPA: 9.5
Skills: Python, React, Docker
Projects: Distributed Task Queue
  `;
  const mismatchedUpload = await request('/resume/text', {
    method: 'POST',
    headers: { Authorization: `Bearer ${studentToken}` },
    body: JSON.stringify({ text: mismatchedResumeText }),
  });
  assert.equal(mismatchedUpload.status, 400, 'Mismatched resume should be rejected with 400');
  assert.ok(
    mismatchedUpload.data.nameMismatch === true ||
    mismatchedUpload.data.message.includes('Identity Verification Failed') ||
    mismatchedUpload.data.message.includes('not belong to you'),
    'Server should return identity verification failure message'
  );
  console.log('✓ Identity Verification correctly rejected mismatched resume name.');

  // Verify student profile was untouched
  const profileAfterMismatch = await request('/me', {
    headers: { Authorization: `Bearer ${studentToken}` },
  });
  assert.equal(profileAfterMismatch.data.name, originalName, 'Name must still be original');
  assert.equal(profileAfterMismatch.data.cgpa, 8.75, 'Coordinator-set CGPA must still be 8.75');

  // 5. Student uploads matching resume (case-insensitive with different spacing/casing)
  const matchingResumeText = `
${originalName.toUpperCase()}
student@sonatech.ac.in
Phone: 9123456789
Education: B.Tech CSD, CGPA: 9.80 / 10
Skills: Python, Java, SQL, AWS, Machine Learning
Projects: Placement Path Portal
Certifications: AWS Cloud Practitioner
  `;
  const matchingUpload = await request('/resume/text', {
    method: 'POST',
    headers: { Authorization: `Bearer ${studentToken}` },
    body: JSON.stringify({ text: matchingResumeText }),
  });
  assert.equal(matchingUpload.status, 200, 'Matching resume should succeed');
  assert.ok(matchingUpload.data.score > 0, 'Analysis score should be computed');
  console.log('✓ Valid matching resume successfully processed and analyzed.');

  // Verify profile details after matching upload:
  // Skills/projects extracted, but name and coordinator CGPA remain intact!
  const finalProfile = await request('/me', {
    headers: { Authorization: `Bearer ${studentToken}` },
  });
  assert.equal(finalProfile.data.name, originalName, 'Name must NEVER be overwritten by resume');
  assert.equal(finalProfile.data.cgpa, 8.75, 'Coordinator CGPA must NEVER be overwritten by resume');
  assert.equal(finalProfile.data.onboarded, true, 'Student record onboarded status set');
  assert.ok(finalProfile.data.analysis?.score > 0, 'Analysis score persisted');
  console.log('✓ Name and coordinator CGPA verified intact after resume extraction.');

  console.log('\nALL PROFILE & RESUME VERIFICATION TESTS PASSED SUCCESSFULLY!');
}

runTests().catch((err) => {
  console.error('Test failed:', err);
  process.exit(1);
});

