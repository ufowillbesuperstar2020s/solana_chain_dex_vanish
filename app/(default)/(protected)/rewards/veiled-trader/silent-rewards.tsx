'use client';

import { useState, useEffect } from 'react';
import { Icons } from '@/components/ui/icons';
import { useRewards } from '@/providers/rewards-provider';
import { getRewardInfo } from '@/utils/silent/getRewards';
import { formatAmountByDecimal, formatLongNumber } from '@/utils';

export function SilentRewards() {
  const { value } = useRewards();
  const [rewardInfo, setRewardInfo] = useState<any>(null);

  useEffect(() => {
    const fetchRewardInfo = async () => {
      const rewardInfo = await getRewardInfo();
      setRewardInfo(rewardInfo);
    };

    fetchRewardInfo();
  }, []);

  return (
    <div className="relative rounded-[4px] border border-black-400 bg-black-800 px-4 py-2 text-gray-200">
      <div className="absolute -top-[2px] left-0 h-0.5 w-full bg-cyan-300 shadow-[0px_1px_3px_0px_rgba(15,23,42,0.08)]" />

      <div className="flex flex-col gap-2">
        <div className="flex items-center gap-2">
          <div className="flex h-6 w-6 items-center justify-center rounded-full border border-black-400">
            <Icons icon="snake" size={14} className="text-[#42FFFC]" />
          </div>
          <p className="text-base font-bold lg:text-lg">Silent Rewards</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="rounded-[4px] border border-black-400 px-2 py-0.5">
            <p className="text-xs lg:text-sm">Lifetime</p>
            <div className="flex items-center gap-1">
              <Icons icon="sol" size={20} className="text-[#42FFFC]" />
              <span className="text-xl font-bold leading-[20px] text-[#42FFFC]">
                {rewardInfo?.claimed?.amount ?? 0}
              </span>
            </div>
          </div>
          <div>
            <p className="text-xs">Average APY</p>
            <p className="text-base font-bold lg:text-lg">
              {rewardInfo?.unclaimed?.apy ? formatLongNumber(rewardInfo?.unclaimed?.apy, 'jsx') : 0}%
            </p>
          </div>
          <div>
            <p className="text-xs">Unclaimed</p>
            <div className="flex items-center gap-1">
              <Icons icon="sol" size={20} />
              <span className="text-base font-bold lg:text-lg">{rewardInfo?.unclaimed?.total_rewards ? formatAmountByDecimal(rewardInfo?.unclaimed?.total_rewards, 9) : 0}</span>
            </div>
          </div>
          <button className="rounded border border-[#42FFFC] bg-gradient-to-br from-cyan-300/10 to-cyan-300/5 px-2 py-0.5 font-mono text-xs text-gray-200 hover:bg-[#42FFFC] hover:text-black-400">
            Claim
          </button>
        </div>
      </div>
    </div>
  );
}
