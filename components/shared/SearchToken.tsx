'use client';

import React, { useState, useRef, useEffect, useCallback, useMemo, memo, useReducer } from 'react';
import { useRouter } from 'next/navigation';
import { FaTimes } from 'react-icons/fa';
import axios from 'axios';
import Icons from '@/components/ui/icons';
import useClickOutside from '@/hooks/useClickOutSide';
import { useRecentTokens } from '@/hooks/useRecentTokens';
import { useWatchList } from '@/hooks/useWatchList';
import { formatMC, formatLongNumber, shrinkAddress } from '@/utils';

const DEBOUNCE_DELAY = 300;
const MAX_SEARCH_RESULTS = 10;

interface TokenInfo {
  address: string;
  name: string;
  symbol: string;
  logoURI: string;
  price: number;
  marketCap: number;
  liquidity: number;
  lastTradeHumanTime: string;
  volume24hUSD: number;
  priceChange24hPercent: number;
}

interface SearchTokenProps {
  onTokenSelect?: (token: TokenInfo) => void;
  className?: string;
  placeholder?: string;
}

// Search state management
interface SearchState {
  query: string;
  tokens: TokenInfo[];
  loading: boolean;
  error: string | null;
  visible: boolean;
  mobileExpanded: boolean;
}

type SearchAction =
  | { type: 'SET_QUERY'; payload: string }
  | { type: 'SET_TOKENS'; payload: TokenInfo[] }
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_ERROR'; payload: string | null }
  | { type: 'SET_VISIBLE'; payload: boolean }
  | { type: 'SET_MOBILE_EXPANDED'; payload: boolean }
  | { type: 'RESET_SEARCH' };

const searchReducer = (state: SearchState, action: SearchAction): SearchState => {
  switch (action.type) {
    case 'SET_QUERY':
      return { ...state, query: action.payload };
    case 'SET_TOKENS':
      return { ...state, tokens: action.payload };
    case 'SET_LOADING':
      return { ...state, loading: action.payload };
    case 'SET_ERROR':
      return { ...state, error: action.payload };
    case 'SET_VISIBLE':
      return { ...state, visible: action.payload };
    case 'SET_MOBILE_EXPANDED':
      return { ...state, mobileExpanded: action.payload };
    case 'RESET_SEARCH':
      return { ...state, query: '', tokens: [], error: null, visible: false, mobileExpanded: false };
    default:
      return state;
  }
};

// Drag scroll hook
const useDragScroll = () => {
  const [dragState, setDragState] = useState({
    isDragging: false,
    startX: 0,
    scrollLeft: 0,
    showLeftGradient: false,
    showRightGradient: false
  });

  const sliderRef = useRef<HTMLDivElement>(null);

  const checkScroll = useCallback(() => {
    if (!sliderRef.current) return;
    const { scrollLeft, scrollWidth, clientWidth } = sliderRef.current;
    setDragState((prev) => ({
      ...prev,
      showLeftGradient: scrollLeft > 0,
      showRightGradient: scrollLeft < scrollWidth - clientWidth - 1
    }));
  }, []);

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    if (!sliderRef.current) return;
    setDragState((prev) => ({
      ...prev,
      isDragging: true,
      startX: e.pageX - sliderRef.current!.offsetLeft,
      scrollLeft: sliderRef.current!.scrollLeft
    }));
  }, []);

  const handleMouseMove = useCallback(
    (e: React.MouseEvent) => {
      if (!dragState.isDragging || !sliderRef.current) return;
      e.preventDefault();
      const x = e.pageX - sliderRef.current.offsetLeft;
      const walk = (x - dragState.startX) * 2;
      sliderRef.current.scrollLeft = dragState.scrollLeft - walk;
    },
    [dragState.isDragging, dragState.startX, dragState.scrollLeft]
  );

  const handleMouseUp = useCallback(() => {
    setDragState((prev) => ({ ...prev, isDragging: false }));
  }, []);

  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    if (!sliderRef.current) return;
    setDragState((prev) => ({
      ...prev,
      isDragging: true,
      startX: e.touches[0].pageX - sliderRef.current!.offsetLeft,
      scrollLeft: sliderRef.current!.scrollLeft
    }));
  }, []);

  const handleTouchMove = useCallback(
    (e: React.TouchEvent) => {
      if (!dragState.isDragging || !sliderRef.current) return;
      e.preventDefault();
      const x = e.touches[0].pageX - sliderRef.current.offsetLeft;
      const walk = (x - dragState.startX) * 2;
      sliderRef.current.scrollLeft = dragState.scrollLeft - walk;
    },
    [dragState.isDragging, dragState.startX, dragState.scrollLeft]
  );

  const handleTouchEnd = useCallback(() => {
    setDragState((prev) => ({ ...prev, isDragging: false }));
  }, []);

  useEffect(() => {
    checkScroll();
    window.addEventListener('resize', checkScroll);
    return () => window.removeEventListener('resize', checkScroll);
  }, [checkScroll]);

  return {
    sliderRef,
    dragState,
    handlers: {
      onMouseDown: handleMouseDown,
      onMouseUp: handleMouseUp,
      onMouseMove: handleMouseMove,
      onMouseLeave: handleMouseUp,
      onTouchStart: handleTouchStart,
      onTouchMove: handleTouchMove,
      onTouchEnd: handleTouchEnd,
      onScroll: checkScroll
    }
  };
};

