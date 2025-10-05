import React from 'react';
import { ProgressBar } from '../hourly-data';
import type { MakersDataProps } from '../types';

export const MakersData = React.memo<MakersDataProps>(({ data }) => {
  // Add null/undefined checks for safety
  if (!data) {
    return null;
  }

  const { numTraders = 0, numNetBuyers = 0 } = data;
  const totalMakers = numTraders;
  const numNetSellers = numTraders - numNetBuyers;

  return (
    <div className="flex divide-x divide-black-400">
      <div className="w-[100px]">
        <p className="text-[11px] text-black-100">Makers</p>
        <p className="text-[10px] text-gray-200">{totalMakers}</p>
      </div>
      <div className="w-full pl-2">
        <div className="flex justify-between">
          <div>
            <p className="text-[11px] text-black-100">Buyers</p>
            <p className="text-[10px] text-gray-200">
              {numNetBuyers}
            </p>
          </div>
          <div>
            <p className="text-right text-[11px] text-black-100">Sellers</p>
            <p className="text-right text-[10px] text-gray-200">
              {numNetSellers}
            </p>
          </div>
        </div>
        <div className="py-1">
          <ProgressBar buy={numNetBuyers} sell={numNetSellers} />
        </div>
      </div>
    </div>
  );
});