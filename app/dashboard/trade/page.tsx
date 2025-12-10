'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { Search, Filter, ArrowLeft, Check } from 'lucide-react';
import dynamic from 'next/dynamic';
import styles from './trade.module.css';

const CandlestickChart = dynamic(() => import('@/components/CandlestickChart'), {
    ssr: false,
    loading: () => <div>Loading Chart...</div>
});

interface Stock {
    id: string;
    name: string;
    symbol: string;
    latestPrice: number;
    change: number;
    changePercent: number;
    // ... other mock fields for detail
}

export default function TradePage() {
    const [searchTerm, setSearchTerm] = useState('');
    const [stocks, setStocks] = useState<Stock[]>([]);
    const [selectedStock, setSelectedStock] = useState<Stock | null>(null);
    const [showBuyModal, setShowBuyModal] = useState(false);
    const [showSuccess, setShowSuccess] = useState(false);
    const [buyQty, setBuyQty] = useState('');

    useEffect(() => {
        fetchMarketStocks();
    }, []);

    const fetchMarketStocks = async () => {
        try {
            const res = await fetch('/api/market/all');
            if (res.ok) {
                const data = await res.json();
                setStocks(data);
            }
        } catch (e) {
            console.error('Fetch error', e);
        }
    };

    const filteredStocks = useMemo(() => {
        if (!searchTerm) return stocks;
        const lower = searchTerm.toLowerCase();
        return stocks.filter(s =>
            s.name.toLowerCase().includes(lower) ||
            s.symbol.includes(searchTerm)
        );
    }, [stocks, searchTerm]);

    const handleStockClick = (s: Stock) => {
        setSelectedStock(s);
        setShowBuyModal(false);
        setShowSuccess(false);
        setBuyQty('');
    };

    const handleBack = () => {
        setSelectedStock(null);
    };

    const handleAddPositionClick = () => {
        setShowBuyModal(true);
    };

    const handleBuyConfirm = async () => {
        if (!selectedStock) return;
        const qty = parseFloat(buyQty);
        if (!qty || qty <= 0) {
            alert('Invalid quantity');
            return;
        }

        try {
            const res = await fetch('/api/market/buy', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    stockId: selectedStock.id,
                    quantity: qty,
                    price: selectedStock.latestPrice
                })
            });

            if (res.ok) {
                setShowBuyModal(false);
                setShowSuccess(true);
            } else {
                const err = await res.json();
                alert(err.error || 'Buy failed');
            }
        } catch (e) {
            console.error(e);
            alert('Buy failed');
        }
    };

    const handleCloseSuccess = () => {
        setShowSuccess(false);
        setSelectedStock(null); // Go back to list
    };

    return (
        <div className={styles.container}>
            {/* Search Bar */}
            <div className={styles.searchContainer}>
                <div className={styles.searchInputWrapper}>
                    <Search className={styles.searchIcon} size={20} />
                    <input
                        type="text"
                        className={styles.searchInput}
                        placeholder="Ticker Symbol"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
                <Filter className={styles.filterIcon} size={20} />
            </div>

            {/* Main List */}
            <div className={styles.listHeader}>
                <span className={styles.headerName}>Stock Name</span>
                <span className={styles.headerLatest}>Latest</span>
                <span className={styles.headerChange}>Change%</span>
            </div>

            <div className={styles.stockList}>
                {filteredStocks.map(stock => (
                    <div key={stock.id} className={styles.stockItem} onClick={() => handleStockClick(stock)}>
                        <div className={styles.stockInfo}>
                            <span className={styles.stockName}>{stock.name}</span>
                            <span className={styles.stockSymbol}>{stock.symbol}</span>
                        </div>
                        <div className={styles.stockLatest}>{stock.latestPrice.toFixed(2)}</div>
                        <div className={styles.stockChange} style={{ color: stock.change >= 0 ? '#00bfa5' : '#ff5252' }}>
                            {stock.changePercent.toFixed(2)}%
                        </div>
                    </div>
                ))}
            </div>

            {/* Detail Overlay */}
            {selectedStock && (
                <div className={styles.overlay}>
                    <div className={styles.detailCard}>
                        {/* Header */}
                        <div className={styles.detailHeader}>
                            <button className={styles.backBtn} onClick={handleBack}>
                                <ArrowLeft size={28} color="#000" strokeWidth={2.5} />
                            </button>
                            <div className={styles.detailTitle}>
                                <div className={styles.detailName}>STOCK NAME</div>
                                <div className={styles.detailSymbol}>{selectedStock.symbol}</div>
                            </div>
                        </div>

                        <div className={styles.separator}></div>

                        {/* Data Grid */}
                        <div className={styles.detailGrid}>
                            <div className={styles.detailRow}>
                                <span className={styles.detailLabel}>Open</span>
                                <span className={styles.detailValue}>{(selectedStock.latestPrice * 0.99).toFixed(2)}</span>
                            </div>
                            <div className={styles.detailRow}>
                                <span className={styles.detailLabel}>Total Volume</span>
                                <span className={styles.detailValue}>291.5M</span>
                            </div>
                            <div className={styles.detailRow}>
                                <span className={styles.detailLabel}>Highest</span>
                                <span className={styles.detailValue}>{(selectedStock.latestPrice * 1.02).toFixed(2)}</span>
                            </div>
                            <div className={styles.detailRow}>
                                <span className={styles.detailLabel}>Turnover</span>
                                <span className={styles.detailValue}>1.35B</span>
                            </div>
                            <div className={styles.detailRow}>
                                <span className={styles.detailLabel}>Lowest</span>
                                <span className={styles.detailValue}>{(selectedStock.latestPrice * 0.98).toFixed(2)}</span>
                            </div>
                            <div className={styles.detailRow}>
                                <span className={styles.detailLabel}>Amplitude</span>
                                <span className={styles.detailValue}>2.45%</span>
                            </div>
                            <div className={styles.detailRow}>
                                <span className={styles.detailLabel}>P/E Ratio</span>
                                <span className={styles.detailValue}>12.5</span>
                            </div>
                            <div className={styles.detailRow}>
                                <span className={styles.detailLabel}>Market Cap</span>
                                <span className={styles.detailValue}>3.2T</span>
                            </div>
                            <div className={styles.detailRow}>
                                <span className={styles.detailLabel}>P/B Ratio</span>
                                <span className={styles.detailValue}>1.4</span>
                            </div>
                            <div className={styles.detailRow}>
                                <span className={styles.detailLabel}>Latest</span>
                                <span className={styles.detailValue}>{selectedStock.latestPrice.toFixed(2)}</span>
                            </div>
                        </div>

                        <div className={styles.separator}></div>


                        {/* Chart */}
                        <div className={styles.chartContainer}>
                            <CandlestickChart />
                        </div>

                        {/* Add Position Button */}
                        <button className={styles.addPosBtn} onClick={handleAddPositionClick}>
                            Add Position
                        </button>
                    </div>
                </div>
            )}

            {/* Buy Modal */}
            {showBuyModal && selectedStock && (
                <div className={styles.modalOverlay}>
                    <div className={styles.modalContent}>
                        <button className={styles.closeModalAbs} onClick={() => setShowBuyModal(false)}>
                            <ArrowLeft size={24} color="#000" />
                        </button>

                        <div className={styles.infoRow} style={{ marginTop: '20px' }}>
                            <span>Latest Price :</span>
                            <span>{selectedStock.latestPrice.toFixed(2)}</span>
                        </div>
                        <div className={styles.infoRow}>
                            <span className={styles.buyLabel}>Buy Quantity :</span>
                            <input
                                type="number"
                                style={{ width: '80px', padding: '5px', fontSize: '16px', borderRadius: '4px', border: '1px solid #ccc' }}
                                value={buyQty}
                                onChange={(e) => setBuyQty(e.target.value)}
                            />
                        </div>

                        <button className={styles.buyNextBtn} onClick={handleBuyConfirm}>
                            Next
                        </button>
                    </div>
                </div>
            )}

            {/* Success Modal */}
            {showSuccess && (
                <div className={styles.modalOverlay} onClick={handleCloseSuccess}>
                    <div className={styles.modalContent} style={{ maxWidth: '300px', padding: '30px' }}>
                        <button className={styles.closeModalAbs} onClick={handleCloseSuccess}>
                            <ArrowLeft size={24} color="#000" />
                        </button>

                        <div className={styles.successCircle}>
                            <Check size={80} color="white" strokeWidth={4} />
                        </div>
                        <div className={styles.successTitle}>Successfully</div>
                        <div className={styles.successSub}>Saved to Watchlist</div>
                    </div>
                </div>
            )}

        </div>
    );
}
