'use client';

import { useState } from 'react';
import Transactions from './transactions';
import Trades from './trades';
import Holders from './holders';
import BubbleMaps from './bubblemaps';
import MakerFilter from './maker-filter';
import Positions from './positions';
import { useTokenInfo } from '@/providers/tokenInfo-provider';
import { useUser } from '@/providers/user-provider';
import { formatLongNumber } from '@/utils';

enum ActivityTab {
  Transactions = 'Transactions',
  Trades = 'My Trades',
  Positions = 'Positions',
  Holders = 'Holders',
  BubbleMaps = 'BubbleMaps'
}

export default function Activity() {
  const { isAuth } = useUser();
  const { tokenMetadata, tokenAddress } = useTokenInfo();
  const [tab, setTab] = useState(ActivityTab.Transactions);
  const [isFilter, setIsFilter] = useState<boolean>(false);

  // Show different tabs based on authentication status
  const tabList = isAuth
    ? [ActivityTab.Transactions, ActivityTab.Positions, ActivityTab.Holders, ActivityTab.BubbleMaps, ActivityTab.Trades]
    : [ActivityTab.Transactions, ActivityTab.Holders, ActivityTab.BubbleMaps];

  // Reset to Transactions tab if current tab is not available when logged out
  const currentTab = tabList.includes(tab) ? tab : ActivityTab.Transactions;

  return (
    <div className="flex h-full flex-col bg-black-800 shadow-sm">
      {/* Tab Header - Fixed height */}
      <div className="flex-shrink-0 py-4">
        <div className="relative">
          <div className="absolute bottom-0 h-px w-full bg-black-400" />
          <ul className="flex items-center gap-0 overflow-x-auto text-sm font-medium md:gap-4">
            {tabList.map((item, index) => (
              <li key={index} onClick={() => setTab(item)}>
                <a
                  className={`block px-4 pb-3 ${currentTab === item ? 'border-b-2 border-[#42FFFC] font-bold text-[#42FFFC]' : 'text-black-100 hover:text-gray-200'} whitespace-nowrap`}
                  href="#0"
                >
                  {item}
                  {item == ActivityTab.Holders ? ` (${formatLongNumber(tokenMetadata?.birdeye?.holder || 0)})` : ''}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Content Area - Flexible height */}
      <div className="min-h-0 flex-1 pb-4">
        {currentTab === ActivityTab.Transactions && <Transactions />}
        {currentTab === ActivityTab.Positions && isAuth && <Positions />}
        {currentTab === ActivityTab.Holders && <Holders />}
        {currentTab === ActivityTab.BubbleMaps && <BubbleMaps />}
        {currentTab === ActivityTab.Trades && isAuth && <Trades />}
      </div>

      <MakerFilter isOpen={isFilter} setIsOpen={setIsFilter} />
    </div>
  );
}
