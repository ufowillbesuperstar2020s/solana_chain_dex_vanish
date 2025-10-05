export interface ExploreTokenInfo {
  id: number;
  address: string;
  percent: string;
  image: string;
  tokenName: string;
  tokenSymbol: string;
  mc: string;
  price: number;
  volume_24h_usd: string;
  h24_apy: number;
  h24_rewards: number;
  market_cap?: number;
  holder?: number;
  liquidity?: number;
  trade_24h_count?: number;
  audit: JupiterAudit | null;
  stats24h: JupiterStats | null;
}

export interface BalanceChange {
  token_address: string;
  change: string;
}

export interface Transaction {
  id: number;
  action_type: string;
  token_address: string;
  balance_changes: BalanceChange[];
  token_info: {
    name: string;
    decimals: number;
  };
  tx_id: string;
  status: string;
  created_at: string;
  completed_at: string;
  sol_price_usd: string;
}

// Legacy Transaction interface for backward compatibility
export interface LegacyTransaction {
  id: number;
  tx_id: string;
  user_address: string;
  source_token_address: string;
  target_token_address: string;
  amount_in: string;
  amount_out: string;
  status: string;
  slippage_bps: string;
  deadline: string;
  created_at: string;
}

export interface WalletBalanceData {
  balances: {
    [tokenAddress: string]: {
      available: number;
      freeze: number;
    };
  };
}

export interface TokenInfo {
  tokenName: string;
  tokenSymbol: string;
  tokenAddress: string;
  tokenLogo: string;
  tokenBalance: number;
  tokenDecimal: number;
}

interface Extensions {
  description: string;
  coingeckoId: string;
  twitter: string;
  website: string;
}

// Jupiter API specific types
interface JupiterFirstPool {
  id: string;
  createdAt: string;
}

interface JupiterAudit {
  isSus?: boolean | null;
  mintAuthorityDisabled?: boolean | null;
  freezeAuthorityDisabled?: boolean | null;
  topHoldersPercentage?: number | null;
  devBalancePercentage?: number | null;
  devMigrations?: number | null;
}

interface JupiterStats {
  priceChange: number;
  holderChange: number;
  liquidityChange: number;
  volumeChange: number;
  buyVolume?: number;
  sellVolume: number;
  sellOrganicVolume?: number;
  buyOrganicVolume?: number;
  numBuys?: number;
  numSells: number;
  numTraders: number;
  numNetBuyers?: number;
}

// Complete Jupiter token data interface
export interface JupiterData {
  id?: string;
  name?: string;
  symbol?: string;
  icon?: string;
  decimals?: number;
  twitter?: string;
  dev?: string;
  circSupply?: number;
  totalSupply?: number;
  tokenProgram?: string;
  launchpad?: string;
  firstPool?: JupiterFirstPool;
  graduatedPool?: string;
  graduatedAt?: string;
  holderCount?: number;
  audit?: JupiterAudit;
  organicScore?: number;
  organicScoreLabel?: string;
  tags?: string[];
  fdv?: number;
  mcap?: number;
  usdPrice?: number;
  priceBlockId?: number;
  liquidity?: number;
  stats5m?: JupiterStats;
  stats1h?: JupiterStats;
  stats6h?: JupiterStats;
  stats24h?: JupiterStats;
  updatedAt?: string;
}

