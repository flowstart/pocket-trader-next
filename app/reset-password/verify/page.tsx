'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Info, X } from 'lucide-react';
import styles from './verify.module.css';

export default function VerifyReset() {
    const router = useRouter();
    const [code, setCode] = useState(['', '', '', '', '', '']); // 6 位验证码
    const [timer, setTimer] = useState(60);
    const [showErrorModal, setShowErrorModal] = useState(false);
    const [loading, setLoading] = useState(false);
    const [resending, setResending] = useState(false);
    const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

    useEffect(() => {
        const interval = setInterval(() => {
            setTimer((prev) => (prev > 0 ? prev - 1 : 0));
        }, 1000);
        return () => clearInterval(interval);
    }, []);

    const handleChange = (index: number, value: string) => {
        // 只允许数字
        if (value && !/^\d$/.test(value)) return;

        const newCode = [...code];
        newCode[index] = value;
        setCode(newCode);

        // Auto-focus next input
        if (value && index < 5) {
            inputRefs.current[index + 1]?.focus();
        }
    };

    const handleKeyDown = (index: number, e: React.KeyboardEvent) => {
        if (e.key === 'Backspace' && !code[index] && index > 0) {
            inputRefs.current[index - 1]?.focus();
        }
    };

    const handlePaste = (e: React.ClipboardEvent) => {
        e.preventDefault();
        const pastedData = e.clipboardData.getData('text').slice(0, 6);
        if (/^\d+$/.test(pastedData)) {
            const newCode = pastedData.split('').concat(['', '', '', '', '', '']).slice(0, 6);
            setCode(newCode);
            const lastIndex = Math.min(pastedData.length - 1, 5);
            inputRefs.current[lastIndex]?.focus();
        }
    };

    const handleContinue = async () => {
        const enteredCode = code.join('');
        if (enteredCode.length !== 6) return;

        setLoading(true);
        try {
            const email = localStorage.getItem('resetEmail');
            const res = await fetch('/api/auth/verify', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ 
                    email, 
                    code: enteredCode,
                    type: 'reset-password'
                }),
            });

            if (res.ok) {
                router.push('/reset-password/new-password');
            } else {
                setShowErrorModal(true);
            }
        } catch (err) {
            setShowErrorModal(true);
        } finally {
            setLoading(false);
        }
    };

    const handleResendCode = async () => {
        if (timer > 0 || resending) return;

        setResending(true);
        try {
            const email = localStorage.getItem('resetEmail');
            const res = await fetch('/api/auth/send-code', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, type: 'reset-password' }),
            });

            if (res.ok) {
                setTimer(60);
                setCode(['', '', '', '', '', '']);
                alert('Verification code sent successfully!');
            } else {
                const data = await res.json();
                alert(data.message || 'Failed to send code');
            }
        } catch (err) {
            alert('Failed to send code');
        } finally {
            setResending(false);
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
                    Enter 6-digit code we have sent to your email.
                </p>

                <div className={styles.codeContainer}>
                    {code.map((digit, index) => (
                        <input
                            key={index}
                            ref={(el) => { inputRefs.current[index] = el }}
                            type="text"
                            inputMode="numeric"
                            maxLength={1}
                            value={digit}
                            onChange={(e) => handleChange(index, e.target.value)}
                            onKeyDown={(e) => handleKeyDown(index, e)}
                            onPaste={index === 0 ? handlePaste : undefined}
                            className={styles.codeInput}
                        />
                    ))}
                </div>

                <p className={styles.timerText}>
                    {timer > 0 
                        ? `Code expires in ${timer} seconds.`
                        : 'Code expired. Please request a new one.'
                    }
                    <br />
                    Didn&apos;t get code?{' '}
                    <span 
                        className={`${styles.resendLink} ${timer > 0 ? styles.disabled : ''}`}
                        onClick={handleResendCode}
                    >
                        {resending ? 'Sending...' : 'Resend Code'}
                    </span>
                </p>

                <button 
                    className={styles.submitBtn} 
                    onClick={handleContinue}
                    disabled={loading || code.join('').length !== 6}
                >
                    {loading ? 'Verifying...' : 'Continue'}
                </button>
            </main>

            {showErrorModal && (
                <div className={styles.modalOverlay}>
                    <div className={styles.errorModalCard}>
                        <div className={styles.modalHeader}>
                            <Info size={20} />
                            <span>Invalid Code!</span>
                            <button className={styles.closeBtn} onClick={() => setShowErrorModal(false)}>
                                <X size={20} />
                            </button>
                        </div>
                        <div className={styles.modalBody}>
                            <p>
                                The code you entered is invalid or expired. Please check your email and try again.
                            </p>
                        </div>
                        <button className={styles.modalBtn} onClick={() => setShowErrorModal(false)}>
                            Try Again
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
