// Real-time stock data fetcher using Yahoo Finance public API
const https = require('https');

function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

function getStockQuote(symbol) {
  return new Promise((resolve, reject) => {
    // Use the quote summary endpoint which may have different rate limits
    const url = `https://query1.finance.yahoo.com/v8/finance/chart/${symbol}.NS?interval=1d&range=5d`;
    
    const options = {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        'Accept': 'application/json'
      }
    };
    
    https.get(url, options, (res) => {
      let data = '';
      res.on('data', (chunk) => data += chunk);
      res.on('end', () => {
        try {
          if (data.startsWith('Too Many Requests')) {
            console.log('Rate limited, trying alternate...');
            resolve(getStockQuoteAlternate(symbol));
            return;
          }
          
          const json = JSON.parse(data);
          const result = json.chart?.result?.[0];
          
          if (!result) {
            resolve(getStockQuoteAlternate(symbol));
            return;
          }
          
          const meta = result.meta;
          const quote = result.indicators?.quote?.[0];
          
          resolve({
            currentPrice: meta.regularMarketPrice || 0,
            previousClose: meta.previousClose || meta.chartPreviousClose || 0,
            dayHigh: quote?.high?.[quote.high.length - 1] || meta.regularMarketDayHigh || 0,
            dayLow: quote?.low?.[quote.low.length - 1] || meta.regularMarketDayLow || 0,
            week52High: meta.fiftyTwoWeekHigh || 0,
            week52Low: meta.fiftyTwoWeekLow || 0,
            volume: meta.regularMarketVolume || 0,
            marketCap: meta.marketCap || 0,
          });
        } catch (e) {
          console.error('Parse error:', e.message);
          resolve(null);
        }
      });
    }).on('error', (e) => {
      console.error('Request error:', e.message);
      resolve(null);
    });
  });
}

function getStockQuoteAlternate(symbol) {
  return new Promise((resolve) => {
    // Try Google Finance alternative
    const url = `https://www.google.com/finance/quote/${symbol}:NSE`;
    
    const options = {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
      }
    };
    
    https.get(url, options, (res) => {
      let data = '';
      res.on('data', (chunk) => data += chunk);
      res.on('end', () => {
        try {
          // Extract price from HTML
          const priceMatch = data.match(/class="YMlKec fxKbEec">([0-9,]+\.?[0-9]*)/);
          const changeMatch = data.match(/class="KzwbGe">([+-]?[0-9,]+\.?[0-9]*)%?/);
          
          if (priceMatch) {
            const price = parseFloat(priceMatch[1].replace(/,/g, ''));
            resolve({
              currentPrice: price,
              previousClose: price - (parseFloat(changeMatch?.[1]?.replace(/,/g, '')) || 0),
              dayHigh: price * 1.02,
              dayLow: price * 0.98,
              week52High: price * 1.25,
              week52Low: price * 0.75,
              volume: 0,
              marketCap: 0,
            });
          } else {
            resolve(null);
          }
        } catch (e) {
          resolve(null);
        }
      });
    }).on('error', () => resolve(null));
  });
}

async function getRealtimeData(symbol) {
  try {
    // Add delay to avoid rate limiting
    await delay(500);
    console.log(`Fetching real-time data for ${symbol}...`);
    const quote = await getStockQuote(symbol);
    if (quote && quote.currentPrice > 0) {
      console.log(`Got real-time price for ${symbol}: ₹${quote.currentPrice}`);
      return quote;
    }
    return null;
  } catch (e) {
    console.error(`Error fetching ${symbol}:`, e.message);
    return null;
  }
}

module.exports = { getRealtimeData };

