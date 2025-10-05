'use client';

import React, { useEffect, useState, useMemo, useCallback } from 'react';
import { TxnsData } from './hourly-data/txns-data';
import { VolumeData } from './hourly-data/volume-data';
import { MakersData } from './hourly-data/maker-data';
import { useTokenInfo } from '@/providers/tokenInfo-provider';
import { formatLongNumber } from '@/utils';
import type { HourlyRecord, ProgressBarProps } from './types';

export const ProgressBar = React.memo<ProgressBarProps>(({ buy, sell }) => {
  const total = buy + sell;

  // Avoid division by zero and provide fallback
  const buyPercentage = total > 0 ? (buy / total) * 100 : 50;
  const sellPercentage = total > 0 ? (sell / total) * 100 : 50;

  return (
    <div className="flex h-0.5 w-full gap-[1px] rounded-[8px]">
      <div
        className={`h-0.5 ${total > 0 ? 'bg-[#3DFF74]' : 'bg-black-100'}`}
        style={{ width: `${buyPercentage}%` }}
      />
      <div
        className={`h-0.5 ${total > 0 ? 'bg-[#FF3A68]' : 'bg-black-100'}`}
        style={{ width: `${sellPercentage}%` }}
      />
    </div>
  );
});

export function HourlyData() {
  const { tokenMetadata } = useTokenInfo();
  const [selectedIndex, setSelectedIndex] = useState<number>(0);

  // Helper function to get default empty records
  const getDefaultRecords = (): HourlyRecord[] => {
    const template = {
      buyOrganicVolume: 0,
      buyVolume: 0,
      liquidityChange: 0,
      numBuys: 0,
      numNetBuyers: 0,
      numOrganicBuyers: 0,
      numSells: 0,
      numTraders: 0,
      priceChange: 0,
      sellOrganicVolume: 0,
      sellVolume: 0,
      volumeChange: 0
    };

    return [
      { label: '5M', ...template },
      { label: '1H', ...template },
      { label: '6H', ...template },
      { label: '24H', ...template }
    ];
  };

  // Memoize hourly records calculation to avoid unnecessary re-renders
  const hourlyRecords = useMemo((): HourlyRecord[] => {
    if (tokenMetadata?.jupiter) {
      const data: HourlyRecord[] = [];

      // Create a helper function to convert JupiterStats to HourlyRecord
      const createHourlyRecord = (label: string, stats: any): HourlyRecord => ({
        label,
        buyOrganicVolume: stats?.buyOrganicVolume || 0,
        buyVolume: stats?.buyVolume || 0,
        liquidityChange: stats?.liquidityChange || 0,
        numBuys: stats?.numBuys || 0,
        numNetBuyers: stats?.numNetBuyers || 0,
        numOrganicBuyers: 0, // Not available in JupiterStats
        numSells: stats?.numSells || 0,
        numTraders: stats?.numTraders || 0,
        priceChange: stats?.priceChange || 0,
        sellOrganicVolume: stats?.sellOrganicVolume || 0,
        sellVolume: stats?.sellVolume || 0,
        volumeChange: stats?.volumeChange || 0,
      });

      // Add available stats
      if (tokenMetadata.jupiter.stats5m) {
        data.push(createHourlyRecord('5M', tokenMetadata.jupiter.stats5m));
      }
      if (tokenMetadata.jupiter.stats1h) {
        data.push(createHourlyRecord('1H', tokenMetadata.jupiter.stats1h));
      }
      if (tokenMetadata.jupiter.stats6h) {
        data.push(createHourlyRecord('6H', tokenMetadata.jupiter.stats6h));
      }
      if (tokenMetadata.jupiter.stats24h) {
        data.push(createHourlyRecord('24H', tokenMetadata.jupiter.stats24h));
      }

      return data.length > 0 ? data : getDefaultRecords();
    } else {
      return getDefaultRecords();
    }
  }, [tokenMetadata]);

  // Memoize the selected record to avoid unnecessary re-renders
  const selectedRecord = useMemo(() => {
    return hourlyRecords[selectedIndex] || hourlyRecords[0];
  }, [hourlyRecords, selectedIndex]);

  // Use useCallback for event handler to prevent unnecessary re-renders
  const handleTimeframeSelect = useCallback((index: number) => {
    setSelectedIndex(index);
  }, []);

  // Reset selected index when hourly records change (e.g., new token)
  useEffect(() => {
    if (selectedIndex >= hourlyRecords.length) {
      setSelectedIndex(0);
    }
  }, [selectedIndex, hourlyRecords.length]);

  // Helper function to get percentage color class
  const getPercentageColorClass = useCallback((percent: number): string => {
    if (percent === 0) return 'text-black-100';
    return percent > 0 ? 'text-[#3DFF74]' : 'text-[#FF3A68]';
  }, []);

  return (
    <div className="space-y-2 rounded-[4px] border border-black-400 p-3">
      <div className="flex items-center justify-center">
        {hourlyRecords.map((record, index) => (
          <div
            key={index}
            className={`w-full cursor-pointer rounded-[4px] border px-1.5 transition-all duration-200 ${selectedIndex === index ? 'border-black-400' : 'border-transparent'
              }`}
            onClick={() => handleTimeframeSelect(index)}
          >
            <p className="text-center text-[11px] text-black-100">{record.label}</p>
            <p className={`text-center text-[10px] ${getPercentageColorClass(record.priceChange)}`}>
              {formatLongNumber(record.priceChange, 'jsx')}%
            </p>
          </div>
        ))}
      </div>
      <div>
        <TxnsData data={selectedRecord} />
        <VolumeData data={selectedRecord} />
        <MakersData data={selectedRecord} />
      </div>
    </div>
  );
}
