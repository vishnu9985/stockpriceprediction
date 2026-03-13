// Financial Analysis Service
// Handles all valuation calculations, predictions, and recommendations

// Calculate DCF (Discounted Cash Flow) intrinsic value
export const calculateDCF = (stockData, discountRate = 0.12, terminalGrowthRate = 0.03) => {
  const { predictions, freeCashFlow, ebitda } = stockData;
  
  // Use average of FCF and EBITDA * 0.8 as proxy for cash flow
  const baseCashFlow = freeCashFlow > 0 ? freeCashFlow : ebitda * 0.8;
  
  let projectedCashFlows = [];
  let cumulativePV = 0;
  
  for (let i = 0; i < 5; i++) {
    const growthRate = predictions[i]?.profitGrowth / 100 || 0.12;
    const cashFlow = baseCashFlow * Math.pow(1 + growthRate, i + 1);
    const discountFactor = Math.pow(1 + discountRate, i + 1);
    const pv = cashFlow / discountFactor;
    
    projectedCashFlows.push({
      year: predictions[i]?.year || new Date().getFullYear() + i + 1,
      cashFlow: Math.round(cashFlow),
      discountFactor: parseFloat(discountFactor.toFixed(3)),
      presentValue: Math.round(pv),
    });
    
    cumulativePV += pv;
  }
  
  // Terminal value
  const terminalCashFlow = baseCashFlow * Math.pow(1 + predictions[4]?.profitGrowth / 100, 6) * (1 + terminalGrowthRate);
  const terminalValue = terminalCashFlow / (discountRate - terminalGrowthRate);
  const terminalPV = terminalValue / Math.pow(1 + discountRate, 5);
  
  const totalIntrinsicValue = cumulativePV + terminalPV;
  const perShareValue = totalIntrinsicValue / stockData.sharesOutstanding;
  
  return {
    intrinsicValue: Math.round(totalIntrinsicValue),
    perShareValue: parseFloat(perShareValue.toFixed(2)),
    projectedCashFlows,
    terminalValue: Math.round(terminalValue),
    terminalPV: Math.round(terminalPV),
    discountRate: discountRate * 100,
    terminalGrowthRate: terminalGrowthRate * 100,
  };
};

// Calculate Relative Valuation
export const calculateRelativeValuation = (stockData) => {
  const { 
    currentPrice, peTrailing, peForward, priceToBook, evToEbitda, 
    eps, bookValue, ebitda, sector 
  } = stockData;
  
  // Industry average benchmarks (Indian market)
  const industryBenchmarks = {
    'IT Services': { pe: 25, pb: 6, evEbitda: 18 },
    'Private Bank': { pe: 15, pb: 2, evEbitda: 10 },
    'Public Bank': { pe: 12, pb: 1.2, evEbitda: 8 },
    'FMCG': { pe: 30, pb: 8, evEbitda: 22 },
    'Pharma': { pe: 22, pb: 4, evEbitda: 16 },
    'Automobile': { pe: 20, pb: 5, evEbitda: 14 },
    'Conglomerate': { pe: 20, pb: 3, evEbitda: 12 },
    'Telecom': { pe: 18, pb: 3, evEbitda: 10 },
    'NBFC': { pe: 18, pb: 3, evEbitda: 12 },
    'Construction': { pe: 22, pb: 4, evEbitda: 15 },
    'Jewelry & Watch': { pe: 35, pb: 10, evEbitda: 25 },
    'Ports': { pe: 18, pb: 4, evEbitda: 12 },
    'Paints': { pe: 35, pb: 10, evEbitda: 25 },
    'Other': { pe: 22, pb: 4, evEbitda: 15 },
  };
  
  const benchmark = industryBenchmarks[sector] || industryBenchmarks['Other'];
  
  // Calculate fair values based on different metrics
  const fairValuePE = eps * benchmark.pe;
  const fairValuePB = bookValue * benchmark.pb;
  const fairValueEVEBITDA = (ebitda * benchmark.evEbitda) / stockData.sharesOutstanding;
  
  // Calculate valuation premium/discount
  const pePremium = ((peTrailing - benchmark.pe) / benchmark.pe) * 100;
  const pbPremium = ((priceToBook - benchmark.pb) / benchmark.pb) * 100;
  const evebitdaPremium = ((evToEbitda - benchmark.evEbitda) / benchmark.evEbitda) * 100;
  
  // Weighted average fair value
  const weightedFairValue = (fairValuePE * 0.4 + fairValuePB * 0.3 + fairValueEVEBITDA * 0.3);
  
  return {
    fairValuePE: parseFloat(fairValuePE.toFixed(2)),
    fairValuePB: parseFloat(fairValuePB.toFixed(2)),
    fairValueEVEBITDA: parseFloat(fairValueEVEBITDA.toFixed(2)),
    weightedFairValue: parseFloat(weightedFairValue.toFixed(2)),
    benchmark,
    premiums: {
      pe: parseFloat(pePremium.toFixed(2)),
      pb: parseFloat(pbPremium.toFixed(2)),
      evebitda: parseFloat(evebitdaPremium.toFixed(2)),
    },
    currentPrice,
  };
};

