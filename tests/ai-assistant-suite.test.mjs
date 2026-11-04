import assert from 'node:assert/strict';
import { tutorAnswer, topics } from '../shared/curriculum.js';
import { askAI, aiConfigured } from '../server/ai.js';

console.log('--- Starting AI Study Assistant Verification Suite ---');

// Test A: Greetings and Normal Conversation
const greetings = [
  'Hi',
  'Hello',
  'Hey',
  'Good morning',
  'How are you?',
  'Thank you',
  'What can you do?',
  'Help me',
  'Who are you?'
];

for (const g of greetings) {
  const res = tutorAnswer(g);
  assert.ok(res.answer, `Greeting "${g}" must return an answer`);
  assert.ok(
    !res.answer.toLowerCase().includes('not found') &&
    !res.answer.toLowerCase().includes('could not find a reliable answer'),
    `Greeting "${g}" must not say "not found", got: ${res.answer.slice(0, 80)}`
  );
  assert.equal(res.mode, 'Study-guide assistant');
  console.log(`✓ Greeting passed: "${g}" -> starts with: ${res.answer.split('\n')[0].slice(0, 50)}...`);
}

// Test B: General Educational & Programming Questions
const educationalQueries = [
  { q: 'Explain binary search', expectSource: 'binary-search', keyword: 'binary' },
  { q: 'How do SQL joins work?', expectSource: 'sql', keyword: 'join' },
  { q: 'What is polymorphism in Java?', keyword: 'polymorphism' },
  { q: 'Explain Python lists and dictionaries', keyword: 'python' },
  { q: 'How do pointers work in C++?', keyword: 'pointer' },
  { q: 'What is a closure in JavaScript?', keyword: 'closure' },
  { q: 'Difference between process and thread in OS', keyword: 'process' },
  { q: 'Explain the OSI model 7 layers in computer networks', keyword: 'osi' },
  { q: 'What is IaaS, PaaS, and SaaS in Cloud Computing?', keyword: 'iaas' },
  { q: 'Help me with percentages formulas in aptitude', keyword: 'percentage' },
  { q: 'How do I answer interview questions using the STAR method?', keyword: 'star' }
];

for (const item of educationalQueries) {
  const res = tutorAnswer(item.q);
  assert.ok(res.answer, `Query "${item.q}" must return an answer`);
  assert.ok(
    res.answer.toLowerCase().includes(item.keyword),
    `Query "${item.q}" answer must contain keyword "${item.keyword}"`
  );
  if (item.expectSource) {
    assert.ok(
      res.sources.some(s => s.id === item.expectSource),
      `Query "${item.q}" must link to source ${item.expectSource}`
    );
  }
  // Verify markdown structure (headings or bullet points)
  assert.ok(
    res.answer.includes('#') || res.answer.includes('•') || res.answer.includes('**'),
    `Query "${item.q}" should have formatted structure`
  );
  console.log(`✓ Educational query passed: "${item.q}"`);
}

// Test C: Follow-up Conversation with History
const followUpRes = tutorAnswer('Can you explain more about this?', [
  { role: 'user', content: 'What is binary search?' },
  { role: 'assistant', content: 'Binary search is an efficient algorithm...' }
]);
assert.ok(followUpRes.answer, 'Follow-up query with history must return an answer');
console.log('✓ Follow-up conversation context handling passed.');

// Test D: askAI Adapter Verification
const mockEnv = {
  AI_API_KEY: 'test-api-key-12345',
  AI_BASE_URL: 'https://generativelanguage.googleapis.com/v1beta/openai',
  AI_MODEL: 'gemini-1.5-flash'
};

let capturedRequest = null;
const mockFetch = async (url, options) => {
  capturedRequest = { url, options };
  return {
    ok: true,
    json: async () => ({
      choices: [{ message: { content: '### Python Lists\nA list is an ordered mutable sequence.' } }]
    })
  };
};

const aiResponse = await askAI('Explain Python lists', 'Context notes', mockEnv, mockFetch, [
  { role: 'user', content: 'Hello' },
  { role: 'assistant', content: 'Hi! How can I help?' }
]);

assert.equal(aiResponse, '### Python Lists\nA list is an ordered mutable sequence.');
assert.equal(capturedRequest.url, 'https://generativelanguage.googleapis.com/v1beta/openai/chat/completions');
assert.equal(capturedRequest.options.headers.Authorization, 'Bearer test-api-key-12345');
const requestBody = JSON.parse(capturedRequest.options.body);
assert.equal(requestBody.model, 'gemini-1.5-flash');
assert.ok(requestBody.messages.some(m => m.role === 'system'));
assert.ok(requestBody.messages.some(m => m.role === 'user' && m.content.includes('Explain Python lists')));
assert.ok(requestBody.messages.some(m => m.role === 'assistant' && m.content.includes('Hi! How can I help?')));

// Test E: Security - Non-HTTPS AI endpoint must be rejected
await assert.rejects(
  askAI('Hello', '', { ...mockEnv, AI_BASE_URL: 'http://insecure-endpoint.com' }, mockFetch),
  /HTTPS/
);

// Test F: Missing configuration returns null safely without throwing
const unconfigured = await askAI('Hello', '', {}, async () => { throw Error('Should not be called'); });
assert.equal(unconfigured, null);

console.log('\nALL AI STUDY ASSISTANT SUITE TESTS PASSED SUCCESSFULLY! ✓');

