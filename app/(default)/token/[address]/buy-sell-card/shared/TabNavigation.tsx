import { OrderType, TabItem, TABS, TradeConfig, TradeType } from './types';

interface TabNavigationProps {
    activeTab: OrderType;
    onTabChange: (tab: OrderType) => void;
    config: TradeConfig;
}

export default function TabNavigation({ activeTab, onTabChange, config }: TabNavigationProps) {
    const activeColor = config.type === TradeType.BUY ? 'text-[#3DFF74]' : 'text-[#FF3A68]';
    const activeBorder = config.type === TradeType.BUY ? 'border-[#3DFF74]' : 'border-[#FF3A68]';

    return (
        <div className="relative">
            <div className="absolute bottom-0 h-px w-full bg-gray-200 dark:bg-gray-700/60" aria-hidden="true" />
            <div className="no-scrollbar relative flex flex-nowrap gap-6 overflow-x-scroll text-sm font-medium">
                {TABS.map((tab) => (
                    <div key={tab.id} onClick={() => onTabChange(tab.id)}>
                        <p
                            className={`block pb-1 cursor-pointer ${activeTab === tab.id
                                ? `border-b-2 ${activeBorder} ${activeColor}`
                                : 'text-black-100 hover:text-gray-200'
                                } whitespace-nowrap`}
                        >
                            {tab.label}
                        </p>
                    </div>
                ))}
            </div>
        </div>
    );
} 