// Analyze fundamentals
export const analyzeFundamentals = (stockData) => {
  const {
    debtToEquity, roe, roce, promoterHolding, revenue, netProfit,
    currentRatio, quickRatio, financialData, netMargin, operatingMargin
  } = stockData;
  
  // Revenue growth consistency
  let revenueGrowthRates = [];
  for (let i = 1; i < financialData.length; i++) {
    const growth = ((financialData[i].revenue - financialData[i-1].revenue) / financialData[i-1].revenue) * 100;
    revenueGrowthRates.push(growth);
  }
  const avgRevenueGrowth = revenueGrowthRates.reduce((a, b) => a + b, 0) / revenueGrowthRates.length;
  const revenueConsistency = calculateConsistency(revenueGrowthRates);
  
  // Profit growth trend
  let profitGrowthRates = [];
  for (let i = 1; i < financialData.length; i++) {
    const growth = ((financialData[i].netProfit - financialData[i-1].netProfit) / financialData[i-1].netProfit) * 100;
    profitGrowthRates.push(growth);
  }
  const avgProfitGrowth = profitGrowthRates.length > 0 
    ? profitGrowthRates.reduce((a, b) => a + b, 0) / profitGrowthRates.length 
    : 0;
  
  // Score each fundamental factor
  const scores = {
    debtToEquity: scoreDebtToEquity(debtToEquity),
    roe: scoreROE(roe),
    roce: scoreROCE(roce),
    promoterHolding: scorePromoterHolding(promoterHolding),
    revenueConsistency: revenueConsistency.score,
    profitability: scoreProfitability(netMargin, operatingMargin),
    liquidity: scoreLiquidity(currentRatio, quickRatio),
  };
  
  const totalScore = Object.values(scores).reduce((a, b) => a + b, 0);
  const maxScore = Object.keys(scores).length * 10;
  const overallScore = Math.round((totalScore / maxScore) * 100);
  
  // Determine strength level
  let strength;
  if (overallScore >= 70) {
    strength = 'Strong';
  } else if (overallScore >= 50) {
    strength = 'Average';
  } else {
    strength = 'Weak';
  }
  
  return {
    scores,
    totalScore,
    maxScore,
    overallScore,
    strength,
    metrics: {
      debtToEquity: parseFloat(debtToEquity.toFixed(2)),
      roe: parseFloat(roe.toFixed(2)),
      roce: parseFloat(roce.toFixed(2)),
      promoterHolding: parseFloat(promoterHolding.toFixed(2)),
      revenueGrowth: parseFloat(avgRevenueGrowth.toFixed(2)),
      profitGrowth: parseFloat(avgProfitGrowth.toFixed(2)),
      revenueConsistency: revenueConsistency.label,
      netMargin: parseFloat(netMargin.toFixed(2)),
      operatingMargin: parseFloat(operatingMargin.toFixed(2)),
      currentRatio: parseFloat(currentRatio.toFixed(2)),
      quickRatio: parseFloat(quickRatio.toFixed(2)),
    },
    risks: identifyRisks(stockData, scores),
  };
};

// Helper functions
const calculateConsistency = (rates) => {
  if (rates.length === 0) return { score: 5, label: 'N/A' };
  
  const avg = rates.reduce((a, b) => a + b, 0) / rates.length;
  const variance = rates.reduce((sum, rate) => sum + Math.pow(rate - avg, 2), 0) / rates.length;
  const stdDev = Math.sqrt(variance);
  const coefficientOfVariation = Math.abs(stdDev / avg);
  
  let score, label;
  if (coefficientOfVariation < 0.15) {
    score = 10;
    label = 'Excellent';
  } else if (coefficientOfVariation < 0.3) {
    score = 8;
    label = 'Good';
  } else if (coefficientOfVariation < 0.5) {
    score = 6;
    label = 'Average';
  } else {
    score = 4;
    label = 'Poor';
  }
  
  return { score, label };
};

const scoreDebtToEquity = (de) => {
  if (de < 0.5) return 10;
  if (de < 1) return 8;
  if (de < 1.5) return 6;
  if (de < 2) return 4;
  return 2;
};

const scoreROE = (roe) => {
  if (roe > 20) return 10;
  if (roe > 15) return 8;
  if (roe > 10) return 6;
  if (roe > 5) return 4;
  return 2;
};

const scoreROCE = (roce) => {
  if (roce > 18) return 10;
  if (roce > 12) return 8;
  if (roce > 8) return 6;
  if (roce > 4) return 4;
  return 2;
};

const scorePromoterHolding = (holding) => {
  if (holding > 50) return 10;
  if (holding > 35) return 8;
  if (holding > 20) return 6;
  if (holding > 10) return 4;
  return 2;
};

