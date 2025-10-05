'use client';

import { useState } from 'react';
import PortfolioIntro from './portfolio-intro';
import PortfolioPosition from './current-position';
import RecentTransaction from './recent-transaction';
import PreviousPosition from './previous-position';
import PortfolioGrowth from './portfolio-growth';
import Icons from '@/components/ui/icons';

export default function Portfolio() {
  const [isUSD, setIsUsd] = useState<boolean>(false);

  return (
    <div className="flex flex-col gap-4 p-4 font-mono">
      <div className="flex items-center gap-4">
        <h1 className="text-2xl font-bold text-gray-200 md:text-3xl leading-none">Portfolio</h1>
        <button className="flex items-center gap-1 pt-2 text-black-100 hover:text-gray-200" onClick={() => setIsUsd(!isUSD)}>
          <Icons icon="arrowUpDown" size={12} />
          <span className="text-xs font-bold">
            {isUSD ? 'USD' : 'SOL'}
          </span>
        </button>
      </div>
      <div className="flex flex-col gap-2">
        <PortfolioIntro isUSD={isUSD} />

        <div className="divide-y divide-black-400 rounded-[4px] bg-black-800">
          <div className="divide-y xl:divide-y-0 grid grid-cols-1 xl:grid-cols-2 xl:divide-x divide-black-400">
            <PortfolioPosition />
            <PortfolioGrowth />
          </div>
          <div className="divide-y xl:divide-y-0 grid grid-cols-1 xl:grid-cols-3 xl:divide-x divide-black-400">
            <div className="xl:col-span-1">
              <RecentTransaction />
            </div>
            <div className="xl:col-span-2">
              <PreviousPosition />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
