// Quick test to verify real-time stock data
const http = require('http');

console.log('Testing real-time stock data for RELIANCE...\n');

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
      const result = JSON.parse(data);
      console.log('✅ API Response received!');
      console.log('\n--- Real-Time Data ---');
      console.log('Current Price:', result.data.currentPrice);
      console.log('Previous Close:', result.data.previousClose);
      console.log('Day High:', result.data.dayHigh);
      console.log('Day Low:', result.data.dayLow);
      console.log('Market Cap:', result.data.marketCap);
      console.log('Volume:', result.data.volume);
      console.log('P/E Ratio:', result.data.peTrailing);
      console.log('Beta:', result.data.beta);
      console.log('isRealTime:', result.data.isRealTime);
      console.log('lastUpdated:', result.data.lastUpdated);
      console.log('\n--- Recommendation ---');
      console.log('Analyst Recommendation:', result.data.analystRecommendation);
    } catch (e) {
      console.log('Error parsing response:', e.message);
      console.log('Raw data:', data.substring(0, 500));
    }
  });
});

req.on('error', (e) => {
  console.error('Error:', e.message);
});

req.end();

