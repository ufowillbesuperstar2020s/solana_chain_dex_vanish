'use client';

import { useState, useCallback } from 'react';
import Withdraw from './withdraw';
import Deposit from './deposit';
import Buy from './buy';
import Sell from './sell';
import Balances from './balances';
import { VANISH_CORE_TEST_STEP } from '@/types/enum';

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

const TabContent = ({ activeTab, coreApiUrl, isUrlValid }: { activeTab: string; coreApiUrl: string; isUrlValid: boolean }) => {
    switch (activeTab) {
        case VANISH_CORE_TEST_STEP.BALANCES:
            return <Balances coreApiUrl={coreApiUrl} isUrlValid={isUrlValid} />;
        case VANISH_CORE_TEST_STEP.DEPOSIT:
            return <Deposit coreApiUrl={coreApiUrl} isUrlValid={isUrlValid} />;
        case VANISH_CORE_TEST_STEP.BUY:
            return <Buy coreApiUrl={coreApiUrl} isUrlValid={isUrlValid} />;
        case VANISH_CORE_TEST_STEP.SELL:
            return <Sell coreApiUrl={coreApiUrl} isUrlValid={isUrlValid} />;
        case VANISH_CORE_TEST_STEP.WITHDRAW:
            return <Withdraw coreApiUrl={coreApiUrl} isUrlValid={isUrlValid} />;
        default:
            return null;
    }
};

export default function VanishCoreTest() {
    const [activeTab, setActiveTab] = useState<string>(VANISH_CORE_TEST_STEP.BALANCES);
    const [coreApiUrl, setCoreApiUrl] = useState<string>('https://core-api-dev.vanish.trade');

    // URL validation function
    const isValidUrl = (url: string): boolean => {
        if (!url || url.trim() === '') return false;
        try {
            const urlObj = new URL(url);
            return urlObj.protocol === 'http:' || urlObj.protocol === 'https:';
        } catch {
            return false;
        }
    };

    const isUrlValid = isValidUrl(coreApiUrl);

    const handleTabChange = (tab: string) => {
        setActiveTab(tab);
    };

    return (
        <main className="bg-black flex flex-col items-center pt-12 font-[consolas]">
            <div className="flex w-full flex-col items-center">
                <h1 className="mb-6 text-center font-sans text-[32px] text-gray-200">Vanish Core Test</h1>

                <div className="space-y-1 w-[480px] pb-4">
                    <label className="text-base font-bold text-gray-200" htmlFor="amount-input">
                        Core API URL:
                    </label>
                    <div className={`flex w-full items-center gap-1 rounded-[4px] border px-3 py-2 focus-within:border-black-100 hover:border-black-100 ${isUrlValid ? 'border-black-400 bg-black-800' : 'border-red-500 bg-red-900/20'
                        }`}>
                        <input
                            type="text"
                            value={coreApiUrl}
                            onChange={(e) => setCoreApiUrl(e.target.value)}
                            placeholder="Enter core api url"
                            className={`flex-1 border-none bg-transparent p-0 font-mono text-sm placeholder:text-black-100 focus:outline-none focus:ring-0 disabled:opacity-50 ${isUrlValid ? 'text-gray-200' : 'text-red-400'
                                }`}
                        />
                    </div>
                    {!isUrlValid && (
                        <p className="text-xs text-red-400">Please enter a valid URL (http:// or https://)</p>
                    )}
                </div>

                {/* Tab Navigation */}
                <div className="flex justify-center">
                    <div className="relative flex w-fit justify-center gap-8">
                        <TabButton
                            label="Balances"
                            isActive={activeTab === VANISH_CORE_TEST_STEP.BALANCES}
                            onClick={() => handleTabChange(VANISH_CORE_TEST_STEP.BALANCES)}
                        />
                        <TabButton
                            label="Deposit"
                            isActive={activeTab === VANISH_CORE_TEST_STEP.DEPOSIT}
                            onClick={() => handleTabChange(VANISH_CORE_TEST_STEP.DEPOSIT)}
                        />
                        <TabButton
                            label="Buy"
                            isActive={activeTab === VANISH_CORE_TEST_STEP.BUY}
                            onClick={() => handleTabChange(VANISH_CORE_TEST_STEP.BUY)}
                        />
                        <TabButton
                            label="Sell"
                            isActive={activeTab === VANISH_CORE_TEST_STEP.SELL}
                            onClick={() => handleTabChange(VANISH_CORE_TEST_STEP.SELL)}
                        />
                        <TabButton
                            label="Withdraw"
                            isActive={activeTab === VANISH_CORE_TEST_STEP.WITHDRAW}
                            onClick={() => handleTabChange(VANISH_CORE_TEST_STEP.WITHDRAW)}
                        />
                        <div className="absolute bottom-0 h-[1px] w-full bg-gray-800" />
                    </div>
                </div>

                {/* Tab Content */}
                <TabContent activeTab={activeTab} coreApiUrl={coreApiUrl} isUrlValid={isUrlValid} />
            </div>
        </main>
    );
}
