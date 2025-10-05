// Shared types for buy/sell components
export enum TradeType {
  BUY = 'buy',
  SELL = 'sell'
}

export enum OrderType {
  MARKET = 'market',
  LIMIT = 'limit',
  DCA = 'dca'
}

export interface TabItem {
  id: OrderType;
  label: string;
}

export interface TradeConfig {
  type: TradeType;
  primaryColor: string;
  borderColor: string;
  shadowColor: string;
  buttonText: string;
  amountLabel: string;
  frequencyLabel: string;
  instantLabel: string;
}

export const TRADE_CONFIGS: Record<TradeType, TradeConfig> = {
  [TradeType.BUY]: {
    type: TradeType.BUY,
    primaryColor: 'hover:bg-[#3DFF74]',
    borderColor: 'border-[#3DFF74]',
    shadowColor: 'shadow-[0px_0px_10px_rgba(61,255,116,0.5),inset_0px_0px_10px_rgba(61,255,116,0.5)]',
    buttonText: 'Execute',
    amountLabel: 'Buy Amount',
    frequencyLabel: 'Buy frequency',
    instantLabel: 'Insta Buy'
  },
  [TradeType.SELL]: {
    type: TradeType.SELL,
    primaryColor: 'hover:bg-[#FF3A68]',
    borderColor: 'border-[#FF3A68]',
    shadowColor: 'shadow-[0px_0px_10px_rgba(255,58,104,0.5),inset_0px_0px_10px_rgba(255,58,104,0.5)]',
    buttonText: 'Execute',
    amountLabel: 'Sell Amount',
    frequencyLabel: 'Sell frequency',
    instantLabel: 'Insta Sell'
  }
};

export const TABS: TabItem[] = [
  { id: OrderType.MARKET, label: 'Market' },
  { id: OrderType.LIMIT, label: 'Limit' },
  { id: OrderType.DCA, label: 'DCA' }
];
