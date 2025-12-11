import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import bcrypt from 'bcryptjs';

export async function POST(req: Request) {
    try {
        const { email, password } = await req.json();

        if (!email || !password) {
            return NextResponse.json(
                { message: 'Email and password are required' },
                { status: 400 }
            );
        }

        // Find user
        const user = await prisma.user.findUnique({
            where: { email },
        });

        if (!user) {
            return NextResponse.json(
                { message: 'User not found' },
                { status: 401 }
            );
        }

        // 检查用户是否已验证邮箱
        if (!user.isVerified) {
            return NextResponse.json(
                { message: 'Please verify your email before logging in', requireVerification: true, email: user.email },
                { status: 403 }
            );
        }

        // Verify password
        const isValid = await bcrypt.compare(password, user.password);

        if (!isValid) {
            return NextResponse.json(
                { message: 'Invalid password' },
                { status: 401 }
            );
        }

        // In a real app, we would set a session cookie here.
        // For this demo, we just return success.

        return NextResponse.json(
            { message: 'Login successful', user: { id: user.id, email: user.email } },
            { status: 200 }
        );
    } catch (error) {
        console.error('Login error:', error);
        return NextResponse.json(
            { message: 'Internal server error' },
            { status: 500 }
        );
    }
}
