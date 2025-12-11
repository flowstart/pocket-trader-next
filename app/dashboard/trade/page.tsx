'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { Search, Filter, ArrowLeft, Check } from 'lucide-react';
import dynamic from 'next/dynamic';
import styles from './trade.module.css';
import { apiPost } from '@/lib/api';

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
    open?: number;
    high?: number;
    low?: number;
    volume?: string;
    turnover?: string;
    pe?: number;
    pb?: number;
    amplitude?: number;
    marketCap?: string;
}

interface KlineData {
    time: string;
    open: number;
    high: number;
    low: number;
    close: number;
    volume: number;
}

export default function TradePage() {
    const [searchTerm, setSearchTerm] = useState('');
    const [stocks, setStocks] = useState<Stock[]>([]);
    const [selectedStock, setSelectedStock] = useState<Stock | null>(null);
    const [klineData, setKlineData] = useState<KlineData[]>([]);
    const [showBuyModal, setShowBuyModal] = useState(false);
    const [showSuccess, setShowSuccess] = useState(false);
    const [buyQty, setBuyQty] = useState('');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchMarketStocks();
    }, []);

    const fetchMarketStocks = async () => {
        try {
            setLoading(true);
            const res = await fetch('/api/market/all');
            if (res.ok) {
                const data = await res.json();
                if (Array.isArray(data)) {
                    setStocks(data);
                }
            }
        } catch (e) {
            console.error('Fetch error', e);
        } finally {
            setLoading(false);
        }
    };

    const fetchKlineData = async (code: string) => {
        try {
            const res = await fetch(`/api/market/kline/${code}?period=daily&days=60`);
            if (res.ok) {
                const data = await res.json();
                if (Array.isArray(data)) {
                    setKlineData(data);
                }
            }
        } catch (e) {
            console.error('Fetch kline error', e);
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

    const handleStockClick = async (s: Stock) => {
        setSelectedStock(s);
        setShowBuyModal(false);
        setShowSuccess(false);
        setBuyQty('');
        setKlineData([]);
        // 获取 K 线数据
        await fetchKlineData(s.symbol);
    };

    const handleBack = () => {
        setSelectedStock(null);
        setKlineData([]);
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
            const res = await apiPost('/api/market/buy', {
                    stockId: selectedStock.symbol,
                    quantity: qty,
                    price: selectedStock.latestPrice,
                    stockInfo: {
                        name: selectedStock.name,
                        symbol: selectedStock.symbol,
                        change: selectedStock.change,
                        changePercent: selectedStock.changePercent,
                    }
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
        setSelectedStock(null);
    };

    // 格式化数值
    const formatVolume = (volume: string | number | undefined): string => {
        if (!volume) return '--';
        if (typeof volume === 'string') {
            if (volume.includes('亿') || volume.includes('万')) {
                return volume;
            }
            volume = parseFloat(volume);
        }
        if (isNaN(volume)) return '--';
        if (volume >= 100000000) {
            return (volume / 100000000).toFixed(2) + '亿';
        } else if (volume >= 10000) {
            return (volume / 10000).toFixed(2) + '万';
        }
        return volume.toFixed(2);
    };

    if (loading) {
        return (
            <div className={styles.container}>
                <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '50vh' }}>
                    <p>加载股票数据中...</p>
                </div>
            </div>
        );
    }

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
                        <div className={styles.stockLatest}>{stock.latestPrice?.toFixed(2) || '--'}</div>
                        <div className={styles.stockChange} style={{ color: stock.change >= 0 ? '#00bfa5' : '#ff5252' }}>
                            {stock.change >= 0 ? '+' : ''}{stock.changePercent?.toFixed(2) || '0.00'}%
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
                                <div className={styles.detailName}>{selectedStock.name}</div>
                                <div className={styles.detailSymbol}>{selectedStock.symbol}</div>
                            </div>
                        </div>

                        <div className={styles.separator}></div>

                        {/* Data Grid */}
                        <div className={styles.detailGrid}>
                            <div className={styles.detailRow}>
                                <span className={styles.detailLabel}>Open</span>
                                <span className={styles.detailValue}>{selectedStock.open?.toFixed(2) || '--'}</span>
                            </div>
                            <div className={styles.detailRow}>
                                <span className={styles.detailLabel}>Volume</span>
                                <span className={styles.detailValue}>{formatVolume(selectedStock.volume)}</span>
                            </div>
                            <div className={styles.detailRow}>
                                <span className={styles.detailLabel}>Highest</span>
                                <span className={styles.detailValue}>{selectedStock.high?.toFixed(2) || '--'}</span>
                            </div>
                            <div className={styles.detailRow}>
                                <span className={styles.detailLabel}>Turnover</span>
                                <span className={styles.detailValue}>{formatVolume(selectedStock.turnover)}</span>
                            </div>
                            <div className={styles.detailRow}>
                                <span className={styles.detailLabel}>Lowest</span>
                                <span className={styles.detailValue}>{selectedStock.low?.toFixed(2) || '--'}</span>
                            </div>
                            <div className={styles.detailRow}>
                                <span className={styles.detailLabel}>Amplitude</span>
                                <span className={styles.detailValue}>{selectedStock.amplitude?.toFixed(2) || '--'}%</span>
                            </div>
                            <div className={styles.detailRow}>
                                <span className={styles.detailLabel}>P/E Ratio</span>
                                <span className={styles.detailValue}>{selectedStock.pe?.toFixed(2) || '--'}</span>
                            </div>
                            <div className={styles.detailRow}>
                                <span className={styles.detailLabel}>Market Cap</span>
                                <span className={styles.detailValue}>{formatVolume(selectedStock.marketCap)}</span>
                            </div>
                            <div className={styles.detailRow}>
                                <span className={styles.detailLabel}>P/B Ratio</span>
                                <span className={styles.detailValue}>{selectedStock.pb?.toFixed(2) || '--'}</span>
                            </div>
                            <div className={styles.detailRow}>
                                <span className={styles.detailLabel}>Latest</span>
                                <span className={styles.detailValue}>{selectedStock.latestPrice?.toFixed(2) || '--'}</span>
                            </div>
                        </div>

                        <div className={styles.separator}></div>

                        {/* Chart */}
                        <div className={styles.chartContainer}>
                            <CandlestickChart data={klineData} />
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
                            <span>{selectedStock.latestPrice?.toFixed(2) || '--'}</span>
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
