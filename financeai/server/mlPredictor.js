// Machine Learning Prediction Module
// Implements various ML algorithms for stock price prediction

// Simple Linear Regression for trend prediction
function linearRegression(values) {
  const n = values.length;
  let sumX = 0, sumY = 0, sumXY = 0, sumX2 = 0;
  
  for (let i = 0; i < n; i++) {
    sumX += i;
    sumY += values[i];
    sumXY += i * values[i];
    sumX2 += i * i;
  }
  
  const slope = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX);
  const intercept = (sumY - slope * sumX) / n;
  
  return { slope, intercept, rSquared: calculateRSquared(values, (x) => slope * x + intercept) };
}

function calculateRSquared(actual, predicted) {
  const mean = actual.reduce((a, b) => a + b, 0) / actual.length;
  const ssTotal = actual.reduce((sum, y) => sum + Math.pow(y - mean, 2), 0);
  const ssResidual = actual.reduce((sum, y, i) => sum + Math.pow(y - predicted(i), 2), 0);
  return 1 - (ssResidual / ssTotal);
}

// Moving Average calculation
function movingAverage(values, window) {
  const result = [];
  for (let i = window - 1; i < values.length; i++) {
    const sum = values.slice(i - window + 1, i + 1).reduce((a, b) => a + b, 0);
    result.push(sum / window);
  }
  return result;
}

// Exponential Moving Average
function ema(values, period) {
  const multiplier = 2 / (period + 1);
  const result = [values[0]];
  
  for (let i = 1; i < values.length; i++) {
    result.push((values[i] - result[i - 1]) * multiplier + result[i - 1]);
  }
  return result;
}

// Calculate RSI (Relative Strength Index)
function calculateRSI(prices, period = 14) {
  const changes = [];
  for (let i = 1; i < prices.length; i++) {
    changes.push(prices[i] - prices[i - 1]);
  }
  
  let gains = 0, losses = 0;
  for (let i = 0; i < period; i++) {
    if (changes[i] > 0) gains += changes[i];
    else losses -= changes[i];
  }
  
  let avgGain = gains / period;
  let avgLoss = losses / period;
  
  const rsiValues = [];
  for (let i = period; i < changes.length; i++) {
    if (changes[i] > 0) {
      avgGain = (avgGain * (period - 1) + changes[i]) / period;
      avgLoss = (avgLoss * (period - 1)) / period;
    } else {
      avgGain = (avgGain * (period - 1)) / period;
      avgLoss = (avgLoss * (period - 1) - changes[i]) / period;
    }
    
    const rs = avgLoss === 0 ? 100 : avgGain / avgLoss;
    rsiValues.push(100 - (100 / (1 + rs)));
  }
  
  return rsiValues;
}

// Monte Carlo Simulation for price paths
function monteCarloSimulation(startPrice, volatility, days, simulations = 1000) {
  const paths = [];
  const returns = [];
  
  for (let s = 0; s < simulations; s++) {
    const path = [startPrice];
    let price = startPrice;
    
    for (let d = 1; d <= days; d++) {
      const randomShock = (Math.random() + Math.random() + Math.random() + Math.random() - 2) * volatility;
      price = price * (1 + randomShock);
      path.push(price);
    }
    
    paths.push(path);
    returns.push(path[path.length - 1]);
  }
  
  returns.sort((a, b) => a - b);
  
  return {
    paths,
    percentile5: returns[Math.floor(simulations * 0.05)],
    percentile25: returns[Math.floor(simulations * 0.25)],
    percentile50: returns[Math.floor(simulations * 0.50)],
    percentile75: returns[Math.floor(simulations * 0.75)],
    percentile95: returns[Math.floor(simulations * 0.95)],
    expected: returns.reduce((a, b) => a + b, 0) / simulations,
    confidence: calculateConfidence(returns)
  };
}

function calculateConfidence(returns) {
  const mean = returns.reduce((a, b) => a + b, 0) / returns.length;
  const variance = returns.reduce((sum, r) => sum + Math.pow(r - mean, 2), 0) / returns.length;
  const stdDev = Math.sqrt(variance);
  const coefficientOfVariation = stdDev / mean;
  
  // Lower CV = higher confidence
  if (coefficientOfVariation < 0.1) return 'High';
  if (coefficientOfVariation < 0.25) return 'Medium';
  return 'Low';
}

