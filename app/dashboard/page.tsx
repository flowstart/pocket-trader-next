'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import styles from './dashboard.module.css';

interface HSCEIData {
  code: string;
  name: string;
  price: number;
  change: number;
  changePercent: number;
  open: number;
  high: number;
  low: number;
  prevClose: number;
  volume: string;
}

interface Stock {
  id: string;
  symbol: string;
  name: string;
  latestPrice: number;
  change: number;
  changePercent: number;
}

export default function Dashboard() {
  const router = useRouter();
  const [hsceiData, setHsceiData] = useState<HSCEIData | null>(null);
  const [stocks, setStocks] = useState<Stock[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchData();
    // 每 60 秒刷新一次数据
    const interval = setInterval(fetchData, 60000);
    return () => clearInterval(interval);
  }, []);

  const fetchData = async () => {
    try {
      // 并行获取 HSCEI 指数和成分股数据
      const [hsceiRes, stocksRes] = await Promise.all([
        fetch('/api/market/hscei'),
        fetch('/api/market/all')
      ]);

      if (hsceiRes.ok) {
        const hscei = await hsceiRes.json();
        setHsceiData(hscei);
      }

      if (stocksRes.ok) {
        const stocksData = await stocksRes.json();
        if (Array.isArray(stocksData)) {
          setStocks(stocksData);
        }
      }

      setError(null);
    } catch (e) {
      console.error('Fetch error:', e);
      setError('无法连接到行情服务，请确保 Python 服务已启动');
    } finally {
      setLoading(false);
    }
  };

  // 格式化成交量/成交额
  const formatVolume = (volume: string | number): string => {
    if (typeof volume === 'string') {
      // 如果已经是格式化的字符串（如 "623.11亿"），直接返回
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

  if (loading) {
    return (
      <div className={styles.container}>
        <div className={styles.loadingContainer}>
          <div className={styles.loadingSpinner}></div>
          <p>加载行情数据中...</p>
        </div>
      </div>
    );
  }

  if (error && !hsceiData) {
    return (
      <div className={styles.container}>
        <div className={styles.errorContainer}>
          <p className={styles.errorText}>{error}</p>
          <button className={styles.retryBtn} onClick={fetchData}>
            重试
          </button>
          <p className={styles.hintText}>
            请在终端运行：<br />
            <code>cd services/stock-api && python main.py</code>
          </p>
        </div>
      </div>
    );
  }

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
            <span className={styles.value}>{hsceiData?.open?.toFixed(2) || '--'}</span>
            <span className={styles.label}>Highest</span>
            <span className={styles.value}>{hsceiData?.high?.toFixed(2) || '--'}</span>
          </div>
          <div className={styles.statRow}>
            <span className={styles.label}>Close</span>
            <span className={styles.value}>{hsceiData?.prevClose?.toFixed(2) || '--'}</span>
            <span className={styles.label}>Lowest</span>
            <span className={styles.value}>{hsceiData?.low?.toFixed(2) || '--'}</span>
          </div>
          <div className={styles.volumeRow}>
            <span className={styles.label}>Total Volume</span>
            <span className={styles.value}>{formatVolume(hsceiData?.volume || '0')}</span>
          </div>
        </div>

        <div className={styles.divider}></div>
      </header>

      {/* Main Index Price */}
      <div className={styles.priceSection}>
        <div className={styles.mainPrice}>{hsceiData?.price?.toFixed(2) || '--'}</div>
        <div className={`${styles.priceChange} ${(hsceiData?.change || 0) >= 0 ? styles.green : styles.red}`}>
          <span>{(hsceiData?.change || 0) >= 0 ? '+' : ''}{hsceiData?.change?.toFixed(2) || '0.00'}</span>
          <span>{(hsceiData?.changePercent || 0) >= 0 ? '+' : ''}{hsceiData?.changePercent?.toFixed(2) || '0.00'}%</span>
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
          {stocks.map((stock) => (
            <div
              key={stock.id}
              className={styles.stockItem}
              onClick={() => router.push(`/dashboard/stock/${stock.symbol}`)}
            >
              <div className={styles.stockInfo}>
                <div className={styles.stockName}>{stock.name}</div>
                <div className={styles.stockCode}>{stock.symbol}</div>
              </div>
              <div className={`${styles.stockPrice} ${stock.change >= 0 ? styles.greenText : styles.redText}`}>
                {stock.latestPrice?.toFixed(3) || '--'}
              </div>
              <div className={`${styles.stockChange} ${stock.change >= 0 ? styles.greenText : styles.redText}`}>
                {stock.change >= 0 ? '+' : ''}{stock.changePercent?.toFixed(2) || '0.00'}%
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