// Complete Birdeye token data interface
export interface BirdeyeData {
  address: string;
  decimals: number;
  symbol: string;
  name: string;
  marketCap: number;
  fdv: number;
  extensions: Extensions;
  logoURI: string;
  liquidity: number;
  lastTradeUnixTime: number;
  lastTradeHumanTime: string;
  price: number;
  history5mPrice: number;
  priceChange5mPercent: number;
  history30mPrice: number;
  priceChange30mPercent: number;
  history1hPrice: number;
  priceChange1hPercent: number;
  history2hPrice: number;
  priceChange2hPercent: number;
  history4hPrice: number;
  priceChange4hPercent: number;
  history6hPrice: number;
  priceChange6hPercent: number;
  history8hPrice: number;
  priceChange8hPercent: number;
  history12hPrice: number;
  priceChange12hPercent: number;
  history24hPrice: number;
  priceChange24hPercent: number;
  uniqueWallet5m: number;
  uniqueWalletHistory5m: number;
  uniqueWallet5mChangePercent: number;
  uniqueWallet30m: number;
  uniqueWalletHistory30m: number;
  uniqueWallet30mChangePercent: number;
  uniqueWallet1h: number;
  uniqueWalletHistory1h: number;
  uniqueWallet1hChangePercent: number;
  uniqueWallet2h: number;
  uniqueWalletHistory2h: number;
  uniqueWallet2hChangePercent: number;
  uniqueWallet4h: number;
  uniqueWalletHistory4h: number;
  uniqueWallet4hChangePercent: number;
  uniqueWallet6h: number;
  uniqueWalletHistory6h: number;
  uniqueWallet6hChangePercent: number;
  uniqueWallet8h: number;
  uniqueWalletHistory8h: number;
  uniqueWallet8hChangePercent: number;
  uniqueWallet24h: number;
  uniqueWalletHistory24h: number;
  uniqueWallet24hChangePercent: number;
  supply: number;
  totalSupply: number;
  mc: number;
  circulatingSupply: number;
  realMc: number;
  holder: number;
  trade5m: number;
  tradeHistory5m: number;
  trade5mChangePercent: number;
  sell5m: number;
  sellHistory5m: number;
  sell5mChangePercent: number;
  buy5m: number;
  buyHistory5m: number;
  buy5mChangePercent: number;
  v5m: number;
  v5mUSD: number;
  vHistory5m: number;
  vHistory5mUSD: number;
  v5mChangePercent: number;
  vBuy5m: number;
  vBuy5mUSD: number;
  vBuyHistory5m: number;
  vBuyHistory5mUSD: number;
  vBuy5mChangePercent: number;
  vSell5m: number;
  vSell5mUSD: number;
  vSellHistory5m: number;
  vSellHistory5mUSD: number;
  vSell5mChangePercent: number;
  trade30m: number;
  tradeHistory30m: number;
  trade30mChangePercent: number;
  sell30m: number;
  sellHistory30m: number;
  sell30mChangePercent: number;
  buy30m: number;
  buyHistory30m: number;
  buy30mChangePercent: number;
  v30m: number;
  v30mUSD: number;
  vHistory30m: number;
  vHistory30mUSD: number;
  v30mChangePercent: number;
  vBuy30m: number;
  vBuy30mUSD: number;
  vBuyHistory30m: number;
  vBuyHistory30mUSD: number;
  vBuy30mChangePercent: number;
  vSell30m: number;
  vSell30mUSD: number;
  vSellHistory30m: number;
  vSellHistory30mUSD: number;
  vSell30mChangePercent: number;
  trade1h: number;
  tradeHistory1h: number;
  trade1hChangePercent: number;
  sell1h: number;
  sellHistory1h: number;
  sell1hChangePercent: number;
  buy1h: number;
  buyHistory1h: number;
  buy1hChangePercent: number;
  v1h: number;
  v1hUSD: number;
  vHistory1h: number;
  vHistory1hUSD: number;
  v1hChangePercent: number;
  vBuy1h: number;
  vBuy1hUSD: number;
  vBuyHistory1h: number;
  vBuyHistory1hUSD: number;
  vBuy1hChangePercent: number;
  vSell1h: number;
  vSell1hUSD: number;
  vSellHistory1h: number;
  vSellHistory1hUSD: number;
  vSell1hChangePercent: number;
  trade2h: number;
  tradeHistory2h: number;
  trade2hChangePercent: number;
  sell2h: number;
  sellHistory2h: number;
  sell2hChangePercent: number;
  buy2h: number;
  buyHistory2h: number;
  buy2hChangePercent: number;
  v2h: number;
  v2hUSD: number;
  vHistory2h: number;
  vHistory2hUSD: number;
  v2hChangePercent: number;
  vBuy2h: number;
  vBuy2hUSD: number;
  vBuyHistory2h: number;
  vBuyHistory2hUSD: number;
  vBuy2hChangePercent: number;
  vSell2h: number;
  vSell2hUSD: number;
  vSellHistory2h: number;
  vSellHistory2hUSD: number;
  vSell2hChangePercent: number;
  trade4h: number;
  tradeHistory4h: number;
  trade4hChangePercent: number;
  sell4h: number;
  sellHistory4h: number;
  sell4hChangePercent: number;
  buy4h: number;
  buyHistory4h: number;
  buy4hChangePercent: number;
  v4h: number;
  v4hUSD: number;
  vHistory4h: number;
  vHistory4hUSD: number;
  v4hChangePercent: number;
  vBuy4h: number;
  vBuy4hUSD: number;
  vBuyHistory4h: number;
  vBuyHistory4hUSD: number;
  vBuy4hChangePercent: number;
  vSell4h: number;
  vSell4hUSD: number;
  vSellHistory4h: number;
  vSellHistory4hUSD: number;
  vSell4hChangePercent: number;
  trade6h: number;
  tradeHistory6h: number;
  trade6hChangePercent: number;
  sell6h: number;
  sellHistory6h: number;
  sell6hChangePercent: number;
  buy6h: number;
  buyHistory6h: number;
  buy6hChangePercent: number;
  v6h: number;
  v6hUSD: number;
  vHistory6h: number;
  vHistory6hUSD: number;
  v6hChangePercent: number;
  vBuy6h: number;
  vBuy6hUSD: number;
  vBuyHistory6h: number;
  vBuyHistory6hUSD: number;
  vBuy6hChangePercent: number;
  vSell6h: number;
  vSell6hUSD: number;
  vSellHistory6h: number;
  vSellHistory6hUSD: number;
  vSell6hChangePercent: number;
  trade8h: number;
  tradeHistory8h: number;
  trade8hChangePercent: number;
  sell8h: number;
  sellHistory8h: number;
  sell8hChangePercent: number;
  buy8h: number;
  buyHistory8h: number;
  buy8hChangePercent: number;
  v8h: number;
  v8hUSD: number;
  vHistory8h: number;
  vHistory8hUSD: number;
  v8hChangePercent: number;
  vBuy8h: number;
  vBuy8hUSD: number;
  vBuyHistory8h: number;
  vBuyHistory8hUSD: number;
  vBuy8hChangePercent: number;
  vSell8h: number;
  vSell8hUSD: number;
  vSellHistory8h: number;
  vSellHistory8hUSD: number;
  vSell8hChangePercent: number;
  trade24h: number;
  tradeHistory24h: number;
  trade24hChangePercent: number;
  sell24h: number;
  sellHistory24h: number;
  sell24hChangePercent: number;
  buy24h: number;
  buyHistory24h: number;
  buy24hChangePercent: number;
  v24h: number;
  v24hUSD: number;
  vHistory24h: number;
  vHistory24hUSD: number;
  v24hChangePercent: number;
  vBuy24h: number;
  vBuy24hUSD: number;
  vBuyHistory24h: number;
  vBuyHistory24hUSD: number;
  vBuy24hChangePercent: number;
  vSell24h: number;
  vSell24hUSD: number;
  vSellHistory24h: number;
  vSellHistory24hUSD: number;
  vSell24hChangePercent: number;
  numberMarkets: number;
  invested: number;
  holding: number;
  sold: number;
  profit: number;
}

