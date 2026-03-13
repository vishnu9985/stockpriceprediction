// Test script to check if backend server works
const http = require('http');

const options = {
  hostname: 'localhost',
  port: 5000,
  path: '/api/stocks',
  method: 'GET'
};

const req = http.request(options, (res) => {
  console.log('Status:', res.statusCode);
  let data = '';
  res.on('data', (chunk) => { data += chunk; });
  res.on('end', () => {
    console.log('Response:', data);
  });
});

req.on('error', (e) => {
  console.error('Error:', e.message);
  console.log('Server not running. Please run: node financeai/server/index.js');
});

req.end();

