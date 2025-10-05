import '../auth/axiosConfig';
import axios from 'axios';

export async function getRewardInfo() {
  try {
    const headers = {
      'Content-Type': 'application/json',
      Accept: 'application/json'
    };

    const [{ data: user24h }, { data: unclaimed }, { data: claimed }] = await Promise.all([
      axios.get('https://api.vanish.trade/v3/silent-reward/unclaimed', { headers }),
      axios.get('https://api.vanish.trade/v3/silent-reward/24h', { headers }),
      axios.get('https://api.vanish.trade/v3/silent-reward/claimed', { headers })
    ]);

    return {
      user24h,
      unclaimed,
      claimed
    };
  } catch (error) {
    console.log('get settings', error);
  }
}
