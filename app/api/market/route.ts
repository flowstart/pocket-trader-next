
import { NextResponse } from 'next/server';
import { getStocks } from '../store';

export async function GET() {
    const stocks = getStocks();
    return NextResponse.json(stocks);
}
