'use client';

import React from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { Wallet, CircleDollarSign, Plus, BarChart3, Settings } from 'lucide-react';
import styles from './BottomNav.module.css';

export default function BottomNav() {
    const router = useRouter();
    const pathname = usePathname();

    const isActive = (path: string) => pathname === path;

    return (
        <nav className={styles.bottomNav}>
            <button
                className={`${styles.navItem} ${isActive('/dashboard') ? styles.active : ''}`}
                onClick={() => router.push('/dashboard')}
            >
                <Wallet size={24} />
            </button>

            <button
                className={`${styles.navItem} ${isActive('/dashboard/market') ? styles.active : ''}`}
                onClick={() => router.push('/dashboard/market')}
            >
                <CircleDollarSign size={24} />
            </button>

            <div className={styles.centerButtonContainer}>
                <button
                    className={styles.centerButton}
                    onClick={() => router.push('/dashboard/trade')}
                >
                    <Plus size={32} color="white" />
                </button>
            </div>

            <button
                className={`${styles.navItem} ${isActive('/dashboard/analysis') ? styles.active : ''}`}
                onClick={() => router.push('/dashboard/analysis')}
            >
                <BarChart3 size={24} />
            </button>

            <button
                className={`${styles.navItem} ${isActive('/dashboard/settings') ? styles.active : ''}`}
                onClick={() => router.push('/dashboard/settings')}
            >
                <Settings size={24} />
            </button>
        </nav>
    );
}
