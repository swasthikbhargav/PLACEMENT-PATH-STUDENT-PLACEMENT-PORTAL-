import { spawn } from 'child_process';
import http from 'http';

const chrome = spawn('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', [
  '--headless',
  '--remote-debugging-port=9222',
  '--disable-gpu',
  'about:blank'
]);

await new Promise(r => setTimeout(r, 2000));

const req = http.request({
  hostname: '127.0.0.1',
  port: 9222,
  path: '/json/new?about:blank',
  method: 'PUT'
}, (res) => {
  let body = '';
  res.on('data', chunk => body += chunk);
  res.on('end', async () => {
    const page = JSON.parse(body);
    console.log('Connecting to:', page.webSocketDebuggerUrl);

    const ws = new WebSocket(page.webSocketDebuggerUrl);
    ws.onopen = () => {
      ws.send(JSON.stringify({ id: 1, method: 'Runtime.enable' }));
      ws.send(JSON.stringify({ id: 2, method: 'Log.enable' }));
      ws.send(JSON.stringify({ id: 3, method: 'Page.enable' }));
      ws.send(JSON.stringify({ id: 4, method: 'Network.enable' }));
      ws.send(JSON.stringify({ id: 5, method: 'Page.navigate', params: { url: 'https://journals-glasgow-continues-dylan.trycloudflare.com/' } }));
    };

    ws.onmessage = (event) => {
      const msg = JSON.parse(event.data);
      if (msg.method === 'Network.loadingFailed') {
        console.error('[NETWORK FAILED]', msg.params.requestId, msg.params.errorText, msg.params.type);
      }
      if (msg.method === 'Network.responseReceived') {
        console.log('[NETWORK RESP]', msg.params.response.status, msg.params.response.url);
      }
      if (msg.method === 'Log.entryAdded') {
        console.log('[LOG]', msg.params.entry);
      }
      if (msg.method === 'Runtime.consoleAPICalled') {
        console.log('[CONSOLE]', msg.params.type, msg.params.args.map(a => a.value || a.description));
      }
      if (msg.method === 'Runtime.exceptionThrown') {
        console.error('[EXCEPTION]', JSON.stringify(msg.params.exceptionDetails, null, 2));
      }
      if (msg.id === 10) {
        console.log('Root HTML result:', JSON.stringify(msg.result));
        ws.close();
        chrome.kill();
        process.exit(0);
      }
    };

    await new Promise(r => setTimeout(r, 6000));

    ws.send(JSON.stringify({
      id: 10,
      method: 'Runtime.evaluate',
      params: { expression: 'document.getElementById("root")?.innerHTML' }
    }));
  });
});

req.on('error', (e) => {
  console.error('HTTP error:', e.message);
  chrome.kill();
});
req.end();
