'use client';

import { useState, useCallback } from 'react';
import { SiSolana } from 'react-icons/si';
import { toast } from 'react-toastify';
import Icons from '@/components/ui/icons';
import useCopyToClipboard from '@/hooks/useCopyToClipboard';

export function Referrals() {
  const [referralLink] = useState<string>('vanish.trade/ref=5TR9L');
  const { copyToClipboard, isCopied } = useCopyToClipboard();

  const handleCopyReferralLink = useCallback(() => {
    copyToClipboard({
      text: referralLink,
      onSuccess: () => {
        toast.success('Referral link copied!');
      }
    });
  }, [referralLink]);

  return (
    <div className="flex flex-col gap-2 text-gray-200">
      <p className="border-b border-black-400 pb-2 text-lg font-bold md:text-xl lg:text-2xl">Referrals</p>
      <div className="flex flex-wrap items-center gap-1 xl:gap-2">
        <p className="text-sm font-bold leading-none text-gray-200 lg:text-base">Share Your Referral Link:</p>
        <div className="flex items-center gap-1">
          <span className="text-sm font-normal leading-none text-black-100 lg:text-base">{referralLink}</span>
          <button onClick={handleCopyReferralLink} className="text-black-100 hover:text-gray-200">
            <Icons icon={isCopied ? 'doubleCheck' : 'copy'} size={16} />
          </button>
        </div>
      </div>
      <div className="flex flex-col gap-4 rounded-[4px] border border-black-400 bg-black-800 px-4 py-4">
        <p className="text-lg font-bold md:text-xl lg:text-2xl">Statistics</p>
        <div className="flex border-b border-black-400">
          <div>
            <div className="flex items-center gap-1">
              <SiSolana size={16} />
              <p className="text-lg font-bold md:text-xl lg:text-2xl">56</p>
            </div>
            <p className="text-xs lg:text-sm">Referral Volume</p>
          </div>
          <StatisticsDividerX />
          <div>
            <div className="text-lg font-bold md:text-xl lg:text-2xl">500</div>
            <p className="text-xs lg:text-sm">Referrals</p>
          </div>
          <StatisticsDividerX />
          <div>
            <div className="text-lg font-bold md:text-xl lg:text-2xl">20%</div>
            <p className="text-xs lg:text-sm">Tier</p>
          </div>
          <StatisticsDividerX />
          <div>
            <div className="flex items-center gap-1">
              <SiSolana size={16} />
              <div className="text-lg font-bold md:text-xl lg:text-2xl">2.3</div>
            </div>
            <p className="text-xs lg:text-sm">Earned</p>
          </div>
        </div>
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-1">
            <p className="text-lg font-bold md:text-xl lg:text-2xl">Weekly Payout:</p>
            <div className="flex items-center gap-1">
              <SiSolana size={16} color="#42FFFC" />
              <span className="text-lg font-bold text-[#42FFFC] md:text-xl lg:text-2xl">1</span>
            </div>
          </div>
          <p className="text-xs font-bold lg:text-sm">Next payout: Sunday 14th Feb</p>
        </div>
      </div>
    </div>
  );
}

export function StatisticsDividerX() {
  return (
    <div className="p-4">
      <div className="h-8 border-l border-black-400" />
    </div>
  );
}
