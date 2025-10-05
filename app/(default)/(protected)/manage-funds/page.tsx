'use client';

import { useState, useCallback } from 'react';
import Withdraw from './withdraw';
import Deposit from './deposit';
import Transfer from './transfer';
import { FUNDSSTEP } from '@/types/enum';

type TabButtonProps = {
  label: string;
  isActive: boolean;
  onClick: () => void;
};

const TabButton = ({ label, isActive, onClick }: TabButtonProps) => (
  <button
    className={`pb-3 text-base transition-colors duration-200 ${isActive ? 'border-b-2 border-[#42FFFC] text-[#42FFFC]' : 'text-gray-200 hover:text-[#42FFFC]'
      }`}
    onClick={onClick}
    type="button"
  >
    {label}
  </button>
);

const TabContent = ({ activeTab }: { activeTab: string }) => {
  switch (activeTab) {
    case FUNDSSTEP.DEPOSIT:
      return <Deposit />;
    case FUNDSSTEP.WITHDRAW:
      return <Withdraw />;
    case FUNDSSTEP.TRANSFER:
      return <Transfer />;
    default:
      return null;
  }
};

export default function ManageFunds() {
  const [activeTab, setActiveTab] = useState<string>(FUNDSSTEP.DEPOSIT);

  const handleTabChange = useCallback((tab: string) => {
    setActiveTab(tab);
  }, []);

  return (
    <main className="bg-black flex flex-col items-center pt-12 font-[consolas]">
      <div className="flex w-full flex-col items-center">
        <h1 className="mb-6 text-center font-sans text-[32px] text-gray-200">Funds Management</h1>

        {/* Tab Navigation */}
        <div className="flex justify-center">
          <div className="relative flex w-fit justify-center gap-8">
            <TabButton
              label="Deposit"
              isActive={activeTab === FUNDSSTEP.DEPOSIT}
              onClick={() => handleTabChange(FUNDSSTEP.DEPOSIT)}
            />
            <TabButton
              label="Withdraw"
              isActive={activeTab === FUNDSSTEP.WITHDRAW}
              onClick={() => handleTabChange(FUNDSSTEP.WITHDRAW)}
            />
            <div className="absolute bottom-0 h-[1px] w-full bg-gray-800" />
          </div>
        </div>

        {/* Tab Content */}
        <TabContent activeTab={activeTab} />
      </div>
    </main>
  );
}
