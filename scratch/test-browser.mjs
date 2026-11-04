import { spawn } from 'child_process';
import http from 'http';

const chrome = spawn('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', [
  '--headless',
  '--remote-debugging-port=9222',
  '--disable-gpu',
  'https://journals-glasgow-continues-dylan.trycloudflare.com'
]);

await new Promise(r => setTimeout(r, 2000));

http.get('http://127.0.0.1:9222/json', (res) => {
  let body = '';
  res.on('data', chunk => body += chunk);
  res.on('end', () => {
    console.log('Pages:', body);
    chrome.kill();
  });
}).on('error', (e) => {
  console.error('HTTP error:', e.message);
  chrome.kill();
});