// Token API utilities
const detectInputType = (input: string): 'address' | 'name' | 'symbol' => {
  if (/^0x[a-fA-F0-9]{40}$/.test(input)) return 'address';
  if (/^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(input)) return 'address';
  if (/^[A-Z0-9]{1,6}$/.test(input)) return 'symbol';
  return 'name';
};

const fetchTokens = async (searchQuery: string): Promise<TokenInfo[]> => {
  if (!searchQuery.trim()) return [];

  const inputType = detectInputType(searchQuery);

  let response = await axios.get(
    `/api/birdeye/defi?endpoint=search&keyword=${encodeURIComponent(searchQuery)}&chain=solana&target=all&search_mode=exact&search_by=${inputType}&sort_by=volume_24h_usd&sort_type=desc&offset=0&limit=${MAX_SEARCH_RESULTS}`
  );

  let data = response.data;
  let tokenResults = data.data?.items?.[0]?.result || [];

  // Fallback to name search if no results
  if (tokenResults.length === 0 && inputType !== 'name') {
    response = await axios.get(
      `/api/birdeye/defi?endpoint=search&keyword=${encodeURIComponent(searchQuery)}&chain=all&target=all&search_mode=exact&search_by=name&sort_by=volume_24h_usd&sort_type=desc&offset=0&limit=${MAX_SEARCH_RESULTS}`
    );

    data = response.data;
    tokenResults = data.data?.items?.[0]?.result || [];
  }

  return tokenResults.map((tokenResult: any) => ({
    address: tokenResult.address,
    name: tokenResult.name,
    symbol: tokenResult.symbol,
    logoURI: tokenResult.logo_uri,
    price: tokenResult.price,
    marketCap: tokenResult.market_cap,
    liquidity: tokenResult.liquidity,
    lastTradeHumanTime: tokenResult.last_trade_human_time,
    volume24hUSD: tokenResult.volume_24h_usd,
    priceChange24hPercent: tokenResult.price_change_24h_percent
  }));
};

