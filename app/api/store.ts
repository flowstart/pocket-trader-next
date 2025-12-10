/**
 * 持久化存储 - 使用 Prisma + SQLite
 * 支持多用户，每个用户独立的持仓和余额
 */

import { prisma } from '@/lib/prisma';

export interface Stock {
    id: string;
    name: string;
    symbol: string;
    latestPrice: number;
    change: number;
    changePercent: number;
    qty: number;
    cost: number;
}

// ============ 用户操作 ============

/**
 * 根据 email 获取用户 ID
 */
export async function getUserIdByEmail(email: string): Promise<string | null> {
    const user = await prisma.user.findUnique({
        where: { email },
        select: { id: true }
    });
    return user?.id || null;
}

/**
 * 获取用户信息
 */
export async function getUserByEmail(email: string) {
    return prisma.user.findUnique({
        where: { email }
    });
}

// ============ 持仓操作 ============

/**
 * 获取用户的所有持仓
 */
export async function getStocks(userId: string): Promise<Stock[]> {
    const portfolios = await prisma.portfolio.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' }
    });
    
    return portfolios.map(p => ({
        id: p.symbol,
        name: p.name,
        symbol: p.symbol,
        latestPrice: p.latestPrice,
        change: p.change,
        changePercent: p.changePercent,
        qty: p.qty,
        cost: p.cost
    }));
}

/**
 * 更新持仓中的股票
 */
export async function updateStock(userId: string, symbol: string, updates: Partial<Stock>): Promise<Stock | null> {
    try {
        const updated = await prisma.portfolio.update({
            where: { 
                userId_symbol: { userId, symbol }
            },
            data: {
                ...(updates.name && { name: updates.name }),
                ...(updates.qty !== undefined && { qty: updates.qty }),
                ...(updates.cost !== undefined && { cost: updates.cost }),
                ...(updates.latestPrice !== undefined && { latestPrice: updates.latestPrice }),
                ...(updates.change !== undefined && { change: updates.change }),
                ...(updates.changePercent !== undefined && { changePercent: updates.changePercent }),
            }
        });
        
        return {
            id: updated.symbol,
            name: updated.name,
            symbol: updated.symbol,
            latestPrice: updated.latestPrice,
            change: updated.change,
            changePercent: updated.changePercent,
            qty: updated.qty,
            cost: updated.cost
        };
    } catch {
        return null;
    }
}

/**
 * 添加股票到持仓（支持增加已有持仓）
 */
export async function addStockToPortfolio(
    userId: string,
    stockId: string, 
    qty: number, 
    price: number, 
    stockInfo?: Partial<Stock>
): Promise<Stock | null> {
    const symbol = stockId.padStart(5, '0');
    
    try {
        // 检查是否已在持仓中
        const existing = await prisma.portfolio.findUnique({
            where: { userId_symbol: { userId, symbol } }
        });

        if (existing) {
            // 更新现有持仓
            const cost = price * qty;
            const oldTotalCost = existing.qty * existing.cost;
            const newQty = existing.qty + qty;
            const newAvgCost = (oldTotalCost + cost) / newQty;

            const updated = await prisma.portfolio.update({
                where: { userId_symbol: { userId, symbol } },
                data: {
                    qty: newQty,
                    cost: newAvgCost,
                    latestPrice: price,
                    change: stockInfo?.change || existing.change,
                    changePercent: stockInfo?.changePercent || existing.changePercent
                }
            });

            return {
                id: updated.symbol,
                name: updated.name,
                symbol: updated.symbol,
                latestPrice: updated.latestPrice,
                change: updated.change,
                changePercent: updated.changePercent,
                qty: updated.qty,
                cost: updated.cost
            };
        } else {
            // 添加新持仓
            const created = await prisma.portfolio.create({
                data: {
                    userId,
                    symbol,
                    name: stockInfo?.name || `股票${symbol}`,
                    qty,
                    cost: price,
                    latestPrice: price,
                    change: stockInfo?.change || 0,
                    changePercent: stockInfo?.changePercent || 0
                }
            });

            return {
                id: created.symbol,
                name: created.name,
                symbol: created.symbol,
                latestPrice: created.latestPrice,
                change: created.change,
                changePercent: created.changePercent,
                qty: created.qty,
                cost: created.cost
            };
        }
    } catch (error) {
        console.error('Error adding stock to portfolio:', error);
        return null;
    }
}

/**
 * 删除持仓
 */
export async function deleteStock(userId: string, symbol: string): Promise<void> {
    const paddedSymbol = symbol.padStart(5, '0');
    try {
        await prisma.portfolio.delete({
            where: { userId_symbol: { userId, symbol: paddedSymbol } }
        });
    } catch {
        // 忽略不存在的记录
    }
}

/**
 * 根据代码查找用户持仓
 */
export async function findStockInPortfolio(userId: string, symbol: string): Promise<Stock | null> {
    const paddedSymbol = symbol.padStart(5, '0');
    
    const portfolio = await prisma.portfolio.findUnique({
        where: { userId_symbol: { userId, symbol: paddedSymbol } }
    });
    
    if (!portfolio) return null;
    
    return {
        id: portfolio.symbol,
        name: portfolio.name,
        symbol: portfolio.symbol,
        latestPrice: portfolio.latestPrice,
        change: portfolio.change,
        changePercent: portfolio.changePercent,
        qty: portfolio.qty,
        cost: portfolio.cost
    };
}

// ============ 余额操作 ============

const DEFAULT_BALANCE = 100000; // 初始余额 10 万

/**
 * 获取用户余额
 */
export async function getUserBalance(userId: string): Promise<number> {
    const user = await prisma.user.findUnique({
        where: { id: userId },
        select: { balance: true }
    });
    
    return user?.balance ?? DEFAULT_BALANCE;
}

/**
 * 更新用户余额
 */
export async function updateUserBalance(userId: string, amount: number): Promise<number> {
    const user = await prisma.user.update({
        where: { id: userId },
        data: { 
            balance: { increment: amount }
        },
        select: { balance: true }
    });
    
    return user.balance;
}

// ============ 交易记录操作 ============

export interface TradeRecordData {
    symbol: string;
    name: string;
    type: 'BUY' | 'SELL' | 'ADD' | 'TRIM';
    qty: number;
    price: number;
    amount: number;
}

/**
 * 添加交易记录
 */
export async function addTradeRecord(userId: string, record: TradeRecordData): Promise<void> {
    await prisma.tradeRecord.create({
        data: {
            userId,
            symbol: record.symbol,
            name: record.name,
            type: record.type,
            qty: record.qty,
            price: record.price,
            amount: record.amount
        }
    });
}

/**
 * 获取用户的所有交易记录
 */
export async function getTradeRecords(userId: string) {
    return prisma.tradeRecord.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' }
    });
}

/**
 * 按日期分组获取用户的交易记录
 */
export async function getTradeRecordsByDate(userId: string) {
    const records = await prisma.tradeRecord.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' }
    });
    
    // 按日期分组
    const grouped: Record<string, typeof records> = {};
    
    for (const record of records) {
        const dateKey = record.createdAt.toISOString().split('T')[0];
        if (!grouped[dateKey]) {
            grouped[dateKey] = [];
        }
        grouped[dateKey].push(record);
    }
    
    return grouped;
}
