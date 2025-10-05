export default async function walletLogin(
  type: string,
  address: string,
  message: string,
  signature: string
): Promise<{ access_token: string } | null> {
  try {
    // Validate inputs
    if (!type || !address || !message || !signature) {
      throw new Error('Missing required authentication parameters');
    }

    // Send login request to server
    const response = await fetch('https://api.vanish.trade/v3/auth/login', {
      method: 'POST',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        type,
        address,
        message,
        signature
      })
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Authentication failed: ${response.status} ${response.statusText}. ${errorText}`);
    }

    const data: { access_token: string } = await response.json();

    // Validate response structure
    if (!data || typeof data !== 'object' || !data.access_token) {
      throw new Error('Invalid authentication response: missing access token');
    }

    // Validate token format
    if (typeof data.access_token !== 'string' || data.access_token.length < 10) {
      throw new Error('Invalid access token format received');
    }

    return data;
  } catch (error) {
    console.error('Error during wallet login:', error);
    return null;
  }
}
