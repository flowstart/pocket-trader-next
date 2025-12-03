'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Search, Filter } from 'lucide-react';
import styles from './record.module.css';

export default function RecordInquiry() {
    const router = useRouter();
    const [filter, setFilter] = useState('');

    // Mock Data
    const records = [
        { id: 1, name: 'STOCK', ticker: 'TICKER SYMBOL', price: 0.00 },
        { id: 2, name: 'STOCK', ticker: 'TICKER SYMBOL', price: 0.00 },
    ];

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

            <div className={styles.card}>
                <div className={styles.cardHeader}>
                    <span>DAY/MONTH/YEAR</span>
                </div>

                <div className={styles.list}>
                    {records.map((item) => (
                        <div key={item.id} className={styles.listItem}>
                            <div className={styles.itemInfo}>
                                <div className={styles.itemName}>{item.name}</div>
                                <div className={styles.itemTicker}>{item.ticker}</div>
                            </div>
                            <div className={styles.itemPrice}>${item.price.toFixed(2)}</div>
                        </div>
                    ))}
                </div>

                <div className={styles.divider}></div>

                <div className={styles.totalRow}>
                    <span>Total</span>
                    <span>$00.00</span>
                </div>
            </div>
        </div>
    );
}
