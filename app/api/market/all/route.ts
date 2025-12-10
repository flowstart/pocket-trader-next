import { NextResponse } from 'next/server';
import { getHSCEIConstituents } from '@/lib/stock-api';

// 缓存数据和时间戳（缓存 5 分钟，避免频繁请求触发限流）
let cachedStocks: any[] | null = null;
let cacheTimestamp: number = 0;
const CACHE_DURATION = 5 * 60 * 1000; // 5 分钟

export async function GET() {
    try {
        const now = Date.now();
        
        // 检查缓存是否有效
        if (cachedStocks && cachedStocks.length > 0 && (now - cacheTimestamp) < CACHE_DURATION) {
            console.log('[API] Returning cached stocks data');
            return NextResponse.json(cachedStocks);
        }
        
        console.log('[API] Fetching fresh stocks data...');
        const stocks = await getHSCEIConstituents();
        
        // 更新缓存
        if (stocks && stocks.length > 0 && stocks.some(s => s.latestPrice > 0)) {
            cachedStocks = stocks;
            cacheTimestamp = now;
        }
        
        return NextResponse.json(stocks);
    } catch (error: any) {
        console.error('[API] Failed to fetch stocks:', error);
        
        // 如果有缓存，返回缓存数据
        if (cachedStocks && cachedStocks.length > 0) {
            console.log('[API] Returning stale cache due to error');
            return NextResponse.json(cachedStocks);
        }
        
        return NextResponse.json(
            { error: 'Failed to fetch stocks', message: error.message },
            { status: 500 }
        );
    }
}
