import { NextRequest, NextResponse } from 'next/server';
import { getStocks, updateStock } from '../store';
import { getStockDetail } from '@/lib/stock-api';
import { getCurrentUser } from '@/lib/auth';

export async function GET(request: NextRequest) {
    const user = await getCurrentUser(request);
    
    if (!user) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    
    const stocks = await getStocks(user.id);
    
    // 更新持仓的最新价格
    const updatedStocks = await Promise.all(
        stocks.map(async (stock) => {
            try {
                const detail = await getStockDetail(stock.symbol);
                if (detail && detail.latestPrice > 0) {
                    await updateStock(user.id, stock.symbol, {
                        latestPrice: detail.latestPrice,
                        change: detail.change,
                        changePercent: detail.changePercent
                    });
                    return {
                        ...stock,
                        latestPrice: detail.latestPrice,
                        change: detail.change,
                        changePercent: detail.changePercent
                    };
                }
            } catch (e) {
                console.error(`Failed to update price for ${stock.symbol}:`, e);
            }
            return stock;
        })
    );
    
    return NextResponse.json(updatedStocks);
}
