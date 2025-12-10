
import { NextResponse } from 'next/server';
import { getStocks, updateStock, deleteStock, updateUserBalance, getUserBalance } from '../../store';

export async function POST(request: Request) {
    const body = await request.json();
    const { stockId, type, quantity } = body; // type: 'ADD' | 'TRIM' | 'SELL_ALL'

    const stocks = getStocks();
    const stock = stocks.find((s) => s.id === stockId);

    if (!stock) {
        return NextResponse.json({ error: 'Stock not found' }, { status: 404 });
    }

    const qty = Number(quantity);
    const price = stock.latestPrice;
    // In real app, price should be fetched from live market, but here we use the stored latestPrice.

    let updatedStock = { ...stock };
    let tradeAmount = 0;
    let successMessage = '';

    if (type === 'ADD') {
        const cost = price * qty;
        const oldTotalCost = stock.qty * stock.cost;
        const newQty = stock.qty + qty;
        const newAvgCost = (oldTotalCost + cost) / newQty;

        updatedStock = updateStock(stockId, {
            qty: newQty,
            cost: newAvgCost
        })!;

        updateUserBalance(-cost);
        tradeAmount = -cost; // Money spent
        successMessage = `Account Debited: $${cost.toFixed(2)}`;

    } else if (type === 'TRIM') {
        if (qty > stock.qty) {
            return NextResponse.json({ error: 'Insufficient quantity' }, { status: 400 });
        }
        const revenue = price * qty;
        const newQty = stock.qty - qty;

        // P&L for this trade
        const profit = (price - stock.cost) * qty;

        if (newQty === 0) {
            deleteStock(stockId);
            updatedStock = { ...stock, qty: 0 }; // Just for return
        } else {
            updatedStock = updateStock(stockId, {
                qty: newQty
            })!;
        }

        updateUserBalance(revenue);
        tradeAmount = revenue;
        successMessage = `Account Credited: $${revenue.toFixed(2)}`;

    } else if (type === 'SELL_ALL') {
        const revenue = price * stock.qty;
        deleteStock(stockId);
        updatedStock = { ...stock, qty: 0 };

        updateUserBalance(revenue);
        tradeAmount = revenue;
        successMessage = `Account Credited: $${revenue.toFixed(2)}`;
    }

    return NextResponse.json({
        success: true,
        data: updatedStock,
        message: successMessage,
        tradeAmount: tradeAmount,
        newBalance: getUserBalance()
    });
}
