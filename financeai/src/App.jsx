import { useState, useEffect } from 'react';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  AreaChart, Area, BarChart, Bar, Legend 
} from 'recharts';
import { 
  Search, TrendingUp, TrendingDown, AlertTriangle, CheckCircle, 
  XCircle, Info, ArrowUp, ArrowDown, DollarSign, BarChart3, 
  PieChart, Target, Shield, Activity, Building2
} from 'lucide-react';
import { fetchStockData, searchStocks, getStockList } from './services/stockData';
import './App.css';

function App() {
  const [selectedStock, setSelectedStock] = useState(null);
  const [stockData, setStockData] = useState(null);
  const [analysis, setAnalysis] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');
  const [livePrice, setLivePrice] = useState(null);
  const [priceDirection, setPriceDirection] = useState(null);
  const [stocks, setStocks] = useState([]);

  // Load stock list on mount
  useEffect(() => {
    const loadStocks = async () => {
      try {
        const stockList = await getStockList();
        setStocks(stockList);
      } catch (error) {
        console.error('Error loading stocks:', error);
      }
    };
    loadStocks();
  }, []);

  // Live price update simulation
  useEffect(() => {
    if (!stockData) return;
    
    const interval = setInterval(() => {
      const variation = (Math.random() - 0.5) * 0.5;
      const newPrice = stockData.currentPrice * (1 + variation / 100);
      setLivePrice(parseFloat(newPrice.toFixed(2)));
      setPriceDirection(variation > 0 ? 'up' : 'down');
    }, 3000);

    return () => clearInterval(interval);
  }, [stockData]);

  const handleSearch = async (query) => {
    setSearchQuery(query);
    if (query.length > 0) {
      try {
        const results = await searchStocks(query);
        setSearchResults(results);
      } catch (error) {
        console.error('Search error:', error);
        setSearchResults([]);
      }
    } else {
      setSearchResults([]);
    }
  };

  const selectStock = async (stock) => {
    setLoading(true);
    setSelectedStock(stock);
    setSearchQuery('');
    setSearchResults([]);
    
    try {
      const data = await fetchStockData(stock.symbol);
      setStockData(data);
      setAnalysis(data.analysis); // Use analysis from backend
      setLivePrice(data.currentPrice);
    } catch (error) {
      console.error('Error loading stock data:', error);
      alert('Error loading stock data: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const formatNumber = (num) => {
    if (!num) return '0';
    if (num >= 10000000) return (num / 10000000).toFixed(2) + ' Cr';
    if (num >= 100000) return (num / 100000).toFixed(2) + ' L';
    if (num >= 1000) return (num / 1000).toFixed(2) + ' K';
    return num.toString();
  };

  const formatCurrency = (num) => {
    if (!num) return '₹0';
    return '₹' + num.toLocaleString('en-IN');
  };

  const getRecommendationColor = (rec) => {
    if (rec === 'Strong Buy' || rec === 'Buy') return '#22c55e';
    if (rec === 'Hold') return '#f59e0b';
    return '#ef4444';
  };

  const getScoreColor = (score) => {
    if (score >= 70) return '#22c55e';
    if (score >= 50) return '#f59e0b';
    return '#ef4444';
  };

  return (
    <div className="app">
      <header className="header">
        <div className="logo">
          <Activity size={32} />
          <h1>FinanceAI - Indian Stock Analyzer</h1>
        </div>
        <div className="search-container">
          <Search className="search-icon" size={20} />
          <input
            type="text"
            placeholder="Search Indian stocks (e.g., RELIANCE, TCS, HDFCBANK)..."
            value={searchQuery}
            onChange={(e) => handleSearch(e.target.value)}
            className="search-input"
          />
          {searchResults.length > 0 && (
            <div className="search-results">
              {searchResults.map(stock => (
                <div 
                  key={stock.symbol} 
                  className="search-result-item"
                  onClick={() => selectStock(stock)}
                >
                  <span className="stock-symbol">{stock.symbol}</span>
                  <span className="stock-name">{stock.name}</span>
                  <span className="stock-sector">{stock.sector}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </header>

      {!selectedStock && !loading && (
        <div className="stock-selection">
          <h2>Select an Indian Stock to Analyze</h2>
          <div className="stock-grid">
            {stocks.map(stock => (
              <div 
                key={stock.symbol} 
                className="stock-card"
                onClick={() => selectStock(stock)}
              >
                <div className="stock-card-symbol">{stock.symbol}</div>
                <div className="stock-card-name">{stock.name}</div>
                <div className="stock-card-sector">{stock.sector}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {loading && (
        <div className="loading">
          <div className="spinner"></div>
          <p>Analyzing stock data...</p>
        </div>
      )}

      {stockData && analysis && !loading && (
        <div className="analysis-container">
          {/* Stock Header */}
          <div className="stock-header">
            <div className="stock-info">
              <h2>{stockData.symbol}</h2>
              <p className="company-name">{stockData.name}</p>
              <p className="sector">{stockData.sector}</p>
            </div>
            <div className="price-section">
              <div className="current-price">
                <span className="price-label">Current Price</span>
                <span className="price-value">
                  {priceDirection === 'up' ? <ArrowUp size={16} /> : priceDirection === 'down' ? <ArrowDown size={16} /> : null}
                  {formatCurrency(livePrice || stockData.currentPrice)}
                </span>
              </div>
              <div className="price-change">
                <span className={livePrice > stockData.previousClose ? 'positive' : 'negative'}>
                  {livePrice > stockData.previousClose ? '+' : ''}
                  {((livePrice - stockData.previousClose) / stockData.previousClose * 100).toFixed(2)}%
                </span>
                <span className="change-label">Today</span>
              </div>
            </div>
          </div>

          {/* Tabs */}
          <div className="tabs">
            <button 
              className={`tab ${activeTab === 'overview' ? 'active' : ''}`}
              onClick={() => setActiveTab('overview')}
            >
              Overview
            </button>
            <button 
              className={`tab ${activeTab === 'financials' ? 'active' : ''}`}
              onClick={() => setActiveTab('financials')}
            >
              Financials
            </button>
            <button 
              className={`tab ${activeTab === 'predictions' ? 'active' : ''}`}
              onClick={() => setActiveTab('predictions')}
            >
              ML Predictions
            </button>
            <button 
              className={`tab ${activeTab === 'valuation' ? 'active' : ''}`}
              onClick={() => setActiveTab('valuation')}
            >
              Valuation
            </button>
            <button 
              className={`tab ${activeTab === 'fundamentals' ? 'active' : ''}`}
              onClick={() => setActiveTab('fundamentals')}
            >
              Fundamentals
            </button>
            <button 
              className={`tab ${activeTab === 'summary' ? 'active' : ''}`}
              onClick={() => setActiveTab('summary')}
            >
              Summary
            </button>
          </div>

          {/* Tab Content */}
          <div className="tab-content">
            {activeTab === 'overview' && (
              <div className="overview-tab">
                <div className="chart-section">
                  <h3><BarChart3 size={20} /> Historical Price Chart</h3>
                  <ResponsiveContainer width="100%" height={400}>
                    <AreaChart data={stockData.historicalPrices}>
                      <defs>
                        <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8}/>
                          <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                      <XAxis dataKey="date" stroke="#9ca3af" fontSize={12} />
                      <YAxis stroke="#9ca3af" fontSize={12} domain={['auto', 'auto']} />
                      <Tooltip 
                        contentStyle={{ backgroundColor: '#1f2937', border: 'none', borderRadius: '8px' }}
                        labelStyle={{ color: '#9ca3af' }}
                      />
                      <Area 
                        type="monotone" 
                        dataKey="price" 
                        stroke="#3b82f6" 
                        fillOpacity={1} 
                        fill="url(#colorPrice)" 
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>

                <div className="price-info-grid">
                  <div className="info-card">
                    <div className="info-label">Day High</div>
                    <div className="info-value positive">{formatCurrency(stockData.dayHigh)}</div>
                  </div>
                  <div className="info-card">
                    <div className="info-label">Day Low</div>
                    <div className="info-value negative">{formatCurrency(stockData.dayLow)}</div>
                  </div>
                  <div className="info-card">
                    <div className="info-label">52W High</div>
                    <div className="info-value">{formatCurrency(stockData.week52High)}</div>
                  </div>
                  <div className="info-card">
                    <div className="info-label">52W Low</div>
                    <div className="info-value">{formatCurrency(stockData.week52Low)}</div>
                  </div>
                  <div className="info-card">
                    <div className="info-label">Market Cap</div>
                    <div className="info-value">{formatNumber(stockData.marketCap)}</div>
                  </div>
                  <div className="info-card">
                    <div className="info-label">EV</div>
                    <div className="info-value">{formatNumber(stockData.ev)}</div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'financials' && (
              <div className="financials-tab">
                <div className="section">
                  <h3><Building2 size={20} /> Financial Performance (5 Years)</h3>
                  <ResponsiveContainer width="100%" height={350}>
                    <BarChart data={stockData.financialData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                      <XAxis dataKey="year" stroke="#9ca3af" />
                      <YAxis stroke="#9ca3af" />
                      <Tooltip 
                        contentStyle={{ backgroundColor: '#1f2937', border: 'none', borderRadius: '8px' }}
                      />
                      <Legend />
                      <Bar dataKey="revenue" name="Revenue (₹ Cr)" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="netProfit" name="Net Profit (₹ Cr)" fill="#22c55e" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>

                <div className="financial-metrics">
                  <div className="metric-card">
                    <DollarSign size={24} className="metric-icon" />
                    <div className="metric-content">
                      <div className="metric-label">Revenue</div>
                      <div className="metric-value">{formatNumber(stockData.revenue)}</div>
                    </div>
                  </div>
                  <div className="metric-card">
                    <TrendingUp size={24} className="metric-icon" />
                    <div className="metric-content">
                      <div className="metric-label">Net Profit</div>
                      <div className="metric-value">{formatNumber(stockData.netProfit)}</div>
                    </div>
                  </div>
                  <div className="metric-card">
                    <Activity size={24} className="metric-icon" />
                    <div className="metric-content">
                      <div className="metric-label">EPS</div>
                      <div className="metric-value">{stockData.eps}</div>
                    </div>
                  </div>
                  <div className="metric-card">
                    <PieChart size={24} className="metric-icon" />
                    <div className="metric-content">
                      <div className="metric-label">Operating Margin</div>
                      <div className="metric-value">{stockData.operatingMargin}%</div>
                    </div>
                  </div>
                </div>

                <div className="section">
                  <h3><Target size={20} /> Revenue & Profit Predictions (Next 5 Years)</h3>
                  <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={stockData.predictions}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                      <XAxis dataKey="year" stroke="#9ca3af" />
                      <YAxis stroke="#9ca3af" />
                      <Tooltip 
                        contentStyle={{ backgroundColor: '#1f2937', border: 'none', borderRadius: '8px' }}
                      />
                      <Legend />
                      <Line 
                        type="monotone" 
                        dataKey="predictedRevenue" 
                        name="Predicted Revenue (₹ Cr)" 
                        stroke="#8b5cf6" 
                        strokeWidth={2}
                        dot={{ fill: '#8b5cf6' }}
                      />
                      <Line 
                        type="monotone" 
                        dataKey="predictedProfit" 
                        name="Predicted Profit (₹ Cr)" 
                        stroke="#f59e0b" 
                        strokeWidth={2}
                        dot={{ fill: '#f59e0b' }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>

                <div className="predictions-table">
                  <table>
                    <thead>
                      <tr>
                        <th>Year</th>
                        <th>Predicted Revenue (₹ Cr)</th>
                        <th>Predicted Profit (₹ Cr)</th>
                        <th>Revenue Growth</th>
                        <th>Profit Growth</th>
                      </tr>
                    </thead>
                    <tbody>
                      {stockData.predictions.map(pred => (
                        <tr key={pred.year}>
                          <td>{pred.year}</td>
                          <td>{formatNumber(pred.predictedRevenue)}</td>
                          <td>{formatNumber(pred.predictedProfit)}</td>
                          <td className="positive">+{pred.revenueGrowth}%</td>
                          <td className="positive">+{pred.profitGrowth}%</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {activeTab === 'predictions' && (
              <div className="predictions-tab">
                {stockData.mlPredictions && stockData.mlPredictions.predictions ? (
                  <div className="section">
                    <h3><Activity size={20} /> ML-Based Price Predictions</h3>
                    <p className="section-desc">Using Linear Regression, Monte Carlo & Technical Indicators</p>
                    <ResponsiveContainer width="100%" height={350}>
                      <LineChart data={stockData.mlPredictions.predictions}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                        <XAxis dataKey="date" stroke="#9ca3af" fontSize={10} />
                        <YAxis stroke="#9ca3af" domain={['auto', 'auto']} />
                        <Tooltip 
                          contentStyle={{ backgroundColor: '#1f2937', border: 'none', borderRadius: '8px' }}
                        />
                        <Legend />
                        <Line 
                          type="monotone" 
                          dataKey="predictedPrice" 
                          name="Predicted Price" 
                          stroke="#8b5cf6" 
                          strokeWidth={2}
                        />
                        <Line 
                          type="monotone" 
                          dataKey="upperBound" 
                          name="Upper Bound" 
                          stroke="#22c55e" 
                          strokeWidth={1}
                        />
                        <Line 
                          type="monotone" 
                          dataKey="lowerBound" 
                          name="Lower Bound" 
                          stroke="#ef4444" 
                          strokeWidth={1}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                ) : (
                  <div className="no-data">Loading ML predictions...</div>
                )}

                {stockData.mlPredictions && stockData.mlPredictions.technicalIndicators && (
                  <div className="section">
                    <h3><Activity size={20} /> Technical Indicators</h3>
                    <div className="tech-indicators">
                      <div className="indicator-card">
                        <span className="indicator-label">RSI (14)</span>
                        <span className={`indicator-value ${
                          stockData.mlPredictions.technicalIndicators.currentRSI > 70 ? 'negative' : 
                          stockData.mlPredictions.technicalIndicators.currentRSI < 30 ? 'positive' : ''
                        }`}>
                          {stockData.mlPredictions.technicalIndicators.currentRSI?.toFixed(2) || 'N/A'}
                        </span>
                      </div>
                      <div className="indicator-card">
                        <span className="indicator-label">SMA (20)</span>
                        <span className="indicator-value">{formatCurrency(stockData.mlPredictions.technicalIndicators.sma20 || 0)}</span>
                      </div>
                      <div className="indicator-card">
                        <span className="indicator-label">EMA (20)</span>
                        <span className="indicator-value">{formatCurrency(stockData.mlPredictions.technicalIndicators.ema20 || 0)}</span>
                      </div>
                      <div className="indicator-card">
                        <span className="indicator-label">Volatility</span>
                        <span className="indicator-value">{stockData.mlPredictions.technicalIndicators.volatility || '0'}%</span>
                      </div>
                      <div className="indicator-card">
                        <span className="indicator-label">Trend</span>
                        <span className="indicator-value">{stockData.mlPredictions.technicalIndicators.trend || 'N/A'}</span>
                      </div>
                      <div className="indicator-card">
                        <span className="indicator-label">Trend Strength</span>
                        <span className="indicator-value">{stockData.mlPredictions.technicalIndicators.trendStrength || '0'}</span>
                      </div>
                    </div>
                  </div>
                )}

                {stockData.mlPredictions && stockData.mlPredictions.sentiment && (
                  <div className="section">
                    <h3><Target size={20} /> Market Sentiment</h3>
                    <div className="sentiment-card">
                      <div className="sentiment-score">
                        <span className="sentiment-label">Sentiment Score</span>
                        <span className="sentiment-value">{stockData.mlPredictions.sentiment.score}/100</span>
                      </div>
                      <div className="sentiment-result">
                        <span className="sentiment-label">Result</span>
                        <span className="sentiment-value" style={{ color: getRecommendationColor(stockData.mlPredictions.sentiment.label) }}>
                          {stockData.mlPredictions.sentiment.label}
                        </span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

{activeTab === 'valuation' && (
              <div className="valuation-tab">
                <div className="valuation-grid">
                  <div className="valuation-card main">
                    <h3><DollarSign size={24} /> Intrinsic Value Estimation</h3>
                    <div className="dcf-value">
                      <div className="value-item">
                        <span className="value-label">DCF Value</span>
                        <span className="value-amount">{formatCurrency(analysis.dcfValue?.intrinsicValue || analysis.dcfValue?.perShareValue || 0)}</span>
                      </div>
                      <div className="value-item">
                        <span className="value-label">Relative Valuation</span>
                        <span className="value-amount">{formatCurrency(analysis.relativeValue?.averageValue || 0)}</span>
                      </div>
                      <div className="value-item highlight">
                        <span className="value-label">Fair Value</span>
                        <span className="value-amount">{formatCurrency(analysis.investment?.fairValue || analysis.dcfValue?.intrinsicValue || 0)}</span>
                      </div>
                    </div>
                  </div>

                  <div className="valuation-card">
                    <h3><TrendingUp size={20} /> Valuation Metrics</h3>
                    <div className="metric-list">
                      <div className="metric-row">
                        <span>P/E (Trailing)</span>
                        <span>{stockData.peTrailing}</span>
                      </div>
                      <div className="metric-row">
                        <span>P/E (Forward)</span>
                        <span>{stockData.peForward}</span>
                      </div>
                      <div className="metric-row">
                        <span>P/B Ratio</span>
                        <span>{stockData.priceToBook}</span>
                      </div>
                      <div className="metric-row">
                        <span>EV/EBITDA</span>
                        <span>{stockData.evToEbitda}</span>
                      </div>
                      <div className="metric-row">
                        <span>Free Cash Flow</span>
                        <span>{formatNumber(stockData.freeCashFlow)}</span>
                      </div>
                    </div>
                  </div>

                  <div className="valuation-card full-width">
                    <h3><Target size={20} /> Investment Decision Model</h3>
                    <div className="decision-grid">
                      <div className="decision-item">
                        <span className="decision-label">Best Buying Price</span>
                        <span className="decision-value">{formatCurrency(analysis.investment?.bestBuyPrice || 0)}</span>
                      </div>
                      <div className="decision-item">
                        <span className="decision-label">Fair Value Price</span>
                        <span className="decision-value">{formatCurrency(analysis.investment?.fairValue || 0)}</span>
                      </div>
                      <div className="decision-item">
                        <span className="decision-label">Target Price (1 Year)</span>
                        <span className="decision-value">{formatCurrency(analysis.investment?.targetPrice1Year || 0)}</span>
                      </div>
                      <div className="decision-item">
                        <span className="decision-label">Target Price (2 Years)</span>
                        <span className="decision-value">{formatCurrency(analysis.investment?.targetPrice2Year || 0)}</span>
                      </div>
                      <div className="decision-item">
                        <span className="decision-label">Upside Potential</span>
                        <span className={`decision-value ${analysis.investment?.upsidePotential > 0 ? 'positive' : 'negative'}`}>
                          {analysis.investment?.upsidePotential > 0 ? '+' : ''}{analysis.investment?.upsidePotential || 0}%
                        </span>
                      </div>
                      <div className="decision-item">
                        <span className="decision-label">Recommendation</span>
                        <span className="decision-value" style={{ color: getRecommendationColor(analysis.investment?.recommendation) }}>
                          {analysis.investment?.recommendation || 'N/A'}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'fundamentals' && (
              <div className="fundamentals-tab">
<div className="health-score">
                  <div className="score-circle" style={{ borderColor: getScoreColor(analysis.fundamentalScore?.score || analysis.fundamentalScore || 0) }}>
                    <span className="score-value">{analysis.fundamentalScore?.score || analysis.fundamentalScore || 0}</span>
                    <span className="score-label">Health Score</span>
                  </div>
                  <div className="score-info">
                    <h3>Fundamental Strength: <span style={{ color: getScoreColor(analysis.fundamentalScore?.score || analysis.fundamentalScore || 0) }}>{analysis.fundamentalScore?.strength || 'N/A'}</span></h3>
                  </div>
                </div>

                <div className="fundamentals-grid">
                  <div className="fund-card">
                    <h4>Returns</h4>
                    <div className="fund-metric">
                      <span>ROE</span>
                      <span className="fund-value">{stockData.roe}%</span>
                    </div>
                    <div className="fund-metric">
                      <span>ROCE</span>
                      <span className="fund-value">{stockData.roce}%</span>
                    </div>
                  </div>
                  <div className="fund-card">
                    <h4>Leverage</h4>
                    <div className="fund-metric">
                      <span>Debt to Equity</span>
                      <span className="fund-value">{stockData.debtToEquity}</span>
                    </div>
                  </div>
                  <div className="fund-card">
                    <h4>Margins</h4>
                    <div className="fund-metric">
                      <span>Net Margin</span>
                      <span className="fund-value">{stockData.netMargin}%</span>
                    </div>
                    <div className="fund-metric">
                      <span>Operating Margin</span>
                      <span className="fund-value">{stockData.operatingMargin}%</span>
                    </div>
                  </div>
                  <div className="fund-card">
                    <h4>Holdings</h4>
                    <div className="fund-metric">
                      <span>Promoter</span>
                      <span className="fund-value">{stockData.promoterHolding}%</span>
                    </div>
                    <div className="fund-metric">
                      <span>FII</span>
                      <span className="fund-value">{stockData.fiiHolding}%</span>
                    </div>
                    <div className="fund-metric">
                      <span>DII</span>
                      <span className="fund-value">{stockData.diiHolding}%</span>
                    </div>
                  </div>
                </div>

                <div className="risks-section">
                  <h3><Shield size={20} /> Risk Analysis</h3>
                  {analysis.risks && analysis.risks.length === 0 ? (
                    <div className="no-risks">
                      <CheckCircle size={24} />
                      <span>No significant risks identified</span>
                    </div>
                  ) : (
                    <div className="risks-list">
                      {analysis.risks && analysis.risks.map((risk, idx) => (
                        <div key={idx} className={`risk-item ${risk.severity?.toLowerCase() || 'medium'}`}>
                          <AlertTriangle size={18} />
                          <div className="risk-content">
                            <span className="risk-type">{risk.type}</span>
                            <span className="risk-desc">{risk.message}</span>
                          </div>
                          <span className={`risk-severity ${risk.severity?.toLowerCase() || 'medium'}`}>{risk.severity}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {activeTab === 'summary' && (
              <div className="summary-tab">
                <div className="recommendation-card" style={{ borderColor: getRecommendationColor(analysis.investment?.recommendation) }}>
                  <div className="rec-header">
                    <h2>Investment Recommendation</h2>
                    <span className="rec-badge" style={{ backgroundColor: getRecommendationColor(analysis.investment?.recommendation) }}>
                      {analysis.investment?.recommendation || 'N/A'}
                    </span>
                  </div>
                </div>

                <div className="summary-grid">
                  <div className="summary-card">
                    <h3>Price Information</h3>
                    <div className="summary-item">
                      <span>Current Price</span>
                      <span className="summary-value">{formatCurrency(stockData.currentPrice)}</span>
                    </div>
                    <div className="summary-item">
                      <span>Previous Close</span>
                      <span className="summary-value">{formatCurrency(stockData.previousClose)}</span>
                    </div>
                    <div className="summary-item">
                      <span>Day High</span>
                      <span className="summary-value">{formatCurrency(stockData.dayHigh)}</span>
                    </div>
                    <div className="summary-item">
                      <span>Day Low</span>
                      <span className="summary-value">{formatCurrency(stockData.dayLow)}</span>
                    </div>
                  </div>

<div className="summary-card">
                    <h3>Valuation</h3>
                    <div className="summary-item">
                      <span>DCF Value</span>
                      <span className="summary-value">{formatCurrency(analysis.dcfValue?.intrinsicValue || analysis.dcfValue?.perShareValue || 0)}</span>
                    </div>
                    <div className="summary-item highlight">
                      <span>Fair Value</span>
                      <span className="summary-value">{formatCurrency(analysis.investment?.fairValue || analysis.dcfValue?.intrinsicValue || 0)}</span>
                    </div>
                    <div className="summary-item">
                      <span>Upside Potential</span>
                      <span className={`summary-value ${analysis.investment?.upsidePotential > 0 ? 'positive' : 'negative'}`}>
                        {analysis.investment?.upsidePotential > 0 ? '+' : ''}{analysis.investment?.upsidePotential || 0}%
                      </span>
                    </div>
                  </div>

                  <div className="summary-card">
                    <h3>Target Prices</h3>
                    <div className="summary-item">
                      <span>Best Buying Price</span>
                      <span className="summary-value green">{formatCurrency(analysis.investment?.bestBuyPrice || 0)}</span>
                    </div>
                    <div className="summary-item">
                      <span>Target (1 Year)</span>
                      <span className="summary-value">{formatCurrency(analysis.investment?.targetPrice1Year || 0)}</span>
                    </div>
                    <div className="summary-item">
                      <span>Target (2 Years)</span>
                      <span className="summary-value">{formatCurrency(analysis.investment?.targetPrice2Year || 0)}</span>
                    </div>
                  </div>

                  <div className="summary-card">
                    <h3>Fundamental Health</h3>
                    <div className="summary-item">
                      <span>Fundamental Score</span>
                      <span className="summary-value" style={{ color: getScoreColor(analysis.fundamentalScore?.score || analysis.fundamentalScore) }}>
                        {analysis.fundamentalScore?.score || analysis.fundamentalScore || 0}/100
                      </span>
                    </div>
                    <div className="summary-item">
                      <span>Strength</span>
                      <span className="summary-value" style={{ color: getScoreColor(analysis.fundamentalScore?.score || analysis.fundamentalScore) }}>
                        {analysis.fundamentalScore?.strength || 'N/A'}
                      </span>
                    </div>
                    <div className="summary-item">
                      <span>ROE</span>
                      <span className="summary-value">{stockData.roe}%</span>
                    </div>
                    <div className="summary-item">
                      <span>Debt/Equity</span>
                      <span className="summary-value">{stockData.debtToEquity}</span>
                    </div>
                  </div>
                </div>

                <div className="final-summary">
                  <h3><Info size={20} /> Final Investment Summary</h3>
                  <div className="summary-points">
                    <div className="point">
                      <strong>Current Price:</strong> {formatCurrency(stockData.currentPrice)}
                    </div>
                    <div className="point">
                      <strong>Fair Value:</strong> {formatCurrency(analysis.investment?.fairValue || 0)}
                    </div>
                    <div className="point">
                      <strong>Best Buying Price:</strong> {formatCurrency(analysis.investment?.bestBuyPrice || 0)}
                    </div>
                    <div className="point">
                      <strong>Target Price (1-2 Years):</strong> {formatCurrency(analysis.investment?.targetPrice1Year || 0)} - {formatCurrency(analysis.investment?.targetPrice2Year || 0)}
                    </div>
                    <div className="point">
<strong>Fundamental Score:</strong> {analysis.fundamentalScore?.score || analysis.fundamentalScore || 0}/100 ({analysis.fundamentalScore?.strength || 'N/A'})
                    </div>
                    <div className="point recommendation">
                      <strong>Recommendation:</strong> 
                      <span style={{ color: getRecommendationColor(analysis.investment?.recommendation), fontWeight: 'bold', fontSize: '1.2em' }}>
                        {analysis.investment?.recommendation || 'N/A'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default App;

