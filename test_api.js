const http = require('http');

const options = {
  hostname: 'localhost',
  port: 5000,
  path: '/api/stock/RELIANCE',
  method: 'GET'
};

const req = http.request(options, (res) => {
  let data = '';
  res.on('data', (chunk) => {
    data += chunk;
  });
  res.on('end', () => {
    try {
      const json = JSON.parse(data);
      console.log('ROE:', json.data.roe);
      console.log('ROCE:', json.data.roce);
      console.log('Debt to Equity:', json.data.debtToEquity);
      console.log('Full data:', JSON.stringify(json.data, null, 2));
    } catch (e) {
      console.log('Error parsing:', e.message);
      console.log('Raw data:', data);
    }
  });
});

req.on('error', (e) => {
  console.error('Error:', e.message);
});

req.end();
