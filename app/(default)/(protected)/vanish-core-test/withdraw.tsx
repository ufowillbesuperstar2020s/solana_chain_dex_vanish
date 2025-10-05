'use client';

import { useState, useMemo, useRef } from 'react';
import { FiRefreshCw } from 'react-icons/fi';
import { toast } from 'react-toastify';
import { useConnection, useWallet } from '@solana/wallet-adapter-react';
import { PublicKey, LAMPORTS_PER_SOL, VersionedTransaction } from '@solana/web3.js';
import axios from 'axios';
import InputAndCopy from '@/components/ui/inputAndCopy';
import { confirmAndCommitTransaction } from './confirmation';
import 'rsuite/dist/rsuite.css';

// Constants
const CONFIG = {
  NATIVE_SOL_ADDRESSES: ['11111111111111111111111111111111', 'So11111111111111111111111111111111111111112'],
  DEFAULT_TOKEN_ADDRESS: 'Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB'
} as const;

// Types
interface ValidationError {
  field: string;
  message: string;
}

const Withdraw = ({ coreApiUrl, isUrlValid }: { coreApiUrl: string; isUrlValid: boolean }) => {
  const { connection } = useConnection();
  const { publicKey, signMessage, sendTransaction } = useWallet();

  // State
  const [amount, setAmount] = useState<number>(10000);
  const [tokenAddress, setTokenAddress] = useState<string>(
    CONFIG.NATIVE_SOL_ADDRESSES[0] || CONFIG.DEFAULT_TOKEN_ADDRESS
  );
  const [isWithdrawLoading, setIsWithdrawLoading] = useState<boolean>(false);

  // Refs for cleanup
  const abortControllerRef = useRef<AbortController | null>(null);

  // Memoized values
  const isNativeSOL = useMemo(() => CONFIG.NATIVE_SOL_ADDRESSES.includes(tokenAddress as any), [tokenAddress]);

  const tokenMint = useMemo(() => {
    try {
      return new PublicKey(tokenAddress);
    } catch {
      return null;
    }
  }, [tokenAddress]);

  // Validation
  const validateInputs = (): ValidationError[] => {
    const errors: ValidationError[] = [];

    if (!publicKey) {
      errors.push({ field: 'wallet', message: 'Please connect your wallet' });
    }

    if (!signMessage) {
      errors.push({ field: 'wallet', message: 'Wallet does not support message signing' });
    }

    if (!isUrlValid) {
      errors.push({ field: 'coreApiUrl', message: 'Please enter a valid Core API URL (http:// or https://)' });
    }

    if (!tokenAddress.trim()) {
      errors.push({ field: 'tokenAddress', message: 'Token address is required' });
    }

    if (!tokenMint) {
      errors.push({ field: 'tokenAddress', message: 'Invalid token address format' });
    }

    if (!amount || amount <= 0) {
      errors.push({ field: 'amount', message: 'Amount must be greater than 0' });
    }

    return errors;
  };

  // Message signing function
  const signWithdrawMessage = async (
    tokenAddress: string,
    amount: number,
    additionalSol: number,
    timestamp: number
  ): Promise<string> => {
    if (!signMessage) {
      throw new Error('Wallet does not support message signing');
    }

    // Create the message to sign in the required format
    const message = `withdraw:${tokenAddress}${amount}${additionalSol}${timestamp}`;

    try {
      // Convert message to Uint8Array for signing
      const messageBytes = new TextEncoder().encode(message);

      // Sign the message
      const signature = await signMessage(messageBytes);

      // Convert signature to base64 string using browser-compatible method
      const base64String = btoa(String.fromCharCode(...Array.from(signature)));
      return base64String;
    } catch (error) {
      console.error('Error signing message:', error);
      throw new Error('Failed to sign withdrawal message');
    }
  };

  // Main withdrawal handler
  const handleWithdraw = async () => {
    // Validate inputs
    const validationErrors = validateInputs();
    if (validationErrors.length > 0) {
      toast.error(validationErrors[0].message);
      return;
    }

    // Cancel any ongoing request
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    abortControllerRef.current = new AbortController();

    setIsWithdrawLoading(true);

    try {
      const timestamp = new Date(new Date().toISOString()).getTime();
      const additionalSol = isNativeSOL ? 0 : 0.003 * LAMPORTS_PER_SOL;
      const userSignature = await signWithdrawMessage(tokenAddress, amount, additionalSol, timestamp);

      const data = {
        core_api_url: coreApiUrl,
        user_address: publicKey?.toBase58(),
        token_address: tokenAddress,
        amount: amount,
        timestamp: timestamp,
        additional_sol: additionalSol,
        user_signature: userSignature
      };

      // Make API call to withdraw endpoint
      const response = await axios.post('/api/withdraw', data, {
        headers: {
          'Content-Type': 'application/json'
        }
      });

      if (response && response.data.success) {
        const { transaction, tx_id } = response.data.data;

        // Check if the response includes a transaction signature for confirmation
        if (transaction && tx_id) {
          // Convert base64 string to Uint8Array using browser-compatible method
          const binaryString = atob(transaction);
          const transactionBytes = new Uint8Array(binaryString.length);
          for (let i = 0; i < binaryString.length; i++) {
            transactionBytes[i] = binaryString.charCodeAt(i);
          }
          const tx = VersionedTransaction.deserialize(transactionBytes);
          const signature = await sendTransaction(tx, connection);

          if (signature) {
            toast.success('Withdrawal submitted successfully! Waiting for confirmation...');
            await confirmAndCommitTransaction({
              signature,
              coreApiUrl,
              operation: 'withdraw',
              successMessage: 'Withdrawal completed successfully!'
            });
          }
        } else {
          throw new Error(response.data.error || 'Withdrawal request failed');
        }
      } else {
        throw new Error(response.data.error || 'Withdrawal request failed');
      }
    } catch (error: any) {
      toast.error('Withdrawal failed: ' + (error.message || 'Unknown error'));
    } finally {
      setIsWithdrawLoading(false);
      abortControllerRef.current = null;
    }
  };

  // Input handlers with validation
  const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    const numValue = Number(value);

    // Allow empty string for clearing
    if (value === '') {
      setAmount(0);
      return;
    }

    // Validate positive numbers
    if (!isNaN(numValue) && numValue >= 0) {
      setAmount(numValue);
    }
  };

  const handleTokenAddressChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.trim();
    setTokenAddress(value);
  };

  // Computed values
  const isWithdrawDisabled = useMemo(() => {
    const errors = validateInputs();
    return errors.length > 0 || isWithdrawLoading;
  }, [validateInputs, isWithdrawLoading]);

  const displayTokenType = useMemo(() => (isNativeSOL ? 'SOL' : 'Token'), [isNativeSOL]);

  return (
    <section className="my-8 flex w-[480px] flex-col gap-4">
      {/* Wallet Address Display */}
      <div className="space-y-1">
        <label className="text-base font-bold text-gray-200" htmlFor="wallet-address">
          User Wallet Address:
        </label>
        <InputAndCopy
          inputValue={publicKey?.toBase58() ?? ''}
          disabled={true}
          ariaLabel="Withdrawal destination wallet address"
        />
      </div>

      {/* Amount Input */}
      <div className="space-y-1">
        <label className="text-base font-bold text-gray-200" htmlFor="amount-input">
          Withdrawal Amount ({displayTokenType}):
        </label>
        <div className="flex w-full items-center gap-1 rounded-[4px] border border-black-400 bg-black-800 px-3 py-2 focus-within:border-black-100 hover:border-black-100">
          <input
            id="amount-input"
            type="number"
            value={amount || ''}
            onChange={handleAmountChange}
            placeholder="Enter amount to withdraw"
            min="0"
            step="any"
            disabled={isWithdrawLoading}
            className="flex-1 border-none bg-transparent p-0 text-sm text-gray-200 placeholder:text-black-100 focus:outline-none focus:ring-0 disabled:opacity-50"
            aria-describedby="amount-help"
          />
        </div>
        <p id="amount-help" className="text-xs text-gray-400">
          {isNativeSOL ? 'Amount in lamports (1 SOL = 1,000,000,000 lamports)' : 'Amount in token base units'}
        </p>
      </div>

      {/* Token Address Input */}
      <div className="space-y-1">
        <label className="text-base font-bold text-gray-200" htmlFor="token-address">
          Token Address:
        </label>
        <div className="flex w-full gap-2">
          <input
            id="token-address"
            type="text"
            value={tokenAddress}
            onChange={handleTokenAddressChange}
            placeholder="Enter token mint address"
            disabled={isWithdrawLoading}
            className="form-input h-10 w-full rounded-[4px] disabled:opacity-50"
            aria-describedby="token-help"
          />
          <button
            onClick={handleWithdraw}
            disabled={isWithdrawDisabled}
            type="button"
            className={`btn flex w-[120px] items-center justify-center gap-2 rounded-[4px] border border-black-400 bg-black-800 font-mono text-sm text-gray-200 transition-all duration-200 ${isWithdrawDisabled
              ? 'cursor-not-allowed opacity-50'
              : 'hover:border-black-100 hover:bg-black-700 active:scale-[0.98]'
              }`}
            aria-describedby="withdraw-button-help"
          >
            {isWithdrawLoading ? <FiRefreshCw className="animate-spin" color="#42FFFC" size={16} /> : 'Withdraw'}
          </button>
        </div>
        <p id="token-help" className="text-xs text-gray-400">
          Use SOL address for native SOL or any SPL token mint address
        </p>
      </div>

      {/* URL Validation Error */}
      {!isUrlValid && (
        <div className="flex items-center justify-center rounded-[4px] border border-red-500 bg-red-900/20 px-3 py-4">
          <p className="text-red-400">Please enter a valid Core API URL (http:// or https://)</p>
        </div>
      )}

      {isWithdrawDisabled && !isWithdrawLoading && isUrlValid && (
        <p id="withdraw-button-help" className="text-center text-sm font-bold text-[#FF3A68]">
          {validateInputs()[0]?.message || 'Please fix the errors above'}
        </p>
      )}
    </section>
  );
};

export default Withdraw;
