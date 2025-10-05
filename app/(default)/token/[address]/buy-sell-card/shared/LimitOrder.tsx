'use client';

import { useState, useCallback, memo } from 'react';
import AmountInput from './AmountInput';
import PriceSwitch from './PriceSwitch';
import { useTrade } from './useTrade';
import VanishTradeButton from '@/components/ui/vanish-button';
import { TradeConfig } from './types';

interface LimitOrderProps {
    config: TradeConfig;
}

const LimitOrder = memo(function LimitOrder({ config }: LimitOrderProps) {
    const [isMC, setIsMC] = useState(false);
    const [mcAmount, setMCAmount] = useState('');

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

    const handleMCAmountChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value;
        // Only allow positive numbers with up to 2 decimal places
        if (/^\d*\.?\d{0,2}$/.test(value) || value === '') {
            setMCAmount(value);
        }
    }, []);

    const handlePriceSwitchToggle = useCallback((value: boolean) => {
        setIsMC(value);
    }, []);

    const handleTradeClick = useCallback(async () => {
        if (!isAvailableTrade().isValid) return;

        await handleTrade();
    }, [handleTrade, isAvailableTrade]);

    const handleInstantTrade = useCallback(async (tradeAmount: string) => {
        if (!isAvailableTrade(tradeAmount).isValid) return;

        await handleTrade(tradeAmount);
    }, [handleTrade, isAvailableTrade]);

    const titleText = config.type === 'buy' ? 'Limit Buy Amount' : 'Sell Limit Amount';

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
                title={titleText}
                isInstantDisabled={true}
                isTrading={isTrading}
                handleTrade={handleTradeClick}
                handleInstantTrade={handleInstantTrade}
            />

            <div className="flex flex-col gap-2">
                <div className="flex items-end justify-between text-gray-200">
                    <div className="text-xs">Market Cap</div>
                    <PriceSwitch
                        isMC={isMC}
                        onToggle={handlePriceSwitchToggle}
                        id="limit-order-price-switch"
                    />
                </div>
                <div className="relative">
                    <input
                        type="text"
                        value={mcAmount}
                        onChange={handleMCAmountChange}
                        className="form-input w-full rounded-[4px] border-[1px] pl-8 text-xs"
                        placeholder="0.00"
                        inputMode="decimal"
                        aria-label="Market cap amount input"
                    />
                    <div className="pointer-events-none absolute inset-0 left-3 flex items-center">
                        <span className="text-sm font-medium text-black-100">$</span>
                    </div>
                </div>
            </div>

            {!isInstance && (
                <div className="flex justify-center pt-2">
                    <VanishTradeButton
                        className={config.primaryColor}
                        silenceClassName={`rounded-[4px] ${config.borderColor} ${config.shadowColor}`}
                        onClick={handleTradeClick}
                        text={isTrading ? 'Trading...' : 'Coming Soon'}
                    />
                </div>
            )}
        </div>
    );
});

export default LimitOrder; 