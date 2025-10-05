import axios from 'axios';
import { JupiterData } from '@/types/api';

/**
 * Fetches quote from Jupiter API using server-side proxy
 * @param inputMint - The input token address
 * @param outputMint - The output token address
 * @param amount - The amount of input token to swap
 * @param slippageBps - The slippage percentage in basis points
 * @returns Promise<JupiterData | null> - The token data or null if not found
 */
export async function getQuote(
  inputMint: string,
  outputMint: string,
  amount: number,
  slippageBps: number
): Promise<JupiterData | null> {
  if (!inputMint || !outputMint || !amount || !slippageBps) {
    throw new Error('All parameters are required: inputMint, outputMint, amount, slippageBps');
  }

  try {
    const response = await axios.get(
      `/api/jupiter?endpoint=lite-quote&inputMint=${inputMint}&outputMint=${outputMint}&amount=${amount}&slippageBps=${slippageBps}`
    );

    if (!response.data.success) {
      throw new Error('Jupiter API returned unsuccessful response');
    }

    return response.data.data;
  } catch (error) {
    console.error('Error fetching Jupiter quote data:', error);
    throw error;
  }
}

export async function getSwapTransaction(userPublicKey: string, quoteResponse: any): Promise<string> {
  if (!userPublicKey || !quoteResponse) {
    throw new Error('User public key and quote response are required');
  }

  try {
    const response = await axios.post('/api/jupiter?endpoint=swap', {
      userPublicKey,
      quoteResponse
    });

    if (!response.data.success) {
      throw new Error('Jupiter API returned unsuccessful response');
    }

    return response.data.data.swapTransaction;
  } catch (error) {
    console.error('Error fetching Jupiter swap transaction:', error);
    throw error;
  }
}