// Token list item component
const TokenListItem = memo(function TokenListItem({
  token,
  onSelect
}: {
  token: TokenInfo;
  onSelect: (address: string) => void;
}) {
  const { isInWatchlist, toggleWatchlist } = useWatchList();

  const handleCopyAddress = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      navigator.clipboard.writeText(token.address).catch(console.error);
    },
    [token.address]
  );

  const handleWatchlistToggle = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      toggleWatchlist(token as any);
    },
    [toggleWatchlist, token]
  );

  const handleClick = useCallback(() => {
    onSelect(token.address);
  }, [onSelect, token.address]);

  const tokenAge = useMemo(() => {
    if (!token.lastTradeHumanTime) return 'N/A';
    const hours = Math.floor((Date.now() - new Date(token.lastTradeHumanTime).getTime()) / 1000 / 60 / 60);
    return `${hours}H`;
  }, [token.lastTradeHumanTime]);

  return (
    <div
      onClick={handleClick}
      aria-label={`Select ${token.symbol} token`}
      className="flex w-full cursor-pointer items-center justify-between px-2 py-1 hover:bg-[#42FFFC]/[0.1]"
    >
      <div className="flex items-center gap-2">
        <div
          className="rounded-full bg-gray-600 bg-cover bg-center"
          style={{
            minWidth: '36px',
            minHeight: '36px',
            maxWidth: '36px',
            maxHeight: '36px',
            backgroundImage: `url(${token.logoURI || '/images/icon.png'})`
          }}
        />
        <div className="flex flex-col">
          <p className="flex max-w-[80px] items-center gap-1 font-mono text-xs">
            <span className="text-gray-200">{token.symbol}</span>
            <span className="truncate text-[#999]">{token.name}</span>
          </p>
          <div className="flex items-center gap-1">
            <span className="truncate font-mono text-[10px] text-gray-200">{shrinkAddress(token.address, 5)}</span>
            <button
              onClick={handleCopyAddress}
              className="cursor-pointer text-gray-400 hover:text-gray-200"
              title="Copy address"
              aria-label="Copy token address"
            >
              <Icons icon="copy" size={12} />
            </button>
            <button
              className={`cursor-pointer hover:text-gray-200 ${isInWatchlist(token.address) ? 'text-[#42FFFC]' : 'text-gray-400'
                }`}
              onClick={handleWatchlistToggle}
            >
              <Icons icon="watch" size={12} />
            </button>
          </div>
        </div>
      </div>
      <div className="grid grid-cols-4 gap-x-1 text-xs">
        <span className="text-right text-[#999]">MC:</span>
        <span className="truncate text-left text-gray-200" title={`$${token.marketCap}`}>
          {formatMC(token.marketCap)}
        </span>
        <span className="text-right text-[#999]">Vol:</span>
        <span className="truncate text-left text-gray-200" title={`$${token.volume24hUSD}`}>
          {formatMC(token.volume24hUSD)}
        </span>
        <span className="text-right text-[#999]">Price:</span>
        <span className="text-left text-gray-200">${formatLongNumber(token.price, 'jsx')}</span>
        <span className="text-right text-[#999]">Age:</span>
        <span className="truncate text-left text-gray-200">{tokenAge}</span>
      </div>
    </div>
  );
});

// Recent tokens slider component
const RecentTokensSlider = memo(function RecentTokensSlider({
  tokens,
  onTokenSelect,
  isMobile = false
}: {
  tokens: TokenInfo[];
  onTokenSelect: (address: string) => void;
  isMobile?: boolean;
}) {
  const { sliderRef, dragState, handlers } = useDragScroll();

  const recentTokenItems = useMemo(
    () =>
      tokens.map((token) => (
        <button
          key={token.address}
          onClick={() => onTokenSelect(token.address)}
          className="flex flex-shrink-0 items-center gap-2 pr-1"
          title={`${token.name} (${token.symbol})`}
          aria-label={`Select recent token ${token.symbol}`}
        >
          <div
            className="rounded-full bg-gray-600"
            style={{
              width: '24px',
              height: '24px',
              flexShrink: 0,
              background: token.logoURI ? `url(${token.logoURI}) lightgray 50% / cover no-repeat` : 'lightgray'
            }}
          />
          <span className="truncate font-mono text-sm font-bold text-gray-200" style={{ maxWidth: '52px' }}>
            {token.symbol}
          </span>
        </button>
      )),
    [tokens, onTokenSelect]
  );

  if (tokens.length === 0) return null;

  return (
    <div className="flex items-center gap-1 px-2 py-2">
      <span className="flex-shrink-0 whitespace-nowrap pl-1 font-mono text-sm font-bold text-gray-200">Recent</span>
      <div className="relative flex w-[calc(100%-50px)] items-center">
        {dragState.showLeftGradient && (
          <div
            className={`pointer-events-none absolute left-0 top-0 z-10 h-full w-12 bg-gradient-to-r ${isMobile ? 'from-black-900' : 'from-black-800'
              } to-transparent`}
          />
        )}
        <div
          ref={sliderRef}
          className="flex w-full cursor-grab items-center gap-1 overflow-hidden active:cursor-grabbing"
          {...handlers}
        >
          {recentTokenItems}
        </div>
        {dragState.showRightGradient && (
          <div
            className={`pointer-events-none absolute right-0 top-0 z-10 h-full w-12 bg-gradient-to-l ${isMobile ? 'from-black-900' : 'from-black-800'
              } to-transparent`}
          />
        )}
      </div>
    </div>
  );
});

