'use client';

import React, { createContext, useContext, ReactNode, SetStateAction, Dispatch, useState, useEffect } from 'react';
import { usePathname, useParams } from 'next/navigation';
import axios from 'axios';
import { TokenMetaData } from '@/types/api';

declare global {
  interface Window {
    gTokenAddress: string;
  }
}

const DEFAULT_TOKEN_ADDRESS = '9qiKN1QnuUVtZXhRWo86Prnr3Lsm933MvJ8phrt5ah8Y';

interface TokenInfoContextType {
  tokenAddress: string;
  setTokenAddress: Dispatch<SetStateAction<string>>;
  tokenMetadata: TokenMetaData | null;
  setTokenMetadata: Dispatch<SetStateAction<TokenMetaData | null>>;
  refreshTokenData: () => Promise<void>;
  isLoading: boolean;
}

const TokenInfoContext = createContext<TokenInfoContextType | undefined>(undefined);

export function TokenInfoProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const params = useParams();

  const [tokenAddress, setTokenAddress] = useState(() => getAddressFromRoute());
  const [tokenMetadata, setTokenMetadata] = useState<TokenMetaData | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // Extract address from route params or pathname
  function getAddressFromRoute(): string {
    if (params?.address && typeof params.address === 'string') {
      return params.address;
    }

    const pathParts = pathname.split('/');
    if (pathParts[1] === 'token' && pathParts[2]) {
      return pathParts[2];
    }

    return DEFAULT_TOKEN_ADDRESS;
  }

  // Main function to fetch all token data
  const fetchTokenData = async (address: string): Promise<void> => {
    if (!address) return;

    setIsLoading(true);

    try {
      // Fetch core data from all sources in parallel
      const [birdeyeData, jupiterDataResult] = await Promise.allSettled([
        axios.get(`/api/birdeye/defi?endpoint=token-info&address=${address}`).then(response => {
          if (!response.data.success) {
            throw new Error('Birdeye API returned unsuccessful response');
          }
          return response.data.data;
        }),
        axios.get(`/api/jupiter?endpoint=token-search&address=${address}`).then(response => {
          if (!response.data.success) {
            return null;
          }
          return response.data.data;
        })
      ]);

      const birdeye = birdeyeData.status === 'fulfilled' ? birdeyeData.value : null;
      const jupiter = jupiterDataResult.status === 'fulfilled' ? jupiterDataResult.value : null;

      if (!birdeye) {
        console.warn('No Birdeye data available for token:', address);
        setTokenMetadata(null);
        return;
      }

      // Create metadata object with nested birdeye and jupiter data
      const combinedMetadata: TokenMetaData = {
        birdeye: birdeye,
        jupiter: jupiter
      };

      setTokenMetadata(combinedMetadata);
    } catch (error) {
      console.error('Error fetching token data:', error);
      setTokenMetadata(null);
    } finally {
      setIsLoading(false);
    }
  };

  // Refresh function for manual data refresh
  const refreshTokenData = async (): Promise<void> => {
    await fetchTokenData(tokenAddress);
  };

  // Update tokenAddress when route changes
  useEffect(() => {
    const newAddress = getAddressFromRoute();
    if (newAddress !== tokenAddress) {
      setTokenAddress(newAddress);
      setTokenMetadata(null);
    }
  }, [pathname, params?.address]);

  // Fetch token data when address changes
  useEffect(() => {
    window.gTokenAddress = tokenAddress;
    fetchTokenData(tokenAddress);
  }, [tokenAddress]);

  return (
    <TokenInfoContext.Provider
      value={{
        tokenAddress,
        setTokenAddress,
        tokenMetadata,
        setTokenMetadata,
        refreshTokenData,
        isLoading
      }}
    >
      {children}
    </TokenInfoContext.Provider>
  );
}

export function useTokenInfo() {
  const context = useContext(TokenInfoContext);

  if (context === undefined) {
    throw new Error('useTokenInfo must be used within a TokenInfoProvider');
  }

  return context;
}
