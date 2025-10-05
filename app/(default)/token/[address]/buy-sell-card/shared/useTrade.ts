'use client';

import { useEffect, useState, useCallback, useMemo } from 'react';
import { toast } from 'react-toastify';
import { isSolanaAddress } from '@/components/utils/format';
import { useUser } from '@/providers/user-provider';
import { useTokenInfo } from '@/providers/tokenInfo-provider';
import buyTrade from '@/utils/wallet/buyTrade';
import sellTrade from '@/utils/wallet/sellTrade';
import { getBalance } from '@/utils/wallet/getBalance';
import { TradeType } from './types';

// Constants for validation
const VALIDATION_CONSTANTS = {
  MIN_SLIPPAGE: 1,
  MAX_SLIPPAGE: 10000,
  MAX_SELL_PERCENTAGE: 100,
  MIN_AMOUNT: 0,
  SOLANA_DECIMALS: 9,
  BPS_MULTIPLIER: 100
} as const;

// Error messages
const ERROR_MESSAGES = {
  INVALID_ADDRESS: 'Invalid Solana token address.',
  INVALID_SLIPPAGE: `Slippage must be greater than ${VALIDATION_CONSTANTS.MIN_SLIPPAGE} and less than or equal to ${VALIDATION_CONSTANTS.MAX_SLIPPAGE}.`,
  INVALID_SOL_AMOUNT: 'SOL amount must be a positive number.',
  INVALID_SELL_PERCENTAGE: 'Sell percentage must be a positive number.',
  INSUFFICIENT_BALANCE: 'SOL amount cannot exceed your current balance.',
  SELL_PERCENTAGE_TOO_HIGH: `Sell percentage cannot exceed ${VALIDATION_CONSTANTS.MAX_SELL_PERCENTAGE}%.`
} as const;

interface TradeValidationResult {
  isValid: boolean;
  error?: string;
}

interface UseTradeReturn {
  balance: number;
  setBalance: (balance: number) => void;
  amount: string;
  setAmount: (amount: string) => void;
  slippage: string;
  setSlippage: (slippage: string) => void;
  isEdit: boolean;
  setIsEdit: (isEdit: boolean) => void;
  isInstance: boolean;
  setIsInstance: (isInstance: boolean) => void;
  isVanish: boolean;
  isTrading: boolean;
  handleTrade: (providedAmount?: string) => Promise<void>;
  isAvailableTrade: (providedAmount?: string) => TradeValidationResult;
}

