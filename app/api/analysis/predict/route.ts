import { NextResponse } from 'next/server';

/**
 * 模拟 Kronos 股票预测模型
 * 
 * 基于技术分析指标生成预测：
 * 1. 移动平均趋势 (MA)
 * 2. 价格动量 (Momentum)
 * 3. 波动率分析 (Volatility)
 * 4. 均值回归 (Mean Reversion)
 * 
 * 注意：这只是模拟算法，不是真正的 AI 预测，仅供演示和参考
 */

interface KlineData {
    time: string;
    open: number;
    high: number;
    low: number;
    close: number;
    volume: number;
}

interface PredictionResult {
    time: string;
    value: number;
    confidence: number; // 置信度 0-1
}

/**
 * 计算简单移动平均
 */
function calculateSMA(data: number[], period: number): number {
    if (data.length < period) return data[data.length - 1] || 0;
    const slice = data.slice(-period);
    return slice.reduce((a, b) => a + b, 0) / period;
}

/**
 * 计算指数移动平均
 */
function calculateEMA(data: number[], period: number): number {
    if (data.length === 0) return 0;
    if (data.length === 1) return data[0];
    
    const multiplier = 2 / (period + 1);
    let ema = data[0];
    
    for (let i = 1; i < data.length; i++) {
        ema = (data[i] - ema) * multiplier + ema;
    }
    return ema;
}

/**
 * 计算 RSI (相对强弱指标)
 */
function calculateRSI(closes: number[], period: number = 14): number {
    if (closes.length < period + 1) return 50; // 默认中性
    
    let gains = 0;
    let losses = 0;
    
    for (let i = closes.length - period; i < closes.length; i++) {
        const change = closes[i] - closes[i - 1];
        if (change > 0) gains += change;
        else losses -= change;
    }
    
    const avgGain = gains / period;
    const avgLoss = losses / period;
    
    if (avgLoss === 0) return 100;
    const rs = avgGain / avgLoss;
    return 100 - (100 / (1 + rs));
}

/**
 * 计算波动率（标准差）
 */
function calculateVolatility(data: number[], period: number = 20): number {
    if (data.length < period) return 0;
    const slice = data.slice(-period);
    const mean = slice.reduce((a, b) => a + b, 0) / period;
    const squaredDiffs = slice.map(x => Math.pow(x - mean, 2));
    return Math.sqrt(squaredDiffs.reduce((a, b) => a + b, 0) / period);
}

/**
 * 计算趋势方向和强度
 * 返回 -1 到 1 之间的值：正数=上涨趋势，负数=下跌趋势
 */
function calculateTrend(closes: number[]): number {
    if (closes.length < 10) return 0;
    
    const shortMA = calculateEMA(closes, 5);
    const longMA = calculateEMA(closes, 20);
    const currentPrice = closes[closes.length - 1];
    
    // 短期均线相对长期均线的位置
    const maCrossSignal = (shortMA - longMA) / longMA;
    
    // 价格相对均线的位置
    const pricePosition = (currentPrice - longMA) / longMA;
    
    // 综合趋势强度（限制在 -1 到 1 之间）
    const trend = (maCrossSignal * 0.6 + pricePosition * 0.4) * 10;
    return Math.max(-1, Math.min(1, trend));
}

/**
 * 模拟 Kronos 预测算法
 */
function kronosPredict(
    klineData: KlineData[],
    predictionDays: number = 7
): PredictionResult[] {
    if (klineData.length < 5) {
        // 数据不足，使用简单随机
        const lastPrice = klineData[klineData.length - 1]?.close || 100;
        return generateSimplePrediction(lastPrice, predictionDays);
    }

    const closes = klineData.map(k => k.close);
    const highs = klineData.map(k => k.high);
    const lows = klineData.map(k => k.low);
    
    // 技术指标
    const currentPrice = closes[closes.length - 1];
    const sma20 = calculateSMA(closes, 20);
    const ema10 = calculateEMA(closes, 10);
    const rsi = calculateRSI(closes, 14);
    const volatility = calculateVolatility(closes, 20);
    const trend = calculateTrend(closes);
    
    // 计算平均真实波幅 (ATR)
    const atr = calculateATR(highs, lows, closes, 14);
    
    // 预测参数
    const volatilityPercent = volatility / currentPrice;
    const dailyVolatility = Math.max(0.005, Math.min(0.03, volatilityPercent)); // 限制在 0.5% - 3%
    
    // 趋势偏移量（基于多个信号）
    let trendBias = 0;
    
    // 1. MA 趋势信号
    trendBias += trend * 0.3;
    
    // 2. RSI 信号（超买超卖）
    if (rsi > 70) {
        trendBias -= 0.2; // 超买，预期回调
    } else if (rsi < 30) {
        trendBias += 0.2; // 超卖，预期反弹
    }
    
    // 3. 价格相对均线位置（均值回归）
    const priceToSMA = (currentPrice - sma20) / sma20;
    if (priceToSMA > 0.1) {
        trendBias -= 0.1; // 价格过高，预期回归
    } else if (priceToSMA < -0.1) {
        trendBias += 0.1; // 价格过低，预期回归
    }
    
    // 生成预测
    const predictions: PredictionResult[] = [];
    let predictedPrice = currentPrice;
    const lastDate = new Date(klineData[klineData.length - 1].time);
    
    // 计算下一个交易日的辅助函数
    let currentDate = new Date(lastDate);
    const getNextTradingDay = (): Date => {
        currentDate.setDate(currentDate.getDate() + 1);
        // 跳过周末
        while (currentDate.getDay() === 0 || currentDate.getDay() === 6) {
            currentDate.setDate(currentDate.getDate() + 1);
        }
        return new Date(currentDate);
    };
    
    for (let i = 0; i < predictionDays; i++) {
        // 每日变化 = 趋势偏移 + 随机波动
        const trendComponent = trendBias * dailyVolatility * currentPrice * 0.5;
        const randomComponent = (Math.random() - 0.5) * 2 * dailyVolatility * currentPrice;
        
        // 衰减趋势影响（远期预测不确定性增加）
        const decayFactor = Math.pow(0.9, i);
        const dailyChange = trendComponent * decayFactor + randomComponent;
        
        predictedPrice += dailyChange;
        
        // 防止预测值过于极端（限制在 ±30% 范围内）
        const maxPrice = currentPrice * 1.3;
        const minPrice = currentPrice * 0.7;
        predictedPrice = Math.max(minPrice, Math.min(maxPrice, predictedPrice));
        
        // 获取下一个交易日（确保时间递增）
        const nextDate = getNextTradingDay();
        
        // 置信度随时间递减
        const confidence = Math.max(0.3, 0.9 - i * 0.1);
        
        predictions.push({
            time: nextDate.toISOString().split('T')[0],
            value: parseFloat(predictedPrice.toFixed(3)),
            confidence: parseFloat(confidence.toFixed(2))
        });
    }
    
    return predictions;
}

