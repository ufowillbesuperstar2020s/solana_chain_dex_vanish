import '../auth/axiosConfig';
import axios from 'axios';

export default async function getSettings() {
  try {
    const { data } = await axios.get('https://api.vanish.trade/v3/account/profile', {
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json'
      }
    });

    return data;
  } catch (error) {
    console.log('get settings', error);
  }
}
