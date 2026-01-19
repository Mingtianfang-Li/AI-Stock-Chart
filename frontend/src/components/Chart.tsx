import React, { useEffect, useRef } from 'react';
import { createChart, ColorType } from 'lightweight-charts';
import type { IChartApi, ISeriesApi } from 'lightweight-charts';

interface ChartProps {
    data: any[];
    indicators: any[];
}

export const Chart: React.FC<ChartProps> = ({ data, indicators }) => {
    const chartContainerRef = useRef<HTMLDivElement>(null);
    const chartRef = useRef<IChartApi | null>(null);
    const candleSeriesRef = useRef<ISeriesApi<"Candlestick"> | null>(null);
    const extraSeriesRefs = useRef<any[]>([]);

    // 1. Initialize Chart
    useEffect(() => {
        if (!chartContainerRef.current) return;

        const chart = createChart(chartContainerRef.current, {
            layout: {
                background: { type: ColorType.Solid, color: '#0f1115' },
                textColor: '#9aa0a6',
            },
            grid: {
                vertLines: { color: '#1f2229' },
                horzLines: { color: '#1f2229' },
            },
            width: chartContainerRef.current.clientWidth,
            height: chartContainerRef.current.clientHeight,
            timeScale: {
                borderColor: '#2a2e39',
            },
        });

        const candleSeries = (chart as any).addCandlestickSeries({
            upColor: '#089981',
            downColor: '#f23645',
            borderVisible: false,
            wickUpColor: '#089981',
            wickDownColor: '#f23645',
        });

        chartRef.current = chart;
        candleSeriesRef.current = candleSeries;

        const handleResize = () => {
            if (chartContainerRef.current) {
                chart.applyOptions({ width: chartContainerRef.current.clientWidth, height: chartContainerRef.current.clientHeight });
            }
        };

        window.addEventListener('resize', handleResize);
        return () => {
            window.removeEventListener('resize', handleResize);
            chart.remove();
        };
    }, []);

    // 2. Update Data
    useEffect(() => {
        if (candleSeriesRef.current && data.length > 0) {
            candleSeriesRef.current.setData(data);
        }
    }, [data]);

    // 3. Render Indicators (Dynamic Overlay)
    useEffect(() => {
        if (!chartRef.current || !data.length) return;

        // Cleanup old indicators
        extraSeriesRefs.current.forEach(series => chartRef.current?.removeSeries(series));
        extraSeriesRefs.current = [];

        indicators.forEach(ind => {
            if (ind.type === 'overlay') {
                const lineSeries = (chartRef.current as any).addLineSeries({
                    color: '#2962ff',
                    lineWidth: 2,
                    title: ind.name,
                });

                // Map simple list to time+value objects using the dates from main data
                const seriesData = ind.data.map((val: number, i: number) => ({
                    time: data[i].time,
                    value: val,
                }));

                lineSeries.setData(seriesData);
                extraSeriesRefs.current.push(lineSeries);
            }

            else if (ind.type === 'overlay_band') {
                // Simplified: Just draw Top and Bottom lines for now
                // Real BB usually has a semi-transparent fill, but lightweight-charts works best with lines
                const upperSeries = (chartRef.current as any).addLineSeries({ color: 'rgba(41, 98, 255, 0.5)', lineWidth: 1, title: 'Upper Band' });
                const lowerSeries = (chartRef.current as any).addLineSeries({ color: 'rgba(41, 98, 255, 0.5)', lineWidth: 1, title: 'Lower Band' });

                upperSeries.setData(ind.data.upper.map((val: number, i: number) => ({ time: data[i].time, value: val })));
                lowerSeries.setData(ind.data.lower.map((val: number, i: number) => ({ time: data[i].time, value: val })));

                extraSeriesRefs.current.push(upperSeries, lowerSeries);
            }
            // Note: Separate Pane indicators (RSI/MACD) require more complex layout (multiple charts).
            // For this MVP, we will only visualize Overlay indicators on the main chart,
            // but Sidebar will explain all of them.
            // If the user wants separate panes, I can add that logic, but it involves multiple chart instances or DOM manipulation.
            // I'll stick to overlays for now to keep it clean, or maybe alert the user.
        });

    }, [indicators, data]);

    return <div ref={chartContainerRef} className="chart-container" />;
};
