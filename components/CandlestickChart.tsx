'use client';

import React, { useEffect, useRef } from 'react';
import { createChart, ColorType, IChartApi, CandlestickSeries } from 'lightweight-charts';

interface ChartProps {
    data?: { time: string; open: number; high: number; low: number; close: number }[];
    colors?: {
        backgroundColor?: string;
        lineColor?: string;
        textColor?: string;
        areaTopColor?: string;
        areaBottomColor?: string;
    };
}

// Generate some mock history data for demo if none provided
function generateData(startPrice: number, count: number) {
    const res = [];
    let time = new Date(Date.now() - count * 24 * 60 * 60 * 1000); // Start days ago
    let lastClose = startPrice;

    for (let i = 0; i < count; i++) {
        const open = lastClose;
        // Random daily move
        const volatility = startPrice * 0.02;
        const change = (Math.random() - 0.5) * volatility;
        const close = open + change;
        const high = Math.max(open, close) + Math.random() * volatility * 0.5;
        const low = Math.min(open, close) - Math.random() * volatility * 0.5;

        // Format Date YYYY-MM-DD
        const timeStr = time.toISOString().split('T')[0];

        res.push({
            time: timeStr,
            open: parseFloat(open.toFixed(2)),
            high: parseFloat(high.toFixed(2)),
            low: parseFloat(low.toFixed(2)),
            close: parseFloat(close.toFixed(2)),
        });

        lastClose = close;
        time.setDate(time.getDate() + 1);
    }
    return res;
}

export default function CandlestickChart({ data }: ChartProps) {
    const chartContainerRef = useRef<HTMLDivElement>(null);
    const chartRef = useRef<IChartApi | null>(null);

    // Initial Data Generation (Memoized roughly or generated once)
    const chartData = data || generateData(150, 60);

    useEffect(() => {
        if (!chartContainerRef.current) return;

        const handleResize = () => {
            chartRef.current?.applyOptions({ width: chartContainerRef.current!.clientWidth });
        };

        const chart = createChart(chartContainerRef.current, {
            layout: {
                background: { type: ColorType.Solid, color: 'transparent' },
                textColor: '#333',
            },
            width: chartContainerRef.current.clientWidth,
            height: 250,
            grid: {
                vertLines: { visible: false },
                horzLines: { color: '#eee' },
            },
            rightPriceScale: {
                borderVisible: false,
            },
            timeScale: {
                borderVisible: false,
            },
        });

        chartRef.current = chart;

        const candlestickSeries = chart.addSeries(CandlestickSeries, {
            upColor: '#26a69a',
            downColor: '#ef5350',
            borderVisible: false,
            wickUpColor: '#26a69a',
            wickDownColor: '#ef5350',
        });

        candlestickSeries.setData(chartData);

        // Fit Content
        chart.timeScale().fitContent();

        window.addEventListener('resize', handleResize);

        return () => {
            window.removeEventListener('resize', handleResize);
            chart.remove();
        };
    }, [chartData]);

    return (
        <div
            ref={chartContainerRef}
            style={{ width: '100%', height: '250px', position: 'relative' }}
        />
    );
}
