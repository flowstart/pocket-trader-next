import { NextResponse } from 'next/server';
import { getStockDetail } from '@/lib/stock-api';

export async function GET(
    request: Request,
    { params }: { params: Promise<{ code: string }> }
) {
    try {
        const { code } = await params;
        const stockData = await getStockDetail(code);
        return NextResponse.json(stockData);
    } catch (error: any) {
        console.error('Failed to fetch stock detail:', error);
        return NextResponse.json(
            { error: 'Failed to fetch stock detail', message: error.message },
            { status: 500 }
        );
    }
}
