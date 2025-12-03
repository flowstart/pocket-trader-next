'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Info, X } from 'lucide-react';
import styles from './verify.module.css';

export default function VerifyReset() {
    const router = useRouter();
    const [code, setCode] = useState(['', '', '', '']);
    const [timer, setTimer] = useState(60);
    const [showErrorModal, setShowErrorModal] = useState(false);

    useEffect(() => {
        const interval = setInterval(() => {
            setTimer((prev) => (prev > 0 ? prev - 1 : 0));
        }, 1000);
        return () => clearInterval(interval);
    }, []);

    const handleChange = (index: number, value: string) => {
        if (value.length > 1) return;
        const newCode = [...code];
        newCode[index] = value;
        setCode(newCode);

        // Auto-focus next input
        if (value && index < 3) {
            const nextInput = document.getElementById(`code-${index + 1}`);
            nextInput?.focus();
        }
    };

    const handleContinue = () => {
        const enteredCode = code.join('');
        if (enteredCode === '1234') {
            router.push('/reset-password/new-password');
        } else {
            setShowErrorModal(true);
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
                <h1 className={styles.title}>Verify<br />Account</h1>
                <p className={styles.subtitle}>
                    Enter 4-digit Code code we have sent to your email.
                </p>

                <div className={styles.codeContainer}>
                    {code.map((digit, index) => (
                        <input
                            key={index}
                            id={`code-${index}`}
                            type="text"
                            maxLength={1}
                            value={digit}
                            onChange={(e) => handleChange(index, e.target.value)}
                            className={styles.codeInput}
                        />
                    ))}
                </div>

                <p className={styles.timerText}>
                    This season will end in {timer} seconds.<br />
                    Did&apos;t get code? <span className={styles.resendLink}>Recent Code</span>
                </p>

                <button className={styles.submitBtn} onClick={handleContinue}>
                    Continue
                </button>
            </main>

            {showErrorModal && (
                <div className={styles.modalOverlay}>
                    <div className={styles.errorModalCard}>
                        <div className={styles.modalHeader}>
                            <Info size={20} />
                            <span>Code wrong !</span>
                            <button className={styles.closeBtn} onClick={() => setShowErrorModal(false)}>
                                <X size={20} />
                            </button>
                        </div>
                        <div className={styles.modalBody}>
                            <p>
                                You have entered the wrong code. Please check your email and re-enter.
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
