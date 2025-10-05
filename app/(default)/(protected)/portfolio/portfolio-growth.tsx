'use client';

import { useState, useEffect } from 'react';
import RealtimeChart from '@/components/charts/realtime-chart';
import { chartAreaGradient } from '@/components/charts/chartjs-config';

export default function PortfolioGrowth() {
  // Fake real-time data
  const [counter, setCounter] = useState(0);
  const [increment, setIncrement] = useState(0);
  const [range, setRange] = useState(35);
  const viewList = ['Daily', 'Weekly', 'Monthly'];
  const [curView, setCurView] = useState('Daily');

  // Dummy data to be looped
  const data = [
    57.81, 57.75, 55.48, 54.28, 53.14, 52.25, 51.04, 52.49, 55.49, 56.87, 53.73, 56.42, 58.06, 55.62, 58.16, 55.22,
    58.67, 60.18, 61.31, 63.25, 65.91, 64.44, 65.97, 62.27, 60.96, 59.34, 55.07, 59.85, 53.79, 51.92, 50.95, 49.65,
    48.09, 49.81, 47.85, 49.52, 50.21, 52.22, 54.42, 53.42, 50.91, 58.52, 53.37, 57.58, 59.09, 59.36, 58.71, 59.42,
    55.93, 57.71, 50.62, 56.28, 57.37, 53.08, 55.94, 55.82, 53.94, 52.65, 50.25
  ];

  const [slicedData, setSlicedData] = useState(data.slice(0, range));

  // Generate fake dates from now to back in time
  const generateDates = (): Date[] => {
    const now: Date = new Date();
    const dates: Date[] = [];

    data.forEach((v: any, i: number) => {
      dates.push(new Date(now.getTime() - 2000 - i * 2000));
    });

    return dates;
  };

  const [slicedLabels, setSlicedLabels] = useState(generateDates().slice(0, range).reverse());

  // Fake update every 2 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      setCounter(counter + 1);
    }, 2000);
    return () => clearInterval(interval);
  }, [counter]);

  // Loop through data array and update
  useEffect(() => {
    setIncrement(increment + 1);
    if (increment + range < data.length) {
      setSlicedData(([x, ...slicedData]) => [...slicedData, data[increment + range]]);
    } else {
      setIncrement(0);
      setRange(0);
    }
    setSlicedLabels(([x, ...slicedLabels]) => [...slicedLabels, new Date()]);
    return () => setIncrement(0);
  }, [counter]);

  const chartData = {
    labels: slicedLabels,
    datasets: [
      // Indigo line
      {
        data: slicedData,
        fill: true,
        backgroundColor: function (context: any) {
          const chart = context.chart;
          const { ctx, chartArea } = chart;
          const gradientOrColor = chartAreaGradient(ctx, chartArea, [
            { stop: 0, color: `rgba(61, 255, 116, 0)` },
            { stop: 1, color: `rgba(61, 255, 116, 0.2)` }
          ]);
          return gradientOrColor || 'transparent';
        },
        borderColor: `rgb(61, 255, 116)`,
        borderWidth: 2,
        pointRadius: 0,
        pointHoverRadius: 3,
        pointBackgroundColor: `rgb(61, 255, 116)`,
        pointHoverBackgroundColor: `rgb(61, 255, 116)`,
        pointBorderWidth: 0,
        pointHoverBorderWidth: 0,
        clip: 20,
        tension: 0.2
      },
      {
        data: data,
        fill: true,
        backgroundColor: function (context: any) {
          const chart = context.chart;
          const { ctx, chartArea } = chart;
          const gradientOrColor = chartAreaGradient(ctx, chartArea, [
            { stop: 0, color: `rgba(66, 255, 252, 0)` },
            { stop: 1, color: `rgba(66, 255, 252, 0.2)` }
          ]);
          return gradientOrColor || 'transparent';
        },
        borderColor: 'rgb(66, 255, 252)',
        borderWidth: 2,
        pointRadius: 0,
        pointHoverRadius: 3,
        pointBackgroundColor: 'rgb(66, 255, 252)',
        pointHoverBackgroundColor: 'rgb(66, 255, 252)',
        pointBorderWidth: 0,
        pointHoverBorderWidth: 0,
        clip: 20,
        tension: 0.2
      }
    ]
  };

  return (
    <div className="flex flex-col px-2 shadow-sm">
      <div className="flex items-center justify-between border-b px-3 py-3 border-black-400">
        <div className="text-sm font-semibold text-gray-100">PortFolio Growth</div>
        <div className="flex divide-x divide-black-400">
          {viewList.map((view) => (
            <div
              key={view}
              className={`px-4 py-1 text-sm hover:cursor-pointer ${view === curView ? 'text-[#42FFFC]' : 'text-black-100 hover:text-gray-200'}`}
              onClick={() => setCurView(view)}
            >
              {view}
            </div>
          ))}
        </div>
      </div>
      <RealtimeChart data={chartData} width={595} height={248} />
    </div>
  );
}
