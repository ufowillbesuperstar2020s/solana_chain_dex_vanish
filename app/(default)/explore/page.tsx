'use client';

import { useEffect, useState, useCallback, useRef } from 'react';
import axios from 'axios';
import PaginationClassic from '@/components/pagination-classic';
import TokenTable from './tokens-table';
import { SelectedItemsProvider } from '@/providers/selected-items-context';
import { useUser } from '@/providers/user-provider';
import { ExploreTokenInfo } from '@/types/api';
import { formatMC, formatPercent } from '@/utils';
import { DropdownFilterValues } from './dropdown-filter';

const defaultImageUrl = '/images/FallbackCoin.webp';

export interface TrendQueryParams {
  market?: string;
  sort_by?: 'rank' | 'volume_24h' | 'price_change_24h' | 'liquidity';
  sort_type?: 'asc' | 'desc';
  offset?: number;
  limit?: number;
  date?: number;
  [key: string]: any;
}

type ViewType = 'trending' | 'new-pairs';

export default function Explore() {
  const { isAuth } = useUser();
  const [tokens, setTokens] = useState<ExploreTokenInfo[]>([]);
  const [originalTokens, setOriginalTokens] = useState<ExploreTokenInfo[]>([]);
  const [totalCount, setTotalCount] = useState<number>(0);
  const [offset, setOffset] = useState<number>(0);
  const [currentView, setCurrentView] = useState<ViewType>('trending');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [lastApiCall, setLastApiCall] = useState<number>(0);
  const [filters, setFilters] = useState<DropdownFilterValues>({});
  const pageSize = 20;
  const API_CALL_DELAY = 10000;

  // Refs to track current state for real-time updates
  const currentViewRef = useRef<ViewType>('trending');
  const currentOffsetRef = useRef<number>(0);
  const isRealTimeUpdateRef = useRef<boolean>(false);
  const realTimeTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Update refs when state changes
  useEffect(() => {
    currentViewRef.current = currentView;
  }, [currentView]);

  useEffect(() => {
    currentOffsetRef.current = offset;
  }, [offset]);

  // Reset pagination when view or filters change
  useEffect(() => {
    setOffset(0);
    currentOffsetRef.current = 0;
  }, [currentView, filters]);

  // Client-side filtering function
  const applyFiltersToTokens = useCallback(
    (tokensToFilter: ExploreTokenInfo[], filtersToApply: DropdownFilterValues) => {
      return tokensToFilter.filter((token) => {
        // Mint auth disabled filter
        if (filtersToApply.mint_auth_disabled && (!token.audit || !token.audit.mintAuthorityDisabled)) return false;

        // Freeze auth disabled filter
        if (filtersToApply.freeze_auth_disabled && (!token.audit || !token.audit.freezeAuthorityDisabled)) return false;

        // Market cap filter
        if (!filtersToApply.min_market_cap && !filtersToApply.max_market_cap) return true;
        if (filtersToApply.min_market_cap && token.market_cap && Number(token.market_cap) < Number(filtersToApply.min_market_cap)) return false;
        if (filtersToApply.max_market_cap && token.market_cap && Number(token.market_cap) > Number(filtersToApply.max_market_cap)) return false;

        // Liquidity filter
        if (!filtersToApply.min_liquidity && !filtersToApply.max_liquidity) return true;
        if (filtersToApply.min_liquidity && token.liquidity && Number(token.liquidity) < Number(filtersToApply.min_liquidity)) return false;
        if (filtersToApply.max_liquidity && token.liquidity && Number(token.liquidity) > Number(filtersToApply.max_liquidity)) return false;

        // Volume filter
        if (!filtersToApply.min_volume_24h_usd && !filtersToApply.max_volume_24h_usd) return true;
        if (filtersToApply.min_volume_24h_usd && token.volume_24h_usd && Number(token.volume_24h_usd) < Number(filtersToApply.min_volume_24h_usd)) return false;
        if (filtersToApply.max_volume_24h_usd && token.volume_24h_usd && Number(token.volume_24h_usd) > Number(filtersToApply.max_volume_24h_usd)) return false;

        // Holder filter
        if (!filtersToApply.min_holder && !filtersToApply.max_holder) return true;
        if (filtersToApply.min_holder && token.holder && Number(token.holder) < Number(filtersToApply.min_holder)) return false;
        if (filtersToApply.max_holder && token.holder && Number(token.holder) > Number(filtersToApply.max_holder)) return false;

        // Trade24h count filter
        if (!filtersToApply.min_trade_24h_count && !filtersToApply.max_trade_24h_count) return true;
        if (filtersToApply.min_trade_24h_count && token.trade_24h_count && Number(token.trade_24h_count) < Number(filtersToApply.min_trade_24h_count)) return false;
        if (filtersToApply.max_trade_24h_count && token.trade_24h_count && Number(token.trade_24h_count) > Number(filtersToApply.max_trade_24h_count)) return false;

        // Stats24h buys filter
        if (!filtersToApply.min_buys && !filtersToApply.max_buys) return true;
        if (filtersToApply.min_buys && token.stats24h && Number(token.stats24h.numBuys) < Number(filtersToApply.min_buys)) return false;
        if (filtersToApply.max_buys && token.stats24h && Number(token.stats24h.numBuys) > Number(filtersToApply.max_buys)) return false;

        // Stats24h sells filter
        if (!filtersToApply.min_sells && !filtersToApply.max_sells) return true;
        if (filtersToApply.min_sells && token.stats24h && Number(token.stats24h.numSells) < Number(filtersToApply.min_sells)) return false;
        if (filtersToApply.max_sells && token.stats24h && Number(token.stats24h.numSells) > Number(filtersToApply.max_sells)) return false;


        return true;
      });
    },
    []
  );

  // Apply filters whenever filters or originalTokens change
  useEffect(() => {
    if (originalTokens.length > 0) {
      const filteredTokens = applyFiltersToTokens(originalTokens, filters);
      setTokens(filteredTokens);
      setTotalCount(filteredTokens.length);
    }
  }, [filters, originalTokens, applyFiltersToTokens]);

  const waitForRateLimit = async () => {
    const now = Date.now();
    const timeSinceLastCall = now - lastApiCall;

    if (timeSinceLastCall < API_CALL_DELAY) {
      await new Promise((resolve) => setTimeout(resolve, API_CALL_DELAY - timeSinceLastCall));
    }
    setLastApiCall(Date.now());
  };

  const fetchNewPairs = async (newOffset: number = 0, isRealTime: boolean = false) => {
    try {
      if (!isRealTime) {
        setIsLoading(true);
      }
      await waitForRateLimit();

      const response = await axios.get(
        `/api/birdeye/defi?endpoint=new-listing&limit=${pageSize}&offset=${newOffset}&meme_platform_enabled=false`
      );
      const res = response.data;

      if (!res?.success || !res.data?.items) throw new Error('Invalid API response');

      const allTokens: ExploreTokenInfo[] = await Promise.all(
        res.data.items.map(async (token: any, index: number) => {
          try {
            const jupiterResponse = await axios.get(`/api/jupiter?endpoint=token-search&address=${token.address}`);
            const jupiterData = jupiterResponse.data.success ? jupiterResponse.data.data : null;

            return {
              id: index + newOffset,
              address: token.address,
              percent: formatPercent(token?.price_change_24h_percent),
              image: token?.logoURI || defaultImageUrl,
              tokenSymbol: token.symbol,
              tokenName: token.name,
              mc: formatMC(token?.market_cap),
              price: token?.price,
              volume_24h_usd: formatMC(token?.volume_24h_usd),
              h24_apy: 105.92,
              h24_rewards: 1025.9,
              market_cap: token?.market_cap,
              holder: token?.holder,
              liquidity: token?.liquidity,
              trade_24h_count: token?.trade_24h_count,
              audit: jupiterData?.audit || null,
              stats24h: jupiterData?.stats24h || null
            };
          } catch (error) {
            console.error('Error fetching Jupiter data for token:', token.address, error);
            return {
              id: index + newOffset,
              address: token.address,
              percent: formatPercent(token?.price_change_24h_percent),
              image: token?.logoURI || defaultImageUrl,
              tokenSymbol: token.symbol,
              tokenName: token.name,
              mc: formatMC(token?.market_cap),
              price: token?.price,
              volume_24h_usd: formatMC(token?.volume_24h_usd),
              h24_apy: 105.92,
              h24_rewards: 1025.9,
              market_cap: token?.market_cap,
              holder: token?.holder,
              liquidity: token?.liquidity,
              trade_24h_count: token?.trade_24h_count,
              audit: null,
              stats24h: null
            };
          }
        })
      );

      if (isRealTime) {
        // For real-time updates, update original tokens and let useEffect handle filtering
        setOriginalTokens(allTokens);
      } else {
        // For initial load, store original data and let useEffect handle filtering
        setOriginalTokens(allTokens);
        setOffset(newOffset);
        setCurrentView('new-pairs');
      }
    } catch (err) {
      console.log('Error fetching new pairs:', err);
    } finally {
      if (!isRealTime) {
        setIsLoading(false);
      }
    }
  };

  const fetchTrendPairs = async (query: TrendQueryParams = {}, isRealTime: boolean = false) => {
    try {
      if (!isRealTime) {
        setIsLoading(true);
      }
      await waitForRateLimit();

      const currentOffset = query.offset ?? 0;
      let apiUrl = `/api/birdeye/defi?endpoint=token-list&sort_by=${query.sort_by || 'liquidity'}&sort_type=${query.sort_type || 'desc'}&offset=${currentOffset}&limit=${pageSize}`;

      if (query.market) apiUrl += `&market=${query.market}`;
      if (query.date) apiUrl += `&date=${query.date}`;

      const response = await axios.get(apiUrl);
      const res = response.data;

      if (!res?.success || !res.data?.items) throw new Error('Invalid API response');

      const allTokens: ExploreTokenInfo[] = await Promise.all(
        res.data.items.map(async (token: any, index: number) => {
          try {
            const jupiterResponse = await axios.get(`/api/jupiter?endpoint=token-search&address=${token.address}`);
            const jupiterData = jupiterResponse.data.success ? jupiterResponse.data.data : null;

            return {
              id: index + currentOffset, // Adjust ID based on offset
              address: token.address,
              percent: formatPercent(token?.price_change_24h_percent),
              image: token?.logo_uri || defaultImageUrl,
              tokenSymbol: token.symbol,
              tokenName: token.name,
              mc: formatMC(token?.market_cap),
              price: token?.price,
              volume_24h_usd: formatMC(token?.volume_24h_usd),
              h24_apy: 105.92,
              h24_rewards: 1025.9,
              market_cap: token?.market_cap,
              holder: token?.holders,
              liquidity: token?.liquidity,
              trade_24h_count: token?.trade_24h_count,
              audit: jupiterData?.audit || null,
              stats24h: jupiterData?.stats24h || null
            };
          } catch (error) {
            console.error('Error fetching Jupiter data for token:', token.address, error);
            return {
              id: index + currentOffset,
              address: token.address,
              percent: formatPercent(token?.price_change_24h_percent),
              image: token?.logo_uri || defaultImageUrl,
              tokenSymbol: token.symbol,
              tokenName: token.name,
              mc: formatMC(token?.market_cap),
              price: token?.price,
              volume_24h_usd: formatMC(token?.volume_24h_usd),
              h24_apy: 105.92,
              h24_rewards: 1025.9,
              market_cap: token?.market_cap,
              holder: token?.holders,
              liquidity: token?.liquidity,
              trade_24h_count: token?.trade_24h_count,
              audit: null,
              stats24h: null
            };
          }
        })
      );

      if (isRealTime) {
        // For real-time updates, update original tokens and let useEffect handle filtering
        setOriginalTokens(allTokens);
      } else {
        // For initial load, store original data and let useEffect handle filtering
        setOriginalTokens(allTokens);
        setOffset(currentOffset);
        setCurrentView('trending');
      }
    } catch (err) {
      console.log('Error fetching trending pairs:', err);
    } finally {
      if (!isRealTime) {
        setIsLoading(false);
      }
    }
  };

  // Real-time update function using recursive setTimeout
  const scheduleRealTimeUpdate = useCallback(() => {
    if (realTimeTimeoutRef.current) {
      clearTimeout(realTimeTimeoutRef.current);
    }

    realTimeTimeoutRef.current = setTimeout(async () => {
      isRealTimeUpdateRef.current = true;

      try {
        // Use current refs to get the latest state
        const view = currentViewRef.current;
        const currentOffset = currentOffsetRef.current;

        if (view === 'new-pairs') {
          await fetchNewPairs(currentOffset, true);
        } else {
          await fetchTrendPairs({ offset: currentOffset }, true);
        }
      } catch (error) {
        console.log('Real-time update error:', error);
      } finally {
        isRealTimeUpdateRef.current = false;
        // Schedule the next update
        scheduleRealTimeUpdate();
      }
    }, API_CALL_DELAY);
  }, []);

  // Start real-time updates
  useEffect(() => {
    scheduleRealTimeUpdate();

    // Cleanup on unmount
    return () => {
      if (realTimeTimeoutRef.current) {
        clearTimeout(realTimeTimeoutRef.current);
      }
    };
  }, [scheduleRealTimeUpdate]);

  const handlePageChange = (newOffset: number) => {
    if (isLoading) return;

    // For client-side filtering, we just update the offset
    // The displayed tokens are already filtered, so we just need to show different page
    setOffset(newOffset);
    currentOffsetRef.current = newOffset;
  };

  // Handle filter changes - now client-side only
  const handleFiltersChange = useCallback((newFilters: DropdownFilterValues) => {
    setFilters(newFilters);
    // Reset to first page when filters change
    setOffset(0);
    currentOffsetRef.current = 0;
  }, []);

  // Wrapper functions for TokenTable that handle view switching
  const handleFetchNewPairs = useCallback(
    (newOffset: number = 0) => {
      // Clear real-time update when user manually switches view
      if (realTimeTimeoutRef.current) {
        clearTimeout(realTimeTimeoutRef.current);
      }

      // Reset offset to 0 when switching to new-pairs view
      fetchNewPairs(0, false);

      // Restart real-time updates after view change
      scheduleRealTimeUpdate();
    },
    [scheduleRealTimeUpdate]
  );

  const handleFetchTrendPairs = useCallback(
    (query: TrendQueryParams = {}) => {
      // Clear real-time update when user manually switches view
      if (realTimeTimeoutRef.current) {
        clearTimeout(realTimeTimeoutRef.current);
      }

      // Reset offset to 0 when switching to trending view
      fetchTrendPairs({ ...query, offset: 0 }, false);

      // Restart real-time updates after view change
      scheduleRealTimeUpdate();
    },
    [scheduleRealTimeUpdate]
  );

  // Get paginated tokens for display
  const paginatedTokens = tokens.slice(offset, offset + pageSize);

  useEffect(() => {
    fetchTrendPairs({ offset: 0 }, false);
  }, []);

  return (
    <SelectedItemsProvider>
      <div
        className={`grid ${isAuth ? 'h-[calc(100vh-106px)]' : 'h-[calc(100vh-82px)]'} w-full grid-rows-[auto_1fr_auto] gap-4 p-4 font-mono`}
      >
        <h1 className="text-2xl font-bold text-gray-200 md:text-3xl">Explore</h1>

        {/* Table - Takes remaining space */}
        <div className="min-h-0 overflow-hidden">
          <TokenTable
            tokens={paginatedTokens}
            isLoading={isLoading}
            setIsLoading={(loading: boolean) => setIsLoading(loading)}
            fetchNewPairs={handleFetchNewPairs}
            fetchTrendPairs={handleFetchTrendPairs}
            offset={offset}
            limit={pageSize}
            filters={filters}
            onFiltersChange={handleFiltersChange}
          />
        </div>

        {/* Pagination - Fixed height */}
        <div className="flex-shrink-0">
          <PaginationClassic offset={offset} limit={pageSize} total={totalCount} onPageChange={handlePageChange} />
        </div>
      </div>
    </SelectedItemsProvider>
  );
}
