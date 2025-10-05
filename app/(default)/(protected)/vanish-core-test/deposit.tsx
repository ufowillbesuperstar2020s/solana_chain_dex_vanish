'use client';

import { useState } from 'react';
import { FiRefreshCw } from 'react-icons/fi';
import { toast } from 'react-toastify';
import {
  createSolanaRpc,
  address,
  pipe,
  createTransactionMessage,
  setTransactionMessageFeePayerSigner,
  setTransactionMessageLifetimeUsingBlockhash,
  appendTransactionMessageInstruction,
  signAndSendTransactionMessageWithSigners,
} from '@solana/kit';
import { useWallet, useConnection } from '@solana/wallet-adapter-react';
import { useWalletAccountTransactionSendingSigner } from '@solana/react';
import {
  TOKEN_PROGRAM_ADDRESS,
  getTransferInstruction,
  findAssociatedTokenPda,
  getCreateAssociatedTokenIdempotentInstruction,
} from '@solana-program/token';
import { PublicKey, Transaction, SystemProgram, LAMPORTS_PER_SOL } from '@solana/web3.js';
import { useWallets } from '@wallet-standard/react';
import { encode as base58Encode } from 'bs58';
import axios from 'axios';
import InputAndCopy from '@/components/ui/inputAndCopy';
import 'rsuite/dist/rsuite.css';
import { confirmAndCommitTransaction } from './confirmation';

