'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { Compass } from 'lucide-react';
import styles from './dashboard.module.css';

// Mock Data for HSCEI
const HSCEI_DATA = {
  price: 9155.89,
  change: -172.51,
  changePercent: -1.85,
  open: 9261.58,
  high: 9274.50,
  prevClose: 9328.40,
  low: 9154.46,
  volume: '623.11亿',
};

// Mock Data for Constituents
const STOCKS = [
  { code: '00386', name: '中国石油化工股份', price: 4.430, change: 0.000, changePercent: 0.00 },
  { code: '03968', name: '招商银行', price: 51.400, change: -0.100, changePercent: -0.19 },
  { code: '00857', name: '中国石油股份', price: 8.830, change: -0.020, changePercent: -0.23 },
  { code: '00753', name: '中国国航', price: 6.430, change: -0.020, changePercent: -0.31 },
  { code: '00939', name: '建设银行', price: 4.880, change: -0.030, changePercent: -0.61 },
  { code: '01398', name: '工商银行', price: 3.980, change: -0.030, changePercent: -0.75 },
  { code: '01288', name: '农业银行', price: 2.880, change: -0.020, changePercent: -0.69 },
  { code: '03988', name: '中国银行', price: 2.780, change: -0.020, changePercent: -0.71 },
];

export default function Dashboard() {
  const router = useRouter();

  return (
    <div className={styles.container}>
      {/* Header Section */}
      <header className={styles.header}>
        <div className={styles.logoRow}>
          <img src="/images/logo.png" alt="Gold Compass" className={styles.logo} />
          <h1 className={styles.indexTitle}>HSCEI</h1>
        </div>

        <div className={styles.marketStats}>
          <div className={styles.statRow}>
            <span className={styles.label}>Open</span>
            <span className={styles.value}>{HSCEI_DATA.open.toFixed(2)}</span>
            <span className={styles.label}>Highest</span>
            <span className={styles.value}>{HSCEI_DATA.high.toFixed(2)}</span>
          </div>
          <div className={styles.statRow}>
            <span className={styles.label}>Close</span>
            <span className={styles.value}>{HSCEI_DATA.prevClose.toFixed(2)}</span>
            <span className={styles.label}>Lowest</span>
            <span className={styles.value}>{HSCEI_DATA.low.toFixed(2)}</span>
          </div>
          <div className={styles.volumeRow}>
            <span className={styles.label}>Total Volume</span>
            <span className={styles.value}>{HSCEI_DATA.volume}</span>
          </div>
        </div>

        <div className={styles.divider}></div>
      </header>

      {/* Main Index Price */}
      <div className={styles.priceSection}>
        <div className={styles.mainPrice}>{HSCEI_DATA.price.toFixed(2)}</div>
        <div className={`${styles.priceChange} ${HSCEI_DATA.change >= 0 ? styles.green : styles.red}`}>
          <span>{HSCEI_DATA.change.toFixed(2)}</span>
          <span>{HSCEI_DATA.changePercent.toFixed(2)}%</span>
        </div>
      </div>

      {/* Stock List */}
      <div className={styles.stockListContainer}>
        <div className={styles.listHeader}>
          <span>Stock Name</span>
          <span>Latest</span>
          <span>Change%</span>
        </div>

        <div className={styles.stockList}>
          {STOCKS.map((stock) => (
            <div
              key={stock.code}
              className={styles.stockItem}
              onClick={() => router.push(`/dashboard/stock/${stock.code}`)}
            >
              <div className={styles.stockInfo}>
                <div className={styles.stockName}>{stock.name}</div>
                <div className={styles.stockCode}>{stock.code}</div>
              </div>
              <div className={`${styles.stockPrice} ${stock.change >= 0 ? styles.greenText : styles.redText}`}>
                {stock.price.toFixed(3)}
              </div>
              <div className={`${styles.stockChange} ${stock.change >= 0 ? styles.greenText : styles.redText}`}>
                {stock.changePercent.toFixed(2)}%
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
