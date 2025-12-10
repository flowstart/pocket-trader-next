import { NextResponse } from 'next/server';
import { getStockKline } from '@/lib/stock-api';

export async function GET(
    request: Request,
    { params }: { params: Promise<{ code: string }> }
) {
    try {
        const { code } = await params;
        const { searchParams } = new URL(request.url);
        const period = (searchParams.get('period') || 'daily') as 'daily' | 'weekly' | 'monthly';
        const days = parseInt(searchParams.get('days') || '60');
        
        const klineData = await getStockKline(code, period, days);
        return NextResponse.json(klineData);
    } catch (error: any) {
        console.error('Failed to fetch kline data:', error);
        return NextResponse.json(
            { error: 'Failed to fetch kline data', message: error.message },
            { status: 500 }
        );
    }
}
