const url = 'http://localhost:4002/api/auth/login';
const res = await fetch(url, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    identifier: 'dhanushathiri.23csd@sonatech.ac.in',
    password: 'Placement@123'
  })
});
const text = await res.text();
console.log('STATUS=' + res.status);
console.log(text);
