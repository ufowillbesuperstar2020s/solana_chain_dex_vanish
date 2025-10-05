'use client';

import React from 'react';
import { ProfileSettings } from './profile-settings';
import { VeiledTrader } from './veiled-trader';
import { Referrals } from './referrals';
import ReferralEarnings from './referral-earnings';
import { RewardsProvider } from '@/providers/rewards-provider';

const RewardsPage = () => {
  return (
    <RewardsProvider>
      <div className="grid w-full grid-rows-[auto_1fr_auto] gap-4 font-mono p-4">
        <h1 className="text-2xl font-bold text-gray-200 md:text-3xl">Rewards</h1>

        <div className="flex flex-col gap-4 border-b border-black-400 pb-4">
          <ProfileSettings />
          <VeiledTrader />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Referrals />
          <ReferralEarnings />
        </div>
      </div>
    </RewardsProvider>
  );
};

export default RewardsPage;
