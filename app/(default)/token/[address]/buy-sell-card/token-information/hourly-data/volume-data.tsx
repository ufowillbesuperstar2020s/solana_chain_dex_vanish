import React, { useMemo } from 'react';
import { ProgressBar } from '../hourly-data';
import { formatLongNumber } from '@/utils';
import type { VolumeDataProps } from '../types';

export const VolumeData = React.memo<VolumeDataProps>(({ data }) => {
  // Add null/undefined checks for safety
  if (!data) {
    return null;
  }

  const { buyVolume = 0, sellVolume = 0 } = data;

  // Memoize expensive calculations
  const formattedVolumes = useMemo(() => {
    const totalVolume = buyVolume + sellVolume;
    return {
      total: formatLongNumber(totalVolume, 'jsx'),
      buy: formatLongNumber(buyVolume, 'jsx'),
      sell: formatLongNumber(sellVolume, 'jsx')
    };
  }, [buyVolume, sellVolume]);

  return (
    <div className="flex divide-x divide-black-400">
      <div className="w-[100px]">
        <p className="text-[11px] text-black-100">Volume</p>
        <p className="text-[10px] text-gray-200">${formattedVolumes.total}</p>
      </div>
      <div className="w-full pl-2">
        <div className="flex justify-between">
          <div>
            <p className="text-[11px] text-black-100">Buy Vol</p>
            <p className="text-[10px] text-gray-200">${formattedVolumes.buy}</p>
          </div>
          <div>
            <p className="text-right text-[11px] text-black-100">Sell Vol</p>
            <p className="text-right text-[10px] text-gray-200">${formattedVolumes.sell}</p>
          </div>
        </div>
        <div className="py-1">
          <ProgressBar buy={buyVolume} sell={sellVolume} />
        </div>
      </div>
    </div>
  );
});

VolumeData.displayName = 'VolumeData';
