import { NextRequest, NextResponse } from 'next/server';
import { getStocks, getUserBalance, updateStock } from '../../store';
import { getStockDetail } from '@/lib/stock-api';
import { getCurrentUser } from '@/lib/auth';

export async function GET(request: NextRequest) {
    const user = await getCurrentUser(request);
    
    if (!user) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    
    const stocks = await getStocks(user.id);
    const balance = await getUserBalance(user.id);
    
    // 更新持仓的最新价格
    for (const stock of stocks) {
        try {
            const detail = await getStockDetail(stock.symbol);
            if (detail && detail.latestPrice > 0) {
                await updateStock(user.id, stock.symbol, {
                    latestPrice: detail.latestPrice,
                    change: detail.change,
                    changePercent: detail.changePercent
                });
                // 更新内存中的数据用于计算
                stock.latestPrice = detail.latestPrice;
                stock.change = detail.change;
                stock.changePercent = detail.changePercent;
            }
        } catch (e) {
            console.error(`Failed to update price for ${stock.symbol}:`, e);
        }
    }
    
    // 计算持仓总市值
    let totalMarketValue = 0;
    let totalCost = 0;
    let totalPL = 0;
    
    for (const stock of stocks) {
        const marketValue = stock.latestPrice * stock.qty;
        const cost = stock.cost * stock.qty;
        
        totalMarketValue += marketValue;
        totalCost += cost;
        totalPL += (marketValue - cost);
    }
    
    // 总资产 = 现金余额 + 持仓市值
    const totalAssets = balance + totalMarketValue;
    
    // 盈亏比例
    const plRatio = totalCost > 0 ? (totalPL / totalCost * 100) : 0;
    
    return NextResponse.json({
        balance: parseFloat(balance.toFixed(2)),
        totalMarketValue: parseFloat(totalMarketValue.toFixed(2)),
        totalAssets: parseFloat(totalAssets.toFixed(2)),
        totalPL: parseFloat(totalPL.toFixed(2)),
        plRatio: parseFloat(plRatio.toFixed(2)),
        positionCount: stocks.length,
        // 昨日盈亏（暂时模拟，实际需要存储历史数据）
        yesterdayPL: 0
    });
}
