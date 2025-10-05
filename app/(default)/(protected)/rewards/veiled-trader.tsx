'use client';

import { SilentRewards } from './veiled-trader/silent-rewards';
import { YourPoints } from './veiled-trader/your-points';
import { TradingFee } from './veiled-trader/trading-fee';
import { useRewards } from '@/providers/rewards-provider';

export function VeiledTrader() {
  const { value, setValue } = useRewards();

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
      <SilentRewards />
      <YourPoints />
      {/* <TradingFee /> */}
    </div>
  );
}