'use client';

import { useCallback, memo } from 'react';
import AmountInput from './AmountInput';
import { useTrade } from './useTrade';
import VanishTradeButton from '@/components/ui/vanish-button';
import { TradeConfig } from './types';

interface MarketOrderProps {
    config: TradeConfig;
}

const MarketOrder = memo(function MarketOrder({ config }: MarketOrderProps) {
    const {
        balance,
        amount,
        setAmount,
        isEdit,
        setIsEdit,
        isInstance,
        setIsInstance,
        isVanish,
        isTrading,
        handleTrade,
        isAvailableTrade
    } = useTrade(config.type);

    const handleTradeClick = useCallback(async () => {
        if (isTrading || !isAvailableTrade().isValid) return;

        await handleTrade();
    }, [handleTrade, isAvailableTrade, isTrading]);

    const handleInstantTrade = useCallback(async (tradeAmount: string) => {
        if (isTrading || !isAvailableTrade(tradeAmount).isValid) return;

        await handleTrade(tradeAmount);
    }, [handleTrade, isAvailableTrade, isTrading]);

    return (
        <div className="relative mt-4 flex flex-col gap-2">
            <AmountInput
                amount={amount}
                setAmount={setAmount}
                maxBalance={balance}
                isEdit={isEdit}
                setIsEdit={setIsEdit}
                isInstance={isInstance}
                setIsInstance={setIsInstance}
                config={config}
                isTrading={isTrading}
                handleTrade={handleTradeClick}
                handleInstantTrade={handleInstantTrade}
            />

            {!isInstance && (
                <div className="flex justify-center pt-2">
                    <VanishTradeButton
                        className={`${config.primaryColor} ${isTrading ? 'opacity-50 cursor-not-allowed' : ''}`}
                        silenceClassName={`rounded-[4px] ${config.borderColor} ${config.shadowColor}`}
                        onClick={handleTradeClick}
                        text={isTrading ? 'Trading...' : (isVanish ? 'Execute in Silence' : 'Execute')}
                    />
                </div>
            )}
        </div>
    );
});

export default MarketOrder; 