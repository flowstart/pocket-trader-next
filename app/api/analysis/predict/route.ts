
import { NextResponse } from 'next/server';

function generatePredictionData(lastClose: number, count: number) {
    const res = [];
    let currentPrice = lastClose;

    // Simple mock prediction: 
    // Trend upwards slightly with noise
    for (let i = 0; i < count; i++) {
        const volatility = lastClose * 0.015;
        const change = (Math.random() - 0.3) * volatility; // slight upward bias
        currentPrice += change;

        // Mock date: future from today
        const date = new Date();
        date.setDate(date.getDate() + i + 1);
        const timeStr = date.toISOString().split('T')[0];

        res.push({
            time: timeStr,
            value: parseFloat(currentPrice.toFixed(2))
        });
    }
    return res;
}

export async function POST(request: Request) {
    const { stockId, historyLastClose } = await request.json();

    // Mock KRONOS response
    // Return next 5 days of predicted CLOSE prices
    const prediction = generatePredictionData(historyLastClose || 100, 7);

    return NextResponse.json({
        success: true,
        prediction
    });
}