// Search input component
const SearchInput = memo(function SearchInput({
  value,
  onChange,
  onKeyDown,
  onFocus,
  onClear,
  placeholder,
  isMobile = false,
  autoFocus = false
}: {
  value: string;
  onChange: (value: string) => void;
  onKeyDown: (e: React.KeyboardEvent) => void;
  onFocus: () => void;
  onClear: () => void;
  placeholder: string;
  isMobile?: boolean;
  autoFocus?: boolean;
}) {
  const inputStyles = {
    color: '#999',
    fontFamily: 'Inter',
    fontSize: isMobile ? '14px' : '12px',
    fontStyle: 'normal',
    fontWeight: 400,
    lineHeight: '22px'
  };

  return (
    <div className="relative w-full">
      <Icons icon="search" size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#42FFFC]" />
      <input
        className={`w-full rounded-[4px] border border-[#2c2c2c] px-8 text-gray-200 placeholder-gray-400 transition-colors hover:border-black-100 focus:border-black-100 focus:outline-none focus:ring-0 dark:bg-black-800 ${isMobile ? 'h-[44px] pr-12 text-sm' : 'h-[36px] text-xs'
          }`}
        style={inputStyles}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        value={value}
        onKeyDown={onKeyDown}
        onFocus={onFocus}
        aria-label="Search tokens"
        autoFocus={autoFocus}
      />
      {value && (
        <button
          className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-gray-400 hover:text-gray-200"
          onClick={onClear}
          aria-label="Clear search"
        >
          <FaTimes size={isMobile ? 16 : 12} />
        </button>
      )}
    </div>
  );
});

