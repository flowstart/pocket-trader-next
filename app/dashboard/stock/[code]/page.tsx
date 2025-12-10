'use client';

import React, { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { ArrowLeftCircle } from 'lucide-react';
import dynamic from 'next/dynamic';
import styles from './stock-detail.module.css';

const CandlestickChart = dynamic(() => import('@/components/CandlestickChart'), {
    ssr: false,
    loading: () => <div className={styles.chartLoading}>Loading Chart...</div>
});

interface StockDetail {
    id: string;
    symbol: string;
    name: string;
    latestPrice: number;
    change: number;
    changePercent: number;
    open: number;
    high: number;
    low: number;
    prevClose: number;
    volume: string;
    turnover: string;
    pe: number;
    pb: number;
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

export default function StockDetail() {
    const router = useRouter();
    const params = useParams();
    const code = params.code as string;
    
    const [stock, setStock] = useState<StockDetail | null>(null);
    const [klineData, setKlineData] = useState<KlineData[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (code) {
            fetchStockData();
        }
    }, [code]);

    const fetchStockData = async () => {
        try {
            setLoading(true);
            
            // 并行获取股票详情和 K 线数据
            const [detailRes, klineRes] = await Promise.all([
                fetch(`/api/market/stock/${code}`),
                fetch(`/api/market/kline/${code}?period=daily&days=60`)
            ]);

            if (detailRes.ok) {
                const detailData = await detailRes.json();
                setStock(detailData);
            } else {
                setError('无法获取股票信息');
            }

            if (klineRes.ok) {
                const kline = await klineRes.json();
                if (Array.isArray(kline)) {
                    setKlineData(kline);
                }
            }

            setError(null);
        } catch (e) {
            console.error('Fetch error:', e);
            setError('无法连接到行情服务');
        } finally {
            setLoading(false);
        }
    };

    // 格式化数值
    const formatVolume = (volume: string | number): string => {
        if (typeof volume === 'string') {
            if (volume.includes('亿') || volume.includes('万')) {
                return volume;
            }
            volume = parseFloat(volume);
        }
        if (isNaN(volume)) return '0';
        if (volume >= 100000000) {
            return (volume / 100000000).toFixed(2) + '亿';
        } else if (volume >= 10000) {
            return (volume / 10000).toFixed(2) + '万';
        }
        return volume.toFixed(2);
    };

    const formatMarketCap = (cap: string | number | undefined): string => {
        if (!cap) return '--';
        if (typeof cap === 'string') {
            if (cap.includes('亿') || cap.includes('万')) {
                return cap;
            }
            cap = parseFloat(cap);
        }
        if (isNaN(cap)) return '--';
        if (cap >= 1000000000000) {
            return (cap / 1000000000000).toFixed(2) + '万亿';
        } else if (cap >= 100000000) {
            return (cap / 100000000).toFixed(2) + '亿';
        }
        return cap.toFixed(2);
    };

    if (loading) {
        return (
            <div className={styles.container}>
                <div className={styles.loadingContainer}>
                    <p>加载股票数据中...</p>
                </div>
            </div>
        );
    }

    if (error || !stock) {
        return (
            <div className={styles.container}>
                <header className={styles.header}>
                    <button className={styles.backButton} onClick={() => router.back()}>
                        <ArrowLeftCircle size={40} color="black" strokeWidth={1.5} />
                    </button>
                </header>
                <div className={styles.errorContainer}>
                    <p>{error || '股票信息不存在'}</p>
                    <button onClick={fetchStockData}>重试</button>
                </div>
            </div>
        );
    }

    return (
        <div className={styles.container}>
            <header className={styles.header}>
                <button className={styles.backButton} onClick={() => router.back()}>
                    <ArrowLeftCircle size={40} color="black" strokeWidth={1.5} />
                </button>
                <div className={styles.titleContainer}>
                    <h1 className={styles.stockName}>{stock.name}</h1>
                    <p className={styles.tickerSymbol}>{stock.symbol}</p>
                </div>
            </header>

            {/* 当前价格 */}
            <div className={styles.priceSection}>
                <span className={`${styles.currentPrice} ${stock.change >= 0 ? styles.green : styles.red}`}>
                    {stock.latestPrice?.toFixed(3) || '--'}
                </span>
                <span className={`${styles.priceChange} ${stock.change >= 0 ? styles.green : styles.red}`}>
                    {stock.change >= 0 ? '+' : ''}{stock.change?.toFixed(3) || '0.00'}
                    ({stock.change >= 0 ? '+' : ''}{stock.changePercent?.toFixed(2) || '0.00'}%)
                </span>
            </div>

            <div className={styles.divider}></div>

            <div className={styles.statsGrid}>
                <div className={styles.column}>
                    <div className={styles.statItem}>
                        <span className={styles.statLabel}>Open</span>
                        <span className={styles.statValue}>{stock.open?.toFixed(3) || '--'}</span>
                    </div>
                    <div className={styles.statItem}>
                        <span className={styles.statLabel}>Highest</span>
                        <span className={styles.statValue}>{stock.high?.toFixed(3) || '--'}</span>
                    </div>
                    <div className={styles.statItem}>
                        <span className={styles.statLabel}>Lowest</span>
                        <span className={styles.statValue}>{stock.low?.toFixed(3) || '--'}</span>
                    </div>
                    <div className={styles.statItem}>
                        <span className={styles.statLabel}>P/E Ratio</span>
                        <span className={styles.statValue}>{stock.pe?.toFixed(2) || '--'}</span>
                    </div>
                    <div className={styles.statItem}>
                        <span className={styles.statLabel}>P/B Ratio</span>
                        <span className={styles.statValue}>{stock.pb?.toFixed(2) || '--'}</span>
                    </div>
                </div>

                <div className={styles.column}>
                    <div className={styles.statItem}>
                        <span className={styles.statLabel}>Prev Close</span>
                        <span className={styles.statValue}>{stock.prevClose?.toFixed(3) || '--'}</span>
                    </div>
                    <div className={styles.statItem}>
                        <span className={styles.statLabel}>Volume</span>
                        <span className={styles.statValue}>{formatVolume(stock.volume)}</span>
                    </div>
                    <div className={styles.statItem}>
                        <span className={styles.statLabel}>Turnover</span>
                        <span className={styles.statValue}>{formatVolume(stock.turnover)}</span>
                    </div>
                    <div className={styles.statItem}>
                        <span className={styles.statLabel}>Amplitude</span>
                        <span className={styles.statValue}>{stock.amplitude?.toFixed(2) || '--'}%</span>
                    </div>
                    <div className={styles.statItem}>
                        <span className={styles.statLabel}>Market Cap</span>
                        <span className={styles.statValue}>{formatMarketCap(stock.marketCap)}</span>
                    </div>
                </div>
            </div>

            <div className={styles.divider}></div>

            <div className={styles.chartContainer}>
                <span className={styles.chartLabel}>K-LINE CHART</span>
                {klineData.length > 0 ? (
                    <CandlestickChart data={klineData} />
                ) : (
                    <div className={styles.noData}>暂无 K 线数据</div>
                )}
            </div>
        </div>
    );
}
