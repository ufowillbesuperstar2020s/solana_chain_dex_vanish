'use client';

import { useState } from 'react';
import Buy from './buy';
import Sell from './sell';
import TradeSettings from './trade-setting';
import { TokenInformation } from './token-information';
import { useUser } from '@/providers/user-provider';
import SettingsProvider from '@/providers/settings-provider';

export const TAB = {
  BUY: 'buy',
  SELL: 'sell'
};

export default function BuySellCard() {
  const { isVanish } = useUser();
  const [activeTab, setActiveTab] = useState(TAB.BUY);
  const [isEditing, setIsEditing] = useState(false);

  const handleTabClick = (tabName: string) => {
    setActiveTab(tabName);
  };

  return (
    <SettingsProvider>
      <div
        className={`custom-background-gradient-${activeTab === TAB.BUY ? '1' : '2'} w-[280px] h-full flex-none rounded-[4px] p-[2px] xl:col-span-3`}
        style={{
          boxShadow: isVanish ? '' : '-2px 2px 10px rgba(61, 255, 116, 0.5)'
        }}
      >
        <div className="flex h-full flex-col rounded-[4px] bg-black-800 shadow-sm">
          <div className="mt-2 grid grid-cols-2 px-4">
            <button
              className={`col-span-1 py-2 text-sm ${activeTab === TAB.BUY
                ? isVanish
                  ? 'rounded-[4px] border border-[#3DFF74] text-gray-200 shadow-[inset_0px_0px_10px_rgba(61,255,116,0.5)]'
                  : 'rounded-[4px] bg-[#3DFF74] text-black-900'
                : 'custom-border-image border-b border-t text-gray-200'
                }`}
              onClick={() => handleTabClick('buy')}
            >
              Buy
            </button>
            <button
              className={`col-span-1 py-2 text-sm ${activeTab === TAB.SELL
                ? isVanish
                  ? 'rounded-[4px] border border-[#FF3A68] text-gray-200 shadow-[inset_0px_0px_10px_rgba(255,58,104,0.5)]'
                  : 'rounded-[4px] bg-[#FF3A68] text-black-900'
                : 'custom-border-image border-b border-t text-gray-200'
                }`}
              onClick={() => handleTabClick('sell')}
            >
              Sell
            </button>
          </div>
          {/* Card content */}
          <div className="p-4 pt-2">
            {activeTab === TAB.BUY && <Buy />}
            {activeTab === TAB.SELL && <Sell />}
            <TradeSettings
              isEditing={isEditing}
              setIsEditing={setIsEditing}
              activeTab={activeTab}
              setActiveTab={setActiveTab}
            />
            <TokenInformation />
          </div>
        </div>
      </div>
    </SettingsProvider>
  );
}
