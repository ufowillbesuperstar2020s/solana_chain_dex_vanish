'use client';

import { useState } from 'react';
import { useWallet } from '@solana/wallet-adapter-react';
import axios from 'axios';
import { formatLongNumber, truncateAddress } from '@/utils';
import InputAndCopy from '@/components/ui/inputAndCopy';

const Balances = ({ coreApiUrl, isUrlValid }: { coreApiUrl: string; isUrlValid: boolean }) => {
    const { publicKey, signMessage } = useWallet();
    const [tokenBalances, setTokenBalances] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // Message signing function
    const signWithdrawMessage = async (timestamp: number): Promise<string> => {
        if (!signMessage) {
            throw new Error('Wallet does not support message signing');
        }

        // Create the message to sign in the required format
        const message = `${timestamp}`;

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

    // Fetch balances function
    const fetchBalances = async () => {
        if (!publicKey || !signMessage || !isUrlValid) {
            setTokenBalances([]);
            return;
        }

        setIsLoading(true);
        setError(null);

        try {
            // Use single timestamp for consistency
            const timestamp = new Date(new Date().toISOString()).getTime();
            const signature = await signWithdrawMessage(timestamp);

            const response = await axios.post(
                '/api/balances',
                {
                    core_api_url: coreApiUrl,
                    user_address: publicKey.toBase58(),
                    timestamp,
                    signature
                },
                {
                    headers: {
                        'Content-Type': 'application/json'
                    }
                }
            );

            if (response.data && response.data.success) {
                // Ensure the data is an array before setting it
                const balancesData = response.data.data;
                if (Array.isArray(balancesData)) {
                    setTokenBalances(balancesData);
                } else {
                    console.warn('API returned non-array data:', balancesData);
                    setTokenBalances([]);
                }
            } else {
                setTokenBalances([]);
            }
        } catch (error) {
            console.error('Error fetching balances:', error);
            setError(error instanceof Error ? error.message : 'Failed to fetch balances');
            setTokenBalances([]);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <section className="mx-auto my-8 flex w-[480px] flex-col gap-4">
            {/* Wallet Address */}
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

            {/* Token Balances */}
            <div className="space-y-1">
                <div className="flex items-center justify-between">
                    <label className="text-base font-bold text-gray-200">Token Balances:</label>
                    {publicKey && signMessage && (
                        <button
                            onClick={fetchBalances}
                            disabled={isLoading || !isUrlValid}
                            className="rounded-[4px] border border-black-400 bg-black-800 px-3 py-1.5 text-xs font-medium text-gray-200 transition-all duration-200 hover:border-black-100 hover:bg-black-700 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            {isLoading ? 'Loading...' : 'Load'}
                        </button>
                    )}
                </div>

                {/* URL Validation Error */}
                {!isUrlValid && (
                    <div className="flex items-center justify-center rounded-[4px] border border-red-500 bg-red-900/20 px-3 py-4">
                        <p className="text-red-400">Please enter a valid Core API URL (http:// or https://)</p>
                    </div>
                )}

                {/* Loading State */}
                {isLoading && (
                    <div className="flex items-center justify-center rounded-[4px] border border-black-400 bg-black-800 px-3 py-4">
                        <p className="text-gray-200">Loading balances...</p>
                    </div>
                )}

                {/* No Wallet Connected */}
                {!publicKey && !isLoading && (
                    <div className="flex items-center justify-center rounded-[4px] border border-black-400 bg-black-800 px-3 py-4">
                        <p className="text-gray-200">Please connect your wallet to view balances</p>
                    </div>
                )}

                {/* Token List */}
                {!isLoading && !error && publicKey && (
                    <div className="space-y-2">
                        {tokenBalances.length === 0 ? (
                            <div className="flex items-center justify-center rounded-[4px] border border-black-400 bg-black-800 px-3 py-4">
                                <p className="text-gray-200">No token balances found</p>
                            </div>
                        ) : (
                            tokenBalances.map((token, idx) => (
                                <div
                                    key={idx}
                                    className="flex items-center justify-between rounded-[4px] border border-black-400 bg-black-800 px-3 py-2 transition-all duration-200 hover:border-black-100"
                                >
                                    <div className="flex items-center gap-3">
                                        <div>
                                            <p className="font-mono text-sm text-gray-200">Amount:</p>
                                            <p className="text-xs text-black-100">Token Address:</p>
                                        </div>
                                    </div>

                                    <div className="text-right">
                                        <p className="font-mono text-sm text-gray-200">
                                            {formatLongNumber(Number(token.balance), 'jsx')} (lamports)
                                        </p>
                                        <p className="font-mono text-xs text-black-100">{truncateAddress(token.token_address)}</p>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                )}
            </div>
        </section>
    );
};

export default Balances;
