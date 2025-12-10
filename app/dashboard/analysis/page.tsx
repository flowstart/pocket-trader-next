'use client';

import React, { useState } from 'react';
import { Search, ArrowLeft } from 'lucide-react';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/navigation';
import styles from './analysis.module.css';
import { apiPost } from '@/lib/api';

const CandlestickChart = dynamic(() => import('@/components/CandlestickChart'), {
    ssr: false,
    loading: () => <div>Loading Chart...</div>
});

const LineChart = dynamic(() => import('@/components/LineChart'), {
    ssr: false,
    loading: () => <div>Loading Prediction...</div>
});

interface Stock {
    id: string;
    name: string;
    symbol: string;
    latestPrice: number;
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

export default function AnalysisPage() {
    const router = useRouter();
    const [searchTerm, setSearchTerm] = useState('');
    const [viewState, setViewState] = useState<'SEARCH' | 'DETAIL'>('SEARCH');
    const [selectedStock, setSelectedStock] = useState<Stock | null>(null);
    const [klineData, setKlineData] = useState<KlineData[]>([]);
    const [showPrediction, setShowPrediction] = useState(false);
    const [predictionData, setPredictionData] = useState<any[]>([]);
    const [showDisclaimer, setShowDisclaimer] = useState(false);
    const [loading, setLoading] = useState(false);

    const handleSearch = async () => {
        if (!searchTerm) return;
        setLoading(true);
        
        try {
            const res = await fetch('/api/market/all');
            if (res.ok) {
                const all: Stock[] = await res.json();
                const found = all.find(s => 
                    s.symbol === searchTerm || 
                    s.symbol === searchTerm.padStart(5, '0') ||
                    s.name.toUpperCase().includes(searchTerm.toUpperCase())
                );
                if (found) {
                    setSelectedStock(found);
                    setViewState('DETAIL');
                    // Fetch K-line data
                    await fetchKlineData(found.symbol);
                } else {
                    alert('Stock not found. Please check the symbol or name.');
                }
            }
        } catch (e) {
            console.error(e);
            alert('Query failed. Please make sure the market service is running.');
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

    const handleShowPrediction = async () => {
        if (!selectedStock) return;

        // 使用 Kronos 模拟算法进行预测
        // 传入 K 线数据以获得更准确的技术分析预测
        try {
            const res = await fetch('/api/analysis/predict', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    stockId: selectedStock.id,
                    historyLastClose: selectedStock.latestPrice,
                    klineData: klineData // 传入 K 线数据用于技术分析
                })
            });
            if (res.ok) {
                const data = await res.json();
                setPredictionData(data.prediction);
                setShowPrediction(true);
                setShowDisclaimer(true);
            }
        } catch (e) {
            console.error(e);
        }
    };

    const handleBack = () => {
        setViewState('SEARCH');
        setSearchTerm('');
        setSelectedStock(null);
        setKlineData([]);
        setShowPrediction(false);
        setShowDisclaimer(false);
    };

    const handleWannaBuy = () => {
        router.push('/dashboard/trade');
    };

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

