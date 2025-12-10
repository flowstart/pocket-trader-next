import { NextRequest, NextResponse } from 'next/server';
import { updateStock, deleteStock, updateUserBalance, getUserBalance, findStockInPortfolio, addTradeRecord } from '../../store';
import { getStockDetail } from '@/lib/stock-api';
import { getCurrentUser } from '@/lib/auth';

export async function POST(request: NextRequest) {
    const user = await getCurrentUser(request);
    
    if (!user) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    
    const body = await request.json();
    const { stockId, type, quantity } = body; // type: 'ADD' | 'TRIM' | 'SELL_ALL'

    // 使用 findStockInPortfolio 来支持 ID 或代码查找
    const stock = await findStockInPortfolio(user.id, stockId);

    if (!stock) {
        return NextResponse.json({ error: 'Stock not found in portfolio' }, { status: 404 });
    }

    const qty = Number(quantity);
    
    // 获取最新实时价格进行交易
    let price = stock.latestPrice;
    try {
        const detail = await getStockDetail(stock.symbol);
        if (detail && detail.latestPrice > 0) {
            price = detail.latestPrice;
            // 更新数据库中的价格
            await updateStock(user.id, stock.symbol, {
                latestPrice: detail.latestPrice,
                change: detail.change,
                changePercent: detail.changePercent
            });
        }
    } catch (e) {
        console.error('Failed to get real-time price, using stored price:', e);
    }

    let updatedStock = { ...stock };
    let tradeAmount = 0;
    let successMessage = '';

    if (type === 'ADD') {
        const cost = price * qty;
        const oldTotalCost = stock.qty * stock.cost;
        const newQty = stock.qty + qty;
        const newAvgCost = (oldTotalCost + cost) / newQty;

        const balance = await getUserBalance(user.id);
        if (balance < cost) {
            return NextResponse.json({ error: 'Insufficient balance' }, { status: 400 });
        }

        const updated = await updateStock(user.id, stock.symbol, {
            qty: newQty,
            cost: newAvgCost
        });
        
        if (updated) {
            updatedStock = updated;
        }

        await updateUserBalance(user.id, -cost);
        tradeAmount = -cost;
        successMessage = `Account Debited: $${cost.toFixed(2)}`;

        // 添加交易记录
        await addTradeRecord(user.id, {
            symbol: stock.symbol,
            name: stock.name,
            type: 'ADD',
            qty,
            price,
            amount: cost
        });

    } else if (type === 'TRIM') {
        if (qty > stock.qty) {
            return NextResponse.json({ error: 'Insufficient quantity' }, { status: 400 });
        }
        const revenue = price * qty;
        const newQty = stock.qty - qty;

        if (newQty === 0) {
            await deleteStock(user.id, stock.symbol);
            updatedStock = { ...stock, qty: 0 };
        } else {
            const updated = await updateStock(user.id, stock.symbol, {
                qty: newQty
            });
            if (updated) {
                updatedStock = updated;
            }
        }

        await updateUserBalance(user.id, revenue);
        tradeAmount = revenue;
        successMessage = `Account Credited: $${revenue.toFixed(2)}`;

        // 添加交易记录
        await addTradeRecord(user.id, {
            symbol: stock.symbol,
            name: stock.name,
            type: 'TRIM',
            qty,
            price,
            amount: revenue
        });

    } else if (type === 'SELL_ALL') {
        const revenue = price * stock.qty;
        await deleteStock(user.id, stock.symbol);
        updatedStock = { ...stock, qty: 0 };

        await updateUserBalance(user.id, revenue);
        tradeAmount = revenue;
        successMessage = `Account Credited: $${revenue.toFixed(2)}`;

        // 添加交易记录
        await addTradeRecord(user.id, {
            symbol: stock.symbol,
            name: stock.name,
            type: 'SELL',
            qty: stock.qty,
            price,
            amount: revenue
        });
    }

    const newBalance = await getUserBalance(user.id);

    return NextResponse.json({
        success: true,
        data: updatedStock,
        message: successMessage,
        tradeAmount: tradeAmount,
        newBalance
    });
}
