'use client';

import TradeInterface from '../shared/TradeInterface';
import { TRADE_CONFIGS, TradeType } from '../shared/types';

export default function Sell() {
  return <TradeInterface config={TRADE_CONFIGS[TradeType.SELL]} />;
}
