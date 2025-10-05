'use client';

import { Popover, PopoverButton, PopoverPanel, Transition } from '@headlessui/react';
import { Fragment, useState } from 'react';
import { FaCheck } from 'react-icons/fa';
import { Icons } from '@/components/ui/icons';

const DECIMAL_REGEX = /^\d*\.?\d{0,4}$/;

export interface DropdownFilterValues {
  mint_auth_disabled?: boolean;
  freeze_auth_disabled?: boolean;
  lp_burned?: boolean;
  min_market_cap?: string;
  max_market_cap?: string;
  min_volume_24h_usd?: string;
  max_volume_24h_usd?: string;
  min_holder?: string;
  max_holder?: string;
  min_liquidity?: string;
  max_liquidity?: string;
  min_trade_24h_count?: string;
  max_trade_24h_count?: string;
  min_buys?: string;
  max_buys?: string;
  min_sells?: string;
  max_sells?: string;
}

export default function DropDownFilter({ onApply }: { onApply: (filters: DropdownFilterValues) => void }) {
  const [filters, setFilters] = useState<DropdownFilterValues>({
    mint_auth_disabled: false,
    freeze_auth_disabled: false,
    lp_burned: false,
    min_market_cap: '',
    max_market_cap: '',
    min_volume_24h_usd: '',
    max_volume_24h_usd: '',
    min_holder: '',
    max_holder: '',
    min_liquidity: '',
    max_liquidity: '',
    min_trade_24h_count: '',
    max_trade_24h_count: '',
    min_buys: '',
    max_buys: '',
    min_sells: '',
    max_sells: ''
  });

  const handleChange = (key: keyof DropdownFilterValues, value: string) => {
    if (DECIMAL_REGEX.test(value) || value === '') {
      const numValue = Number(value);
      setFilters((prev) => ({
        ...prev,
        [key]: numValue
      }));
    }
  };

  const handleCheckbox = (key: keyof DropdownFilterValues) => {
    setFilters((prev) => ({
      ...prev,
      [key]: !prev[key]
    }));
  };

  const handleReset = () => {
    setFilters({
      mint_auth_disabled: false,
      freeze_auth_disabled: false,
      lp_burned: false,
      min_market_cap: '',
      max_market_cap: '',
      min_volume_24h_usd: '',
      max_volume_24h_usd: '',
      min_holder: '',
      max_holder: '',
      min_liquidity: '',
      max_liquidity: '',
      min_trade_24h_count: '',
      max_trade_24h_count: '',
      min_buys: '',
      max_buys: '',
      min_sells: '',
      max_sells: ''
    });
  };

  const handleApply = () => {
    onApply(filters);
  };

  const renderNumericInputRow = (
    label: string,
    minKey: keyof DropdownFilterValues,
    maxKey: keyof DropdownFilterValues,
    symbol: string = ''
  ) => (
    <li className="flex items-center justify-between px-3 py-1">
      <span className="ml-2 w-24 text-sm font-medium text-gray-200">{label}</span>
      <div className="flex items-center gap-1">
        <div className="flex w-[75px] items-center gap-1 rounded-[4px] border border-gray-600 bg-black-800 pl-2 text-sm text-gray-200 dark:border-black-400">
          {symbol && <span>{symbol}</span>}
          <input
            type="text"
            inputMode="decimal"
            placeholder="Min"
            value={filters[minKey] as string}
            onChange={(e) => handleChange(minKey, e.target.value)}
            className={`${symbol ? 'w-[52px]' : 'w-full'} form-input rounded-none border-none !bg-black-800 px-0 py-1 outline-none placeholder:!text-black-100`}
          />
        </div>
        <div className="flex w-[75px] items-center gap-1 rounded-[4px] border border-gray-600 bg-black-800 pl-2 text-sm text-gray-200 dark:border-black-400">
          {symbol && <span>{symbol}</span>}
          <input
            type="text"
            inputMode="decimal"
            placeholder="Max"
            value={filters[maxKey] as string}
            onChange={(e) => handleChange(maxKey, e.target.value)}
            className={`${symbol ? 'w-[52px]' : 'w-full'} form-input rounded-none border-none !bg-black-800 px-0 py-1 outline-none placeholder:!text-black-100`}
          />
        </div>
      </div>
    </li>
  );

  const renderCheckbox = (label: string, key: keyof DropdownFilterValues) => (
    <li className="px-3 py-1">
      <label className="flex items-center justify-between text-gray-200">
        <span className="ml-2 text-sm font-medium">{label}</span>
        <CustomizedCheckBox checked={filters[key] as boolean} setChecked={(value: boolean) => handleCheckbox(key)} />
      </label>
    </li>
  );

  return (
    <Popover className="relative">
      {({ open, close }) => (
        <div>
          <PopoverButton className="flex items-center gap-2 rounded-[4px] border border-black-400 bg-black-800 px-3 py-1 text-sm text-gray-200 ring-0 hover:border-black-100 active:scale-[1.1]">
            <Icons icon="menu" size={16} className="text-gray-200" />
            <span>Filters</span>
          </PopoverButton>

          <Transition
            as={Fragment}
            show={open}
            enter="transition ease-out duration-200"
            enterFrom="opacity-0 translate-x-10"
            enterTo="opacity-100 translate-x-0"
            leave="transition ease-in duration-150"
            leaveFrom="opacity-100 translate-x-0"
            leaveTo="opacity-0 translate-x-10"
          >
            <PopoverPanel
              static
              className="fixed right-0 top-[150px] z-50 w-[300px] border-l border-black-100 bg-black-900 text-gray-200 shadow-xl"
            >
              <div className="sticky top-0 z-10 flex items-center justify-between border-b border-gray-600 bg-black-900 px-4 py-2 dark:border-gray-200">
                <div className="flex items-center gap-2 text-sm font-semibold uppercase text-gray-200">
                  <Icons icon="menu" size={16} className="text-gray-200" />
                  Filters
                </div>
                <button onClick={close} className="text-xs text-gray-200">
                  ✕
                </button>
              </div>
              <div className="h-[calc(100vh-240px)] space-y-3 overflow-y-auto py-6">
                <ul className="space-y-1 px-3">
                  {renderCheckbox('Mint Auth Disabled', 'mint_auth_disabled')}
                  {renderCheckbox('Freeze Auth Disabled', 'freeze_auth_disabled')}
                  {renderCheckbox('LP Burned', 'lp_burned')}
                </ul>
                <ul className="space-y-1 px-3">
                  {renderNumericInputRow('Market Cap', 'min_market_cap', 'max_market_cap', '$')}
                  {renderNumericInputRow('Volume', 'min_volume_24h_usd', 'max_volume_24h_usd', '$')}
                  {renderNumericInputRow('Liquidity', 'min_liquidity', 'max_liquidity', '$')}
                  {renderNumericInputRow('Holders', 'min_holder', 'max_holder')}
                  <br />
                  {renderNumericInputRow('Txns', 'min_trade_24h_count', 'max_trade_24h_count')}
                  {renderNumericInputRow('Buys', 'min_buys', 'max_buys')}
                  {renderNumericInputRow('Sells', 'min_sells', 'max_sells')}
                </ul>
              </div>
              <div className="sticky bottom-0 border-t border-gray-700 bg-black-900 px-4 py-2">
                <div className="flex items-center justify-between">
                  <button onClick={handleReset} className="text-sm font-semibold text-gray-400 hover:text-gray-200">
                    ⟳ Reset
                  </button>
                  <button
                    className="rounded border border-gray-600 px-3 py-1 text-sm text-[#42FFFC] hover:bg-teal-800 dark:border-black-400"
                    onClick={() => {
                      handleApply();
                      close();
                    }}
                  >
                    Apply
                  </button>
                </div>
              </div>
            </PopoverPanel>
          </Transition>
        </div>
      )}
    </Popover>
  );
}

export function CustomizedCheckBox({ checked, setChecked }: { checked: boolean; setChecked: (e: boolean) => void }) {
  return (
    <div className="relative h-4 w-4 hover:cursor-pointer" onClick={() => setChecked(!checked)}>
      <div className="absolute left-0 top-0 h-4 w-4 rounded-[4px] border border-gray-600 shadow-[0px_1px_2px_0px_rgba(3,7,18,0.02)] dark:border-black-400"></div>
      {checked && <FaCheck size={12} className="absolute left-0.5 top-0.5 text-[#42FFFC]" />}
    </div>
  );
}
