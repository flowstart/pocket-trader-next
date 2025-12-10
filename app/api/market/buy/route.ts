import { NextRequest, NextResponse } from 'next/server';
import { addStockToPortfolio, updateUserBalance, getUserBalance, addTradeRecord } from '../../store';
import { getCurrentUser } from '@/lib/auth';

export async function POST(request: NextRequest) {
    const user = await getCurrentUser(request);
    
    if (!user) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    
    const body = await request.json();
    const { stockId, quantity, price, stockInfo } = body;

    const qty = Number(quantity);
    const cost = qty * price;

    const balance = await getUserBalance(user.id);
    if (balance < cost) {
        return NextResponse.json({ error: 'Insufficient balance' }, { status: 400 });
    }

    // 传入股票信息（名称、代码等）
    const updatedStock = await addStockToPortfolio(user.id, stockId, qty, price, stockInfo);
    if (!updatedStock) {
        return NextResponse.json({ error: 'Failed to add stock' }, { status: 400 });
    }

    await updateUserBalance(user.id, -cost);

    // 添加交易记录
    await addTradeRecord(user.id, {
        symbol: updatedStock.symbol,
        name: updatedStock.name,
        type: 'BUY',
        qty,
        price,
        amount: cost
    });

    const newBalance = await getUserBalance(user.id);

    return NextResponse.json({
        success: true,
        data: updatedStock,
        newBalance
    });
}
