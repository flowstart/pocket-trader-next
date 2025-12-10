import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { generateVerificationCode, sendVerificationEmail } from '@/lib/email';

export async function POST(req: Request) {
    try {
        const { email, type = 'register' } = await req.json();

        if (!email) {
            return NextResponse.json(
                { message: 'Email is required' },
                { status: 400 }
            );
        }

        // 验证邮箱格式
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            return NextResponse.json(
                { message: 'Invalid email format' },
                { status: 400 }
            );
        }

        // 检查是否频繁发送（1 分钟内只能发一次）
        const recentCode = await prisma.verificationCode.findFirst({
            where: {
                email,
                type,
                createdAt: {
                    gte: new Date(Date.now() - 60 * 1000) // 1 分钟内
                }
            }
        });

        if (recentCode) {
            return NextResponse.json(
                { message: 'Please wait 1 minute before requesting a new code' },
                { status: 429 }
            );
        }

        // 如果是注册，检查用户是否已存在
        if (type === 'register') {
            const existingUser = await prisma.user.findUnique({
                where: { email }
            });
            if (existingUser && existingUser.isVerified) {
                return NextResponse.json(
                    { message: 'This email is already registered' },
                    { status: 400 }
                );
            }
        }

        // 如果是重置密码，检查用户是否存在
        if (type === 'reset-password') {
            const user = await prisma.user.findUnique({
                where: { email }
            });
            if (!user) {
                return NextResponse.json(
                    { message: 'No account found with this email' },
                    { status: 404 }
                );
            }
        }

        // 生成验证码
        const code = generateVerificationCode();
        const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 分钟后过期

        // 保存验证码到数据库
        await prisma.verificationCode.create({
            data: {
                email,
                code,
                type,
                expiresAt
            }
        });

        // 发送邮件
        const result = await sendVerificationEmail(email, code, type as 'register' | 'reset-password');

        if (!result.success) {
            return NextResponse.json(
                { message: result.error || 'Failed to send verification email' },
                { status: 500 }
            );
        }

        return NextResponse.json(
            { message: 'Verification code sent successfully' },
            { status: 200 }
        );

    } catch (error) {
        console.error('Send code error:', error);
        return NextResponse.json(
            { message: 'Internal server error' },
            { status: 500 }
        );
    }
}