const Deposit = ({ coreApiUrl, isUrlValid }: { coreApiUrl: string; isUrlValid: boolean }) => {
  const wallets = useWallets();
  const { publicKey, sendTransaction } = useWallet();
  const { connection } = useConnection();

  // Safely get account and signer with proper checks
  const account = wallets?.[0]?.accounts?.[0];
  const signer = account ? useWalletAccountTransactionSendingSigner(account, 'solana:mainnet') : null;

  const [amount, setAmount] = useState(10000);
  const [tokenAddress, setTokenAddress] = useState('Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB');
  const [isLoading, setIsLoading] = useState(false);

  // Check if token is native SOL
  const isNativeSOL = tokenAddress === '11111111111111111111111111111111' ||
    tokenAddress === 'So11111111111111111111111111111111111111112';

  // Simple validation
  const getValidationError = (): string | null => {
    if (!publicKey) return 'Please connect your wallet';
    if (!isUrlValid) return 'Core API URL is invalid';
    if (!coreApiUrl.trim()) return 'Core API URL is required';
    if (!tokenAddress.trim()) return 'Token address is required';

    try {
      new PublicKey(tokenAddress);
    } catch {
      return 'Invalid token address format';
    }

    if (!amount || amount <= 0) return 'Amount must be greater than 0';
    if (!sendTransaction) return 'Wallet adapter not available';

    return null;
  };

  const getDepositAddress = async (): Promise<string> => {
    const response = await axios.get('/api/deposit-address', {
      params: { token_address: tokenAddress, core_api_url: coreApiUrl },
      headers: { 'Content-Type': 'application/json' }
    });

    if (!response.data.success || !response.data.address) {
      throw new Error(response.data.error || 'No deposit address returned from API');
    }

    return response.data.address;
  };

  const createSOLTransaction = async (depositAddress: string) => {
    const transaction = new Transaction().add(
      SystemProgram.transfer({
        fromPubkey: publicKey!,
        toPubkey: new PublicKey(depositAddress),
        lamports: amount
      })
    );

    const { blockhash, lastValidBlockHeight } = await connection.getLatestBlockhash('confirmed');
    transaction.recentBlockhash = blockhash;
    transaction.feePayer = publicKey!;

    const signature = await sendTransaction(transaction, connection, {
      skipPreflight: false,
      preflightCommitment: 'confirmed',
      maxRetries: 3
    });

    await connection.confirmTransaction({ signature, blockhash, lastValidBlockHeight }, 'confirmed');

    return signature;
  };

  const createTokenTransaction = async (depositAddress: string) => {
    if (!signer) {
      throw new Error('Wallet signer not available for token transactions');
    }

    const QUICKNODE_RPC = 'https://kaylyn-wl8f0a-fast-mainnet.helius-rpc.com';
    const rpc = createSolanaRpc(QUICKNODE_RPC);

    const [sourceTokenAccount] = await findAssociatedTokenPda({
      owner: address(publicKey!.toBase58()),
      mint: address(tokenAddress),
      tokenProgram: TOKEN_PROGRAM_ADDRESS,
    });

    const [destinationTokenAccount] = await findAssociatedTokenPda({
      owner: address(depositAddress),
      mint: address(tokenAddress),
      tokenProgram: TOKEN_PROGRAM_ADDRESS,
    });

    // Check source balance
    const sourceAccountData = await rpc.getTokenAccountBalance(sourceTokenAccount).send();
    if (Number(sourceAccountData.value.amount) < amount) {
      throw new Error(`Insufficient token balance. You have ${sourceAccountData.value.amount} tokens, need ${amount} tokens`);
    }

    // Check if destination account exists
    const needsDestinationAccount = await rpc.getAccountInfo(destinationTokenAccount).send()
      .then((res) => res.value === null)
      .catch(() => true);

    const { value: latestBlockhash } = await rpc.getLatestBlockhash().send();

    const transactionMessage = pipe(
      createTransactionMessage({ version: 0 }),
      (tx) => setTransactionMessageFeePayerSigner(signer, tx),
      (tx) => setTransactionMessageLifetimeUsingBlockhash(latestBlockhash, tx),
      (tx) => needsDestinationAccount
        ? appendTransactionMessageInstruction(
          getCreateAssociatedTokenIdempotentInstruction({
            payer: signer,
            ata: destinationTokenAccount,
            owner: address(depositAddress),
            mint: address(tokenAddress),
          }),
          tx
        )
        : tx,
      (tx) => appendTransactionMessageInstruction(
        getTransferInstruction({
          source: sourceTokenAccount,
          destination: destinationTokenAccount,
          authority: signer,
          amount: amount,
        }),
        tx
      )
    );

    const signature = await signAndSendTransactionMessageWithSigners(transactionMessage);
    return base58Encode(signature);
  };

  const handleDeposit = async () => {
    const validationError = getValidationError();
    if (validationError) {
      toast.error(validationError);
      return;
    }

    setIsLoading(true);

    try {
      // Get deposit address
      const depositAddress = await getDepositAddress();

      // Check balance and create transaction
      let signature: string;
      if (isNativeSOL) {
        const balance = await connection.getBalance(publicKey!);
        if (balance < amount) {
          throw new Error(`Insufficient SOL balance. You have ${balance / LAMPORTS_PER_SOL} SOL, need ${amount / LAMPORTS_PER_SOL} SOL`);
        }
        signature = await createSOLTransaction(depositAddress);
      } else {
        signature = await createTokenTransaction(depositAddress);
      }

      // Format success message
      const displayAmount = isNativeSOL
        ? `${amount / LAMPORTS_PER_SOL} SOL`
        : `${amount} tokens`;

      // Commit to core API
      await confirmAndCommitTransaction({
        signature,
        coreApiUrl,
        operation: 'deposit',
        successMessage: `Successfully deposited ${displayAmount}! Transaction: ${signature}`
      });
    } catch (error) {
      console.error('Deposit error:', error);
      const errorMessage = error instanceof Error ? error.message : 'Deposit failed';
      toast.error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const validationError = getValidationError();
  const isDisabled = !!validationError || isLoading;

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
          ariaLabel="Connected wallet address"
        />
      </div>

      {/* Amount Input */}
      <div className="space-y-1">
        <label className="text-base font-bold text-gray-200" htmlFor="amount-input">
          Deposit Amount ({isNativeSOL ? 'SOL' : 'Token'}):
        </label>
        <div className="flex w-full items-center gap-1 rounded-[4px] border border-black-400 bg-black-800 px-3 py-2 focus-within:border-black-100 hover:border-black-100">
          <input
            id="amount-input"
            type="number"
            value={amount || ''}
            onChange={(e) => setAmount(Number(e.target.value) || 0)}
            placeholder="Enter amount"
            min="0"
            step="any"
            disabled={isLoading}
            className="flex-1 border-none bg-transparent p-0 text-sm text-gray-200 placeholder:text-black-100 focus:outline-none focus:ring-0 disabled:opacity-50"
          />
        </div>
        <p className="text-xs text-gray-400">
          {isNativeSOL
            ? 'Amount in lamports (1 SOL = 1,000,000,000 lamports)'
            : 'Amount in token base units (1 token = 10^decimals)'
          }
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
            onChange={(e) => setTokenAddress(e.target.value.trim())}
            placeholder="Enter token mint address"
            disabled={isLoading}
            className="form-input h-10 w-full rounded-[4px] disabled:opacity-50"
          />
          <button
            onClick={handleDeposit}
            disabled={isDisabled}
            type="button"
            className={`btn flex w-[120px] items-center justify-center gap-2 rounded-[4px] border border-black-400 bg-black-800 font-mono text-sm text-gray-200 transition-all duration-200 ${isDisabled
              ? 'cursor-not-allowed opacity-50'
              : 'hover:border-black-100 hover:bg-black-700 active:scale-[0.98]'
              }`}
          >
            {isLoading ? (
              <FiRefreshCw className="animate-spin" color="#42FFFC" size={16} />
            ) : (
              'Deposit'
            )}
          </button>
        </div>
        <p className="text-xs text-gray-400">
          Use SOL address for native SOL or any SPL token mint address
        </p>
      </div>

      {isDisabled && !isLoading && validationError && (
        <p className="text-center text-sm font-bold text-[#FF3A68]">
          {validationError}
        </p>
      )}
    </section>
  );
};

export default Deposit;
