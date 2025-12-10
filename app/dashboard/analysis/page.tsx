'use client';

import React, { useState } from 'react';
import { Search, ArrowLeft } from 'lucide-react';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/navigation';
import styles from './analysis.module.css';

const CandlestickChart = dynamic(() => import('@/components/CandlestickChart'), {
    ssr: false,
    loading: () => <div>Loading Chart...</div>
});

// Reuse Line Chart component or create a simple one for prediction?
// Let's use CandlestickChart but maybe modify it to support Line Series or just stick to candlestick for history
// and add a separate Line component for prediction if needed.
// For now, let's use a new LineChart component using lightweight-charts.
const LineChart = dynamic(() => import('@/components/LineChart'), {
    ssr: false,
    loading: () => <div>Loading Prediction...</div>
});

interface Stock {
    id: string;
    name: string;
    symbol: string;
    latestPrice: number;
    // ...
}

export default function AnalysisPage() {
    const router = useRouter();
    const [searchTerm, setSearchTerm] = useState('');
    const [viewState, setViewState] = useState<'SEARCH' | 'DETAIL'>('SEARCH');
    const [selectedStock, setSelectedStock] = useState<Stock | null>(null);
    const [showPrediction, setShowPrediction] = useState(false);
    const [predictionData, setPredictionData] = useState<any[]>([]);
    const [showDisclaimer, setShowDisclaimer] = useState(false);

    const handleSearch = async () => {
        if (!searchTerm) return;
        // Mock search: find from market stocks API or just mock one
        try {
            const res = await fetch('/api/market/all');
            if (res.ok) {
                const all: Stock[] = await res.json();
                const found = all.find(s => s.symbol === searchTerm || s.name.toUpperCase().includes(searchTerm.toUpperCase()));
                if (found) {
                    setSelectedStock(found);
                    setViewState('DETAIL');
                } else {
                    alert('Stock not found');
                }
            }
        } catch (e) {
            console.error(e);
        }
    };

    const handleShowPrediction = async () => {
        if (!selectedStock) return;

        // Fetch mock prediction
        try {
            const res = await fetch('/api/analysis/predict', {
                method: 'POST',
                body: JSON.stringify({
                    stockId: selectedStock.id,
                    historyLastClose: selectedStock.latestPrice
                })
            });
            if (res.ok) {
                const data = await res.json();
                setPredictionData(data.prediction);
                setShowPrediction(true);
                setShowDisclaimer(true); // Show disclaimer automatically per flow? Or separately?
                // Mockup shows: User clicks "Show Prediction" -> New Chart + Button "Wanna buy?" -> Click "Wanna buy?" -> Disclaimer?
                // Let's assume prediction is shown immediately, and button changes to "Wanna buy?".
            }
        } catch (e) {
            console.error(e);
        }
    };

    const handleBack = () => {
        setViewState('SEARCH');
        setSearchTerm('');
        setSelectedStock(null);
        setShowPrediction(false);
        setShowDisclaimer(false);
    };

    const handleWannaBuy = () => {
        // Go to trade page with this stock selected...
        // For simplicity, just route to trade page.
        router.push('/dashboard/trade');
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
                            />
                        </div>
                    </div>

                    <div className={styles.contentArea}>
                        <div className={styles.searchCard}>
                            <div className={styles.cardTitle}>Struggling with which stock to buy? We're here to help!</div>
                            <div className={styles.cardSubtitle}>Enter the ticker symbol to predict the stock.</div>

                            <button className={styles.checkBtn} onClick={handleSearch}>Check</button>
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
                            <div className={styles.stockName}>{selectedStock.name.toUpperCase()}</div>
                            <div className={styles.stockSymbol}>{selectedStock.symbol}</div>
                        </div>
                    </div>

                    <div className={styles.separator}></div>

                    {/* Stats Grid */}
                    <div className={styles.statsGrid}>
                        <div className={styles.statRow}>
                            <span className={styles.statLabel}>Open</span>
                            <span className={styles.statValue}>{(selectedStock.latestPrice * 0.99).toFixed(2)}</span>
                        </div>
                        <div className={styles.statRow}>
                            <span className={styles.statLabel}>Total Volume</span>
                            <span className={styles.statValue}>291.5M</span>
                        </div>
                        <div className={styles.statRow}>
                            <span className={styles.statLabel}>Highest</span>
                            <span className={styles.statValue}>{(selectedStock.latestPrice * 1.02).toFixed(2)}</span>
                        </div>
                        <div className={styles.statRow}>
                            <span className={styles.statLabel}>Turnover</span>
                            <span className={styles.statValue}>1.35B</span>
                        </div>
                        <div className={styles.statRow}>
                            <span className={styles.statLabel}>Lowest</span>
                            <span className={styles.statValue}>{(selectedStock.latestPrice * 0.98).toFixed(2)}</span>
                        </div>
                        <div className={styles.statRow}>
                            <span className={styles.statLabel}>Amplitude</span>
                            <span className={styles.statValue}>2.45%</span>
                        </div>
                        <div className={styles.statRow}>
                            <span className={styles.statLabel}>P/E Ratio</span>
                            <span className={styles.statValue}>12.5</span>
                        </div>
                        <div className={styles.statRow}>
                            <span className={styles.statLabel}>Market Cap</span>
                            <span className={styles.statValue}>3.2T</span>
                        </div>
                        <div className={styles.statRow}>
                            <span className={styles.statLabel}>P/B Ratio</span>
                            <span className={styles.statValue}>1.4</span>
                        </div>
                        <div className={styles.statRow}>
                            <span className={styles.statLabel}>Latest</span>
                            <span className={styles.statValue}>{selectedStock.latestPrice.toFixed(2)}</span>
                        </div>
                    </div>

                    <div className={styles.separator}></div>

                    {/* Charts */}
                    <div className={styles.chartsArea}>
                        {/* History Chart */}
                        <div className={styles.chartContainerReal}>
                            <div style={{ textAlign: 'center', fontSize: '12px', fontWeight: '600', marginBottom: '5px', letterSpacing: '1px', color: '#777' }}>LINE CHART (History)</div>
                            <CandlestickChart />
                        </div>

                        {/* Prediction Chart - Only show if prediction requested */}
                        {showPrediction && (
                            <div className={styles.chartContainerReal}>
                                <div style={{ textAlign: 'center', fontSize: '12px', fontWeight: '600', marginBottom: '5px', letterSpacing: '1px', color: '#777' }}>PREDICTED LINE GRAPH</div>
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
                                Wanna buy ?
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
                            The prediction results are generated from past data. Please do not overly rely on these results.
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

