import '../auth/axiosConfig';
import axios from 'axios';

export default async function buyTrade(
  tokenAddress: string,
  solAmount: number,
  slippageBps: number,
  isVanish: boolean
) {
  try {
    // Use axios to make the POST request
    const response = await axios.post(
      'https://api.vanish.trade/v3/funds/trade/buy',
      {
        token_address: tokenAddress,
        amount: solAmount,
        slippage_bps: slippageBps
      },
      {
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json'
        }
      }
    );

    // Check if the response is successful
    if (response.status === 200 && response.data.tx_id && response.data.status === 'initiated') {
      return {
        result: 'success',
        data: response.data
      };
    } else {
      console.log('Error: ', response.data);
      return null;
    }
  } catch (error) {
    // Handle errors
    console.log('Buy token Error:', error);
    return null;
  }
}
