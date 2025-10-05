'use client';

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { IoWalletSharp } from 'react-icons/io5';
import { FaChartLine, FaRegChartBar } from 'react-icons/fa';
import Tooltip from '@/components/ui/tooltip';
import Icons from '@/components/ui/icons';
import { useUser } from '@/providers/user-provider';
import { getTokenInfo } from '@/utils/token/getTokenInfo';
import { getRewardInfo } from '@/utils/silent/getRewards';
import { formatAmountByDecimal, formatPercent, formatLongNumber } from '@/utils';

interface PortfolioIntroProps {
  isUSD: boolean;
}

// Memoized BalanceSection component
const BalanceSection = React.memo(({ isUSD, vanishBalance, formatValue }: {
  isUSD: boolean;
  vanishBalance: number;
  formatValue: (amount: number) => string;
}) => (
  <div className="w-full space-y-4 xs:pr-5">
    <div className="flex items-center justify-center gap-2">
      <IoWalletSharp size={16} />
      <p className="text-xl font-bold leading-none">Balance</p>
    </div>
    <div className="flex items-center justify-center">
      {isUSD ? (
        <span className="text-2xl font-bold leading-none">$</span>
      ) : (
        <Icons icon="gradientSol" size={28} />
      )}
      <p className="text-2xl font-bold leading-none">{formatValue(vanishBalance)}</p>
    </div>
  </div>
));

// Memoized PositionsSection component
const PositionsSection = React.memo(({ isUSD, position, formatValue }: {
  isUSD: boolean;
  position: number;
  formatValue: (amount: number) => string;
}) => (
  <div className="w-full space-y-4 pt-4 xs:px-5 xs:pt-0">
    <div className="flex items-center justify-center gap-2">
      <FaRegChartBar size={16} />
      <p className="text-xl font-bold leading-tight">Positions</p>
    </div>
    <div className="flex items-center justify-center">
      {isUSD ? (
        <span className="text-2xl font-bold leading-none">$</span>
      ) : (
        <Icons icon="gradientSol" size={28} />
      )}
      <p className="text-2xl font-bold leading-none">{formatValue(position)}</p>
    </div>
  </div>
));

// Memoized PNLSection component
const PNLSection = React.memo(({ isUSD, pnl, pnlPercent, formatValue }: {
  isUSD: boolean;
  pnl: number;
  pnlPercent: number;
  formatValue: (amount: number) => string;
}) => {
  const pnlPercentColor = useMemo(() => {
    return pnlPercent > 0 ? 'bg-[#3DFF7433] text-[#3DFF74]' : pnlPercent === 0 ? 'bg-black-400 text-black-100' : 'bg-[#FF3D3D33] text-[#FF3D3D]';
  }, [pnlPercent]);

  const pnlAmountColor = useMemo(() => {
    return pnl > 0 ? 'text-[#3DFF74]' : pnl === 0 ? 'text-gray-200' : 'text-[#FF3D3D]';
  }, [pnl]);

  const profitSign = useMemo(() => {
    if (!pnl) return '';
    const profit = pnl;
    return profit > 0 ? '+' : profit === 0 ? '' : '-';
  }, [pnl]);

  return (
    <div className="w-full space-y-4 pt-4 xs:pl-5 xs:pt-0">
      <div className="flex items-center justify-center gap-2">
        <FaChartLine size={16} color="#3DFF74" />
        <p className="text-xl font-bold leading-tight">PNL</p>
        <div className={`flex h-[22px] w-[58px] items-center justify-center rounded-[2px] text-sm ${pnlPercentColor}`}>
          {pnlPercent === 0 ? 0 : formatPercent(pnlPercent)}%
        </div>
      </div>
      <div className={`flex items-center justify-center ${pnlAmountColor}`}>
        {isUSD ? <span className="text-2xl font-bold leading-none">$</span> : <Icons icon="sol" size={28} />}
        <p className="flex items-center gap-0.5 text-2xl font-bold leading-none">
          <span>{profitSign}</span>
          <span>{formatValue(pnl)}</span>
        </p>
      </div>
    </div>
  );
});

