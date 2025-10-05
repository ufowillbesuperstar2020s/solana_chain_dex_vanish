import '../auth/axiosConfig';
import axios from 'axios';
import { PublicKey } from '@solana/web3.js';
import { address, createSolanaRpc } from '@solana/kit';
import { getAssociatedTokenAddressSync } from '@solana/spl-token';
import { getTokenInfo } from '../token/getTokenInfo';
import { WalletBalanceData } from '@/types/api';

// Constants
const SOL_DECIMALS = 9;
const NATIVE_SOL_ADDRESS = '11111111111111111111111111111111';
const RPC_URL = 'https://kaylyn-wl8f0a-fast-mainnet.helius-rpc.com';
const API_BASE_URL = 'https://api.vanish.trade/v3';

interface BalanceResponse {
  token_address: string;
  balance: number;
}

/**
 * Get the balance of a specific token for a wallet address
 * @param walletAddress - The wallet address to check balance for
 * @param tokenAddress - The token address to check balance for
 * @param isVanish - Whether to check Vanish or public wallet balance
 * @returns The token balance as a number, normalized by token decimals
 */
export async function getBalance(walletAddress: string, tokenAddress: string, isVanish: boolean): Promise<number> {
  if (!walletAddress || !tokenAddress) {
    console.warn('getBalance called with invalid parameters', { walletAddress, tokenAddress });
    return 0;
  }

  try {
    const rpc = createSolanaRpc(RPC_URL);

    if (isVanish) {
      return await getVanishBalance(tokenAddress);
    } else {
      return await getPublicBalance(walletAddress, tokenAddress, rpc);
    }
  } catch (error) {
    console.error('Error in getBalance:', error);
    return 0;
  }
}

/**
 * Get balance for Vanish wallet
 */
async function getVanishBalance(tokenAddress: string): Promise<number> {
  try {
    const { data } = await axios.get<BalanceResponse[]>(`${API_BASE_URL}/account/balances?is_vanish=true`, {
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json'
      }
    });

    const tokenInfo = await getTokenInfo(
      tokenAddress === '11111111111111111111111111111111' ? 'So11111111111111111111111111111111111111112' : tokenAddress
    );

    const balance = data.find((b) => b.token_address === tokenAddress);
    if (!balance) return 0;

    return balance.balance / Math.pow(10, tokenInfo?.decimals ?? SOL_DECIMALS);
  } catch (error) {
    console.error('Error fetching Vanish balance:', error);
    return 0;
  }
}

/**
 * Get balance for public wallet
 */
async function getPublicBalance(
  walletAddress: string,
  tokenAddress: string,
  rpc: ReturnType<typeof createSolanaRpc>
): Promise<number> {
  try {
    if (tokenAddress === NATIVE_SOL_ADDRESS) {
      const publicKey = address(walletAddress);
      const balance = await rpc.getBalance(publicKey).send();
      return Number(balance.value) / Math.pow(10, SOL_DECIMALS);
    } else {
      const wallet_address = new PublicKey(walletAddress);
      const mint_address = new PublicKey(tokenAddress);
      const addr = getAssociatedTokenAddressSync(mint_address, wallet_address);
      const associatedTokenAddress = address(addr.toBase58());
      const tokenBalance = await rpc.getTokenAccountBalance(associatedTokenAddress).send();

      return Number(tokenBalance.value.amount) / Math.pow(10, tokenBalance.value.decimals);
    }
  } catch (error) {
    console.error('Error fetching public balance:', error);
    return 0;
  }
}

/**
 * Get all token balances for a wallet
 * @param isVanish - Whether to check Vanish or public wallet balances
 * @returns WalletBalanceData or undefined if error
 */
export async function getBalances(isVanish: boolean): Promise<WalletBalanceData | undefined> {
  try {
    const { data } = await axios.get<WalletBalanceData>(`${API_BASE_URL}/account/balances?is_vanish=${isVanish}`, {
      headers: {
        'Content-Type': 'application/json'
      }
    });

    return data;
  } catch (error) {
    console.error('Error in getBalances:', error);
    return undefined;
  }
}
