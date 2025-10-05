'use client';

import { useState, useCallback, memo } from 'react';
import AmountInput from './AmountInput';
import PriceSwitch from './PriceSwitch';
import { useTrade } from './useTrade';
import DropDownMenu from '@/components/ui/dropdown-menu';
import VanishTradeButton from '@/components/ui/vanish-button';
import { TradeConfig } from './types';

interface DCAOrderProps {
    config: TradeConfig;
}

// Constants for dropdown options
const FREQUENCY_OPTIONS = ['1', '2', '5', '10'];
const TIME_UNIT_OPTIONS = ['Minutes', 'Hours', 'Days'];

const DCAOrder = memo(function DCAOrder({ config }: DCAOrderProps) {
    const [isMC, setIsMC] = useState(false);
    const [frqIndex, setFrqIndex] = useState(0);
    const [isFrqOpen, setIsFreqOpen] = useState(false);
    const [frqTimeIndex, setFrqTimeIndex] = useState(0);
    const [isFrqTimeOpen, setIsFrqTimeOpen] = useState(false);
    const [minPrice, setMinPrice] = useState('');
    const [maxPrice, setMaxPrice] = useState('');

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

    const handlePriceSwitchToggle = useCallback((value: boolean) => {
        setIsMC(value);
    }, []);

    const handleFrequencyToggle = useCallback(() => {
        setIsFreqOpen(prev => !prev);
    }, []);

    const handleFrequencyTimeToggle = useCallback(() => {
        setIsFrqTimeOpen(prev => !prev);
    }, []);

    const handleFrequencySelect = useCallback((index: number) => {
        setFrqIndex(index);
        setIsFreqOpen(false);
    }, []);

    const handleFrequencyTimeSelect = useCallback((index: number) => {
        setFrqTimeIndex(index);
        setIsFrqTimeOpen(false);
    }, []);

    const handleMinPriceChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value;
        if (/^\d*\.?\d{0,6}$/.test(value) || value === '') {
            setMinPrice(value);
        }
    }, []);

    const handleMaxPriceChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value;
        if (/^\d*\.?\d{0,6}$/.test(value) || value === '') {
            setMaxPrice(value);
        }
    }, []);

    const handleTradeClick = useCallback(async () => {
        if (!isAvailableTrade().isValid) return;

        await handleTrade();
    }, [handleTrade, isAvailableTrade]);

    const handleInstantTrade = useCallback(async (tradeAmount: string) => {
        if (!isAvailableTrade(tradeAmount).isValid) return;

        await handleTrade(tradeAmount);
    }, [handleTrade, isAvailableTrade]);

    return (
        <div className="relative mt-4 flex flex-col gap-3">
            <AmountInput
                amount={amount}
                setAmount={setAmount}
                maxBalance={balance}
                isEdit={isEdit}
                setIsEdit={setIsEdit}
                isInstance={isInstance}
                setIsInstance={setIsInstance}
                config={config}
                title="Total Amount"
                isInstantDisabled={true}
                isTrading={isTrading}
                handleTrade={handleTradeClick}
                handleInstantTrade={handleInstantTrade}
            />

            <div className="flex flex-col gap-2">
                <p className="text-xs text-gray-200">{config.frequencyLabel}</p>
                <div className="flex items-center gap-2">
                    <DropDownMenu
                        options={FREQUENCY_OPTIONS}
                        selectedIndex={frqIndex}
                        isOpen={isFrqOpen}
                        setIsOpen={setIsFreqOpen}
                        onToggle={handleFrequencyToggle}
                        onSelect={handleFrequencySelect}
                        className="w-full text-xs"
                        btnClassName="!p-2"
                    />
                    <DropDownMenu
                        options={TIME_UNIT_OPTIONS}
                        selectedIndex={frqTimeIndex}
                        isOpen={isFrqTimeOpen}
                        setIsOpen={setIsFrqTimeOpen}
                        onToggle={handleFrequencyTimeToggle}
                        onSelect={handleFrequencyTimeSelect}
                        className="!w-[120px] text-xs"
                        btnClassName="!p-2"
                    />
                </div>
            </div>

            <div className="flex flex-col gap-2">
                <div className="flex items-end justify-between text-gray-200">
                    <p className="text-xs">Price Range</p>
                    <PriceSwitch
                        isMC={isMC}
                        onToggle={handlePriceSwitchToggle}
                        id="dca-order-price-switch"
                    />
                </div>
                <div className="flex items-center gap-2">
                    <div className="relative">
                        <input
                            className="form-input w-full rounded-[4px] border-[1px] pr-8 text-xs"
                            type="text"
                            value={minPrice}
                            onChange={handleMinPriceChange}
                            placeholder="0.000000"
                            inputMode="decimal"
                            aria-label="Minimum price input"
                        />
                        <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-xs text-gray-200">
                            Min
                        </span>
                    </div>
                    <p className="text-xs text-gray-200">to</p>
                    <div className="relative">
                        <input
                            className="form-input w-full rounded-[4px] border-[1px] pr-8 text-xs"
                            type="text"
                            value={maxPrice}
                            onChange={handleMaxPriceChange}
                            placeholder="0.000000"
                            inputMode="decimal"
                            aria-label="Maximum price input"
                        />
                        <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-xs text-gray-200">
                            Max
                        </span>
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

export default DCAOrder; 