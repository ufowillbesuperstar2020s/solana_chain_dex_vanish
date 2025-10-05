'use client';

import { createContext, useContext, useMemo, useState, useEffect, useCallback } from 'react';
import { IoPersonSharp } from 'react-icons/io5';
import { TbTargetArrow } from 'react-icons/tb';
import { AiFillSecurityScan } from 'react-icons/ai';
import { toast } from 'react-toastify';
import getSettings from '@/utils/settings/getSettings';

export const SETTINGS = {
  MYACCOUNT: 'myaccount',
  TRADINGSETUP: 'tradingsetup',
  SECURITY: 'security'
} as const;

type SettingsType = (typeof SETTINGS)[keyof typeof SETTINGS];

interface MenuItem {
  icon: JSX.Element;
  label: string;
  value: SettingsType;
}

export type FeeType = 'low' | 'medium' | 'high' | 'custom';

export interface FeeSettings {
  type: FeeType;
  value: number | null;
}

export interface TradeSettings {
  gas: FeeSettings;
  priority_fee: FeeSettings;
  slippage: number;
  anti_mev: boolean;
}

interface SettingsContextType {
  SETTINGS_MENULIST: MenuItem[];
  curMenu: SettingsType;
  setCurMenu: (menu: SettingsType) => void;
  buyAmounts: number[];
  setBuyAmounts: (amounts: number[]) => void;
  sellPercentages: number[];
  setSellPercentages: (percentages: number[]) => void;
  curPreset: string;
  setCurPreset: (preset: string) => void;
  buySettings: TradeSettings;
  setBuySettings: (settings: TradeSettings) => void;
  sellSettings: TradeSettings;
  setSellSettings: (settings: TradeSettings) => void;
  updateBuySettings: (updates: Partial<TradeSettings>) => void;
  updateSellSettings: (updates: Partial<TradeSettings>) => void;
  saveTradeSettings: () => Promise<void>;
}

const defaultTradeSettings: TradeSettings = {
  gas: { type: 'medium', value: null },
  priority_fee: { type: 'medium', value: null },
  slippage: 20,
  anti_mev: false
};

const defaultContext: SettingsContextType = {
  SETTINGS_MENULIST: [],
  curMenu: SETTINGS.MYACCOUNT,
  setCurMenu: () => { },
  buyAmounts: [],
  setBuyAmounts: () => { },
  sellPercentages: [],
  setSellPercentages: () => { },
  curPreset: 'p1',
  setCurPreset: () => { },
  buySettings: defaultTradeSettings,
  setBuySettings: () => { },
  sellSettings: defaultTradeSettings,
  setSellSettings: () => { },
  updateBuySettings: () => { },
  updateSellSettings: () => { },
  saveTradeSettings: async () => { }
};

const SettingsContext = createContext<SettingsContextType>(defaultContext);

export default function SettingsProvider({ children }: { children: React.ReactNode }) {
  const SETTINGS_MENULIST = useMemo<MenuItem[]>(
    () => [
      { icon: <IoPersonSharp />, label: 'My Account', value: SETTINGS.MYACCOUNT },
      { icon: <TbTargetArrow />, label: 'Trading Setup', value: SETTINGS.TRADINGSETUP },
      // { icon: <AiFillSecurityScan />, label: 'Security', value: SETTINGS.SECURITY }
    ],
    []
  );

  const [curMenu, setCurMenu] = useState<SettingsType>(SETTINGS.MYACCOUNT);
  const [buyAmounts, setBuyAmounts] = useState<number[]>([1, 2, 3, 4]);
  const [sellPercentages, setSellPercentages] = useState<number[]>([10, 25, 50, 100]);
  const [curPreset, setCurPreset] = useState('p1');
  const [buySettings, setBuySettings] = useState<TradeSettings>(defaultTradeSettings);
  const [sellSettings, setSellSettings] = useState<TradeSettings>(defaultTradeSettings);

  const updateBuySettings = useCallback((updates: Partial<TradeSettings>) => {
    setBuySettings(prev => ({ ...prev, ...updates }));
  }, []);

  const updateSellSettings = useCallback((updates: Partial<TradeSettings>) => {
    setSellSettings(prev => ({ ...prev, ...updates }));
  }, []);

  const saveTradeSettings = useCallback(async () => {
    try {
      const data = await getSettings();
      const userName = data?.user_name;

      if (!userName) {
        throw new Error('Please login to save settings');
      }

      const { setSettings } = await import('@/utils/settings/setSettings');
      const settingsData = {
        trading_setup: {
          buy_amounts: buyAmounts,
          sell_percentages: sellPercentages,
          preset: curPreset,
          buy_settings: buySettings,
          sell_settings: sellSettings
        }
      };

      await setSettings(userName, settingsData);
    } catch (error) {
      console.error('Error saving trade settings:', error);
      throw error; // Re-throw so calling component can handle the error
    }
  }, [buyAmounts, sellPercentages, curPreset, buySettings, sellSettings]);

  useEffect(() => {
    const loadSettings = async () => {
      try {
        const data = await getSettings();
        if (data?.settings) {
          const settings = JSON.parse(data.settings);
          if (settings.trading_setup) {
            setBuyAmounts(settings.trading_setup.buy_amounts ?? [1, 2, 3, 4]);
            setSellPercentages(settings.trading_setup.sell_percentages ?? [10, 25, 50, 100]);
            setCurPreset(settings.trading_setup.preset ?? 'p1');
            setBuySettings(settings.trading_setup.buy_settings ?? defaultTradeSettings);
            setSellSettings(settings.trading_setup.sell_settings ?? defaultTradeSettings);
          }
        }
      } catch (error) {
        console.error('Error loading settings:', error);
        toast.error('Failed to load settings');
      }
    };

    loadSettings();
  }, []);

  const value = useMemo(
    () => ({
      SETTINGS_MENULIST,
      curMenu,
      setCurMenu,
      buyAmounts,
      setBuyAmounts,
      sellPercentages,
      setSellPercentages,
      curPreset,
      setCurPreset,
      buySettings,
      setBuySettings,
      sellSettings,
      setSellSettings,
      updateBuySettings,
      updateSellSettings,
      saveTradeSettings
    }),
    [SETTINGS_MENULIST, curMenu, buyAmounts, sellPercentages, curPreset, buySettings, sellSettings, updateBuySettings, updateSellSettings, saveTradeSettings]
  );

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

export const useSettings = () => {
  const context = useContext(SettingsContext);
  if (context === undefined) {
    throw new Error('useSettings must be used within a SettingsProvider');
  }
  return context;
};
