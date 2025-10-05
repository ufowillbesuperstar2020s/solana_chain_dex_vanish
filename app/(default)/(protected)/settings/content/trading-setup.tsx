'use client';

import { useState, useCallback, memo, useMemo, useEffect } from 'react';
import { SiSolana } from 'react-icons/si';
import { TAB, TradeSettingForm } from '@/components/shared/TradeSettings';
import { useSettings } from '@/providers/settings-provider';

// Constants
const PRESETS = ['p1', 'p2', 'p3'] as const;
const DECIMAL_REGEX = /^\d*\.?\d{0,4}$/;
type Preset = (typeof PRESETS)[number];

// Styles
const styles = {
  presetButton: {
    base: 'text-capitalize px-3 py-1 hover:cursor-pointer transition-colors',
    active: 'text-[#42FFFC]',
    inactive: 'text-gray-200 hover:text-gray-100'
  },
  amountButton: {
    container:
      'relative flex h-[30px] items-center justify-center gap-1 rounded-[4px] border border-black-400 text-xs transition-colors focus-within:border-black-100 hover:border-black-100',
    input: 'h-full w-[50px] border-none bg-transparent p-0 text-center text-xs text-gray-200 outline-none focus:ring-0',
    buyContainer: 'pl-2',
    sellContainer: 'pr-2',
    buyInput: 'pr-2',
    sellInput: 'pl-2'
  },
  tradingButtons: {
    buy: 'text-[#3DFF74]',
    sell: 'text-[#FF3A68]'
  }
} as const;

// Types
interface PresetButtonProps {
  preset: Preset;
  isActive: boolean;
  onClick: () => void;
}

interface AmountButtonProps {
  amount: number | string;
  isBuy: boolean;
  onChange: (value: string) => void;
  index: number;
}

interface TradingButtonsProps {
  title: string;
  amounts: number[];
  isBuy: boolean;
  onChange: (index: number, value: string) => void;
}

// Components
const PresetButton = memo(({ preset, isActive, onClick }: PresetButtonProps) => {
  const className = useMemo(
    () => `${styles.presetButton.base} ${isActive ? styles.presetButton.active : styles.presetButton.inactive}`,
    [isActive]
  );

  return (
    <button
      type="button"
      className={`uppercase ${className}`}
      onClick={onClick}
      aria-pressed={isActive}
      aria-label={`Select preset ${preset}`}
    >
      {preset}
    </button>
  );
});

const AmountButton = memo(({ amount, isBuy, onChange, index }: AmountButtonProps) => {
  const [editingValue, setEditingValue] = useState(amount.toString());

  // Update editing value when amount prop changes
  useEffect(() => {
    setEditingValue(amount.toString());
  }, [amount]);

  const containerClassName = useMemo(
    () =>
      `${styles.amountButton.container} ${isBuy ? styles.amountButton.buyContainer : styles.amountButton.sellContainer}`,
    [isBuy]
  );

  const inputClassName = useMemo(
    () => `${styles.amountButton.input} ${isBuy ? styles.amountButton.buyInput : styles.amountButton.sellInput}`,
    [isBuy]
  );

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const value = e.target.value;

      // Only allow numbers and decimal points up to 4 decimal places
      if (DECIMAL_REGEX.test(value) || value === '') {
        const numValue = Number(value);

        // For sell mode, enforce max of 100
        if (!isBuy && value !== '' && numValue > 100) {
          return;
        }

        setEditingValue(value);
      }
    },
    [isBuy]
  );

  const handleBlur = useCallback(() => {
    // Convert to number and update parent when input loses focus
    const numValue = Number(editingValue) || 0;
    onChange(numValue.toString());
  }, [editingValue, onChange]);

  const inputId = `${isBuy ? 'buy' : 'sell'}-amount-${index}`;
  const ariaLabel = `${isBuy ? 'Buy' : 'Sell'} amount ${index + 1}`;

  return (
    <div className={containerClassName}>
      {isBuy && <SiSolana className="text-gray-200" size={10} aria-hidden="true" />}
      <label htmlFor={inputId} className="sr-only">
        {ariaLabel}
      </label>
      <input
        id={inputId}
        type="text"
        inputMode="decimal"
        value={editingValue}
        onChange={handleChange}
        onBlur={handleBlur}
        className={inputClassName}
        placeholder="0"
        aria-label={ariaLabel}
      />
      {!isBuy && (
        <span className="text-gray-200" aria-hidden="true">
          %
        </span>
      )}
    </div>
  );
});

