
import { NextResponse } from 'next/server';
import { getMarketStocks } from '../../store';

export async function GET() {
    const stocks = getMarketStocks();
    return NextResponse.json(stocks);
}
