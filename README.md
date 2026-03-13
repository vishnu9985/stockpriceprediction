# stockpriceprediction

## 🚀 Quick Start - How to Run

### Prerequisites
- Node.js 18+
- GitHub CLI (`gh`) for deployment

### 1. Clone & Install
```bash
git clone <repo-url>
cd financeai
```

**Backend:**
```bash
cd server
npm install
npm start
# Runs on http://localhost:5000
```

**Frontend:**
```bash
cd ../
npm install
npm run dev
# Runs on http://localhost:5173
```

**One-Click (Windows):**
```bash
start_all.bat  # Starts both servers
```

## 📊 Total Project Information

### 🎯 FinanceAI - Indian Stock Analyzer
**Production-ready web app** for **NSE stock analysis** with ML predictions.

**20 Major Stocks**: RELIANCE, TCS, HDFCBANK, INFY, ICICIBANK + more

### 🛠️ Tech Stack
```
Frontend: React 19 + Vite + Recharts + Lucide-React
Backend: Node.js + Express + yahoo-finance2
ML: Linear Regression, Monte Carlo (1000 paths), RSI, EMA/SMA
```

### ✨ Key Features
| Feature | Description |
|---------|-------------|
| **6 Analysis Tabs** | Overview, Financials, ML Predictions, Valuation, Fundamentals, Summary |
| **DCF Valuation** | Discounted Cash Flow + Relative Valuation (P/E, EV/EBITDA) |
| **ML Predictions** | 30-day + Long-term (3M-2Y) with confidence intervals |
| **Fundamental Score** | ROE/ROCE, Debt/Equity, Margins, Promoter/FII/DII holdings |
| **Live Charts** | Price history, Revenue/Profit trends, Monte Carlo paths |
| **Risk Analysis** | High debt, overvalued, low ROE warnings |
| **Recommendations** | BUY/HOLD/AVOID with target prices (1-2 years) |

### 📈 Sample Data (RELIANCE)
```
Current: ₹2840 | Market Cap: ₹19L Cr | ROE: 18.5%
Fair Value: Calculated via DCF | Upside: X% | Recommendation: BUY
```

### 🔗 API Endpoints
```
GET /api/stocks           # Stock list (20 NSE stocks)
GET /api/stock/RELIANCE   # Full analysis + ML predictions
```

### 📁 Project Structure
```
d:/financeai/
├── financeai/          # Main app
│   ├── src/App.jsx     # React Dashboard
│   ├── server/         # Express API + ML
│   └── package.json
├── start_all.bat       # Auto-start script
└── TODO.md            # GitHub deployment
```

### 🚀 Deploy to GitHub
```bash
gh auth login
gh repo create stock-price-prediction --public --push
```

**Live Demo**: Search **RELIANCE** → View ML predictions → Get BUY/SELL signals!

**Made with ❤️ for Indian investors**
