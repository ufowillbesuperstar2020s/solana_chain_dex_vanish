import '../auth/axiosConfig';
import axios from 'axios';

export default async function sellTrade(
  tokenAddress: string,
  percentBps: number,
  slippageBps: number,
  isVanish: boolean
) {
  try {
    const response = await axios.post(
      'https://api.vanish.trade/v3/funds/trade/sell',
      {
        token_address: tokenAddress,
        percent_bps: percentBps,
        slippage_bps: slippageBps
      },
      {
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json'
        }
      }
    );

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
    console.log('Error processing sell trade:', error);
    return null;
  }

  return {
    result: 'success'
  };
}
