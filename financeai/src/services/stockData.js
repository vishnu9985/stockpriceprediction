// Backend API Service
// Connects to Express backend server via Vite proxy

const API_BASE_URL = '/api';

// Fetch stock data and analysis from backend
export const fetchStockData = async (symbol) => {
  try {
    console.log('Fetching stock data for:', symbol);
    const response = await fetch(`${API_BASE_URL}/stock/${symbol}`);
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    const result = await response.json();
    console.log('Received data for', symbol, ':', result.data ? 'OK' : 'Missing data');
    // Return both data and analysis
    return { ...result.data, analysis: result.analysis };
  } catch (error) {
    console.error('Error fetching stock data:', error);
    throw error;
  }
};

// Search stocks from backend
export const searchStocks = async (query) => {
  try {
    const response = await fetch(`${API_BASE_URL}/stocks/search?q=${encodeURIComponent(query)}`);
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    return await response.json();
  } catch (error) {
    console.error('Error searching stocks:', error);
    return [];
  }
};

// Get stock list from backend
export const getStockList = async () => {
  try {
    const response = await fetch(`${API_BASE_URL}/stocks`);
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    return await response.json();
  } catch (error) {
    console.error('Error fetching stock list:', error);
    return [
      { symbol: 'RELIANCE', name: 'Reliance Industries Ltd', sector: 'Conglomerate' },
      { symbol: 'TCS', name: 'Tata Consultancy Services Ltd', sector: 'IT Services' },
      { symbol: 'HDFCBANK', name: 'HDFC Bank Ltd', sector: 'Private Bank' },
      { symbol: 'INFY', name: 'Infosys Ltd', sector: 'IT Services' },
      { symbol: 'ICICIBANK', name: 'ICICI Bank Ltd', sector: 'Private Bank' },
    ];
  }
};

// Export Indian stocks for fallback use
export const INDIAN_STOCKS = [
  { symbol: 'RELIANCE', name: 'Reliance Industries Ltd', sector: 'Conglomerate' },
  { symbol: 'TCS', name: 'Tata Consultancy Services Ltd', sector: 'IT Services' },
  { symbol: 'HDFCBANK', name: 'HDFC Bank Ltd', sector: 'Private Bank' },
  { symbol: 'INFY', name: 'Infosys Ltd', sector: 'IT Services' },
  { symbol: 'ICICIBANK', name: 'ICICI Bank Ltd', sector: 'Private Bank' },
  { symbol: 'SBIN', name: 'State Bank of India', sector: 'Public Bank' },
  { symbol: 'BHARTIARTL', name: 'Bharti Airtel Ltd', sector: 'Telecom' },
  { symbol: 'ITC', name: 'ITC Ltd', sector: 'FMCG' },
  { symbol: 'TATAMOTORS', name: 'Tata Motors Ltd', sector: 'Automobile' },
  { symbol: 'WIPRO', name: 'Wipro Ltd', sector: 'IT Services' },
  { symbol: 'HINDUNILVR', name: 'Hindustan Unilever Ltd', sector: 'FMCG' },
  { symbol: 'KOTAKBANK', name: 'Kotak Mahindra Bank Ltd', sector: 'Private Bank' },
  { symbol: 'AXISBANK', name: 'Axis Bank Ltd', sector: 'Private Bank' },
  { symbol: 'LT', name: 'Larsen & Toubro Ltd', sector: 'Construction' },
  { symbol: 'MARUTI', name: 'Maruti Suzuki India Ltd', sector: 'Automobile' },
  { symbol: 'SUNPHARMA', name: 'Sun Pharmaceutical Industries Ltd', sector: 'Pharma' },
  { symbol: 'BAJFINANCE', name: 'Bajaj Finance Ltd', sector: 'NBFC' },
  { symbol: 'TITAN', name: 'Titan Company Ltd', sector: 'Jewelry & Watch' },
  { symbol: 'ADANIPORTS', name: 'Adani Ports & SEZ Ltd', sector: 'Ports' },
  { symbol: 'ASIANPAINT', name: 'Asian Paints Ltd', sector: 'Paints' },
];

