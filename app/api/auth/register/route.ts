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

        // Check if user exists
        const existingUser = await prisma.user.findUnique({
            where: { email },
        });

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        if (existingUser) {
            // 如果用户已验证，不允许重新注册
            if (existingUser.isVerified) {
                return NextResponse.json(
                    { message: 'This email is already registered. Please login instead.' },
                    { status: 400 }
                );
            }
            
            // 用户存在但未验证，允许更新密码继续注册流程
            await prisma.user.update({
                where: { email },
                data: {
                    password: hashedPassword,
                },
            });

            return NextResponse.json(
                { message: 'Registration continued. Please verify your email.' },
                { status: 200 }
            );
        }

        // Create new user
        await prisma.user.create({
            data: {
                email,
                password: hashedPassword,
                isVerified: false,
            },
        });

        return NextResponse.json(
            { message: 'User created successfully' },
            { status: 201 }
        );
    } catch (error) {
        console.error('Registration error:', error);
        return NextResponse.json(
            { message: 'Internal server error' },
            { status: 500 }
        );
    }
}
