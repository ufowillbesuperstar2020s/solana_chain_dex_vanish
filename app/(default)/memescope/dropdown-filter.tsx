'use client';

import { Fragment, useState, useCallback, memo } from 'react';
import { Popover, PopoverButton, PopoverPanel, Transition } from '@headlessui/react';
import { FaCheck } from 'react-icons/fa';
import Icons from '@/components/ui/icons';

export enum FilterKeys {
  MINT_AUTH_DISABLED = 'mint_auth_disabled',
  FREEZE_AUTH_DISABLED = 'freeze_auth_disabled',
  LP_BURNED = 'lp_burned',
  AT_LEAST_1_SOCIAL = 'at_least_1_social',
  IS_OG = 'is_og',
  DEXSCREENER_PAID = 'dexscreener_paid',
  SOCIALS = 'socials',
  EXCLUDE = 'exclude',
}

export interface DropdownFilterValues {
  // Boolean filters
  [FilterKeys.MINT_AUTH_DISABLED]?: boolean;
  [FilterKeys.FREEZE_AUTH_DISABLED]?: boolean;
  [FilterKeys.LP_BURNED]?: boolean;
  [FilterKeys.AT_LEAST_1_SOCIAL]?: boolean;
  [FilterKeys.IS_OG]?: boolean;
  [FilterKeys.DEXSCREENER_PAID]?: boolean;

  // Text filters
  [FilterKeys.SOCIALS]?: string;
  [FilterKeys.EXCLUDE]?: string;

  // Numeric filters
  min_market_cap?: number;
  max_market_cap?: number;
  min_volume_24h_usd?: number;
  max_volume_24h_usd?: number;
  min_liquidity?: number;
  max_liquidity?: number;
  min_recent_listing_time?: number;
  max_recent_listing_time?: number;
  min_holder?: number;
  max_holder?: number;
  min_trade_24h_count?: number;
  max_trade_24h_count?: number;
  min_buys?: number;
  max_buys?: number;
  min_sells?: number;
  max_sells?: number;
  min_bond_prog?: number;
  max_bond_prog?: number;
  min_top_10?: number;
  max_top_10?: number;
  min_dev_holding?: number;
  max_dev_holding?: number;
  min_bundle?: number;
  max_bundle?: number;
  min_matches?: number;
  max_matches?: number;
  min_key_follower?: number;
  max_key_follower?: number;
}

const CustomizedCheckBox = memo(
  ({ checked, setChecked }: { checked: boolean; setChecked: (value: boolean) => void }) => (
    <div className="relative h-4 w-4 hover:cursor-pointer" onClick={() => setChecked(!checked)}>
      <div className="absolute left-0 top-0 h-4 w-4 rounded-[4px] border border-gray-600 shadow-[0px_1px_2px_0px_rgba(3,7,18,0.02)] dark:border-black-400"></div>
      {checked && <FaCheck size={12} className="absolute left-0.5 top-0.5 text-[#42FFFC]" />}
    </div>
  ),
);

const TextInput = memo(
  ({
    value,
    onChange,
    placeholder,
  }: {
    value: string;
    onChange: (value: string) => void;
    placeholder: string;
  }) => (
    <input
      className="form-input w-full rounded-none border border-gray-600 !bg-black-800 py-1 outline-none dark:border-black-400"
      type="text"
      placeholder={placeholder}
      value={value}
      onChange={(e) => onChange(e.target.value)}
    />
  ),
);

const NumericInput = memo(
  ({
    value,
    onChange,
    placeholder,
    symbol,
  }: {
    value: number | undefined;
    onChange: (value: string) => void;
    placeholder: string;
    symbol?: string;
  }) => (
    <div className="flex w-[80px] items-center gap-1 border border-gray-600 bg-black-800 pl-2 text-sm text-gray-200 dark:border-black-400">
      {symbol === '$' && <span>{symbol}</span>}
      <input
        className={`${symbol ? 'w-[48px]' : 'w-full'} form-input rounded-none border-none !bg-black-800 px-0 py-1 outline-none`}
        type="number"
        placeholder={placeholder}
        value={value || ''}
        onChange={(e) => onChange(e.target.value)}
      />
      {symbol === '%' && <span>{symbol}</span>}
    </div>
  ),
);

