import '../auth/axiosConfig';
import axios from 'axios';

export default async function generateWallet() {
  try {
    // Use axios to make the POST request
    const response = await axios.post(
      'https://api.vanish.trade/v3/wallet/generate',
      {},
      {
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json'
        }
      }
    );

    // Check if the response is OK (status code 200)
    if (response.status === 200) {
      const data = response.data;

      // Validate the expected structure of the response
      if (data && data.address && data.pkey) {
        return {
          address: data.address,
          privateKey: data.pkey
        };
      } else {
        console.warn('Unexpected response structure:', data);
        return null;
      }
    } else {
      console.log('Error:', response.data);
      return null;
    }
  } catch (error) {
    // Handle any errors that occur during the request
    console.log('Error generating wallet:', error);
    return null;
  }
}
