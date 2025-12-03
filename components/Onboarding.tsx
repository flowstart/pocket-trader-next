'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Info, X, Shield, Wand2, Lock, Compass } from 'lucide-react';
import styles from './Onboarding.module.css';

const Onboarding = () => {
    const router = useRouter();
    const [step, setStep] = useState(0); // 0: Start, 1: Fast, 2: Easy, 3: Retrievable
    const [showInfo, setShowInfo] = useState(false);

    const handleNext = () => {
        if (step < 3) {
            setStep(step + 1);
        }
    };

    const handleBack = () => {
        if (step > 0) {
            setStep(step - 1);
        }
    };

    const handleSkip = () => {
        setStep(3); // Jump to last step
    };

    // Custom Icons based on screenshots (using Lucide as base but styled)
    const StepIcon = ({ step }: { step: number }) => {
        switch (step) {
            case 0:
                return (
                    <div className={`${styles.iconContainer} ${styles.compassContainer}`}>
                        <img src="/images/logo.png" alt="Gold Compass" className={styles.logoMain} />
                        <div className={styles.brandName}>Gold Compass</div>
                    </div>
                );
            case 1:
                return (
                    <div className={`${styles.iconContainer} ${styles.shieldContainer}`}>
                        <Shield size={100} className={styles.mainIcon} />
                        <div className={styles.iconBgGlow}></div>
                    </div>
                );
            case 2:
                return (
                    <div className={`${styles.iconContainer} ${styles.wandContainer}`}>
                        <Wand2 size={100} className={styles.mainIcon} />
                        <div className={styles.iconBgGlow}></div>
                    </div>
                );
            case 3:
                return (
                    <div className={`${styles.iconContainer} ${styles.lockContainer}`}>
                        <Lock size={100} className={styles.mainIcon} />
                        <div className={styles.iconBgGlow}></div>
                    </div>
                );
            default:
                return null;
        }
    };

    return (
        <div className={styles.onboardingPage}>
            {/* Header */}
            <header className={styles.onboardingHeader}>
                {step > 0 && (
                    <button className={styles.backBtn} onClick={handleBack}>
                        <ArrowLeft size={28} color="#1C1C2E" />
                    </button>
                )}
                {step === 0 && (
                    <button className={styles.infoBtn} onClick={() => setShowInfo(true)}>
                        <div className={styles.infoCircle}>!</div>
                    </button>
                )}
            </header>

            {/* Content */}
            <main className={styles.onboardingContent}>
                <StepIcon step={step} />

                <div className={styles.textContent}>
                    {step === 0 && (
                        <>
                            <h1 className={styles.title}>The best way to invest your money</h1>
                        </>
                    )}
                    {step === 1 && (
                        <>
                            <h1 className={styles.title}>Fast & Secure</h1>
                            <p className={styles.description}>Minimize steps, no third-party data sharing.</p>
                        </>
                    )}
                    {step === 2 && (
                        <>
                            <h1 className={styles.title}>Easy to use</h1>
                            <p className={styles.description}>Friendly to beginners and the elderly.</p>
                        </>
                    )}
                    {step === 3 && (
                        <>
                            <h1 className={styles.title}>Retrievable</h1>
                            <p className={styles.description}>Don't worry about losing your account – it can be reset!</p>
                        </>
                    )}
                </div>
            </main>

            {/* Footer Actions */}
            <footer className={styles.onboardingFooter}>
                {step < 3 ? (
                    <>
                        <button className={styles.primaryBtn} onClick={handleNext}>
                            Next
                        </button>
                        {step > 0 && (
                            <button className={styles.skipBtn} onClick={handleSkip}>
                                Skip
                            </button>
                        )}
                        {step === 0 && (
                            <div className={styles.versionText}>Beta version v 1.0</div>
                        )}
                    </>
                ) : (
                    <div className={styles.authButtons}>
                        <button className={styles.primaryBtn} onClick={() => router.push('/signup')}>
                            Let&apos;s Create an account
                        </button>
                        <button className={`${styles.primaryBtn} ${styles.secondary}`} onClick={() => router.push('/login')}>
                            Already have an account? Sign in.
                        </button>
                    </div>
                )}
            </footer>

            {/* Info Modal */}
            {showInfo && (
                <div className={styles.modalOverlay}>
                    <div className={styles.modalCard}>
                        <div className={styles.modalHeader}>
                            <Info size={20} />
                            <span>What we are</span>
                            <button className={styles.closeBtn} onClick={() => setShowInfo(false)}>
                                <X size={20} />
                            </button>
                        </div>
                        <div className={styles.modalBody}>
                            <p>
                                Gold Compass is a stock-check app for beginners and seniors. It offers a clear interface, easy search tools and prediction features to help quickly get started in the stock market.
                            </p>
                        </div>
                        <button className={styles.modalBtn} onClick={() => setShowInfo(false)}>
                            Back
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Onboarding;
