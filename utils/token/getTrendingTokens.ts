import axios from 'axios';

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL
});

export default async function getTrendingTokens(limit: number) {
  try {
    const response = await api.get('https://api.vanish.trade/v3/tokens/list', {
      params: {
        sort_by: 'volume',
        sort_type: 'desc',
        offset: 0,
        limit: 30,
        chainId: 1399811149 // solana
      }
    });

    const tokenData = response.data.data.tokens.map((token: any) => ({
      address: token.address,
      symbol: token.symbol,
      name: token.name,
      price: token.price,
      volume24h: token.volume24h,
      priceChange24h: token.priceChange24h,
      logoUrl:
        token.logoUrl ||
        `https://raw.githubusercontent.com/solana-labs/token-list/main/assets/mainnet/${token.address}/logo.png`
    }));

    return tokenData;
  } catch (err) {
    return 'error getting treding token';
  }
}