const scoreProfitability = (netMargin, opMargin) => {
  const avg = (netMargin + opMargin) / 2;
  if (avg > 25) return 10;
  if (avg > 18) return 8;
  if (avg > 12) return 6;
  if (avg > 6) return 4;
  return 2;
};

const scoreLiquidity = (cr, qr) => {
  if (cr > 2 && qr > 1.5) return 10;
  if (cr > 1.5 && qr > 1) return 8;
  if (cr > 1 && qr > 0.8) return 6;
  if (cr > 0.8) return 4;
  return 2;
};

const identifyRisks = (stockData, scores) => {
  const risks = [];
  
  if (scores.debtToEquity <= 4) {
    risks.push({ type: 'High Debt', severity: 'High', description: 'High debt-to-equity ratio indicates financial risk' });
  }
  
  if (scores.roe <= 4) {
    risks.push({ type: 'Low Returns', severity: 'Medium', description: 'Low return on equity suggests inefficient capital usage' });
  }
  
  if (scores.promoterHolding <= 4) {
    risks.push({ type: 'Low Promoter Holding', severity: 'Medium', description: 'Low promoter holding may indicate lack of confidence' });
  }
  
  if (scores.revenueConsistency <= 4) {
    risks.push({ type: 'Inconsistent Revenue', severity: 'Medium', description: 'Revenue growth is inconsistent' });
  }
  
  if (stockData.peTrailing > stockData.peForward * 2) {
    risks.push({ type: 'Overvaluation', severity: 'High', description: 'Stock appears significantly overvalued based on PE ratio' });
  }
  
  if (stockData.debtToEquity > 2) {
    risks.push({ type: 'High Leverage', severity: 'High', description: 'Company has high financial leverage' });
  }
  
  if (stockData.evToEbitda > 25) {
    risks.push({ type: 'High EV/EBITDA', severity: 'Medium', description: 'High enterprise value relative to earnings' });
  }
  
  return risks;
};

// Generate investment recommendation
export const generateRecommendation = (stockData, dcfValue, relativeValuation, fundamentals) => {
  const { currentPrice } = stockData;
  
  // Calculate margins
  const dcfMargin = ((dcfValue.perShareValue - currentPrice) / currentPrice) * 100;
  const relativeMargin = ((relativeValuation.weightedFairValue - currentPrice) / currentPrice) * 100;
  const avgMargin = (dcfMargin + relativeMargin) / 2;
  
  // Target prices
  const targetPrice1Year = currentPrice * (1 + (fundamentals.metrics.profitGrowth / 100));
  const targetPrice2Year = currentPrice * Math.pow(1 + (fundamentals.metrics.profitGrowth / 100), 2);
  
  // Buying range (20-30% below fair value)
  const bestBuyingPrice = currentPrice * 0.7;
  const fairValue = (dcfValue.perShareValue + relativeValuation.weightedFairValue) / 2;
  
  // Determine recommendation
  let recommendation;
  if (avgMargin > 30 && fundamentals.overallScore >= 70 && fundamentals.risks.length === 0) {
    recommendation = 'Strong Buy';
  } else if (avgMargin > 20 && fundamentals.overallScore >= 60) {
    recommendation = 'Buy';
  } else if (avgMargin > 0 && fundamentals.overallScore >= 50) {
    recommendation = 'Hold';
  } else if (avgMargin > -15) {
    recommendation = 'Hold';
  } else {
    recommendation = 'Avoid';
  }
  
  return {
    recommendation,
    currentPrice: parseFloat(currentPrice.toFixed(2)),
    intrinsicValueDCF: dcfValue.perShareValue,
    intrinsicValueRelative: relativeValuation.weightedFairValue,
    averageIntrinsicValue: parseFloat(fairValue.toFixed(2)),
    upsidePotential: parseFloat(avgMargin.toFixed(2)),
    bestBuyingPrice: parseFloat(bestBuyingPrice.toFixed(2)),
    fairValuePrice: parseFloat(fairValue.toFixed(2)),
    targetPrice1Year: parseFloat(targetPrice1Year.toFixed(2)),
    targetPrice2Year: parseFloat(targetPrice2Year.toFixed(2)),
    fundamentalScore: fundamentals.overallScore,
    fundamentalStrength: fundamentals.strength,
    buyingRange: {
      low: parseFloat(bestBuyingPrice.toFixed(2)),
      high: parseFloat((fairValue * 0.9).toFixed(2)),
    },
  };
};

// Export all analysis
export const performFullAnalysis = async (stockData) => {
  const dcfValue = calculateDCF(stockData);
  const relativeValuation = calculateRelativeValuation(stockData);
  const fundamentals = analyzeFundamentals(stockData);
  const recommendation = generateRecommendation(stockData, dcfValue, relativeValuation, fundamentals);
  
  return {
    dcfValue,
    relativeValuation,
    fundamentals,
    recommendation,
  };
};

