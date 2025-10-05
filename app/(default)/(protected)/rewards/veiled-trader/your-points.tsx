'use client';

import { Icons } from '@/components/ui/icons';
import { useRewards } from '@/providers/rewards-provider';

export function YourPoints() {
  const { value } = useRewards();

  return (
    <div className="relative rounded-[4px] border border-black-400 bg-black-800 px-4 py-2 text-gray-200">
      <div className="absolute -top-[2px] left-0 h-0.5 w-full bg-cyan-300 shadow-[0px_1px_3px_0px_rgba(15,23,42,0.08)]" />

      <div className="flex flex-col gap-2">
        <div className="flex items-center gap-2">
          <div className="flex h-6 w-6 items-center justify-center rounded-full border border-black-400">
            <Icons icon="pointer" size={14} className="text-[#42FFFC]" />
          </div>
          <p className="text-base lg:text-lg font-bold">Your Points</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="rounded-[4px] border border-black-400 px-2 py-0.5">
            <p className="text-xs lg:text-sm">Total</p>
            <p className="text-xl font-bold leading-[20px] text-[#42FFFC]">
              {value.toLocaleString(undefined, {
                minimumFractionDigits: 0,
                maximumFractionDigits: 3
              })}
            </p>
          </div>
          <div>
            <p className="text-xs">From Referrals</p>
            <p className="text-base lg:text-lg font-bold">
              {value.toLocaleString(undefined, {
                minimumFractionDigits: 0,
                maximumFractionDigits: 3
              })}
            </p>
          </div>
          <div>
            <p className="text-xs">7-Day Points</p>
            <p className="text-base lg:text-lg font-bold">
              {value.toLocaleString(undefined, {
                minimumFractionDigits: 0,
                maximumFractionDigits: 3
              })}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
