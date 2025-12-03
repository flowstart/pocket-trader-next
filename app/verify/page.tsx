'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Info, X } from 'lucide-react';
import styles from './verify.module.css';

export default function Verify() {
    const router = useRouter();
    const [code, setCode] = useState(['', '', '', '']);
    const [timeLeft, setTimeLeft] = useState(60);
    const [error, setError] = useState(false); // Show modal if true
    const [loading, setLoading] = useState(false);
    const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

    useEffect(() => {
        const timer = setInterval(() => {
            setTimeLeft((prev) => (prev > 0 ? prev - 1 : 0));
        }, 1000);
        return () => clearInterval(timer);
    }, []);

    const handleChange = (index: number, value: string) => {
        if (value.length > 1) return; // Only allow 1 char

        const newCode = [...code];
        newCode[index] = value;
        setCode(newCode);

        // Auto focus next
        if (value && index < 3) {
            inputRefs.current[index + 1]?.focus();
        }
    };

    const handleKeyDown = (index: number, e: React.KeyboardEvent) => {
        if (e.key === 'Backspace' && !code[index] && index > 0) {
            inputRefs.current[index - 1]?.focus();
        }
    };

    const handleVerify = async () => {
        const fullCode = code.join('');
        if (fullCode.length !== 4) return;

        setLoading(true);
        try {
            const email = localStorage.getItem('registrationEmail');
            const res = await fetch('/api/auth/verify', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, code: fullCode }),
            });

            if (!res.ok) {
                setError(true); // Show error modal
            } else {
                router.push('/success');
            }
        } catch (err) {
            setError(true);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className={styles.container}>
            <header className={styles.header}>
                <button className={styles.backBtn} onClick={() => router.back()}>
                    <ArrowLeft size={28} color="#1C1C2E" />
                </button>
            </header>

            <main className={styles.content}>
                <h1 className={styles.title}>Verify Account</h1>
                <p className={styles.subtitle}>
                    Enter 4-digit Code code we have sent to your email.
                </p>

                <div className={styles.codeContainer}>
                    {code.map((digit, index) => (
                        <input
                            key={index}
                            ref={(el) => { inputRefs.current[index] = el }}
                            type="text"
                            maxLength={1}
                            value={digit}
                            onChange={(e) => handleChange(index, e.target.value)}
                            onKeyDown={(e) => handleKeyDown(index, e)}
                            className={styles.codeInput}
                        />
                    ))}
                </div>

                <div className={styles.timerText}>
                    This season will end in {timeLeft} seconds.
                </div>
                <div className={styles.resendText}>
                    Did&apos;t get code? <span className={styles.link}>Recent Code</span>
                </div>

                <button
                    className={styles.submitBtn}
                    onClick={handleVerify}
                    disabled={loading || code.join('').length !== 4}
                >
                    {loading ? 'Verifying...' : 'Continue'}
                </button>
            </main>

            {/* Error Modal */}
            {error && (
                <div className={styles.modalOverlay}>
                    <div className={styles.modalCard}>
                        <div className={styles.modalHeader}>
                            <Info size={20} />
                            <span>Code wrong !</span>
                            <button className={styles.closeBtn} onClick={() => setError(false)}>
                                <X size={20} />
                            </button>
                        </div>
                        <div className={styles.modalBody}>
                            <p>
                                You have entered the wrong code. Please check your email and re-enter.
                            </p>
                        </div>
                        <button className={styles.modalBtn} onClick={() => setError(false)}>
                            Back
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
