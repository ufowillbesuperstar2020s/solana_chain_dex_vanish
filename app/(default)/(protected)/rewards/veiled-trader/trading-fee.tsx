'use client';

import { Icons } from '@/components/ui/icons';

export function TradingFee() {
  return (
    <div className="relative rounded-[4px] border border-black-400 bg-black-800 px-4 py-2">
      <div className="absolute -top-[2px] left-0 h-0.5 w-full bg-cyan-300 shadow-[0px_1px_3px_0px_rgba(15,23,42,0.08)]" />

      <div className="flex flex-col gap-2">
        <div className="flex items-center gap-2">
          <div className="flex h-6 w-6 items-center justify-center rounded-full border border-black-400">
            <Icons icon="trading" size={14} className="text-[#42FFFC]" />
          </div>
          <p className="text-lg font-bold">Trading Fee</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="rounded-[4px] border border-black-400 px-2 pb-1.5 pt-0.5">
            <p className="whitespace-nowrap text-sm">Current Fee</p>
            <p className="text-xl font-bold leading-[20px] text-[#42FFFC]">0.9%</p>
          </div>
          <div className="text-xs leading-3">
            Reach the next volume threshold to receive a fee discount.
          </div>
        </div>
      </div>
    </div>
  );
}