// Memoized RewardsSection component
const RewardsSection = React.memo(({ rewardInfo, onClaimClick }: {
  rewardInfo: any;
  onClaimClick: () => void;
}) => (
  <div className="space-y-2 rounded-[4px] border border-black-400 px-4 py-3">
    <div className="flex items-center gap-2">
      <Icons icon="snake" size={20} className="text-[#42FFFC]" />
      <Tooltip
        bg="dark"
        header={<p className="cursor-pointer text-lg font-bold text-gray-200">Unrealized Rewards</p>}
      >
        <div className="w-[320px] p-2 text-center">
          <b>Earn rewards by holding positions</b>
          <br />
          Added to your wallet balance daily
        </div>
      </Tooltip>
    </div>
    <div className="flex items-center justify-between gap-4">
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-1">
          <Icons icon="sol" size={22} className="text-[#42FFFC]" />
          <p className="font-mono text-xl font-bold leading-none text-[#42FFFC]">
            {rewardInfo?.unclaimed?.total_rewards ? formatLongNumber(formatAmountByDecimal(rewardInfo?.unclaimed?.total_rewards, 9), 'jsx') : 0}
          </p>
        </div>
        <div className="h-4 border-l border-black-400" />
        <div className="flex items-center gap-1">
          <p className="font-mono text-xl font-bold leading-none text-[#42FFFC]">
            {rewardInfo?.unclaimed?.apy ? formatLongNumber(rewardInfo?.unclaimed?.apy, 'jsx') : 0}%
          </p>
          <div className="flex flex-col text-xxs font-bold leading-none text-gray-200">
            <span>24H</span>
            <span>APY</span>
          </div>
        </div>
      </div>
      <button
        className="rounded border border-[#42FFFC] bg-gradient-to-br from-cyan-300/10 to-cyan-300/5 px-2 py-0.5 font-mono text-xs text-gray-200 hover:bg-[#42FFFC] hover:text-black-400"
        onClick={onClaimClick}
      >
        Claim
      </button>
    </div>
  </div>
));

const PortfolioIntro = React.memo(({ isUSD }: PortfolioIntroProps) => {
  const { vanishBalance } = useUser();

  const [rewardInfo, setRewardInfo] = useState<any>(null);
  const [solPrice, setSolPrice] = useState<number | null>(null);
  const [position] = useState<number>(0);
  const [pnl] = useState<number>(0);
  const [pnlPercent] = useState<number>(0);
  const [loading, setLoading] = useState(false);

  // Memoized formatValue function
  const formatValue = useCallback((solAmount: number) => {
    if (isUSD && solPrice !== null) {
      return `${(solAmount * solPrice).toFixed(3)}`;
    }
    return solAmount.toFixed(3);
  }, [isUSD, solPrice]);

  // Memoized fetch functions
  const fetchRewardInfo = useCallback(async () => {
    try {
      const rewardInfo = await getRewardInfo();
      setRewardInfo(rewardInfo);
    } catch (error) {
      console.error('Error fetching reward info:', error);
    }
  }, []);

  const fetchTokenInfo = useCallback(async () => {
    try {
      const solanaInfo = await getTokenInfo('So11111111111111111111111111111111111111112');
      setSolPrice(solanaInfo?.price ?? 0);
    } catch (error) {
      console.error('Error fetching token info:', error);
    }
  }, []);

  const handleClaimClick = useCallback(() => {
    // TODO: Implement claim functionality
    console.log('Claim button clicked');
  }, []);

  // Optimized effect with proper dependencies
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        await Promise.all([fetchTokenInfo(), fetchRewardInfo()]);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [fetchTokenInfo, fetchRewardInfo]);

  if (loading) {
    return (
      <div className="flex w-full items-center justify-center rounded-[4px] bg-black-800 px-5 py-8 text-gray-200 shadow-[0px_4px_4px_0px_rgba(0,0,0,0.25)]">
        <div className="text-center">Loading...</div>
      </div>
    );
  }

  return (
    <div className="flex w-full flex-col items-center justify-between gap-8 rounded-[4px] bg-black-800 px-5 py-3 text-gray-200 shadow-[0px_4px_4px_0px_rgba(0,0,0,0.25)] md:flex-row">
      <div className="flex w-full flex-col items-center gap-5 divide-y divide-black-400 xs:w-auto xs:flex-row xs:gap-0 xs:divide-x xs:divide-y-0">
        <BalanceSection isUSD={isUSD} vanishBalance={vanishBalance} formatValue={formatValue} />
        <PositionsSection isUSD={isUSD} position={position} formatValue={formatValue} />
        <PNLSection isUSD={isUSD} pnl={pnl} pnlPercent={pnlPercent} formatValue={formatValue} />
      </div>
      <RewardsSection rewardInfo={rewardInfo} onClaimClick={handleClaimClick} />
    </div>
  );
});

export default PortfolioIntro;
