import { useState, useEffect, useCallback, useRef } from 'react';
import getAddress from '@/utils/wallet/getAddress';
import getSettings from '@/utils/settings/getSettings';
import { getBalance, getBalances } from '@/utils/wallet/getBalance';

export default function useUserData(authToken: string) {
  const [isVanish, setIsVanish] = useState(true);
  const [userName, setUserName] = useState<string>('');
  const [referralId, setReferralId] = useState<string>('');
  const [walletAddress, setWalletAddress] = useState<string>('');
  const [vanishBalance, setVanishBalance] = useState<number>(0);
  const [walletBalance, setWalletBalance] = useState<number>(0);
  const [isLoading, setIsLoading] = useState(true);

  const mounted = useRef(true);
  const refreshInProgress = useRef(false);

  const refreshWallet = useCallback(async () => {
    if (!authToken || refreshInProgress.current || !mounted.current) {
      return;
    }

    try {
      refreshInProgress.current = true;
      setIsLoading(true);

      const address = await getAddress();
      if (!mounted.current) return;

      if (!address) {
        setIsLoading(false);
        return;
      }

      const [vanishBalance, walletBalance, balances, settings] = await Promise.all([
        getBalance(address, '11111111111111111111111111111111', true),
        getBalance(address, '11111111111111111111111111111111', false),
        getBalances(isVanish),
        getSettings()
      ]);

      if (!mounted.current) return;

      setWalletAddress(address);
      setVanishBalance(vanishBalance || 0);
      setWalletBalance(walletBalance || 0);

      if (settings?.user_name) {
        setUserName(settings.user_name);
        setReferralId(settings.referral_id || '');
      }
    } catch (error) {
      console.error('Error refreshing wallet:', error);
      if (mounted.current) {
        // Reset states on error to prevent stale data
        setWalletAddress('');
        setVanishBalance(0);
        setWalletBalance(0);
        setUserName('');
        setReferralId('');
      }
    } finally {
      refreshInProgress.current = false;
      if (mounted.current) {
        setIsLoading(false);
      }
    }
  }, [authToken, isVanish]);

  // Reset data when auth token is removed
  useEffect(() => {
    if (!authToken && mounted.current) {
      setWalletAddress('');
      setVanishBalance(0);
      setWalletBalance(0);
      setUserName('');
      setReferralId('');
      setIsLoading(false);
      refreshInProgress.current = false;
    }
  }, [authToken]);

  useEffect(() => {
    mounted.current = true;

    if (authToken) {
      const timeoutId = setTimeout(() => {
        refreshWallet();
      }, 100); // Small delay to prevent rapid successive calls

      return () => {
        clearTimeout(timeoutId);
      };
    }

    return () => {
      mounted.current = false;
    };
  }, [authToken, refreshWallet]);

  // Separate effect for isVanish changes to avoid unnecessary refreshes
  useEffect(() => {
    if (authToken && mounted.current && !refreshInProgress.current) {
      const timeoutId = setTimeout(() => {
        refreshWallet();
      }, 100);

      return () => clearTimeout(timeoutId);
    }
  }, [isVanish, authToken, refreshWallet]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      mounted.current = false;
      refreshInProgress.current = false;
    };
  }, []);

  return {
    isVanish,
    userName,
    referralId,
    setUserName,
    setReferralId,
    setIsVanish,
    isLoading,
    walletAddress,
    setWalletAddress,
    vanishBalance,
    setVanishBalance,
    walletBalance,
    setWalletBalance,
    refreshWallet
  };
}