// Main component
function DropDownFilter({ onApply }: { onApply: (filters: DropdownFilterValues) => void }) {
  const [filters, setFilters] = useState<DropdownFilterValues>({
    [FilterKeys.MINT_AUTH_DISABLED]: false,
    [FilterKeys.FREEZE_AUTH_DISABLED]: false,
    [FilterKeys.LP_BURNED]: false,
    [FilterKeys.AT_LEAST_1_SOCIAL]: false,
    [FilterKeys.IS_OG]: false,
    [FilterKeys.DEXSCREENER_PAID]: false,
  });

  const [activeFilter, setActiveFilter] = useState('new_pairs');

  const handleChange = useCallback((key: keyof DropdownFilterValues, value: string) => {
    setFilters((prev) => ({
      ...prev,
      [key]:
        key === FilterKeys.SOCIALS || key === FilterKeys.EXCLUDE
          ? value
          : value
            ? parseFloat(value)
            : undefined,
    }));
  }, []);

  const handleCheckbox = useCallback((key: keyof DropdownFilterValues) => {
    setFilters((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  }, []);

  const handleReset = useCallback(() => {
    setFilters({
      [FilterKeys.MINT_AUTH_DISABLED]: false,
      [FilterKeys.FREEZE_AUTH_DISABLED]: false,
      [FilterKeys.LP_BURNED]: false,
      [FilterKeys.AT_LEAST_1_SOCIAL]: false,
      [FilterKeys.IS_OG]: false,
      [FilterKeys.DEXSCREENER_PAID]: false,
    });
  }, []);

  const handleApply = useCallback(() => {
    onApply(filters);
  }, [filters, onApply]);

  const renderTextInputRow = useCallback(
    (label: string, key: keyof DropdownFilterValues) => (
      <li className="flex items-center justify-between px-3 py-1">
        <span className="ml-2 w-24 text-sm font-medium text-gray-200">{label}</span>
        <div>
          <TextInput
            value={(filters[key] as string) || ''}
            onChange={(value) => handleChange(key, value)}
            placeholder="Keyword1, Keyword2"
          />
        </div>
      </li>
    ),
    [filters, handleChange],
  );

  const renderNumericInputRow = useCallback(
    (
      label: string,
      minKey: keyof DropdownFilterValues,
      maxKey: keyof DropdownFilterValues,
      symbol: string = '',
    ) => (
      <li className="flex items-center justify-between px-3 py-1">
        <span className="ml-2 w-24 text-sm font-medium text-gray-200">{label}</span>
        <div className="flex items-center gap-1">
          <NumericInput
            value={filters[minKey] as number}
            onChange={(value) => handleChange(minKey, value)}
            placeholder="Min"
            symbol={symbol}
          />
          <NumericInput
            value={filters[maxKey] as number}
            onChange={(value) => handleChange(maxKey, value)}
            placeholder="Max"
            symbol={symbol}
          />
        </div>
      </li>
    ),
    [filters, handleChange],
  );

  const renderCheckbox = useCallback(
    (label: string, key: keyof DropdownFilterValues) => (
      <li className="px-3 py-1">
        <label className="flex items-center justify-between text-gray-200">
          <span className="ml-2 text-sm font-medium">{label}</span>
          <CustomizedCheckBox checked={!!filters[key]} setChecked={() => handleCheckbox(key)} />
        </label>
      </li>
    ),
    [filters, handleCheckbox],
  );

  return (
    <Popover className="relative">
      {({ open, close }) => (
        <div>
          <PopoverButton className="flex items-center gap-2 rounded-[4px] border border-gray-600 px-3 py-1 text-sm text-gray-200 hover:bg-black-800 dark:border-black-400">
            <svg
              className="h-4 w-4"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h8m-8 6h16" />
            </svg>
            <span>Filters</span>
          </PopoverButton>

          <Transition
            as={Fragment}
            show={open}
            enter="transition ease-out duration-200"
            enterFrom="opacity-0 translate-y-0"
            enterTo="opacity-100 translate-y-10"
            leave="transition ease-in duration-150"
            leaveFrom="opacity-100 translate-y-10"
            leaveTo="opacity-0 translate-y-0"
          >
            <PopoverPanel
              static
              className="absolute right-0 top-0 z-50 h-[600px] w-[450px] overflow-y-auto bg-black-800 pb-4 shadow-xl"
            >
              <div className="sticky top-0 z-10 flex items-center justify-between bg-black-800 px-4 py-3">
                <div className="flex items-center gap-2 text-sm font-semibold uppercase text-gray-200">
                  <svg
                    className="h-4 w-4"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h8m-8 6h16" />
                  </svg>
                  Filters
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={handleReset}
                    className="flex items-center gap-1 text-sm font-semibold text-gray-400 hover:text-gray-200"
                  >
                    <Icons icon="reset" size={16} className="text-gray-200" />
                    <span>Reset</span>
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
              <div className="relative mx-6">
                <div className="absolute bottom-0 h-px w-full bg-black-400" />
                <ul className="no-scrollbar relative flex flex-nowrap justify-between gap-2 overflow-x-scroll text-sm font-medium">
                  <li>
                    <button
                      onClick={() => setActiveFilter('new_pairs')}
                      className={`block whitespace-nowrap border-b-2 py-2 ${
                        activeFilter === 'new_pairs'
                          ? 'border-[#42FFFC] text-[#42FFFC]'
                          : 'border-transparent text-gray-200 hover:text-gray-600 dark:text-gray-400 dark:hover:text-gray-300'
                      }`}
                    >
                      New Pairs <span className="text-xs text-[#42FFFC]">(1)</span>
                    </button>
                  </li>
                  <li>
                    <button
                      onClick={() => setActiveFilter('about_to_graduate')}
                      className={`block whitespace-nowrap border-b-2 py-2 ${
                        activeFilter === 'about_to_graduate'
                          ? 'border-[#42FFFC] text-[#42FFFC]'
                          : 'border-transparent text-gray-200 hover:text-gray-600 dark:text-gray-400 dark:hover:text-gray-300'
                      }`}
                    >
                      About to Graduate <span className="text-xs text-[#42FFFC]">(5)</span>
                    </button>
                  </li>
                  <li>
                    <button
                      onClick={() => setActiveFilter('graduated')}
                      className={`block whitespace-nowrap border-b-2 py-2 ${
                        activeFilter === 'graduated'
                          ? 'border-[#42FFFC] text-[#42FFFC]'
                          : 'border-transparent text-gray-200 hover:text-gray-600 dark:text-gray-400 dark:hover:text-gray-300'
                      }`}
                    >
                      Graduated <span className="text-xs text-[#42FFFC]">(7)</span>
                    </button>
                  </li>
                </ul>
              </div>
              <ul className="px-3 pt-3">
                {renderCheckbox('Pump.fun', FilterKeys.MINT_AUTH_DISABLED)}
                {renderCheckbox('Moonshot Disabled', FilterKeys.FREEZE_AUTH_DISABLED)}
              </ul>
              <br />
              <ul className="px-3">
                {renderCheckbox('At Least 1 Social', FilterKeys.AT_LEAST_1_SOCIAL)}
                {renderTextInputRow('Symbol/Name', FilterKeys.SOCIALS)}
                {renderTextInputRow('Exclude', FilterKeys.EXCLUDE)}
              </ul>
              <br />
              <ul className="space-y-2 px-3">
                {renderNumericInputRow('Market Cap', 'min_market_cap', 'max_market_cap', '$')}
                {renderNumericInputRow('Volume', 'min_volume_24h_usd', 'max_volume_24h_usd', '$')}
                {renderNumericInputRow('Bond Prog.', 'min_bond_prog', 'max_bond_prog', '%')}
                {renderNumericInputRow(
                  'Age (Mins)',
                  'min_recent_listing_time',
                  'max_recent_listing_time',
                )}
                {renderNumericInputRow('Holders', 'min_holder', 'max_holder')}
                {renderNumericInputRow('Top 10', 'min_top_10', 'max_top_10', '%')}
                {renderNumericInputRow('Dev Holding', 'min_dev_holding', 'max_dev_holding', '%')}
                {renderNumericInputRow('Bundle', 'min_bundle', 'max_bundle', '%')}
                {renderNumericInputRow('Matches', 'min_matches', 'max_matches')}
                {renderCheckbox('Is the OG', FilterKeys.IS_OG)}
                {renderCheckbox('Dexscreener Paid', FilterKeys.DEXSCREENER_PAID)}
                {renderNumericInputRow('Key Follower', 'min_key_follower', 'max_key_follower')}
                {renderNumericInputRow('Txns', 'min_trade_24h_count', 'max_trade_24h_count')}
                {renderNumericInputRow('Buys', 'min_buys', 'max_buys')}
                {renderNumericInputRow('Sells', 'min_sells', 'max_sells')}
              </ul>
            </PopoverPanel>
          </Transition>
        </div>
      )}
    </Popover>
  );
}

export default memo(DropDownFilter);
