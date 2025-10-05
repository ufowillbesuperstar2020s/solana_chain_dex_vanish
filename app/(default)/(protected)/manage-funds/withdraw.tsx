'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { toast } from 'react-toastify';
import ReactSlider from 'react-slider';
import { FiRefreshCw } from 'react-icons/fi';
import styled from 'styled-components';
import { CryptoDropdown } from './crypto-dropdown';
import { RadioButton } from '@/components/ui/radio-button';
import { useUser } from '@/providers/user-provider';
import { getBalances } from '@/utils/wallet/getBalance';
import withdrawWallet from '@/utils/wallet/withdrawWallet';
import { getTokenInfo, processWalletBalances } from '@/utils/token/getTokenInfo';
import { TokenInfo } from '@/types/api';

export enum DEPOSITTO {
  VANISH = 'Vanish',
  PUBLIC = 'Deposit Wallet'
}

// Constants
const SOLANA_NATIVE_TOKEN_ADDRESS = '11111111111111111111111111111111';

const Withdraw = () => {
  const { refreshWallet } = useUser();
  const [value, setValue] = useState(0);
  const [amount, setAmount] = useState('');
  const [address, setAddress] = useState<string>('');
  const [depositTo, setDepositTo] = useState<string>(DEPOSITTO.VANISH);
  const [selectedToken, setSelectedToken] = useState<TokenInfo | null>(null);
  const [holdingTokens, setHoldingTokens] = useState<TokenInfo[]>([]);
  const [isWithdrawLoading, setIsWithdrawLoading] = useState(false);
  const [isBalancesLoading, setIsBalancesLoading] = useState(false);
  const [balancesError, setBalancesError] = useState<string | null>(null);

  // Ref to store the abort controller for cleanup
  const abortControllerRef = useRef<AbortController | null>(null);

  const fetchBalances = useCallback(async () => {
    // Cancel previous request if it exists
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    // Create new abort controller for this request
    const abortController = new AbortController();
    abortControllerRef.current = abortController;

    setIsBalancesLoading(true);
    setBalancesError(null);

    try {
      const isVanishSelected = depositTo === DEPOSITTO.VANISH;

      // Check if request was cancelled
      if (abortController.signal.aborted) {
        return;
      }

      const balance = await getBalances(isVanishSelected);

      // Check if request was cancelled after first async operation
      if (abortController.signal.aborted) {
        return;
      }

      const tokens = await processWalletBalances(balance ?? null);

      // Check if request was cancelled after second async operation
      if (abortController.signal.aborted) {
        return;
      }

      // Process tokens based on deposit type
      if (isVanishSelected) {
        const solanaToken = tokens.find((token) => token.tokenAddress === SOLANA_NATIVE_TOKEN_ADDRESS);

        // Batch state updates together
        setHoldingTokens(tokens);
        setSelectedToken(solanaToken || null);
      } else {
        const filteredTokens = tokens.filter((token) => token.tokenAddress !== SOLANA_NATIVE_TOKEN_ADDRESS);

        // Batch state updates together
        setHoldingTokens(filteredTokens);
        setSelectedToken(filteredTokens[0] || null);
      }

      // Reset form values when tokens change
      setAmount('');
      setValue(0);

    } catch (error: any) {
      // Don't show error if request was aborted (component unmounted or new request started)
      if (!abortController.signal.aborted) {
        const errorMessage = error?.response?.data?.message || error?.message || 'Failed to fetch balances';
        setBalancesError(errorMessage);
        toast.error(errorMessage);

        // Reset state on error
        setHoldingTokens([]);
        setSelectedToken(null);
      }
    } finally {
      // Only update loading state if this request wasn't aborted
      if (!abortController.signal.aborted) {
        setIsBalancesLoading(false);
      }
    }
  }, [depositTo]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, []);

  useEffect(() => {
    fetchBalances();
  }, [fetchBalances]);

  const handleWithdraw = async () => {
    if (!selectedToken || !amount || !address) return;

    setIsWithdrawLoading(true);
    const metadata = await getTokenInfo(selectedToken?.tokenAddress ?? '');
    const withdrawalData = {
      token_address: selectedToken?.tokenAddress ?? '',
      amount: Math.round(Number(amount) * Math.pow(10, Number(metadata?.decimals ?? 9))),
      target_address: address,
      from_vanish: depositTo === DEPOSITTO.VANISH
    };

    try {
      const result = await withdrawWallet(withdrawalData);
      if (result === 'success') {
        toast.success(`Successfully withdrawn ${selectedToken.tokenName} ${amount}`);
        refreshWallet();
        fetchBalances();
      }
    } catch (error: any) {
      const message = error?.response?.data?.message || error?.message || 'An unexpected error occurred';
      toast.error(message);
    } finally {
      setIsWithdrawLoading(false);
    }
  };

  useEffect(() => {
    if (selectedToken?.tokenBalance && !isNaN(Number(amount))) {
      const percentage = (Number(amount) * 100) / Number(selectedToken.tokenBalance);
      if (!Number.isNaN(percentage)) setValue(percentage);
    }
  }, [amount, selectedToken?.tokenBalance]);

  const handleAmountChange = (inputValue: string) => {
    // Allow empty input
    if (!inputValue) {
      setAmount('');
      setValue(0);
      return;
    }

    // Only allow numbers and one decimal point
    if (!/^[0-9]*\.?[0-9]*$/.test(inputValue)) {
      return;
    }

    // Don't allow multiple decimal points
    if ((inputValue.match(/\./g) || []).length > 1) {
      return;
    }

    // Update the input value
    setAmount(inputValue);

    // Calculate percentage for slider if we have a token selected
    if (selectedToken?.tokenBalance) {
      const maxBalance = Number(selectedToken.tokenBalance);
      const newValue = Number(inputValue);

      if (!isNaN(newValue) && maxBalance > 0) {
        const percentage = Math.min((newValue * 100) / maxBalance, 100);
        setValue(percentage);
      }
    }
  };

  const handleSliderChange = (newValue: number) => {
    setValue(newValue);
    if (selectedToken?.tokenBalance) {
      const maxBalance = Number(selectedToken.tokenBalance);
      const newAmount = newValue === 0 ? '0' : ((maxBalance * newValue) / 100).toString();
      setAmount(newAmount);
    }
  };

  return (
    <div className="flex w-[480px] flex-col items-center gap-4 px-4 pb-8">
      <div className="mt-8 w-full space-y-1">
        <p className="text-base font-bold text-gray-200">Withdraw From:</p>
        <div className="flex gap-6">
          <RadioButton
            label={DEPOSITTO.VANISH}
            checked={depositTo === DEPOSITTO.VANISH}
            onChange={() => setDepositTo(DEPOSITTO.VANISH)}
          />
          <RadioButton
            label={DEPOSITTO.PUBLIC}
            checked={depositTo === DEPOSITTO.PUBLIC}
            onChange={() => setDepositTo(DEPOSITTO.PUBLIC)}
          />
        </div>
      </div>

      <div className="w-full space-y-1">
        <p className="font-consolas text-base font-bold text-gray-200">Select Currency to Withdraw:</p>

        {balancesError ? (
          <div className="flex items-center justify-between rounded-[4px] border border-[#FF3D3D] bg-[#FF3D3D]/20 p-3">
            <span className="text-sm text-[#FF3D3D]">{balancesError}</span>
            <button
              onClick={fetchBalances}
              className="text-xs text-[#42FFFC] underline hover:no-underline"
              type="button"
            >
              Retry
            </button>
          </div>
        ) : isBalancesLoading ? (
          <div className="flex h-10 w-full items-center justify-center rounded-[4px] border border-black-400 bg-black-800 px-3 py-2">
            <div className="flex items-center gap-3">
              <span className="animate-spin text-[#42FFFC]">
                <FiRefreshCw size={16} />
              </span>
              <span className="text-sm text-gray-200">Loading currencies...</span>
            </div>
          </div>
        ) : (
          <CryptoDropdown
            tokenList={holdingTokens}
            selectedToken={selectedToken}
            setSelectedToken={setSelectedToken}
          />
        )}
      </div>

      <div className="w-full space-y-1">
        <p className="font-consolas text-base font-bold text-gray-200">Withdrawal Address:</p>
        <input
          type="text"
          className="form-input h-10 w-full rounded-[4px]"
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          placeholder="Enter withdrawal address"
        />
      </div>

      <div className="flex w-full flex-col gap-1">
        <div className="flex items-center justify-between">
          <p className="text-base font-bold text-gray-200">Amount:</p>
          <button className="text-sm text-[#42FFFC] underline" onClick={() => handleSliderChange(100)} type="button">
            Max
          </button>
        </div>
        <div className="flex items-center gap-5">
          <div className="flex items-center gap-1 rounded-[4px] border border-black-400 bg-black-800 px-3 py-2 hover:border-black-100">
            <input
              className="w-[70px] border-none bg-transparent p-0 text-sm text-gray-200 placeholder:text-black-100 focus:outline-none focus:ring-0"
              value={amount}
              placeholder="0"
              onChange={(e) => handleAmountChange(e.target.value)}
              type="text"
              inputMode="decimal"
              autoComplete="off"
            />
            <span className="text-gray-200">{selectedToken?.tokenSymbol || 'SOL'}</span>
          </div>

          <StyledReactSlider className="relative mr-2 w-full">
            <ReactSlider
              min={0}
              max={100}
              className="horizontal-slider flex h-0.5 w-full items-center bg-black-400"
              thumbClassName="cursor-pointer"
              trackClassName="bg-[#42FFFC] rounded-full w-2 h-2 text-gray-200 cursor-pointer z-30"
              value={value}
              onChange={handleSliderChange}
            />
            {[...Array(5)].map((_, index) => (
              <div
                key={index}
                className="absolute z-10 h-2 w-2 cursor-pointer rounded-full bg-black-400 hover:bg-black-100"
                style={{ top: -3, left: `${index * 25}%` }}
                onClick={() => handleSliderChange(index * 25)}
              >
                <p className="mt-1.5 text-black-100" style={{ marginLeft: `-${index * 25}%` }}>
                  {index * 25}%
                </p>
              </div>
            ))}
          </StyledReactSlider>
        </div>
      </div>

      <button
        className="mt-4 flex h-9 w-32 items-center justify-center gap-2 rounded-[4px] border border-black-400 bg-black-800 font-mono text-sm text-gray-200 transition hover:border-black-100 active:scale-[1.1] disabled:opacity-50"
        onClick={handleWithdraw}
        disabled={!address || !amount || !selectedToken || isWithdrawLoading || isBalancesLoading || !!balancesError}
        type="button"
      >
        {isWithdrawLoading ? (
          <span className="animate-spin">
            <FiRefreshCw color="#42FFFC" />
          </span>
        ) : (
          'Withdraw'
        )}
      </button>
    </div>
  );
};

const StyledReactSlider = styled.div`
  .z-30-0 {
    display: none;
  }
`;

export default Withdraw;
