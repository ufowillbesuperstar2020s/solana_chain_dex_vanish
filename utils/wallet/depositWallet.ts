import '../auth/axiosConfig';
import axios from 'axios';

export default async function depositWallet(tokenAddress: string): Promise<string | null> {
  try {
    const { data } = await axios.post(
      'https://api.vanish.trade/v3/funds/deposit',
      { token_address: tokenAddress },
      {
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json'
        }
      }
    );

    if (data.status === 'initiated' && data.tx_id) {
      return 'success';
      const txId = data.tx_id;
      console.log('Deposit initiated with tx_id:', txId);

      return new Promise((resolve, reject) => {
        const interval = setInterval(async () => {
          try {
            const result = await depositStatus(txId);
            if (result !== 'not found') {
              clearInterval(interval);
              resolve(result);
            }
          } catch (err) {
            clearInterval(interval);
            reject(err);
          }
        }, 1000);
      });
    } else {
      console.log('Deposit initiation failed:', data.data || data.message);
      throw new Error('Deposit initiation failed: ' + (data.data || data.message));
    }
  } catch (error: any) {
    console.log('Error initiating deposit:', error);
    throw error;
  }
}

async function depositStatus(txId: string): Promise<string> {
  try {
    const { data } = await axios.get(`https://api.vanish.trade/v3/funds/deposit/${txId}`, {
      headers: {
        'Content-Type': 'application/json'
      }
    });

    console.log('Deposit status response:', data);

    return data.status === 'not found' ? 'not found' : data.message || data.status;
  } catch (error) {
    console.log('Error fetching deposit status:', error);
    return 'not found';
  }
}
