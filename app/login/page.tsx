'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Compass, Info, X, Check } from 'lucide-react';
import styles from './login.module.css';

export default function Login() {
    const router = useRouter();
    const [formData, setFormData] = useState({
        email: '',
        password: '',
    });
    const [loading, setLoading] = useState(false);
    const [modalState, setModalState] = useState<'none' | 'success' | 'error' | 'verify'>('none');
    const [errorMessage, setErrorMessage] = useState('');

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setErrorMessage('');

        try {
            const res = await fetch('/api/auth/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData),
            });

            const data = await res.json();

            if (!res.ok) {
                // 检查是否需要验证邮箱
                if (data.requireVerification) {
                    localStorage.setItem('registrationEmail', data.email || formData.email);
                    setModalState('verify');
                } else {
                setErrorMessage(data.message || 'Login failed');
                setModalState('error');
                }
            } else {
                // Save email to localStorage so other pages can identify the user
                localStorage.setItem('registrationEmail', formData.email);
                setModalState('success');
            }
        } catch (err) {
            setErrorMessage('Something went wrong');
            setModalState('error');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className={styles.container}>
            <header className={styles.header}>
                {/* Empty header for spacing or back button if needed */}
            </header>

            <main className={styles.content}>
                <h1 className={styles.title}>Sign In<br />To Account</h1>
                <p className={styles.subtitle}>
                    Sign with username or email and password to use your account.
                </p>

                <form onSubmit={handleSubmit} className={styles.form}>
                    <div className={styles.inputGroup}>
                        <input
                            type="email"
                            name="email"
                            placeholder="Email Address"
                            value={formData.email}
                            onChange={handleChange}
                            required
                            className={styles.input}
                        />
                    </div>
                    <div className={styles.inputGroup}>
                        <input
                            type="password"
                            name="password"
                            placeholder="Password"
                            value={formData.password}
                            onChange={handleChange}
                            required
                            className={styles.input}
                        />
                    </div>

                    <button type="submit" className={styles.submitBtn} disabled={loading}>
                        {loading ? 'Signing in...' : 'Sign in'}
                    </button>
                </form>

                <div className={styles.footer}>
                    Don&apos;t have an account? - <span className={styles.link} onClick={() => router.push('/signup')}>Sign Up</span>
                    <br />
                    Forget the password ? - <span className={styles.link} onClick={() => router.push('/reset-password')}>Reset</span>
                </div>

                <div className={styles.logoContainer}>
                    <img src="/images/logo.png" alt="Gold Compass" className={styles.logoMain} />
                    <div className={styles.brandName}>Gold Compass</div>
                </div>
            </main>

            {/* Success Modal */}
            {modalState === 'success' && (
                <div className={styles.modalOverlay}>
                    <div className={styles.successModalCard}>
                        <div className={styles.successIconCircle}>
                            <Check size={60} color="white" strokeWidth={4} />
                        </div>
                        <h2 className={styles.successTitle}>Successfully!</h2>
                        <p className={styles.successText}>Welcome!</p>
                        <button className={styles.modalBtn} onClick={() => router.push('/dashboard')}>
                            Continue
                        </button>
                    </div>
                </div>
            )}

            {/* Error Modal */}
            {modalState === 'error' && (
                <div className={styles.modalOverlay}>
                    <div className={styles.errorModalCard}>
                        <div className={styles.modalHeader}>
                            <Info size={20} />
                            <span>Login Failed</span>
                            <button className={styles.closeBtn} onClick={() => setModalState('none')}>
                                <X size={20} />
                            </button>
                        </div>
                        <div className={styles.modalBody}>
                            <p>{errorMessage || 'Please check your email and password.'}</p>
                        </div>
                        <button className={styles.modalBtn} onClick={() => setModalState('none')}>
                            Back
                        </button>
                    </div>
                </div>
            )}

            {/* Verification Required Modal */}
            {modalState === 'verify' && (
                <div className={styles.modalOverlay}>
                    <div className={styles.errorModalCard}>
                        <div className={styles.modalHeader}>
                            <Info size={20} />
                            <span>Email Not Verified</span>
                            <button className={styles.closeBtn} onClick={() => setModalState('none')}>
                                <X size={20} />
                            </button>
                        </div>
                        <div className={styles.modalBody}>
                            <p>Please verify your email address before logging in.</p>
                        </div>
                        <button className={styles.modalBtn} onClick={() => router.push('/verify')}>
                            Go to Verify
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
