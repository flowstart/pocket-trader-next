'use client';

import React from 'react';
import { useRouter, useParams } from 'next/navigation';
import { ArrowLeftCircle } from 'lucide-react';
import styles from './stock-detail.module.css';

// Mock Data (Expanded for Detail View)
const STOCK_DETAILS: Record<string, any> = {
    '00386': { name: '中国石油化工股份', price: 4.430, open: 4.400, high: 4.450, low: 4.380, volume: '1.2亿', turnover: '5.3亿', pe: '5.2', pb: '0.6', amp: '1.5%', mktCap: '5000亿' },
    '03968': { name: '招商银行', price: 51.400, open: 51.500, high: 51.800, low: 51.200, volume: '0.5亿', turnover: '25.7亿', pe: '8.5', pb: '1.2', amp: '1.2%', mktCap: '1.2万亿' },
    '00857': { name: '中国石油股份', price: 8.830, open: 8.850, high: 8.900, low: 8.800, volume: '0.8亿', turnover: '7.1亿', pe: '6.1', pb: '0.7', amp: '1.1%', mktCap: '1.5万亿' },
    '00753': { name: '中国国航', price: 6.430, open: 6.450, high: 6.500, low: 6.400, volume: '0.3亿', turnover: '1.9亿', pe: '25.4', pb: '2.1', amp: '1.6%', mktCap: '900亿' },
    '00939': { name: '建设银行', price: 4.880, open: 4.900, high: 4.920, low: 4.850, volume: '2.1亿', turnover: '10.2亿', pe: '4.8', pb: '0.5', amp: '1.4%', mktCap: '1.2万亿' },
    '01398': { name: '工商银行', price: 3.980, open: 4.000, high: 4.020, low: 3.950, volume: '3.5亿', turnover: '13.9亿', pe: '4.5', pb: '0.4', amp: '1.8%', mktCap: '1.4万亿' },
    '01288': { name: '农业银行', price: 2.880, open: 2.900, high: 2.910, low: 2.850, volume: '4.2亿', turnover: '12.1亿', pe: '4.2', pb: '0.4', amp: '2.1%', mktCap: '1.0万亿' },
    '03988': { name: '中国银行', price: 2.780, open: 2.800, high: 2.820, low: 2.750, volume: '5.1亿', turnover: '14.2亿', pe: '4.1', pb: '0.3', amp: '2.5%', mktCap: '9000亿' },
};

export default function StockDetail() {
    const router = useRouter();
    const params = useParams();
    const code = params.code as string;
    const stock = STOCK_DETAILS[code] || { name: 'Unknown Stock', price: 0 };

    return (
        <div className={styles.container}>
            <header className={styles.header}>
                <button className={styles.backButton} onClick={() => router.back()}>
                    <ArrowLeftCircle size={40} color="black" strokeWidth={1.5} />
                </button>
                <div className={styles.titleContainer}>
                    <h1 className={styles.stockName}>{stock.name}</h1>
                    <p className={styles.tickerSymbol}>{code}</p>
                </div>
            </header>

            <div className={styles.divider}></div>

            <div className={styles.statsGrid}>
                <div className={styles.column}>
                    <div className={styles.statItem}>
                        <span className={styles.statLabel}>Open</span>
                        <span className={styles.statValue}>{stock.open}</span>
                    </div>
                    <div className={styles.statItem}>
                        <span className={styles.statLabel}>Highest</span>
                        <span className={styles.statValue}>{stock.high}</span>
                    </div>
                    <div className={styles.statItem}>
                        <span className={styles.statLabel}>Lowest</span>
                        <span className={styles.statValue}>{stock.low}</span>
                    </div>
                    <div className={styles.statItem}>
                        <span className={styles.statLabel}>P/E Ratio</span>
                        <span className={styles.statValue}>{stock.pe}</span>
                    </div>
                    <div className={styles.statItem}>
                        <span className={styles.statLabel}>P/B Ratio</span>
                        <span className={styles.statValue}>{stock.pb}</span>
                    </div>
                </div>

                <div className={styles.column}>
                    <div className={styles.statItem}>
                        <span className={styles.statLabel}>Total Volume</span>
                        <span className={styles.statValue}>{stock.volume}</span>
                    </div>
                    <div className={styles.statItem}>
                        <span className={styles.statLabel}>Turnover</span>
                        <span className={styles.statValue}>{stock.turnover}</span>
                    </div>
                    <div className={styles.statItem}>
                        <span className={styles.statLabel}>Amplitude</span>
                        <span className={styles.statValue}>{stock.amp}</span>
                    </div>
                    <div className={styles.statItem}>
                        <span className={styles.statLabel}>Market Cap</span>
                        <span className={styles.statValue}>{stock.mktCap}</span>
                    </div>
                </div>
            </div>

            <div className={styles.divider}></div>

            <div className={styles.chartContainer}>
                <span className={styles.chartLabel}>LINE CHART</span>
            </div>
        </div>
    );
}
