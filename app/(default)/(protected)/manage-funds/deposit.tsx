'use client';

import { ChangeEvent, useEffect, useState, useCallback, useMemo } from 'react';
import { FiRefreshCw } from 'react-icons/fi';
import { toast } from 'react-toastify';
import InputAndCopy from '@/components/ui/inputAndCopy';
import Icons from '@/components/ui/icons';
import { useUser } from '@/providers/user-provider';
import depositWallet from '@/utils/wallet/depositWallet';
import { getBalance } from '@/utils/wallet/getBalance';
import { getTokenInfo } from '@/utils/token/getTokenInfo';
import 'rsuite/dist/rsuite.css';

const Deposit = () => {
  const { walletBalance, walletAddress, refreshWallet } = useUser();
  const [isDepositLoading, setIsDepositLoading] = useState(false);
  const [isRefreshLoading, setIsRefreshLoading] = useState(false);
  const [state, setState] = useState({
    address: '',
    balance: 0,
    tokenAddress: ''
  });

  const fetchBalance = useCallback(async () => {
    try {
      const balance = await getBalance(walletAddress, '11111111111111111111111111111111', false);
      setState((prev) => ({ ...prev, balance }));
    } catch (error) {
      toast.error('Failed to fetch balance');
    }
  }, []);

  const handleRefresh = useCallback(async () => {
    setIsRefreshLoading(true);
    await fetchBalance();
    setIsRefreshLoading(false);
  }, [fetchBalance]);

  const handleDeposit = useCallback(async () => {
    if (!state.tokenAddress) return;

    setIsDepositLoading(true);
    try {
      const metadata = await getTokenInfo(state.tokenAddress);
      const balance = await getBalance(walletAddress, state.tokenAddress, false);
      const result = await depositWallet(state.tokenAddress === 'So11111111111111111111111111111111111111112' ? '11111111111111111111111111111111' : state.tokenAddress);

      if (result === 'success') {
        refreshWallet();
        toast.success(`Deposited successfully amount ${balance} ${metadata?.symbol || ''}`);
      } else {
        toast.error(`Deposit failed: ${result}`);
      }
    } catch (error: any) {
      const message = error?.response?.data?.message || 'An unexpected error occurred';
      toast.error(message);
    } finally {
      setIsDepositLoading(false);
    }
  }, [state.tokenAddress, refreshWallet]);

  const handleInputChange = useCallback(
    (field: keyof typeof state) => (e: ChangeEvent<HTMLInputElement>) => {
      setState((prev) => ({ ...prev, [field]: e.target.value }));
    },
    []
  );

  useEffect(() => {
    setState((prev) => ({
      ...prev,
      address: walletAddress,
      balance: walletBalance
    }));
  }, [walletAddress, walletBalance]);

  const isDepositDisabled = useMemo(
    () => !state.tokenAddress || isDepositLoading,
    [state.tokenAddress, isDepositLoading]
  );

  return (
    <section className="mt-8 flex w-[480px] flex-col gap-4">
      <div className="space-y-1">
        <div className="flex items-center justify-between">
          <p className="text-base font-bold text-gray-200">Deposit Wallet Address:</p>
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1 text-sm text-black-100">
              Current Balance: <Icons icon="gradientSol" size={18} />
              {state.balance.toFixed(3)}
            </div>
            <button
              onClick={handleRefresh}
              className={`transition-transform duration-300 ${isRefreshLoading ? 'animate-spin' : ''}`}
              disabled={isRefreshLoading}
              aria-label="Refresh balance"
            >
              <FiRefreshCw color="#42FFFC" />
            </button>
          </div>
        </div>
        <div className="flex gap-2">
          <InputAndCopy inputValue={state.address} disabled={true} ariaLabel="Deposit wallet address" />
        </div>
      </div>

      <div className="space-y-1">
        <p className="text-base font-bold text-gray-200">Deposited a token? Enter it's address to process it</p>
        <div className="flex w-full gap-2">
          <input
            type="text"
            className="form-input h-10 w-full rounded-[4px]"
            value={state.tokenAddress}
            onChange={handleInputChange('tokenAddress')}
            placeholder="Enter token address"
          />
          <button
            onClick={handleDeposit}
            disabled={isDepositDisabled}
            className="btn flex w-[120px] gap-2 rounded-[4px] border border-black-400 bg-black-800 font-mono text-sm text-gray-200 transition hover:border-black-100 active:scale-[1.1] disabled:opacity-50"
          >
            {isDepositLoading ? (
              <span className="animate-spin">
                <FiRefreshCw color="#42FFFC" />
              </span>
            ) : (
              'Deposit'
            )}
          </button>
        </div>
        <div className="mt-1 text-xs text-black-100">
          You must maintain a 0.001 SOL balance to process token deposits
        </div>
      </div>
    </section>
  );
};

export default Deposit;
