/**
 * 邮件发送服务 - 使用 Resend
 */

import { Resend } from 'resend';

const resend = new Resend('re_94uUU4Ef_2PdFJyBQ6PJZPXXHhStLJpsp');

// 发件人地址（Resend 免费版需要使用 onboarding@resend.dev 或已验证的域名）
const FROM_EMAIL = 'Gold Compass <onboarding@resend.dev>';

/**
 * 生成 6 位随机验证码
 */
export function generateVerificationCode(): string {
    return Math.floor(100000 + Math.random() * 900000).toString();
}

/**
 * 发送验证码邮件
 */
export async function sendVerificationEmail(
    to: string,
    code: string,
    type: 'register' | 'reset-password' = 'register'
): Promise<{ success: boolean; error?: string }> {
    const subject = type === 'register' 
        ? 'Welcome to Gold Compass - Verify Your Email'
        : 'Gold Compass - Password Reset Code';
    
    const html = type === 'register'
        ? `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                <h1 style="color: #5869C3;">Welcome to Gold Compass!</h1>
                <p>Thank you for registering. Please use the following verification code to complete your registration:</p>
                <div style="background-color: #f5f5f5; padding: 20px; text-align: center; margin: 20px 0;">
                    <span style="font-size: 32px; font-weight: bold; letter-spacing: 8px; color: #333;">${code}</span>
                </div>
                <p>This code will expire in <strong>10 minutes</strong>.</p>
                <p>If you didn't request this code, please ignore this email.</p>
                <hr style="border: none; border-top: 1px solid #eee; margin: 30px 0;">
                <p style="color: #999; font-size: 12px;">Gold Compass - Your Smart Trading Assistant</p>
            </div>
        `
        : `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                <h1 style="color: #5869C3;">Password Reset Request</h1>
                <p>You have requested to reset your password. Please use the following code:</p>
                <div style="background-color: #f5f5f5; padding: 20px; text-align: center; margin: 20px 0;">
                    <span style="font-size: 32px; font-weight: bold; letter-spacing: 8px; color: #333;">${code}</span>
                </div>
                <p>This code will expire in <strong>10 minutes</strong>.</p>
                <p>If you didn't request this, please ignore this email and your password will remain unchanged.</p>
                <hr style="border: none; border-top: 1px solid #eee; margin: 30px 0;">
                <p style="color: #999; font-size: 12px;">Gold Compass - Your Smart Trading Assistant</p>
            </div>
        `;

    try {
        const { error } = await resend.emails.send({
            from: FROM_EMAIL,
            to: [to],
            subject,
            html,
        });

        if (error) {
            console.error('Resend error:', error);
            return { success: false, error: error.message };
        }

        return { success: true };
    } catch (error) {
        console.error('Email send error:', error);
        return { success: false, error: 'Failed to send email' };
    }
}
