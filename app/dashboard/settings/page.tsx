'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { User, PenLine, Check } from 'lucide-react';
import styles from './settings.module.css';
import EditProfileModal from '@/components/EditProfileModal';
import { apiGet } from '@/lib/api';

interface UserStats {
  balance: number;
  totalMarketValue: number;
  totalAssets: number;
  totalPL: number;
  plRatio: number;
  positionCount: number;
  yesterdayPL: number;
}

export default function Settings() {
  const router = useRouter();
  const [user, setUser] = useState({ name: 'Name', avatar: '' });
  const [stats, setStats] = useState<UserStats | null>(null);
  const [showEditModal, setShowEditModal] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProfile();
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const res = await apiGet('/api/user/stats');
      if (res.ok) {
        const data = await res.json();
        setStats(data);
      }
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const fetchProfile = async () => {
    try {
      // In a real app, we'd use a session. Here we try to get email from local storage
      // or just rely on the API to return the "current" user if we had auth cookies.
      // Since we don't have auth cookies, we need to pass the email we stored during login/signup.
      const email = localStorage.getItem('registrationEmail'); // Or userName if we stored it

      if (!email) {
        // Fallback or redirect to login
        router.push('/login');
        return;
      }

      const res = await fetch(`/api/user?email=${email}`);
      if (res.ok) {
        const data = await res.json();
        setUser({ name: data.name || 'Name', avatar: data.avatar || '' });
      }
    } catch (error) {
      console.error('Error fetching profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateProfile = async (newName: string, newAvatar: string | null) => {
    const email = localStorage.getItem('registrationEmail');
    if (!email) {
      alert('Session expired. Please sign in again.');
      router.push('/login');
      return;
    }

    // Optimistic update
    setUser(prev => ({ ...prev, name: newName, avatar: newAvatar || prev.avatar }));
    setShowEditModal(false);

    try {
      const res = await fetch('/api/user', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, name: newName, avatar: newAvatar || user.avatar }),
      });

      if (!res.ok) {
        throw new Error('Failed to save profile');
      }
      // Optional: alert('Profile saved successfully!');
    } catch (error) {
      console.error('Error updating profile:', error);
      alert('Failed to save profile changes. Please try again.');
      // Revert optimistic update if needed, but for now just alerting is enough
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('registrationEmail');
    localStorage.removeItem('userName');
    router.push('/login');
  };

  if (loading) return <div className={styles.container}>Loading...</div>;

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <div className={styles.greeting}>
          <h1>Hi,</h1>
          <h1>{user.name}</h1>
        </div>
        <div className={styles.logoContainer}>
          <img src="/images/logo.png" alt="Gold Compass" className={styles.logo} />
          <span className={styles.brandName}>Gold Compass</span>
        </div>
      </header>

      <div className={styles.profileSection}>
        <div className={styles.avatarContainer} onClick={() => setShowEditModal(true)}>
          <div className={styles.avatar}>
            {user.avatar ? (
              <img src={user.avatar} alt="Avatar" className={styles.avatarImage} />
            ) : (
              <User size={60} color="#5869C3" />
            )}
          </div>
          <button className={styles.editBtn}>
            <PenLine size={16} color="white" />
          </button>
        </div>
      </div>

      <div className={styles.statsContainer}>
        <div className={styles.statCard}>
          <h3>Total assets:</h3>
          <p className={styles.amount}>
            ${stats?.totalAssets?.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) || '0.00'}
          </p>
        </div>
        <div className={styles.statCard}>
          <h3>Total profit and loss:</h3>
          <p className={`${styles.amount} ${(stats?.totalPL || 0) >= 0 ? styles.green : styles.red}`}>
            {(stats?.totalPL || 0) >= 0 ? '+' : ''}${stats?.totalPL?.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) || '0.00'}
          </p>
        </div>
        <div className={styles.statCard}>
          <h3>Cash balance:</h3>
          <p className={styles.amount}>
            ${stats?.balance?.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) || '0.00'}
          </p>
        </div>
      </div>

      <div className={styles.actionContainer}>
        <button
          className={styles.recordBtn}
          onClick={() => router.push('/dashboard/record')}
        >
          <Check size={20} />
          <span>Total record inquiry</span>
        </button>

        <button className={styles.logoutBtn} onClick={handleLogout}>
          Sign Out
        </button>
      </div>

      {
        showEditModal && (
          <EditProfileModal
            currentName={user.name}
            currentAvatar={user.avatar}
            onClose={() => setShowEditModal(false)}
            onSave={handleUpdateProfile}
          />
        )
      }
    </div >
  );
}