/**
 * 计算平均真实波幅 (ATR)
 */
function calculateATR(highs: number[], lows: number[], closes: number[], period: number = 14): number {
    if (highs.length < period + 1) return 0;
    
    const trueRanges: number[] = [];
    for (let i = 1; i < highs.length; i++) {
        const tr = Math.max(
            highs[i] - lows[i],
            Math.abs(highs[i] - closes[i - 1]),
            Math.abs(lows[i] - closes[i - 1])
        );
        trueRanges.push(tr);
    }
    
    return calculateSMA(trueRanges.slice(-period), period);
}

/**
 * 简单预测（数据不足时的后备方案）
 */
function generateSimplePrediction(lastClose: number, count: number): PredictionResult[] {
    const predictions: PredictionResult[] = [];
    let currentPrice = lastClose;
    let currentDate = new Date();
    
    // 获取下一个交易日
    const getNextTradingDay = (): Date => {
        currentDate.setDate(currentDate.getDate() + 1);
        while (currentDate.getDay() === 0 || currentDate.getDay() === 6) {
            currentDate.setDate(currentDate.getDate() + 1);
        }
        return new Date(currentDate);
    };
    
    for (let i = 0; i < count; i++) {
        const volatility = lastClose * 0.015;
        const change = (Math.random() - 0.4) * volatility;
        currentPrice += change;
        
        const nextDate = getNextTradingDay();
        
        predictions.push({
            time: nextDate.toISOString().split('T')[0],
            value: parseFloat(currentPrice.toFixed(3)),
            confidence: parseFloat(Math.max(0.3, 0.6 - i * 0.05).toFixed(2))
        });
    }
    
    return predictions;
}

export async function POST(request: Request) {
    try {
        const { stockId, historyLastClose, klineData } = await request.json();
        
        let prediction: PredictionResult[];
        
        if (klineData && Array.isArray(klineData) && klineData.length > 0) {
            // 使用完整的 K 线数据进行预测
            prediction = kronosPredict(klineData, 7);
        } else {
            // 只有最新价格，使用简单预测
            prediction = generateSimplePrediction(historyLastClose || 100, 7);
        }
        
        // 计算预测摘要
        const firstPrice = prediction[0]?.value || 0;
        const lastPrice = prediction[prediction.length - 1]?.value || 0;
        const overallChange = ((lastPrice - (historyLastClose || firstPrice)) / (historyLastClose || firstPrice) * 100).toFixed(2);
        const avgConfidence = (prediction.reduce((sum, p) => sum + p.confidence, 0) / prediction.length).toFixed(2);
        
        return NextResponse.json({
            success: true,
            model: 'Kronos-Simulator-v1',
            stockId,
            prediction,
            summary: {
                predictedChange: `${parseFloat(overallChange) >= 0 ? '+' : ''}${overallChange}%`,
                avgConfidence: parseFloat(avgConfidence),
                trendDirection: parseFloat(overallChange) > 1 ? 'bullish' : parseFloat(overallChange) < -1 ? 'bearish' : 'neutral'
            },
            disclaimer: 'This prediction is generated by a simulated algorithm for demonstration purposes only. Not financial advice.'
        });
    } catch (error) {
        console.error('Prediction error:', error);
        return NextResponse.json(
            { error: 'Failed to generate prediction' },
            { status: 500 }
        );
    }
}
