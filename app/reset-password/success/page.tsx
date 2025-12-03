'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { Check } from 'lucide-react';
import styles from './success.module.css';

export default function PasswordResetSuccess() {
    const router = useRouter();

    return (
        <div className={styles.container}>
            <main className={styles.content}>
                <div className={styles.iconContainer}>
                    <div className={styles.iconCircle}>
                        <Check size={80} color="white" strokeWidth={4} />
                    </div>
                </div>

                <h1 className={styles.title}>Password Changed!</h1>
                <p className={styles.description}>
                    Your password has been changed successfully.
                </p>

                <button className={styles.submitBtn} onClick={() => router.push('/login')}>
                    Back to Login
                </button>
            </main>
        </div>
    );
}
