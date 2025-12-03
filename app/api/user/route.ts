import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(req: Request) {
    try {
        // In a real app, get user ID from session/token.
        // For this demo, we'll get email from a query param or header, 
        // or just fetch the first user for simplicity if no auth is implemented yet.
        // BUT, we implemented login, so we should try to pass the email.

        const { searchParams } = new URL(req.url);
        const email = searchParams.get('email');

        if (!email) {
            return NextResponse.json({ message: 'Email required' }, { status: 400 });
        }

        const user = await prisma.user.findUnique({
            where: { email },
            select: { name: true, avatar: true, email: true },
        });

        if (!user) {
            return NextResponse.json({ message: 'User not found' }, { status: 404 });
        }

        return NextResponse.json(user);
    } catch (error: any) {
        console.error('Error fetching profile:', error);
        return NextResponse.json({ message: 'Error fetching profile', error: error.message }, { status: 500 });
    }
}

export async function PUT(req: Request) {
    try {
        const { email, name, avatar } = await req.json();

        if (!email) {
            return NextResponse.json({ message: 'Email required' }, { status: 400 });
        }

        const user = await prisma.user.update({
            where: { email },
            data: { name, avatar },
        });

        return NextResponse.json({ message: 'Profile updated', user });
    } catch (error: any) {
        console.error('Error updating profile:', error);
        return NextResponse.json({ message: 'Error updating profile', error: error.message }, { status: 500 });
    }
}