export function useTrade(tradeType: TradeType): UseTradeReturn {
  const { tokenAddress } = useTokenInfo();
  const { vanishBalance, walletAddress, isVanish, setVanishBalance } = useUser();

  const [amount, setAmount] = useState('');
  const [balance, setBalance] = useState(0);
  const [slippage, setSlippage] = useState('15');
  const [isEdit, setIsEdit] = useState(false);
  const [isInstance, setIsInstance] = useState(false);
  const [isTrading, setIsTrading] = useState(false);

  const isBuyType = useMemo(() => tradeType === TradeType.BUY, [tradeType]);

  const getVanishBalance = useCallback(async () => {
    try {
      if (isBuyType) {
        setBalance(vanishBalance);
      } else {
        const bal = await getBalance(walletAddress, tokenAddress, true);
        setBalance(bal);
      }
    } catch (error) {
      console.error('Failed to get balance:', error);
      setBalance(0);
    }
  }, [walletAddress, tokenAddress, isBuyType, vanishBalance]);

  const validateTrade = useCallback(
    (providedAmount?: string): TradeValidationResult => {
      // Validate token address
      if (!isSolanaAddress(tokenAddress)) {
        return { isValid: false, error: ERROR_MESSAGES.INVALID_ADDRESS };
      }

      // Validate slippage
      const slippageValue = parseFloat(slippage);
      if (
        isNaN(slippageValue) ||
        slippageValue <= VALIDATION_CONSTANTS.MIN_SLIPPAGE ||
        slippageValue > VALIDATION_CONSTANTS.MAX_SLIPPAGE
      ) {
        return { isValid: false, error: ERROR_MESSAGES.INVALID_SLIPPAGE };
      }

      // Validate amount
      const tradeAmount = providedAmount || amount;
      const amountValue = parseFloat(tradeAmount);
      if (isNaN(amountValue) || amountValue <= VALIDATION_CONSTANTS.MIN_AMOUNT) {
        return {
          isValid: false,
          error: isBuyType ? ERROR_MESSAGES.INVALID_SOL_AMOUNT : ERROR_MESSAGES.INVALID_SELL_PERCENTAGE
        };
      }

      // Validate buy-specific constraints
      if (isBuyType && amountValue > balance) {
        return { isValid: false, error: ERROR_MESSAGES.INSUFFICIENT_BALANCE };
      }

      // Validate sell-specific constraints
      if (!isBuyType && amountValue > VALIDATION_CONSTANTS.MAX_SELL_PERCENTAGE) {
        return { isValid: false, error: ERROR_MESSAGES.SELL_PERCENTAGE_TOO_HIGH };
      }

      return { isValid: true };
    },
    [tokenAddress, slippage, amount, balance, isBuyType]
  );

  const isAvailableTrade = useCallback(
    (providedAmount?: string): TradeValidationResult => {
      const validation = validateTrade(providedAmount);
      if (!validation.isValid && validation.error) {
        toast.error(validation.error);
      }
      return validation;
    },
    [validateTrade]
  );

  const handleTrade = useCallback(
    async (providedAmount?: string): Promise<void> => {
      if (isTrading) return; // Prevent multiple simultaneous trades

      const tradeAmount = providedAmount || amount;
      const validation = isAvailableTrade(providedAmount);
      if (!validation.isValid) {
        throw new Error(validation.error || 'Trade validation failed');
      }

      const slippageBps = Number(slippage) * VALIDATION_CONSTANTS.BPS_MULTIPLIER;

      try {
        setIsTrading(true);
        if (isBuyType) {
          const amountInLamports = Number(tradeAmount) * Number(10 ** VALIDATION_CONSTANTS.SOLANA_DECIMALS);
          const response = await buyTrade(tokenAddress, amountInLamports, slippageBps, isVanish);
          if (response && response.result === 'success') {
            setTimeout(async () => {
              const balance = await getBalance(walletAddress, '11111111111111111111111111111111', true);
              setBalance(balance);
              setVanishBalance(balance);
              toast.success(`Bought successfully for ${tradeAmount} SOL`);
              setIsTrading(false);
            }, 2000);
          } else {
            toast.error('Buy trade failed');
          }
        } else {
          const percentageBps = Number(tradeAmount) * VALIDATION_CONSTANTS.BPS_MULTIPLIER;
          const response = await sellTrade(tokenAddress, percentageBps, slippageBps, isVanish);
          if (response && response.result === 'success') {
            setTimeout(async () => {
              const balance1 = await getBalance(walletAddress, '11111111111111111111111111111111', true);
              setVanishBalance(balance1);
              const balance2 = await getBalance(walletAddress, tokenAddress, true);
              setBalance(balance2);
              toast.success(`Sold successfully for ${tradeAmount}%`);
              setIsTrading(false);
            }, 2000);
          } else {
            toast.error('Sell trade failed');
          }
        }
      } catch (error) {
        setIsTrading(false);
        console.error(`${isBuyType ? 'Buy' : 'Sell'} trade failed:`, error);
        throw error; // Re-throw for handling in the calling component
      }
    },
    [
      amount,
      slippage,
      tokenAddress,
      walletAddress,
      isVanish,
      isBuyType,
      isAvailableTrade,
      getBalance,
      setBalance,
      isTrading
    ]
  );

  useEffect(() => {
    getVanishBalance();
  }, [getVanishBalance]);

  return {
    balance,
    setBalance,
    amount,
    setAmount,
    slippage,
    setSlippage,
    isEdit,
    setIsEdit,
    isInstance,
    setIsInstance,
    isVanish,
    isTrading,
    handleTrade,
    isAvailableTrade
  };
}
