import { useState, useEffect, useCallback } from 'react';

const RECENT_TOKENS_KEY = 'recentTokens';
const MAX_RECENT_TOKENS = 5;

interface RecentToken {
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

export const useRecentTokens = () => {
  const [recentTokens, setRecentTokens] = useState<RecentToken[]>([]);

  const loadRecentTokens = useCallback(() => {
    try {
      const stored = localStorage.getItem(RECENT_TOKENS_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        setRecentTokens(parsed);
        return parsed;
      }
    } catch (e) {
      console.error('Failed to parse recent tokens', e);
      localStorage.removeItem(RECENT_TOKENS_KEY);
    }
    return [];
  }, []);

  useEffect(() => {
    loadRecentTokens();

    // Listen for custom recent tokens update events
    const handleRecentTokensUpdate = () => {
      loadRecentTokens();
    };

    window.addEventListener('recent-tokens-updated', handleRecentTokensUpdate);
    return () => {
      window.removeEventListener('recent-tokens-updated', handleRecentTokensUpdate);
    };
  }, [loadRecentTokens]);

  const addToRecentTokens = useCallback((tokenInfo: RecentToken) => {
    setRecentTokens((prev) => {
      // Check if token already exists at the top
      if (prev.length > 0 && prev[0].address === tokenInfo.address) {
        return prev; // No change needed, already at top
      }

      const filtered = prev.filter((t) => t.address !== tokenInfo.address);
      const updated = [tokenInfo, ...filtered].slice(0, MAX_RECENT_TOKENS);

      localStorage.setItem(RECENT_TOKENS_KEY, JSON.stringify(updated));

      // Notify all components about recent tokens update (defer to avoid render issues)
      setTimeout(() => {
        window.dispatchEvent(new CustomEvent('recent-tokens-updated'));
      }, 0);

      return updated;
    });
  }, []);

  const clearRecentTokens = useCallback(() => {
    setRecentTokens([]);
    localStorage.removeItem(RECENT_TOKENS_KEY);

    // Notify all components about recent tokens update
    setTimeout(() => {
      window.dispatchEvent(new CustomEvent('recent-tokens-updated'));
    }, 0);
  }, []);

  return {
    recentTokens,
    addToRecentTokens,
    clearRecentTokens,
    maxRecentTokens: MAX_RECENT_TOKENS
  };
};
