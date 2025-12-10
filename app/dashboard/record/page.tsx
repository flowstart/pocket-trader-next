'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Search, Filter } from 'lucide-react';
import styles from './record.module.css';
import { apiGet } from '@/lib/api';

interface TradeRecord {
    id: string;
    name: string;
    symbol: string;
    type: string;
    qty: number;
    price: number;
    amount: number;
    time: string;
}

interface DayRecord {
    date: string;
    records: TradeRecord[];
    total: number;
}

export default function RecordInquiry() {
    const router = useRouter();
    const [filter, setFilter] = useState('');
    const [dayRecords, setDayRecords] = useState<DayRecord[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchRecords();
    }, []);

    const fetchRecords = async () => {
        try {
            const res = await apiGet('/api/records');
            if (res.ok) {
                const data = await res.json();
                setDayRecords(data);
            }
        } catch (error) {
            console.error('Failed to fetch records:', error);
        } finally {
            setLoading(false);
        }
    };

    // 格式化日期显示 (DD/MM/YYYY)
    const formatDate = (dateStr: string) => {
        const date = new Date(dateStr);
        const day = date.getDate().toString().padStart(2, '0');
        const month = (date.getMonth() + 1).toString().padStart(2, '0');
        const year = date.getFullYear();
        return `${day}/${month}/${year}`;
    };

    // 过滤记录 - 支持多种格式搜索
    const filteredRecords = dayRecords.filter(day => {
        if (!filter) return true;
        
        const filterLower = filter.toLowerCase().trim();
        const formattedDate = formatDate(day.date); // DD/MM/YYYY
        
        // 支持多种搜索方式:
        // 1. DD/MM/YYYY (如 10/12/2025)
        // 2. DD/MM (如 10/12)
        // 3. YYYY-MM-DD (如 2025-12-10)
        // 4. 部分匹配 (如 12/2025)
        return formattedDate.includes(filterLower) || 
               day.date.includes(filterLower);
    });

    // 计算总金额
    const grandTotal = filteredRecords.reduce((sum, day) => sum + day.total, 0);

    if (loading) {
        return (
            <div className={styles.container}>
                <header className={styles.header}>
                    <button className={styles.backBtn} onClick={() => router.back()}>
                        <ArrowLeft size={28} color="#1C1C2E" />
                    </button>
                </header>
                <div style={{ textAlign: 'center', padding: '50px 0' }}>Loading...</div>
            </div>
        );
    }

    return (
        <div className={styles.container}>
            <header className={styles.header}>
                <button className={styles.backBtn} onClick={() => router.back()}>
                    <ArrowLeft size={28} color="#1C1C2E" />
                </button>
            </header>

            <div className={styles.searchBar}>
                <Search size={20} color="#8E8E93" />
                <input
                    type="text"
                    placeholder="Day/Month/Year"
                    className={styles.searchInput}
                    value={filter}
                    onChange={(e) => setFilter(e.target.value)}
                />
                <Filter size={20} color="#8E8E93" />
            </div>

            {filteredRecords.length === 0 ? (
                <div className={styles.card}>
                    <div className={styles.emptyState}>
                        <p>No trade records yet.</p>
                        <p style={{ fontSize: '14px', color: '#999' }}>
                            Your trading history will appear here.
                        </p>
                    </div>
                </div>
            ) : (
                filteredRecords.map((day) => (
                    <div key={day.date} className={styles.card}>
                        <div className={styles.cardHeader}>
                            <span>{formatDate(day.date)}</span>
                        </div>

                        <div className={styles.list}>
                            {day.records.map((record) => (
                                <div key={record.id} className={styles.listItem}>
                                    <div className={styles.itemInfo}>
                                        <div className={styles.itemName}>{record.name}</div>
                                        <div className={styles.itemTicker}>
                                            {record.symbol} · {record.type} · {record.qty} shares
                                        </div>
                                    </div>
                                    <div className={`${styles.itemPrice} ${
                                        record.type === 'SELL' || record.type === 'TRIM' 
                                            ? styles.green 
                                            : styles.red
                                    }`}>
                                        {record.type === 'SELL' || record.type === 'TRIM' ? '+' : '-'}
                                        ${record.amount.toFixed(2)}
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div className={styles.divider}></div>

                        <div className={styles.totalRow}>
                            <span>Day Total</span>
                            <span className={day.total >= 0 ? styles.green : styles.red}>
                                {day.total >= 0 ? '+' : ''}${day.total.toFixed(2)}
                            </span>
                        </div>
                    </div>
                ))
            )}

            {filteredRecords.length > 0 && (
                <div className={styles.grandTotal}>
                    <span>Grand Total</span>
                    <span className={grandTotal >= 0 ? styles.green : styles.red}>
                        {grandTotal >= 0 ? '+' : ''}${grandTotal.toFixed(2)}
                    </span>
                </div>
            )}
        </div>
    );
}
