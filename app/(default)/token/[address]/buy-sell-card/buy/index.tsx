'use client';

import TradeInterface from '../shared/TradeInterface';
import { TRADE_CONFIGS, TradeType } from '../shared/types';

export default function Buy() {
  return <TradeInterface config={TRADE_CONFIGS[TradeType.BUY]} />;
}