// Calculate volatility
function calculateVolatility(prices) {
  const returns = [];
  for (let i = 1; i < prices.length; i++) {
    returns.push(Math.log(prices[i] / prices[i - 1]));
  }
  
  const mean = returns.reduce((a, b) => a + b, 0) / returns.length;
  const variance = returns.reduce((sum, r) => sum + Math.pow(r - mean, 2), 0) / returns.length;
  return Math.sqrt(variance * 252); // Annualized volatility
}

// LSTM-style prediction using historical patterns
function predictWithPatterns(historicalPrices, daysToPredict) {
  const prices = historicalPrices.map(p => p.price);
  const volumes = historicalPrices.map(p => p.volume);
  
  // Calculate various indicators
  const sma20 = movingAverage(prices, 20);
  const sma50 = movingAverage(prices, 50);
  const ema20 = ema(prices, 20);
  const rsi = calculateRSI(prices);
  const volatility = calculateVolatility(prices);
  
  // Calculate trend strength
  const trendRegression = linearRegression(prices.slice(-30));
  const trendStrength = Math.abs(trendRegression.slope) / (prices[prices.length - 1] / 100);
  
  // Calculate momentum
  const momentum = (prices[prices.length - 1] - prices[Math.max(0, prices.length - 20)]) / prices[Math.max(0, prices.length - 20)] * 100;
  
  // Make predictions with weighted average of multiple methods
  const predictions = [];
  const lastPrice = prices[prices.length - 1];
  
  // Method 1: Linear regression extrapolation
  const lrPrediction = lastPrice + trendRegression.slope * daysToPredict;
  
  // Method 2: Mean reversion
  const avgPrice = prices.reduce((a, b) => a + b, 0) / prices.length;
  const meanReversionTarget = (lastPrice * 0.7 + avgPrice * 0.3);
  
  // Method 3: Monte Carlo
  const mcResult = monteCarloSimulation(lastPrice, volatility, daysToPredict, 500);
  
  // Weighted ensemble prediction
  for (let day = 1; day <= daysToPredict; day++) {
    const dayFactor = day / daysToPredict;
    
    // Adjust weights based on trend
    const lrWeight = trendStrength > 2 ? 0.5 : 0.3;
    const mrWeight = trendStrength < 1 ? 0.4 : 0.2;
    const mcWeight = 1 - lrWeight - mrWeight;
    
    // Calculate prediction starting from lastPrice and adding incremental changes
    // Linear regression: price at day = lastPrice + slope * day
    const lrDayPrediction = lastPrice + trendRegression.slope * day;
    
    // Mean reversion: gradually move towards average
    const mrDayPrediction = lastPrice + (meanReversionTarget - lastPrice) * dayFactor;
    
    // Monte Carlo: use expected value
    const mcDayPrediction = mcResult.expected;
    
    // Weighted ensemble - all predictions should be based on lastPrice
    const predictedPrice = 
      lrDayPrediction * lrWeight +
      mrDayPrediction * mrWeight +
      mcDayPrediction * mcWeight;
    
  // Calculate confidence based on RSI and trend strength
    const currentRSI = rsi.length > 0 ? rsi[rsi.length - 1] : 50;
    let confidence = 0.5;
    
    if (currentRSI < 30 || currentRSI > 70) {
      confidence = 0.7; // Oversold/overbought - higher confidence
    } else if (Math.abs(trendRegression.rSquared) > 0.7) {
      confidence = 0.8; // Strong trend
    }
    
    predictions.push({
      day,
      date: new Date(Date.now() + day * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      predictedPrice: parseFloat(predictedPrice.toFixed(2)),
      confidence: parseFloat(confidence.toFixed(2)),
      upperBound: parseFloat((predictedPrice * (1 + volatility * Math.sqrt(day / 252) * 1.96)).toFixed(2)),
      lowerBound: parseFloat((predictedPrice * (1 - volatility * Math.sqrt(day / 252) * 1.96)).toFixed(2)),
      trend: predictedPrice > lastPrice ? 'Bullish' : 'Bearish',
      factors: {
        momentum: momentum.toFixed(2),
        trendStrength: trendStrength.toFixed(2),
        rsi: currentRSI.toFixed(2),
        volatility: (volatility * 100).toFixed(2)
      }
    });
  }
  
  const finalRSI = rsi.length > 0 ? rsi[rsi.length - 1] : 50;
  
  return {
    predictions,
    monteCarlo: {
      percentile5: mcResult.percentile5,
      percentile25: mcResult.percentile25,
      percentile50: mcResult.percentile50,
      percentile75: mcResult.percentile75,
      percentile95: mcResult.percentile95,
      confidence: mcResult.confidence
    },
    technicalIndicators: {
      sma20: sma20.length > 0 ? sma20[sma20.length - 1] : null,
      sma50: sma50.length > 0 ? sma50[sma50.length - 1] : null,
      ema20: ema20.length > 0 ? ema20[ema20.length - 1] : null,
      currentRSI: finalRSI,
      volatility: (volatility * 100).toFixed(2),
      trend: trendRegression.slope > 0 ? 'Uptrend' : 'Downtrend',
      trendStrength: trendStrength.toFixed(2),
      rSquared: trendRegression.rSquared.toFixed(2)
    },
    sentiment: calculateSentiment(momentum, finalRSI, trendStrength)
  };
}

function calculateSentiment(momentum, rsi, trendStrength) {
  let score = 50; // Neutral
  
  // Momentum contribution
  if (momentum > 10) score += 15;
  else if (momentum > 5) score += 10;
  else if (momentum < -10) score -= 15;
  else if (momentum < -5) score -= 10;
  
  // RSI contribution (50-70 is bullish, 30-50 is bearish)
  if (rsi > 70) score -= 10; // Overbought
  else if (rsi > 60) score += 10;
  else if (rsi < 30) score += 10; // Oversold
  else if (rsi < 40) score -= 10;
  
  // Trend strength contribution
  if (trendStrength > 3) score += 10;
  else if (trendStrength > 2) score += 5;
  else if (trendStrength < 0.5) score -= 10;
  
  score = Math.max(0, Math.min(100, score));
  
  let label;
  if (score >= 70) label = 'Strongly Bullish';
  else if (score >= 55) label = 'Bullish';
  else if (score >= 45) label = 'Neutral';
  else if (score >= 30) label = 'Bearish';
  else label = 'Strongly Bearish';
  
  return {
    score,
    label,
    factors: {
      momentum: momentum > 0 ? 'Positive' : 'Negative',
      rsi: rsi > 50 ? 'Overbought Zone' : 'Oversold Zone',
      trend: trendStrength > 1.5 ? 'Strong' : 'Weak'
    }
  };
}

// Generate long-term predictions using multiple models
function generateLongTermPredictions(stockData) {
  const prices = stockData.historicalPrices.map(p => p.price);
  const predictions = [];
  
  // Multiple time horizons
  const horizons = [
    { name: '3 Months', days: 90, weight: 0.35 },
    { name: '6 Months', days: 180, weight: 0.30 },
    { name: '1 Year', days: 365, weight: 0.20 },
    { name: '2 Years', days: 730, weight: 0.15 }
  ];
  
  const currentPrice = prices[prices.length - 1];
  const volatility = calculateVolatility(prices);
  const lr = linearRegression(prices.slice(-60));
  
  for (const horizon of horizons) {
    const mcResult = monteCarloSimulation(currentPrice, volatility, horizon.days, 1000);
    
    // Combine models
    const linearExtrapolation = currentPrice + lr.slope * horizon.days;
    const growthRate = Math.pow(mcResult.percentile50 / currentPrice, 365 / horizon.days) - 1;
    
    const predictedPrice = 
      linearExtrapolation * 0.4 + 
      mcResult.percentile50 * 0.4 +
      currentPrice * (1 + growthRate) * 0.2;
    
    predictions.push({
      horizon: horizon.name,
      days: horizon.days,
      currentPrice: parseFloat(currentPrice.toFixed(2)),
      predictedPrice: parseFloat(predictedPrice.toFixed(2)),
      expectedReturn: parseFloat(((predictedPrice / currentPrice - 1) * 100).toFixed(2)),
      confidence: mcResult.confidence,
      percentile5: parseFloat(mcResult.percentile5.toFixed(2)),
      percentile25: parseFloat(mcResult.percentile25.toFixed(2)),
      percentile50: parseFloat(mcResult.percentile50.toFixed(2)),
      percentile75: parseFloat(mcResult.percentile75.toFixed(2)),
      percentile95: parseFloat(mcResult.percentile95.toFixed(2)),
      riskLevel: volatility > 0.3 ? 'High' : volatility > 0.15 ? 'Medium' : 'Low'
    });
  }
  
  return predictions;
}

module.exports = {
  linearRegression,
  movingAverage,
  ema,
  calculateRSI,
  monteCarloSimulation,
  calculateVolatility,
  predictWithPatterns,
  generateLongTermPredictions,
  calculateSentiment
};

