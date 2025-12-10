import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(req: Request) {
    try {
        const { email, code, type = 'register' } = await req.json();

        if (!email || !code) {
            return NextResponse.json(
                { message: 'Email and code are required' },
                { status: 400 }
            );
        }

        // 查找有效的验证码
        const verificationCode = await prisma.verificationCode.findFirst({
            where: {
                email,
                code,
                type,
                used: false,
                expiresAt: {
                    gte: new Date() // 未过期
                }
            },
            orderBy: {
                createdAt: 'desc'
            }
        });

        if (!verificationCode) {
            return NextResponse.json(
                { message: 'Invalid or expired verification code' },
                { status: 400 }
            );
        }

        // 标记验证码为已使用
        await prisma.verificationCode.update({
            where: { id: verificationCode.id },
            data: { used: true }
        });

        // 如果是注册验证，更新用户验证状态
        if (type === 'register') {
            const user = await prisma.user.findUnique({
                where: { email }
            });

            if (user) {
                await prisma.user.update({
                    where: { email },
                    data: { isVerified: true }
                });
            }
        }

        return NextResponse.json(
            { message: 'Verification successful' },
            { status: 200 }
        );

    } catch (error) {
        console.error('Verification error:', error);
        return NextResponse.json(
            { message: 'Verification failed' },
            { status: 500 }
        );
    }
}
