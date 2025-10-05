'use client';

import { useRef, useState, useEffect } from 'react';
import { useTheme } from 'next-themes';

import { chartColors } from '@/components/charts/chartjs-config';
import '@/components/charts/chartjs-config';
import { Chart, LineController, LineElement, Filler, PointElement, LinearScale, TimeScale, Tooltip } from 'chart.js';
import type { ChartData } from 'chart.js';
import 'chartjs-adapter-moment';

import { tailwindConfig, hexToRGB, formatValue } from '@/components/utils/format';

Chart.register(LineController, LineElement, Filler, PointElement, LinearScale, TimeScale, Tooltip);

interface RealtimeChartProps {
  data: ChartData;
  width: number;
  height: number;
}

export default function EarningChart({ data, width, height }: RealtimeChartProps) {
  const [chart, setChart] = useState<Chart | null>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const chartValue = useRef<HTMLSpanElement>(null);
  const chartDeviation = useRef<HTMLDivElement>(null);
  const { theme } = useTheme();
  const darkMode = theme === 'dark';

  const { textColor, gridColor, tooltipTitleColor, tooltipBodyColor, tooltipBgColor, tooltipBorderColor } = chartColors;

  useEffect(() => {
    const ctx = canvas.current;
    if (!ctx) return;
    const updatedData = {
      ...data,
      datasets: data.datasets.map((dataset) => ({
        ...dataset,
        backgroundColor: 'rgba(61, 255, 116, 0.05)',
        tension: 0.3,
        pointRadius: 0,
        fill: true
      }))
    };

    const newChart = new Chart(ctx, {
      type: 'line',
      data: updatedData,
      options: {
        layout: {
          padding: 20
        },
        scales: {
          y: {
            border: { display: false },
            suggestedMin: 30,
            suggestedMax: 80,
            ticks: {
              maxTicksLimit: 5,
              callback: (value) => formatValue(+value),
              color: darkMode ? textColor.dark : textColor.light
            },
            grid: {
              color: darkMode ? gridColor.dark : gridColor.light
            }
          },
          x: {
            type: 'time',
            time: {
              parser: 'hh:mm:ss',
              unit: 'second',
              tooltipFormat: 'MMM DD, H:mm:ss a',
              displayFormats: {
                second: 'H:mm:ss'
              }
            },
            border: { display: false },
            grid: { display: false },
            ticks: {
              autoSkipPadding: 48,
              maxRotation: 0,
              color: darkMode ? textColor.dark : textColor.light
            }
          }
        },
        plugins: {
          legend: {
            display: false
          },
          tooltip: {
            titleFont: { weight: 600 },
            callbacks: {
              label: (context) => formatValue(context.parsed.y)
            },
            titleColor: darkMode ? tooltipTitleColor.dark : tooltipTitleColor.light,
            bodyColor: darkMode ? tooltipBodyColor.dark : tooltipBodyColor.light,
            backgroundColor: darkMode ? tooltipBgColor.dark : tooltipBgColor.light,
            borderColor: darkMode ? tooltipBorderColor.dark : tooltipBorderColor.light
          }
        },
        interaction: {
          intersect: false,
          mode: 'nearest'
        },
        animation: false,
        maintainAspectRatio: false
      }
    });

    setChart(newChart);
    return () => newChart.destroy();
  }, [data]);

  useEffect(() => {
    if (chartValue.current && chartDeviation.current) {
      const currentValue = data.datasets[0].data[data.datasets[0].data.length - 1] || 0;
      const previousValue = data.datasets[0].data[data.datasets[0].data.length - 2] || 0;
      const diff = ((+currentValue - +previousValue) / +previousValue) * 100;

      chartValue.current.innerHTML = currentValue.toString();

      if (diff < 0) {
        chartDeviation.current.style.backgroundColor = `rgba(${hexToRGB(tailwindConfig.theme.colors.red[500])}, 0.2)`;
        chartDeviation.current.style.color = '#FF3A68';
      } else {
        chartDeviation.current.style.backgroundColor = `rgba(${hexToRGB(tailwindConfig.theme.colors.green[500])}, 0.2)`;
        chartDeviation.current.style.color = '#3DFF74';
      }

      chartDeviation.current.innerHTML = `${diff > 0 ? '+' : ''}${diff.toFixed(2)}%`;
    }
  }, [data]);

  useEffect(() => {
    if (!chart) return;

    if (darkMode) {
      chart.options.scales!.x!.ticks!.color = textColor.dark;
      chart.options.scales!.y!.ticks!.color = textColor.dark;
      chart.options.scales!.y!.grid!.color = gridColor.dark;
      chart.options.plugins!.tooltip!.titleColor = tooltipTitleColor.dark;
      chart.options.plugins!.tooltip!.bodyColor = tooltipBodyColor.dark;
      chart.options.plugins!.tooltip!.backgroundColor = tooltipBgColor.dark;
      chart.options.plugins!.tooltip!.borderColor = tooltipBorderColor.dark;
    } else {
      chart.options.scales!.x!.ticks!.color = textColor.light;
      chart.options.scales!.y!.ticks!.color = textColor.light;
      chart.options.scales!.y!.grid!.color = gridColor.light;
      chart.options.plugins!.tooltip!.titleColor = tooltipTitleColor.light;
      chart.options.plugins!.tooltip!.bodyColor = tooltipBodyColor.light;
      chart.options.plugins!.tooltip!.backgroundColor = tooltipBgColor.light;
      chart.options.plugins!.tooltip!.borderColor = tooltipBorderColor.light;
    }

    chart.update('none');
  }, [theme]);

  return (
    <>
      <div className="flex items-center justify-between px-5 py-3">
        <div className="flex items-start">
          <div className="mr-2 text-lg md:text-xl lg:text-2xl font-bold tabular-nums text-[#3DFF74]">
            $<span ref={chartValue}>57.81</span>
          </div>
          <div ref={chartDeviation} className="rounded-[4px] px-1.5 text-xs md:text-sm font-medium" />
        </div>

        <div className="flex items-center gap-1">
          <div className="h-3 w-3 rounded-full border-[3px] border-[#3DFF74]"></div>
          <span className="text-sm text-black-100">Earnings</span>
        </div>
      </div>

      <div className="grow">
        <canvas ref={canvas} width={width} height={height}></canvas>
      </div>
    </>
  );
}
