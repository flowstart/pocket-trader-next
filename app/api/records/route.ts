import { NextRequest, NextResponse } from 'next/server';
import { getTradeRecordsByDate } from '../store';
import { getCurrentUser } from '@/lib/auth';

export async function GET(request: NextRequest) {
    const user = await getCurrentUser(request);
    
    if (!user) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    
    const groupedRecords = await getTradeRecordsByDate(user.id);
    
    // 转换为前端需要的格式
    const result = Object.entries(groupedRecords).map(([date, records]) => {
        const total = records.reduce((sum, r) => {
            // BUY 和 ADD 是支出（负），SELL 和 TRIM 是收入（正）
            if (r.type === 'BUY' || r.type === 'ADD') {
                return sum - r.amount;
            } else {
                return sum + r.amount;
            }
        }, 0);
        
        return {
            date,
            records: records.map(r => ({
                id: r.id,
                name: r.name,
                symbol: r.symbol,
                type: r.type,
                qty: r.qty,
                price: r.price,
                amount: r.amount,
                time: r.createdAt.toISOString()
            })),
            total
        };
    });
    
    return NextResponse.json(result);
}
