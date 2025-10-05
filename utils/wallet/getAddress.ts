import '../auth/axiosConfig';
import axios from 'axios';

export default async function getAddress() {
  try {
    const data = await axios.get('https://api.vanish.trade/v3/wallet/address', {
      headers: {
        'Content-Type': 'application/json'
      }
    });

    return data.data.address;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      const errorMessage = error.response?.data?.error;
      if (error.response?.status === 404 && errorMessage === '404 Not Found') {
        return 'no_wallet';
      }
    }

    return '';
  }
}
