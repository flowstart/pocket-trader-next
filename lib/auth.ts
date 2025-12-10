/**
 * 简单的用户认证辅助函数
 * 从请求 header 中获取用户 email，查找用户
 */

import { prisma } from './prisma';
import { NextRequest } from 'next/server';

export interface CurrentUser {
    id: string;
    email: string;
    name: string | null;
    balance: number;
}

/**
 * 从请求中获取当前用户
 * 前端需要在请求 header 中设置 x-user-email
 */
export async function getCurrentUser(request: NextRequest): Promise<CurrentUser | null> {
    const email = request.headers.get('x-user-email');
    
    if (!email) {
        return null;
    }
    
    const user = await prisma.user.findUnique({
        where: { email },
        select: {
            id: true,
            email: true,
            name: true,
            balance: true
        }
    });
    
    return user;
}

/**
 * 根据 email 获取用户
 */
export async function getUserByEmail(email: string): Promise<CurrentUser | null> {
    const user = await prisma.user.findUnique({
        where: { email },
        select: {
            id: true,
            email: true,
            name: true,
            balance: true
        }
    });
    
    return user;
}
