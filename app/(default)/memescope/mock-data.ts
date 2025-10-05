import { MemeData } from './types';

const baseMemeData: MemeData = {
  symbol: '$WIF',
  name: 'dogwifthat',
  address: 'Ge2i...pump',
  timeAgo: '2s',
  status: 'Migrating...',
  progress: 50,
  kingPercentage: 15,
  devPercentage: 20,
  matchCount: 3,
  userCount: 3,
  botCount: 20,
  positiveCount: 15,
  negativeCount: 25,
  marketCap: 12.92,
  volume: 12.92,
  imageUrl: '/images/FallbackCoin.webp',
};

// Generate variations of the base data
export const mockMemes: MemeData[] = Array.from({ length: 5 }, (_, index) => ({
  ...baseMemeData,
  // Add some variations to make the data more realistic
  progress: Math.min(100, baseMemeData.progress + index * 10),
  marketCap: +(baseMemeData.marketCap * (1 + index * 0.2)).toFixed(2),
  volume: +(baseMemeData.volume * (1 + index * 0.15)).toFixed(2),
  timeAgo: `${index + 2}s`,
  userCount: baseMemeData.userCount + index,
  botCount: baseMemeData.botCount + index * 2,
}));
