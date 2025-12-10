
import { NextResponse } from 'next/server';
import { addStockToPortfolio, updateUserBalance, getUserBalance } from '../../store';

export async function POST(request: Request) {
    const body = await request.json();
    const { stockId, quantity, price } = body;

    const qty = Number(quantity);
    const cost = qty * price;

    const balance = getUserBalance();
    if (balance < cost) {
        return NextResponse.json({ error: 'Insufficient balance' }, { status: 400 });
    }

    const updatedStock = addStockToPortfolio(stockId, qty, price);
    if (!updatedStock) {
        return NextResponse.json({ error: 'Stock not found or failed to add' }, { status: 400 });
    }

    updateUserBalance(-cost);

    return NextResponse.json({
        success: true,
        data: updatedStock,
        newBalance: getUserBalance()
    });
}
