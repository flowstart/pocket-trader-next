'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Info, X } from 'lucide-react';
import styles from './new-password.module.css';

export default function NewPassword() {
    const router = useRouter();
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showErrorModal, setShowErrorModal] = useState(false);
    const [loading, setLoading] = useState(false);

    const handleSubmit = async () => {
        if (password !== confirmPassword) {
            setShowErrorModal(true);
            return;
        }

        setLoading(true);
        try {
            const email = localStorage.getItem('resetEmail');
            const res = await fetch('/api/auth/reset-password/confirm', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password }),
            });

            if (res.ok) {
                // Navigate to success page (placeholder for now, or reuse existing success)
                // User said they will send UI later, so let's just go to login for now or a temp success
                router.push('/reset-password/success');
            } else {
                alert('Failed to reset password');
            }
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className={styles.container}>
            <main className={styles.content}>
                <h1 className={styles.title}>Welcome back !</h1>
                <p className={styles.subtitle}>
                    Please enter the new password
                </p>

                <div className={styles.form}>
                    <div className={styles.inputGroup}>
                        <input
                            type="password"
                            placeholder="Password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className={styles.input}
                        />
                    </div>
                    <div className={styles.inputGroup}>
                        <input
                            type="password"
                            placeholder="Re-enter"
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            className={styles.input}
                        />
                    </div>

                    <button className={styles.submitBtn} onClick={handleSubmit} disabled={loading}>
                        {loading ? 'Resetting...' : 'Reset'}
                    </button>
                </div>
            </main>

            {showErrorModal && (
                <div className={styles.modalOverlay}>
                    <div className={styles.errorModalCard}>
                        <div className={styles.modalHeader}>
                            <Info size={20} />
                            <span>Password error !</span>
                            <button className={styles.closeBtn} onClick={() => setShowErrorModal(false)}>
                                <X size={20} />
                            </button>
                        </div>
                        <div className={styles.modalBody}>
                            <p>
                                Please make sure that the two passwords are the same.
                            </p>
                        </div>
                        <button className={styles.modalBtn} onClick={() => setShowErrorModal(false)}>
                            Back
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
