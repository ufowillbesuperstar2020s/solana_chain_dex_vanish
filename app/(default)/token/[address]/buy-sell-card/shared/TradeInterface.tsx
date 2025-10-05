'use client';

import { useState } from 'react';
import TabNavigation from './TabNavigation';
import MarketOrder from './MarketOrder';
import LimitOrder from './LimitOrder';
import DCAOrder from './DCAOrder';
import { OrderType, TradeConfig } from './types';

interface TradeInterfaceProps {
    config: TradeConfig;
}

export default function TradeInterface({ config }: TradeInterfaceProps) {
    const [activeOrderType, setActiveOrderType] = useState<OrderType>(OrderType.MARKET);

    const renderOrderComponent = () => {
        switch (activeOrderType) {
            case OrderType.MARKET:
                return <MarketOrder config={config} />;
            case OrderType.LIMIT:
                return <LimitOrder config={config} />;
            case OrderType.DCA:
                return <DCAOrder config={config} />;
            default:
                return null;
        }
    };

    return (
        <div className="flex flex-col">
            <TabNavigation
                activeTab={activeOrderType}
                onTabChange={setActiveOrderType}
                config={config}
            />
            {renderOrderComponent()}
        </div>
    );
} 