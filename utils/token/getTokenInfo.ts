'use client';

import axios from 'axios';
import { TokenInfo, BirdeyeData, WalletBalanceData } from '@/types/api';

// Cache for token info to reduce API calls
const tokenInfoCache: Map<string, BirdeyeData | null> = new Map();

// Rate limiter utility
const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export async function getTokenInfo(tokenAddress: string): Promise<BirdeyeData | null> {
  try {
    // Fetch token metadata from the server-side API
    const response = await axios.get(`/api/birdeye/defi?endpoint=token-info&address=${tokenAddress}`);

    // Parse the response data
    const data = response.data;

    // Check if data and data.data are valid
    if (!data || !data.data) {
      throw new Error(`No valid data found for token address: ${tokenAddress}`);
    }

    // Extract the necessary token information
    const tokenInfo = data.data;
    return tokenInfo;
  } catch (error) {
    // Log the error for debugging
    console.log(`Error fetching token info for ${tokenAddress}:`, error);
    return null; // Return null if there is any error
  }
}

export async function processWalletBalances(walletBalanceData: WalletBalanceData | null): Promise<TokenInfo[]> {
  if (!walletBalanceData) return [];

  const BATCH_SIZE = 5; // Process 5 tokens at a time
  const RATE_LIMIT_DELAY = 500; // 500ms delay between batches

  try {
    // Filter tokens with positive balance and prepare for processing
    const tokensToProcess = Object.entries(walletBalanceData).filter(([_, balanceInfo]) => {
      const balance = Number(balanceInfo.balance);
      return !isNaN(balance) && balance > 0;
    });

    const processedTokens: TokenInfo[] = [];

    // Process tokens in batches
    for (let i = 0; i < tokensToProcess.length; i += BATCH_SIZE) {
      const batch = tokensToProcess.slice(i, i + BATCH_SIZE);

      const batchPromises = batch.map(async ([_, balanceInfo]) => {
        try {
          const { token_address, balance } = balanceInfo;

          // Check cache first
          let tokenInfo = tokenInfoCache.get(
            token_address === '11111111111111111111111111111111'
              ? 'So11111111111111111111111111111111111111112'
              : token_address
          );

          if (!tokenInfo) {
            tokenInfo = await getTokenInfo(
              token_address === '11111111111111111111111111111111'
                ? 'So11111111111111111111111111111111111111112'
                : token_address
            );

            if (tokenInfo) {
              tokenInfoCache.set(
                token_address === '11111111111111111111111111111111'
                  ? 'So11111111111111111111111111111111111111112'
                  : token_address,
                tokenInfo
              );
            }
          }

          // Skip if token info is missing or invalid
          if (!tokenInfo?.name || !tokenInfo?.symbol || !tokenInfo?.decimals || !tokenInfo?.logoURI) {
            console.warn(`Invalid or incomplete token info for address: ${token_address}`);
            return null;
          }

          const tokenBalance = Number(balance) / Math.pow(10, tokenInfo.decimals);

          // Skip if balance calculation resulted in NaN or Infinity
          if (!isFinite(tokenBalance)) {
            console.warn(`Invalid balance calculation for token: ${token_address}`);
            return null;
          }

          return {
            tokenName: tokenInfo.name,
            tokenSymbol: tokenInfo.symbol,
            tokenAddress: token_address,
            tokenLogo: tokenInfo.logoURI,
            tokenBalance: tokenBalance
          };
        } catch (error) {
          console.error(`Error processing token ${balanceInfo.token_address}:`, error);
          return null;
        }
      });

      const batchResults = await Promise.all(batchPromises);
      processedTokens.push(...batchResults.filter((result): result is TokenInfo => result !== null));

      // Apply rate limiting delay between batches
      if (i + BATCH_SIZE < tokensToProcess.length) {
        await delay(RATE_LIMIT_DELAY);
      }
    }

    return processedTokens;
  } catch (error) {
    console.error('Error processing wallet balances:', error);
    return [];
  }
}
