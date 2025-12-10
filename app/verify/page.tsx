'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Info, X } from 'lucide-react';
import styles from './verify.module.css';

export default function Verify() {
    const router = useRouter();
    const [code, setCode] = useState(['', '', '', '', '', '']); // 6 位验证码
    const [timeLeft, setTimeLeft] = useState(60);
    const [error, setError] = useState(false);
    const [loading, setLoading] = useState(false);
    const [resending, setResending] = useState(false);
    const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

    useEffect(() => {
        const timer = setInterval(() => {
            setTimeLeft((prev) => (prev > 0 ? prev - 1 : 0));
        }, 1000);
        return () => clearInterval(timer);
    }, []);

    const handleChange = (index: number, value: string) => {
        // 只允许数字
        if (value && !/^\d$/.test(value)) return;

        const newCode = [...code];
        newCode[index] = value;
        setCode(newCode);

        // Auto focus next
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
            // Focus last filled input
            const lastIndex = Math.min(pastedData.length - 1, 5);
            inputRefs.current[lastIndex]?.focus();
        }
    };

    const handleVerify = async () => {
        const fullCode = code.join('');
        if (fullCode.length !== 6) return;

        setLoading(true);
        try {
            const email = localStorage.getItem('registrationEmail');
            const res = await fetch('/api/auth/verify', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, code: fullCode, type: 'register' }),
            });

            if (!res.ok) {
                setError(true);
            } else {
                router.push('/success');
            }
        } catch (err) {
            setError(true);
        } finally {
            setLoading(false);
        }
    };

    const handleResendCode = async () => {
        if (timeLeft > 0 || resending) return;

        setResending(true);
        try {
            const email = localStorage.getItem('registrationEmail');
            const res = await fetch('/api/auth/send-code', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, type: 'register' }),
            });

            if (res.ok) {
                setTimeLeft(60); // 重置倒计时
                setCode(['', '', '', '', '', '']); // 清空输入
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
                <h1 className={styles.title}>Verify Account</h1>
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

                <div className={styles.timerText}>
                    {timeLeft > 0 
                        ? `Code expires in ${timeLeft} seconds.`
                        : 'Code expired. Please request a new one.'
                    }
                </div>
                <div className={styles.resendText}>
                    Didn&apos;t get code?{' '}
                    <span 
                        className={`${styles.link} ${timeLeft > 0 ? styles.disabled : ''}`}
                        onClick={handleResendCode}
                    >
                        {resending ? 'Sending...' : 'Resend Code'}
                    </span>
                </div>

                <button
                    className={styles.submitBtn}
                    onClick={handleVerify}
                    disabled={loading || code.join('').length !== 6}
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
                            <span>Invalid Code!</span>
                            <button className={styles.closeBtn} onClick={() => setError(false)}>
                                <X size={20} />
                            </button>
                        </div>
                        <div className={styles.modalBody}>
                            <p>
                                The code you entered is invalid or expired. Please check your email and try again.
                            </p>
                        </div>
                        <button className={styles.modalBtn} onClick={() => setError(false)}>
                            Try Again
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
