'use client';

import React, {
  createContext,
  useContext,
  ReactNode,
  SetStateAction,
  Dispatch,
  useState,
  useMemo,
} from 'react';

import useAuth from '@/hooks/useAuth';
import useUserData from '@/hooks/useUserData';
import useBuySetting from '@/hooks/useBuySetting';
import useSellSetting from '@/hooks/useSellSetting';

interface TokenBalance {
  available: number;
  freeze: number;
}

interface BalancesMap {
  [tokenAddress: string]: TokenBalance;
}

interface UserContextType {
  isAuth: boolean;
  isLoading: boolean;
  authToken: string | null;
  isVanish: boolean;
  userName: string;
  referralId: string;
  setUserName: Dispatch<SetStateAction<string>>;
  setReferralId: Dispatch<SetStateAction<string>>;
  setIsVanish: Dispatch<SetStateAction<boolean>>;
  refreshAuth: () => Promise<any>;
  clearAuth: () => void;
  walletAddress: string;
  setWalletAddress: Dispatch<SetStateAction<string>>;
  vanishBalance: number;
  setVanishBalance: Dispatch<SetStateAction<number>>;
  walletBalance: number;
  setWalletBalance: Dispatch<SetStateAction<number>>;
  refreshWallet: () => Promise<any>;
  buySettings: any;
  sellSettings: any;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

export function UserProvider({ children }: { children: ReactNode }) {
  // Get auth state
  const { isAuth, authToken, isLoading: authLoading, refreshAuth, clearAuth } = useAuth();
  // Get user data (wallet info)
  const userData = useUserData(authToken || '');

  // Get user buy setting data
  const buySettings = useBuySetting();

  // Get user sell setting data
  const sellSettings = useSellSetting();

  const contextValue = useMemo(
    () => ({
      isAuth,
      authToken,
      refreshAuth,
      clearAuth,
      buySettings,
      sellSettings,
      ...userData,
      isLoading: authLoading || userData.isLoading,
    }),
    [isAuth, authToken, refreshAuth, clearAuth, buySettings, sellSettings, userData, authLoading],
  );

  return <UserContext.Provider value={contextValue}>{children}</UserContext.Provider>;
}

// Custom hook for using auth context
export function useUser() {
  const context = useContext(UserContext);

  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthContextProvider');
  }

  return context;
}
