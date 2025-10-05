import '../auth/axiosConfig';
import axios from 'axios';

export async function getRewardInfoByToken(token_address: string) {
  try {
    const response = await axios.get('https://api.vanish.trade/v3/token/reward-stats', {
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json'
      },
      params: {
        token_address
      }
    });

    if (response.status === 200 && response.data) {
      return response.data;
    }

    return null;
  } catch (error) {
    console.log('get settings', error);
  }
}