const TradingButtons = memo(({ title, amounts, isBuy, onChange }: TradingButtonsProps) => {
  const titleClassName = useMemo(
    () => `text-sm ${isBuy ? styles.tradingButtons.buy : styles.tradingButtons.sell}`,
    [isBuy]
  );

  return (
    <fieldset className="space-y-2">
      <legend className={titleClassName}>{title}</legend>
      <div className="flex gap-4" role="group" aria-label={title}>
        {amounts.map((amount, index) => (
          <AmountButton
            key={index}
            index={index}
            amount={amount}
            isBuy={isBuy}
            onChange={(value) => onChange(index, value)}
          />
        ))}
      </div>
    </fieldset>
  );
});

const PresetSelector = memo(
  ({ curPreset, onPresetChange }: { curPreset: string; onPresetChange: (preset: string) => void }) => (
    <div className="mt-3 flex items-center gap-2">
      <span className="text-xs">Preset</span>
      <div
        className="flex divide-x divide-black-400 rounded-[4px] border border-black-400 text-[11px]"
        role="group"
        aria-label="Trading presets"
      >
        {PRESETS.map((preset) => (
          <PresetButton
            key={preset}
            preset={preset}
            isActive={curPreset === preset}
            onClick={() => onPresetChange(preset)}
          />
        ))}
      </div>
    </div>
  )
);

export const TradingSetup = memo(() => {
  const { buyAmounts, setBuyAmounts, sellPercentages, setSellPercentages, curPreset, setCurPreset } = useSettings();

  const [activeTab, setActiveTab] = useState(TAB.BUY);

  const handleClickPreset = useCallback(
    (preset: string) => {
      setCurPreset(preset);
    },
    [setCurPreset]
  );

  const handleBuyAmountChange = useCallback(
    (index: number, value: string) => {
      const newAmounts = [...buyAmounts];
      const numValue = Number(value);

      // Ensure the value is valid and not negative
      if (!isNaN(numValue) && numValue >= 0) {
        newAmounts[index] = numValue;
        setBuyAmounts(newAmounts);
      }
    },
    [buyAmounts, setBuyAmounts]
  );

  const handleSellPercentageChange = useCallback(
    (index: number, value: string) => {
      const newPercentages = [...sellPercentages];
      const numValue = Number(value);

      // Ensure the value is valid, not negative, and doesn't exceed 100
      if (!isNaN(numValue) && numValue >= 0 && numValue <= 100) {
        newPercentages[index] = numValue;
        setSellPercentages(newPercentages);
      }
    },
    [sellPercentages, setSellPercentages]
  );

  return (
    <div className="text-gray-200">
      <header className="border-b border-black-400 pb-4">
        <h2 className="text-2xl font-bold">Trading Setup</h2>
      </header>

      <section className="mt-4">
        <h3 className="text-lg">Trading Presets</h3>
        <p className="text-sm text-black-100">
          Create up to 3 different presets to quickly switch settings while trading.
        </p>
      </section>

      <PresetSelector curPreset={curPreset} onPresetChange={handleClickPreset} />

      <section className="mt-2 space-y-2 rounded-[4px] border border-black-400 px-2 py-4">
        <header className="border-b border-black-400 pb-2">
          <h4 className="text-lg font-bold">{curPreset.toUpperCase()} Settings</h4>
        </header>
        <div className="w-fit space-y-2">
          <TradeSettingForm activeTab={activeTab} setActiveTab={setActiveTab} />
        </div>
      </section>

      <section className="mt-4 border-t border-black-400 pt-4">
        <header>
          <h3 className="text-lg">Insta Trade Button Amounts</h3>
          <p className="text-sm text-black-100">Customise Buy & Sell buttons</p>
        </header>
        <div className="mt-4 flex gap-8">
          <TradingButtons title="Buy Buttons" amounts={buyAmounts} isBuy={true} onChange={handleBuyAmountChange} />
          <TradingButtons
            title="Sell Buttons"
            amounts={sellPercentages}
            isBuy={false}
            onChange={handleSellPercentageChange}
          />
        </div>
      </section>
    </div>
  );
});