    return (
        <div className={styles.container}>
            {viewState === 'SEARCH' && (
                <>
                    {/* Top Search Bar */}
                    <div className={styles.searchContainer}>
                        <div className={styles.searchInputWrapper}>
                            <Search className={styles.searchIcon} size={20} />
                            <input
                                type="text"
                                className={styles.searchInput}
                                placeholder="Ticker Symbol"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                            />
                        </div>
                    </div>

                    <div className={styles.contentArea}>
                        <div className={styles.searchCard}>
                            <div className={styles.cardTitle}>Struggling with which stock to buy? We're here to help!</div>
                            <div className={styles.cardSubtitle}>Enter the ticket symbol to predict the stock.</div>

                            <button 
                                className={styles.checkBtn} 
                                onClick={handleSearch}
                                disabled={loading}
                            >
                                {loading ? 'Loading...' : 'Check'}
                            </button>
                        </div>

                        <div className={styles.logoContainer}>
                            <img src="/images/logo.png" className={styles.logoImage} alt="Gold Compass" />
                            <div className={styles.logoText}>Gold Compass</div>
                        </div>
                    </div>
                </>
            )}

            {viewState === 'DETAIL' && selectedStock && (
                <div className={styles.predictionContainer}>
                    <div className={styles.headerRow}>
                        <button className={styles.backBtn} onClick={handleBack}>
                            <ArrowLeft size={30} color="#000" strokeWidth={2.5} />
                        </button>
                        <div className={styles.stockTitle}>
                            <div className={styles.stockName}>{selectedStock.name}</div>
                            <div className={styles.stockSymbol}>{selectedStock.symbol}</div>
                        </div>
                    </div>

                    <div className={styles.separator}></div>

                    {/* Stats Grid - 使用真实数据 */}
                    <div className={styles.statsGrid}>
                        <div className={styles.statRow}>
                            <span className={styles.statLabel}>Open</span>
                            <span className={styles.statValue}>{selectedStock.open?.toFixed(2) || '--'}</span>
                        </div>
                        <div className={styles.statRow}>
                            <span className={styles.statLabel}>Volume</span>
                            <span className={styles.statValue}>{formatVolume(selectedStock.volume)}</span>
                        </div>
                        <div className={styles.statRow}>
                            <span className={styles.statLabel}>Highest</span>
                            <span className={styles.statValue}>{selectedStock.high?.toFixed(2) || '--'}</span>
                        </div>
                        <div className={styles.statRow}>
                            <span className={styles.statLabel}>Turnover</span>
                            <span className={styles.statValue}>{formatVolume(selectedStock.turnover)}</span>
                        </div>
                        <div className={styles.statRow}>
                            <span className={styles.statLabel}>Lowest</span>
                            <span className={styles.statValue}>{selectedStock.low?.toFixed(2) || '--'}</span>
                        </div>
                        <div className={styles.statRow}>
                            <span className={styles.statLabel}>Amplitude</span>
                            <span className={styles.statValue}>{selectedStock.amplitude?.toFixed(2) || '--'}%</span>
                        </div>
                        <div className={styles.statRow}>
                            <span className={styles.statLabel}>P/E Ratio</span>
                            <span className={styles.statValue}>{selectedStock.pe?.toFixed(2) || '--'}</span>
                        </div>
                        <div className={styles.statRow}>
                            <span className={styles.statLabel}>Market Cap</span>
                            <span className={styles.statValue}>{formatVolume(selectedStock.marketCap)}</span>
                        </div>
                        <div className={styles.statRow}>
                            <span className={styles.statLabel}>P/B Ratio</span>
                            <span className={styles.statValue}>{selectedStock.pb?.toFixed(2) || '--'}</span>
                        </div>
                        <div className={styles.statRow}>
                            <span className={styles.statLabel}>Latest</span>
                            <span className={styles.statValue}>{selectedStock.latestPrice?.toFixed(2) || '--'}</span>
                        </div>
                    </div>

                    <div className={styles.separator}></div>

                    {/* Charts */}
                    <div className={styles.chartsArea}>
                        {/* History Chart */}
                        <div className={styles.chartContainerReal}>
                            <div style={{ textAlign: 'center', fontSize: '12px', fontWeight: '600', marginBottom: '5px', letterSpacing: '1px', color: '#777' }}>Historical K-Line Chart</div>
                            {klineData.length > 0 ? (
                                <CandlestickChart data={klineData} />
                            ) : (
                                <div style={{ textAlign: 'center', color: '#999', padding: '50px 0' }}>No K-line data available</div>
                            )}
                        </div>

                        {/* Prediction Chart - Only show if prediction requested */}
                        {showPrediction && (
                            <div className={styles.chartContainerReal}>
                                <div style={{ textAlign: 'center', fontSize: '12px', fontWeight: '600', marginBottom: '5px', letterSpacing: '1px', color: '#777' }}>Prediction Chart (For Reference Only)</div>
                                <LineChart data={predictionData} color="#5c6bc0" />
                            </div>
                        )}
                    </div>

                    {!showPrediction ? (
                        <button className={styles.predictionBtn} onClick={handleShowPrediction}>
                            Show Prediction
                        </button>
                    ) : (
                        <div className={styles.buyBtnContainer}>
                            <div className={styles.alertIcon} onClick={() => setShowDisclaimer(true)}>!</div>
                            <button className={styles.predictionBtn} style={{ margin: 0 }} onClick={handleWannaBuy}>
                                Wanna Buy?
                            </button>
                        </div>
                    )}

                </div>
            )}

            {/* Disclaimer Modal */}
            {showDisclaimer && (
                <div className={styles.modalOverlay}>
                    <div className={styles.modalContent}>
                        <button className={styles.modalBackBtn} onClick={() => setShowDisclaimer(false)}>
                            <ArrowLeft size={24} color="#000" />
                        </button>
                        <div className={styles.modalText}>
                            The prediction results are generated based on historical data and are for reference only. Please do not rely too heavily on these results for investment decisions.
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
