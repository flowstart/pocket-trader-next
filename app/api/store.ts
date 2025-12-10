
// Simple in-memory store for demo purposes
// In a real app, this would be a database

export interface Stock {
    id: string;
    name: string;
    symbol: string;
    latestPrice: number;
    change: number;
    changePercent: number;
    qty: number;
    cost: number;
}

let stocks: Stock[] = [
    { id: '1', name: 'NVIDIA', symbol: 'NVDA', latestPrice: 135.58, change: 2.34, changePercent: 1.75, qty: 10, cost: 110.00 },
    { id: '2', name: 'Apple', symbol: 'AAPL', latestPrice: 224.23, change: -1.12, changePercent: -0.50, qty: 15, cost: 200.50 },
    { id: '3', name: 'Tesla', symbol: 'TSLA', latestPrice: 238.45, change: 5.67, changePercent: 2.43, qty: 5, cost: 245.00 },
    { id: '4', name: 'Microsoft', symbol: 'MSFT', latestPrice: 410.32, change: 1.23, changePercent: 0.30, qty: 8, cost: 380.00 },
    { id: '5', name: 'Amazon', symbol: 'AMZN', latestPrice: 185.12, change: -0.56, changePercent: -0.30, qty: 20, cost: 170.00 },
];


// Market Data (HSCEI Constituents Mock)
// These represent the "Available to Trade" stocks
export const MARKET_STOCKS: Stock[] = [
    { id: '101', name: 'TENCENT', symbol: '00700', latestPrice: 380.20, change: 1.5, changePercent: 0.39, qty: 0, cost: 0 },
    { id: '102', name: 'ALIBABA', symbol: '09988', latestPrice: 72.50, change: -0.80, changePercent: -1.09, qty: 0, cost: 0 },
    { id: '103', name: 'MEITUAN', symbol: '03690', latestPrice: 168.30, change: 2.10, changePercent: 1.26, qty: 0, cost: 0 },
    { id: '104', name: 'XIAOMI', symbol: '01810', latestPrice: 19.40, change: 0.20, changePercent: 1.04, qty: 0, cost: 0 },
    { id: '105', name: 'BYD COMPANY', symbol: '01211', latestPrice: 245.60, change: 5.40, changePercent: 2.25, qty: 0, cost: 0 },
    { id: '106', name: 'CHINA MOBILE', symbol: '00941', latestPrice: 68.90, change: 0.10, changePercent: 0.15, qty: 0, cost: 0 },
    { id: '107', name: 'HSBC HOLDINGS', symbol: '00005', latestPrice: 62.15, change: -0.25, changePercent: -0.40, qty: 0, cost: 0 },
    { id: '108', name: 'HKEX', symbol: '00388', latestPrice: 288.40, change: -3.20, changePercent: -1.10, qty: 0, cost: 0 },
    { id: '109', name: 'AIA', symbol: '01299', latestPrice: 58.70, change: 0.50, changePercent: 0.86, qty: 0, cost: 0 },
    { id: '110', name: 'PING AN', symbol: '02318', latestPrice: 35.80, change: -0.10, changePercent: -0.28, qty: 0, cost: 0 },
];

let userBalance = 10000.00; // Initial balance

export const getStocks = () => stocks; // Returns Portfolio
export const getMarketStocks = () => MARKET_STOCKS; // Returns All Tradable Stocks

export const updateStock = (id: string, updates: Partial<Stock>) => {
    stocks = stocks.map(p => p.id === id ? { ...p, ...updates } : p);
    return stocks.find(p => p.id === id);
};

export const addStockToPortfolio = (marketStockId: string, qty: number, price: number) => {
    // Check if already in portfolio
    const marketStock = MARKET_STOCKS.find(s => s.id === marketStockId);
    if (!marketStock) return null;

    // Check if we already own it (by symbol roughly, or if we use consistent IDs)
    // Here our IDs are different: 1..5 for mock portfolio, 101..110 for market.
    // In real app, IDs should be consistent (Asset ID).
    // Let's search by Symbol in portfolio
    const existing = stocks.find(s => s.symbol === marketStock.symbol);

    if (existing) {
        // Update existing
        const cost = price * qty;
        const oldTotalCost = existing.qty * existing.cost;
        const newQty = existing.qty + qty;
        const newAvgCost = (oldTotalCost + cost) / newQty;

        return updateStock(existing.id, { qty: newQty, cost: newAvgCost });
    } else {
        // Add new
        const newStock: Stock = {
            ...marketStock,
            id: Math.random().toString(36).substr(2, 9), // Generate new ID for portfolio entry
            qty: qty,
            cost: price
        };
        stocks.push(newStock);
        return newStock;
    }
}

export const deleteStock = (id: string) => {
    stocks = stocks.filter(s => s.id !== id);
}

export const getUserBalance = () => userBalance;
export const updateUserBalance = (amount: number) => {
    userBalance += amount;
    return userBalance;
}
