'use client';

import React, { useState, useRef } from 'react';
import { User, FolderPlus, X } from 'lucide-react';
import styles from './EditProfileModal.module.css';

interface EditProfileModalProps {
    currentName: string;
    currentAvatar?: string;
    onClose: () => void;
    onSave: (newName: string, newAvatar: string | null) => void;
}

export default function EditProfileModal({ currentName, currentAvatar, onClose, onSave }: EditProfileModalProps) {
    const [name, setName] = useState(currentName);
    const [avatarPreview, setAvatarPreview] = useState<string | null>(currentAvatar || null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setAvatarPreview(reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleSave = () => {
        onSave(name, avatarPreview);
    };

    return (
        <div className={styles.overlay}>
            <div className={styles.card}>
                <header className={styles.header}>
                    <div className={styles.greeting}>
                        <h1>Hi,</h1>
                        <h1>{name || 'Name'}</h1>
                    </div>
                    <div className={styles.logoContainer}>
                        <img src="/images/logo.png" alt="Gold Compass" className={styles.logo} />
                        <span className={styles.brandName}>Gold Compass</span>
                    </div>
                </header>

                <div className={styles.avatarSection}>
                    <div className={styles.avatar}>
                        {avatarPreview ? (
                            <img src={avatarPreview} alt="Preview" style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '50%' }} />
                        ) : (
                            <User size={60} color="#5869C3" />
                        )}
                    </div>
                </div>

                <div className={styles.formSection}>
                    <label className={styles.label}>Please tell us what&apos;s your name : )</label>
                    <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className={styles.input}
                        placeholder="name"
                    />

                    <label className={styles.label}>What does your appearance look like?</label>
                    <div className={styles.uploadBox} onClick={() => fileInputRef.current?.click()} style={{ cursor: 'pointer' }}>
                        <FolderPlus size={32} color="#1C1C2E" />
                        <input
                            type="file"
                            ref={fileInputRef}
                            onChange={handleFileChange}
                            accept="image/*"
                            style={{ display: 'none' }}
                        />
                    </div>
                </div>

                <button className={styles.confirmBtn} onClick={handleSave}>
                    Confirm
                </button>
            </div>
        </div>
    );
}
