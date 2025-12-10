import { NextResponse } from 'next/server';
import { getHSCEIIndex } from '@/lib/stock-api';

// 缓存数据（缓存 5 分钟）
let cachedIndex: any | null = null;
let cacheTimestamp: number = 0;
const CACHE_DURATION = 5 * 60 * 1000; // 5 分钟

export async function GET() {
    try {
        const now = Date.now();
        
        // 检查缓存是否有效
        if (cachedIndex && cachedIndex.price > 0 && (now - cacheTimestamp) < CACHE_DURATION) {
            console.log('[API] Returning cached HSCEI data');
            return NextResponse.json(cachedIndex);
        }
        
        console.log('[API] Fetching fresh HSCEI data...');
        const indexData = await getHSCEIIndex();
        
        // 更新缓存
        if (indexData && indexData.price > 0) {
            cachedIndex = indexData;
            cacheTimestamp = now;
        }
        
        return NextResponse.json(indexData);
    } catch (error: any) {
        console.error('[API] Failed to fetch HSCEI index:', error);
        
        if (cachedIndex) {
            console.log('[API] Returning stale cache due to error');
            return NextResponse.json(cachedIndex);
        }
        
        return NextResponse.json(
            { error: 'Failed to fetch HSCEI index', message: error.message },
            { status: 500 }
        );
    }
}
