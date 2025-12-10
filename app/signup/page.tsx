'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Compass } from 'lucide-react';
import styles from './signup.module.css';

export default function SignUp() {
    const router = useRouter();
    const [formData, setFormData] = useState({
        email: '',
        password: '',
        confirmPassword: '',
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        if (formData.password !== formData.confirmPassword) {
            setError('Passwords do not match');
            return;
        }

        setLoading(true);

        try {
            // 1. 先注册用户
            const res = await fetch('/api/auth/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    email: formData.email,
                    password: formData.password,
                }),
            });

            const data = await res.json();

            if (!res.ok) {
                throw new Error(data.message || 'Something went wrong');
            }

            // 2. 发送验证码邮件
            const codeRes = await fetch('/api/auth/send-code', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    email: formData.email,
                    type: 'register'
                }),
            });

            if (!codeRes.ok) {
                const codeData = await codeRes.json();
                console.error('Failed to send verification code:', codeData.message);
                // 即使发送失败也跳转，用户可以在验证页面重新发送
            }

            // Store email for verification step
            localStorage.setItem('registrationEmail', formData.email);
            router.push('/verify');
        } catch (err: any) {
            setError(err.message);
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
                <h1 className={styles.title}>Welcome !</h1>
                <p className={styles.subtitle}>Please provide following details for your new account</p>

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
                    <div className={styles.inputGroup}>
                        <input
                            type="password"
                            name="confirmPassword"
                            placeholder="Re-enter"
                            value={formData.confirmPassword}
                            onChange={handleChange}
                            required
                            className={styles.input}
                        />
                    </div>

                    {error && <div className={styles.error}>{error}</div>}

                    <button type="submit" className={styles.submitBtn} disabled={loading}>
                        {loading ? 'Signing up...' : 'Sign up my account'}
                    </button>
                </form>

                <div className={styles.footer}>
                    Already have an account? - <span className={styles.link} onClick={() => router.push('/login')}>Sign In</span>
                </div>

                <div className={styles.logoContainer}>
                    <img src="/images/logo.png" alt="Gold Compass" className={styles.logoMain} />
                    <div className={styles.brandName}>Gold Compass</div>
                </div>
            </main>
        </div>
    );
}
