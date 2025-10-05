export interface MemeData {
  symbol: string;
  name: string;
  address: string;
  timeAgo: string;
  status: string;
  progress: number;
  kingPercentage: number;
  devPercentage: number;
  matchCount: number;
  userCount: number;
  botCount: number;
  positiveCount: number;
  negativeCount: number;
  marketCap: number;
  volume: number;
  imageUrl: string;
}

export interface DropdownFilterValues {
  [key: string]: string | number | boolean;
}