// Main search component
export default function SearchToken({
  onTokenSelect,
  className = '',
  placeholder = 'Search token by address, name or symbol'
}: SearchTokenProps) {
  const router = useRouter();
  const containerRef = useRef<HTMLDivElement>(null);
  const mobileOverlayRef = useRef<HTMLDivElement>(null);
  const searchTimeoutRef = useRef<NodeJS.Timeout>();

  const [state, dispatch] = useReducer(searchReducer, {
    query: '',
    tokens: [],
    loading: false,
    error: null,
    visible: false,
    mobileExpanded: false
  });

  const { recentTokens, addToRecentTokens, maxRecentTokens } = useRecentTokens();

  // Debounced search function
  const debouncedSearch = useCallback(
    async (searchQuery: string) => {
      if (!searchQuery.trim()) {
        dispatch({ type: 'SET_TOKENS', payload: [] });
        dispatch({ type: 'SET_ERROR', payload: null });
        return;
      }

      dispatch({ type: 'SET_LOADING', payload: true });
      dispatch({ type: 'SET_ERROR', payload: null });

      try {
        const tokens = await fetchTokens(searchQuery);
        dispatch({ type: 'SET_TOKENS', payload: tokens });

        if (tokens.length > 0 && onTokenSelect) {
          onTokenSelect(tokens[0]);
        }
      } catch (err) {
        console.error('Failed to fetch token:', err);
        dispatch({ type: 'SET_ERROR', payload: 'Failed to fetch token data. Please try again.' });
        dispatch({ type: 'SET_TOKENS', payload: [] });
      } finally {
        dispatch({ type: 'SET_LOADING', payload: false });
      }
    },
    [onTokenSelect]
  );

  const handleSearch = useCallback(
    (searchQuery: string) => {
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current);
      }

      searchTimeoutRef.current = setTimeout(() => {
        debouncedSearch(searchQuery);
      }, DEBOUNCE_DELAY);
    },
    [debouncedSearch]
  );

  const handleQueryChange = useCallback(
    (query: string) => {
      dispatch({ type: 'SET_QUERY', payload: query });
      handleSearch(query);
    },
    [handleSearch]
  );

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        debouncedSearch(state.query);
      }
    },
    [state.query, debouncedSearch]
  );

  const goToTokenPage = useCallback(
    (address: string) => {
      const selectedToken = state.tokens.find((token) => token.address === address);
      if (selectedToken) {
        addToRecentTokens(selectedToken);
      }

      router.push(`/token/${address}`);
      setTimeout(() => {
        dispatch({ type: 'RESET_SEARCH' });
      }, 100);
    },
    [router, state.tokens, addToRecentTokens]
  );

  const handleRecentTokenSelect = useCallback(
    (address: string) => {
      router.push(`/token/${address}`);
      setTimeout(() => {
        dispatch({ type: 'RESET_SEARCH' });
      }, 100);
    },
    [router]
  );

  const handleClearSearch = useCallback(() => {
    dispatch({ type: 'RESET_SEARCH' });
  }, []);

  const handleMobileToggle = useCallback(() => {
    const newExpanded = !state.mobileExpanded;
    dispatch({ type: 'SET_MOBILE_EXPANDED', payload: newExpanded });
    dispatch({ type: 'SET_VISIBLE', payload: newExpanded });

    if (newExpanded) {
      setTimeout(() => {
        const input = containerRef.current?.querySelector('input');
        input?.focus();
      }, 100);
    } else {
      dispatch({ type: 'SET_QUERY', payload: '' });
    }
  }, [state.mobileExpanded]);

  const handleFocus = useCallback(() => {
    dispatch({ type: 'SET_VISIBLE', payload: true });
  }, []);

  // Click outside handlers
  useClickOutside(containerRef, () => {
    if (!state.mobileExpanded) {
      dispatch({ type: 'SET_VISIBLE', payload: false });
    }
  });

  useClickOutside(mobileOverlayRef, () => {
    if (state.mobileExpanded) {
      dispatch({ type: 'RESET_SEARCH' });
    }
  });

  // Cleanup
  useEffect(() => {
    return () => {
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current);
      }
    };
  }, []);

  const showResults = state.visible && (recentTokens.length > 0 || state.tokens.length > 0);
  const limitedRecentTokens = useMemo(() => recentTokens.slice(0, maxRecentTokens), [recentTokens, maxRecentTokens]);

  return (
    <>
      {/* Mobile search icon */}
      <button
        className={`flex items-center justify-center p-2 text-[#42FFFC] transition-colors hover:text-[#42FFFC]/80 md:hidden ${className}`}
        onClick={handleMobileToggle}
        aria-label="Toggle search"
      >
        <Icons icon="search" size={20} />
      </button>

      {/* Desktop search */}
      <div className={`relative z-[9999] hidden sm:w-[400px] md:block ${className}`} ref={containerRef}>
        <SearchInput
          value={state.query}
          onChange={handleQueryChange}
          onKeyDown={handleKeyDown}
          onFocus={handleFocus}
          onClear={handleClearSearch}
          placeholder={placeholder}
        />

        {showResults && (
          <div className="absolute left-0 top-[42px] max-h-[500px] w-[400px] overflow-y-auto overflow-x-hidden rounded-[4px] border border-black-400 bg-black-800">
            {state.loading && (
              <div className="flex items-center justify-center p-4">
                <span className="text-gray-200">Searching...</span>
              </div>
            )}

            {state.error && (
              <div className="flex items-center justify-center p-4">
                <span className="text-red-500">{state.error}</span>
              </div>
            )}

            {!state.loading && (
              <>
                <RecentTokensSlider tokens={limitedRecentTokens} onTokenSelect={handleRecentTokenSelect} />

                {state.tokens.length > 0 && state.query && (
                  <div className="max-h-[200px] divide-y divide-gray-700 overflow-y-auto">
                    {state.tokens.map((token, idx) => (
                      <TokenListItem key={idx} token={token} onSelect={goToTokenPage} />
                    ))}
                  </div>
                )}
              </>
            )}
          </div>
        )}
      </div>

      {/* Mobile expanded search overlay */}
      {state.mobileExpanded && (
        <div className="fixed inset-0 z-[9999] bg-black-900/95 backdrop-blur-sm lg:hidden" ref={mobileOverlayRef}>
          <div className="sticky top-0 border-b border-black-400 bg-black-900 p-4">
            <SearchInput
              value={state.query}
              onChange={handleQueryChange}
              onKeyDown={handleKeyDown}
              onFocus={handleFocus}
              onClear={handleClearSearch}
              placeholder={placeholder}
              isMobile
              autoFocus
            />
          </div>

          <div className="max-h-[calc(100vh-120px)] overflow-y-auto px-4 py-2">
            {state.loading && (
              <div className="flex items-center justify-center p-8">
                <span className="text-gray-200">Searching...</span>
              </div>
            )}

            {state.error && (
              <div className="flex items-center justify-center p-8">
                <span className="text-red-500">{state.error}</span>
              </div>
            )}

            {!state.loading && (
              <>
                {limitedRecentTokens.length > 0 && (
                  <div className="mb-6 px-2">
                    <RecentTokensSlider tokens={limitedRecentTokens} onTokenSelect={handleRecentTokenSelect} isMobile />
                  </div>
                )}

                {state.tokens.length > 0 && state.query && (
                  <div className="space-y-2">
                    <h3 className="mb-3 px-2 font-mono text-sm font-bold text-gray-200">Search Results</h3>
                    {state.tokens.map((token, idx) => (
                      <TokenListItem key={idx} token={token} onSelect={goToTokenPage} />
                    ))}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
}
