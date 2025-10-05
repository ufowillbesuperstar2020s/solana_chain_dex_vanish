// Shared types for token information components

export interface HourlyRecord {
  label: string;
  buyOrganicVolume: number;
  buyVolume: number;
  liquidityChange: number;
  numBuys: number;
  numNetBuyers: number;
  numOrganicBuyers: number;
  numSells: number;
  numTraders: number;
  priceChange: number;
  sellOrganicVolume: number;
  sellVolume: number;
  volumeChange: number;
}

export interface TxnsDataProps {
  data: HourlyRecord;
}

export interface VolumeDataProps {
  data: HourlyRecord;
}

export interface MakersDataProps {
  data: HourlyRecord;
}

export interface ProgressBarProps {
  buy: number;
  sell: number;
}

export type TimePeriod = '5M' | '1H' | '6H' | '24H';
