import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(req: Request) {
    try {
        const { email, code } = await req.json();

        if (!email || !code) {
            return NextResponse.json(
                { message: 'Email and code are required' },
                { status: 400 }
            );
        }

        // Mock verification code check
        if (code !== '1234') {
            return NextResponse.json(
                { message: 'Invalid code' },
                { status: 400 }
            );
        }

        // Update user verification status
        const user = await prisma.user.update({
            where: { email },
            data: { isVerified: true },
        });

        return NextResponse.json(
            { message: 'Account verified successfully', user },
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
