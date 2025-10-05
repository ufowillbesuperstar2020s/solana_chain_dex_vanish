import React from 'react';
import { ProgressBar } from '../hourly-data';
import type { TxnsDataProps } from '../types';

export const TxnsData = React.memo<TxnsDataProps>(({ data }) => {
  // Add null/undefined checks for safety
  if (!data) {
    return null;
  }

  const { numBuys = 0, numSells = 0 } = data;
  const totalTxns = numBuys + numSells;

  return (
    <div className="flex divide-x divide-black-400">
      <div className="w-[100px]">
        <p className="text-[11px] text-black-100">Txns</p>
        <p className="text-[10px] text-gray-200">{totalTxns}</p>
      </div>
      <div className="w-full pl-2">
        <div className="flex justify-between">
          <div>
            <p className="text-[11px] text-black-100">Buys</p>
            <p className="text-[10px] text-gray-200">
              {numBuys}
            </p>
          </div>
          <div>
            <p className="text-right text-[11px] text-black-100">Sells</p>
            <p className="text-right text-[10px] text-gray-200">
              {numSells}
            </p>
          </div>
        </div>
        <div className="py-1">
          <ProgressBar buy={numBuys} sell={numSells} />
        </div>
      </div>
    </div>
  );
});