export interface TokenMetaData {
  // Birdeye API data (organized in nested object)
  birdeye: BirdeyeData | null;

  // Jupiter API data (organized in nested object)
  jupiter: JupiterData | null;
}

export interface TokenBalance {
  available: number;
  freeze: number;
}

export interface BalancesMap {
  [tokenAddress: string]: TokenBalance;
}

export interface TokenInfo {
  tokenName: string;
  tokenSymbol: string;
  tokenAddress: string;
  tokenLogo: string;
  tokenBalance: number;
}

export interface ApiTransactionType {
  date: string;
  token1_amount: number;
  token2_amount: number;
  maker_address: string;
  pair_address: string;
  txn_id?: string;
}

export interface WebSocketTransactionType {
  timestamp: string;
  token1_amount: number;
  token2_amount: number;
  maker_address: string;
  pair_address: string;
  signature: string;
}

export interface TransformedTransaction {
  txHash: string;
  txDate: Date;
  type: string;
  price: number;
  mc: string;
  sol: number;
  usd: number;
  token: number;
  maker: string;
  solprice: number;
}

export interface MyTrades {
  txHash: string;
  txDate: Date;
  type: string;
  price: number;
  mc: string;
  sol: number;
  usd: number;
  token: number;
  maker: string;
  fromAddress: string;
  toAddress: string;
  solprice: number;
}

export interface Quote {
  symbol: string;
  decimals: number;
  address: string;
  amount: number;
  uiAmount: number;
  price: number;
  nearestPrice: number;
  changeAmount: number;
  uiChangeAmount: number;
  feeInfo?: any;
}

export interface Base {
  symbol: string;
  decimals: number;
  address: string;
  amount: number;
  uiAmount: number;
  price?: any;
  nearestPrice: number;
  changeAmount: number;
  uiChangeAmount: number;
  feeInfo?: any;
}

export interface From {
  symbol: string;
  decimals: number;
  address: string;
  amount: number;
  uiAmount: number;
  price: number;
  nearestPrice: number;
  changeAmount: number;
  uiChangeAmount: number;
}

export interface To {
  symbol: string;
  decimals: number;
  address: string;
  amount: number;
  uiAmount: number;
  price: number;
  nearestPrice: number;
  changeAmount: number;
  uiChangeAmount: number;
}

export interface Item {
  quote: Quote;
  base: Base;
  basePrice?: any;
  quotePrice: number;
  txHash: string;
  source: string;
  blockUnixTime: number;
  txType: string;
  owner: string;
  side: string;
  alias?: any;
  pricePair: number;
  from: From;
  to: To;
  tokenPrice?: any;
  poolId: string;
}

export interface Data {
  items: Item[];
  hasNext: boolean;
}

export class ApiResponse {
  data: Data;
  success: boolean;

  constructor(data: Data, success: boolean) {
    this.data = data;
    this.success = success;
  }
}

export interface PortfolioTokenInfo {
  decimals: number;
  supply: number;
  program_id: string;
  name: string;
  symbol: string;
  logo_url: string;
  mint_authority: string;
  freeze_authority: string;
}

export interface PortfolioSilentRewardStats {
  rewards_lifetime: number;
  apy_24h: number;
}

export interface PortfolioPnlInfo {
  bought: number;
  sold: number;
  holding: number;
  profit: number;
  percent: number;
}

export interface PortfolioPosition {
  token_address: string;
  token_info: PortfolioTokenInfo;
  pnl: PortfolioPnlInfo;
  silent_reward_stats: PortfolioSilentRewardStats;
}

export interface PortfolioPositionsResponse {
  positions: PortfolioPosition[];
}
