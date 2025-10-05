'use client';

import { useState } from 'react';
import { FiRefreshCw } from 'react-icons/fi';
import { toast } from 'react-toastify';
import { LAMPORTS_PER_SOL } from '@solana/web3.js';
import { generateKeyPairSigner, getTransactionDecoder, getTransactionEncoder, partiallySignTransaction } from '@solana/kit';
import { useWallet } from '@solana/wallet-adapter-react';
import { useConnection } from '@solana/wallet-adapter-react';
import axios from 'axios';
import InputAndCopy from '@/components/ui/inputAndCopy';
import { getQuote, getSwapTransaction } from './jupiter';
import { confirmAndCommitTransaction } from './confirmation';

const Sell = ({ coreApiUrl, isUrlValid }: { coreApiUrl: string; isUrlValid: boolean }) => {
    const { connection } = useConnection();
    const { publicKey, signMessage, sendTransaction } = useWallet();
    const [isSellLoading, setIsSellLoading] = useState(false);
    const [state, setState] = useState({
        amount: 100000,
        tokenAddress: 'Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB'
    });

    const handleInputChange = (field: string, value: string) => {
        setState((prev) => ({ ...prev, [field]: value }));
    };

    const signWithdrawMessage = async (
        source_token_address: string,
        target_token_address: string,
        amount: number,
        loan_additional_sol: number,
        timestamp: number
    ): Promise<string> => {
        if (!signMessage) {
            throw new Error('Wallet does not support message signing');
        }

        // Create the message to sign in the required format
        const message = `trade:${source_token_address}${target_token_address}${amount}${loan_additional_sol}${timestamp}`;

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

    const handleSell = async () => {
        if (!state.tokenAddress || !state.amount) {
            toast.error('Please enter a token address and amount');
            return;
        }

        if (!publicKey) {
            toast.error('Please connect your wallet');
            return;
        }

        if (!isUrlValid) {
            toast.error('Please enter a valid Core API URL');
            return;
        }

        setIsSellLoading(true);
        try {
            const timestamp = new Date(new Date().toISOString()).getTime();
            const userSignature = await signWithdrawMessage(
                state.tokenAddress,
                'So11111111111111111111111111111111111111112',
                state.amount,
                0.03 * LAMPORTS_PER_SOL,
                timestamp
            );
            const quote = await getQuote(state.tokenAddress, 'So11111111111111111111111111111111111111112', state.amount, 15);
            const oneTimeSigner = await generateKeyPairSigner();
            const swapTransaction = await getSwapTransaction(oneTimeSigner.address, quote);

            const tradeData = {
                core_api_url: coreApiUrl,
                user_address: publicKey.toBase58(),
                source_token_address: state.tokenAddress,
                target_token_address: '11111111111111111111111111111111',
                amount: state.amount,
                swap_transaction: swapTransaction,
                loan_additional_sol: 0.03 * LAMPORTS_PER_SOL,
                jito_tip_amount: 1000,
                split_repay: 1,
                prefer_non_jito: {},
                timestamp: timestamp,
                user_signature: userSignature
            };

            const response = await axios.post('/api/trade', tradeData, {
                headers: {
                    'Content-Type': 'application/json'
                }
            });

            if (response && response.data.success) {
                const { transaction, tx_id } = response.data.data;

                if (transaction) {
                    const binaryString = atob(transaction);
                    const transactionBytes = new Uint8Array(binaryString.length);
                    for (let i = 0; i < binaryString.length; i++) {
                        transactionBytes[i] = binaryString.charCodeAt(i);
                    }
                    const tx = getTransactionDecoder().decode(transactionBytes);
                    const signedTx = await partiallySignTransaction([oneTimeSigner.keyPair], tx);
                    const rawTx = getTransactionEncoder().encode(signedTx);
                    const signature = await connection.sendRawTransaction(Buffer.from(rawTx.buffer));

                    if (signature) {
                        toast.success('Sell order submitted successfully! Waiting for confirmation...');
                        await confirmAndCommitTransaction({
                            signature,
                            coreApiUrl,
                            operation: 'sell',
                            successMessage: 'Sell order committed successfully!'
                        });
                    }
                } else {
                    toast.success('Trade submitted successfully! Waiting for confirmation...');
                    console.log('Trade result:', tx_id);

                    // Wait for transaction confirmation if we have a signature
                    if (tx_id) {
                        await confirmAndCommitTransaction({
                            signature: tx_id,
                            coreApiUrl,
                            operation: 'sell',
                            successMessage: 'Sell order committed successfully!'
                        });
                    } else {
                        console.warn('No transaction signature received from trade response');
                        toast.warning('Trade submitted but no signature received for confirmation');
                    }
                }
            } else {
                toast.error(response.data.error || 'Sell operation failed');
            }
        } catch (error) {
            console.error('Sell error:', error);
            toast.error('Sell operation failed');
        } finally {
            setIsSellLoading(false);
        }
    };

    const isSellDisabled = !publicKey || !state.tokenAddress || !state.amount || isSellLoading || !isUrlValid;

    return (
        <section className="my-8 flex w-[480px] flex-col gap-4">
            {/* Wallet Address Display */}
            <div className="space-y-1">
                <label className="text-base font-bold text-gray-200" htmlFor="wallet-address">
                    User Wallet Address:
                </label>
                <InputAndCopy inputValue={publicKey?.toBase58() ?? ''} disabled={true} ariaLabel="Connected wallet address" />
            </div>

            {/* Token Address Input */}
            <div className="space-y-1">
                <label className="text-base font-bold text-gray-200" htmlFor="token-address-input">
                    Token Address:
                </label>
                <div className="flex w-full items-center gap-1 rounded-[4px] border border-black-400 bg-black-800 px-3 py-2 focus-within:border-black-100 hover:border-black-100">
                    <input
                        id="token-address-input"
                        type="text"
                        value={state.tokenAddress}
                        onChange={(e) => handleInputChange('tokenAddress', e.target.value)}
                        placeholder="Enter token contract address"
                        disabled={isSellLoading}
                        className="flex-1 border-none bg-transparent p-0 font-mono text-sm text-gray-200 placeholder:text-black-100 focus:outline-none focus:ring-0 disabled:opacity-50"
                        aria-describedby="token-address-help"
                    />
                </div>
                <p id="token-address-help" className="text-xs text-gray-400">
                    Enter the token contract address you want to sell
                </p>
            </div>

            {/* Amount Input */}
            <div className="space-y-1">
                <label className="text-base font-bold text-gray-200" htmlFor="amount-input">
                    Sell Amount:
                </label>
                <div className="flex w-full items-center gap-1 rounded-[4px] border border-black-400 bg-black-800 px-3 py-2 focus-within:border-black-100 hover:border-black-100">
                    <input
                        id="amount-input"
                        type="number"
                        value={state.amount}
                        onChange={(e) => handleInputChange('amount', e.target.value)}
                        placeholder="Enter amount to sell"
                        min="0"
                        step="any"
                        disabled={isSellLoading}
                        className="flex-1 border-none bg-transparent p-0 font-mono text-sm text-gray-200 placeholder:text-black-100 focus:outline-none focus:ring-0 disabled:opacity-50"
                        aria-describedby="amount-help"
                    />
                </div>
                <p id="amount-help" className="text-xs text-gray-400">
                    Enter the amount of tokens you want to sell
                </p>
            </div>

            {/* Sell Button */}
            <div className="flex w-full gap-2">
                <button
                    onClick={handleSell}
                    disabled={isSellDisabled}
                    type="button"
                    className={`btn flex flex-1 items-center justify-center gap-2 rounded-[4px] border border-[#FF3D3D] bg-[#FF3D3D] py-3 font-mono text-sm font-bold text-black-900 transition-all duration-200 ${isSellDisabled
                        ? 'cursor-not-allowed opacity-50'
                        : 'hover:border-[#FF3D3D] hover:bg-[#FF3D3D] active:scale-[0.98]'
                        }`}
                    aria-describedby="sell-button-help"
                >
                    {isSellLoading ? <FiRefreshCw className="animate-spin" color="#FFFFFF" size={16} /> : 'Sell Tokens'}
                </button>
            </div>

            {/* URL Validation Error */}
            {!isUrlValid && (
                <div className="flex items-center justify-center rounded-[4px] border border-red-500 bg-red-900/20 px-3 py-4">
                    <p className="text-red-400">Please enter a valid Core API URL (http:// or https://)</p>
                </div>
            )}

            {isSellDisabled && !isSellLoading && isUrlValid && (
                <p id="sell-button-help" className="text-center text-sm font-bold text-[#FF3A68]">
                    {!publicKey
                        ? 'Please connect your wallet'
                        : !state.tokenAddress
                            ? 'Please enter a token address'
                            : !state.amount
                                ? 'Please enter an amount'
                                : 'Please fix the errors above'}
                </p>
            )}
        </section>
    );
};

export default Sell;
