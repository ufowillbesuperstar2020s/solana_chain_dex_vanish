import '../auth/axiosConfig';
import axios from 'axios';

export default async function withdrawWallet(data: any) {
  try {
    const response = await axios.post('https://api.vanish.trade/v3/funds/withdraw', JSON.stringify(data), {
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json'
      }
    });

    const { status, tx_id } = response.data;

    if (status === 'initiated' && tx_id) {
      return 'success';
    } else {
      throw new Error(response.data.message);
    }
  } catch (error: any) {
    throw error;
  }
}
