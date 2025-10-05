import { useState, useEffect, useCallback } from 'react';
import { TokenMetaData } from '@/types/api';

const WATCHLIST_KEY = 'watchList';
const MAX_WATCHLIST_TOKENS = 10;

interface WatchlistToken {
  address: string;
  name: string;
  symbol: string;
  logoURI: string;
  price: number;
  marketCap: number;
  priceChange24hPercent: number;
}

export const useWatchList = () => {
  const [watchlist, setWatchlist] = useState<WatchlistToken[]>([]);

  const loadWatchlist = useCallback(() => {
    try {
      const stored = localStorage.getItem(WATCHLIST_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        // Defer state update to avoid render-during-render issues
        setTimeout(() => {
          setWatchlist(parsed);
        }, 0);
        return parsed;
      }
    } catch (e) {
      console.error('Failed to parse watchlist', e);
      localStorage.removeItem(WATCHLIST_KEY);
    }
    return [];
  }, []);

  useEffect(() => {
    // Initial load
    try {
      const stored = localStorage.getItem(WATCHLIST_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        setWatchlist(parsed);
      }
    } catch (e) {
      console.error('Failed to parse initial watchlist', e);
      localStorage.removeItem(WATCHLIST_KEY);
    }

    // Listen for custom watchlist update events
    const handleWatchlistUpdate = () => {
      loadWatchlist();
    };

    window.addEventListener('watchlist-updated', handleWatchlistUpdate);
    return () => {
      window.removeEventListener('watchlist-updated', handleWatchlistUpdate);
    };
  }, [loadWatchlist]);

  const isInWatchlist = useCallback(
    (address: string) => {
      return watchlist.some((token) => token.address === address);
    },
    [watchlist]
  );

  const addToWatchlist = useCallback((tokenMetadata: TokenMetaData) => {
    const watchlistToken: WatchlistToken = {
      address: tokenMetadata?.birdeye?.address ?? '',
      name: tokenMetadata?.birdeye?.name ?? '',
      symbol: tokenMetadata?.birdeye?.symbol ?? '',
      logoURI: tokenMetadata?.birdeye?.logoURI ?? '',
      price: tokenMetadata?.birdeye?.price ?? 0,
      marketCap: tokenMetadata?.birdeye?.marketCap ?? 0,
      priceChange24hPercent: tokenMetadata?.birdeye?.priceChange24hPercent ?? 0
    };

    setWatchlist((prev) => {
      // Check if token already exists at the top
      if (prev.length > 0 && prev[0].address === tokenMetadata?.birdeye?.address) {
        return prev; // No change needed, already at top
      }

      const filtered = prev.filter((t) => t.address !== tokenMetadata?.birdeye?.address);
      const updated = [watchlistToken, ...filtered].slice(0, MAX_WATCHLIST_TOKENS);

      localStorage.setItem(WATCHLIST_KEY, JSON.stringify(updated));

      // Notify all components about watchlist update (defer to avoid render issues)
      setTimeout(() => {
        window.dispatchEvent(new CustomEvent('watchlist-updated'));
      }, 0);

      return updated;
    });
  }, []);

  const removeFromWatchlist = useCallback((address: string) => {
    setWatchlist((prev) => {
      const updated = prev.filter((token) => token.address !== address);

      localStorage.setItem(WATCHLIST_KEY, JSON.stringify(updated));

      // Notify all components about watchlist update (defer to avoid render issues)
      setTimeout(() => {
        window.dispatchEvent(new CustomEvent('watchlist-updated'));
      }, 0);

      return updated;
    });
  }, []);

  const toggleWatchlist = useCallback(
    (tokenMetadata: TokenMetaData) => {
      if (isInWatchlist(tokenMetadata?.birdeye?.address ?? '')) {
        removeFromWatchlist(tokenMetadata?.birdeye?.address ?? '');
      } else {
        addToWatchlist(tokenMetadata);
      }
    },
    [isInWatchlist, removeFromWatchlist, addToWatchlist]
  );

  return {
    watchlist,
    isInWatchlist,
    addToWatchlist,
    removeFromWatchlist,
    toggleWatchlist
  };
};
