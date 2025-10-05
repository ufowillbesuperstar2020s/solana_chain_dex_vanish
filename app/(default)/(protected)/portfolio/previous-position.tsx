'use client';

import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { LiaSortUpSolid } from 'react-icons/lia';
import { LiaSortDownSolid } from 'react-icons/lia';
import { RiEyeCloseLine } from 'react-icons/ri';
import axios from 'axios';
import { toast } from 'react-toastify';
import { Icons } from '@/components/ui/icons';
import PnlCard from '@/components/ui/pnl-card';

interface TokenMetaData {
  logoURI: string;
  tokenAddress: string;
  tokenName: string;
  invested: number;
  sold: number;
  holding: number;
  profit: number;
  pnlPercentage: string;
}

const previousPositionHeaders = [
  {
    key: 'token',
    label: 'TOKEN',
    type: 'text',
    minWidth: '200px',
    width: '30%',
    align: 'left'
  },
  {
    key: 'invested',
    label: 'INVESTED',
    type: 'number',
    minWidth: '120px',
    width: '20%',
    align: 'center'
  },
  {
    key: 'sold',
    label: 'SOLD',
    type: 'number',
    minWidth: '120px',
    width: '20%',
    align: 'center'
  },
  {
    key: 'pnl',
    label: 'PNL',
    type: 'number',
    minWidth: '120px',
    width: '20%',
    align: 'center'
  },
  {
    key: 'action',
    label: '',
    type: 'action',
    minWidth: '80px',
    width: '10%',
    align: 'center'
  }
];

const PreviousTokenRow = React.memo(
  ({
    token,
    index,
    isCopied,
    onCopyAddress,
    onTokenClick,
    onFlexClick,
    headers
  }: {
    token: TokenMetaData;
    index: number;
    isCopied: { address: string; index: number };
    onCopyAddress: (address: string, index: number) => void;
    onTokenClick: (address: string) => void;
    onFlexClick: (token: TokenMetaData) => void;
    headers: any[];
  }) => {
    const handleCopyClick = useCallback(
      (e: React.MouseEvent) => {
        e.stopPropagation();
        onCopyAddress(token.tokenAddress, index);
      },
      [token.tokenAddress, index, onCopyAddress]
    );

    const handleRowClick = useCallback(() => {
      onTokenClick(token.tokenAddress);
    }, [token.tokenAddress, onTokenClick]);

    const handleFlexClick = useCallback(
      (e: React.MouseEvent) => {
        e.stopPropagation();
        onFlexClick(token);
      },
      [token, onFlexClick]
    );

    return (
      <div
        className="flex min-w-max cursor-pointer items-center whitespace-nowrap transition duration-200 hover:bg-black-700"
        onClick={handleRowClick}
      >
        {headers.map((header, headerIndex) => (
          <div
            key={headerIndex}
            className="flex items-center py-1 text-sm"
            style={{
              width: header.width,
              minWidth: header.minWidth,
              justifyContent:
                header.align === 'center' ? 'center' : header.align === 'right' ? 'flex-end' : 'flex-start',
              paddingLeft: header.align === 'left' ? '8px' : '0',
              paddingRight: header.align === 'right' ? '8px' : '0'
            }}
          >
            {header.key === 'token' ? (
              <div className="flex items-center gap-3">
                <Image
                  src={token.logoURI || '/images/FallbackCoin.webp'}
                  width={35}
                  height={35}
                  alt={token.tokenName || 'Token Image'}
                  className="rounded-full"
                  onError={(e) => (e.currentTarget.src = '/images/FallbackCoin.webp')}
                  unoptimized
                />
                <div className="flex items-center gap-1">
                  <div className="text-xs text-gray-100">{token.tokenName}</div>
                  <button className="text-black-400 hover:text-gray-200" onClick={handleCopyClick}>
                    {isCopied.address === token.tokenAddress && isCopied.index === index ? (
                      <Icons icon="doubleCheck" size={16} className="text-gray-200" />
                    ) : (
                      <Icons icon="copy" size={16} />
                    )}
                  </button>
                </div>
              </div>
            ) : header.key === 'invested' ? (
              <span className="font-mono text-gray-200">{token.invested.toFixed(3)} SOL</span>
            ) : header.key === 'sold' ? (
              <span className="font-mono text-gray-200">{token.sold.toFixed(3)} SOL</span>
            ) : header.key === 'pnl' ? (
              <div className="flex flex-col">
                <div
                  className={`text-center font-mono text-xs ${token.profit > 0 ? 'text-[#3DFF74]' : 'text-[#FF3A68]'}`}
                >
                  {token.profit.toFixed(3)} SOL
                </div>
                <div className="text-center font-mono text-xs text-gray-200">
                  {token.profit > 0 ? `+${token.pnlPercentage}%` : `${token.pnlPercentage}%`}
                </div>
              </div>
            ) : header.key === 'action' ? (
              <button
                className="flex h-6 w-12 items-center justify-center rounded border border-cyan-300 bg-gradient-to-br from-cyan-300/10 to-cyan-300/5 hover:from-cyan-300/20 hover:to-cyan-300/10 transition-all duration-200"
                onClick={handleFlexClick}
              >
                <div className="font-mono text-[9px] font-bold leading-snug text-neutral-200">Flex</div>
              </button>
            ) : null}
          </div>
        ))}
      </div>
    );
  }
);

const PreviousPositionTable = React.memo(
  ({
    tokens,
    isCopied,
    onCopyAddress,
    onTokenClick,
    onFlexClick,
    loading
  }: {
    tokens: TokenMetaData[];
    isCopied: { address: string; index: number };
    onCopyAddress: (address: string, index: number) => void;
    onTokenClick: (address: string) => void;
    onFlexClick: (token: TokenMetaData) => void;
    loading: boolean;
  }) => {
    const headerRef = useRef<HTMLDivElement>(null);
    const bodyRef = useRef<HTMLDivElement>(null);

    const handleHeaderScroll = useCallback((e: React.UIEvent<HTMLDivElement>) => {
      if (bodyRef.current) {
        bodyRef.current.scrollLeft = e.currentTarget.scrollLeft;
      }
    }, []);

    const handleBodyScroll = useCallback((e: React.UIEvent<HTMLDivElement>) => {
      if (headerRef.current) {
        headerRef.current.scrollLeft = e.currentTarget.scrollLeft;
      }
    }, []);

    const headers = useMemo(() => previousPositionHeaders, []);

    if (loading) {
      return (
        <div className="flex h-32 items-center justify-center">
          <div className="text-gray-400">Loading...</div>
        </div>
      );
    }

    return (
      <div className="relative h-full max-h-[400px] w-full bg-black-800 font-mono shadow-sm">
        <div className="border-b px-3 py-3 border-black-400">
          <div className="text-sm font-semibold text-gray-100">Previous Positions</div>
        </div>

        <div className="relative">
          {/* Header */}
          <div
            ref={headerRef}
            onScroll={handleHeaderScroll}
            className={`sticky flex overflow-x-auto border-b border-black-400 bg-black-800 text-xs font-semibold uppercase text-[#979797] ${tokens.length > 10 ? 'pr-[4px]' : ''
              }`}
          >
            {headers.map((header, index) => (
              <div
                key={index}
                className="flex items-center whitespace-nowrap pb-2 pt-2 text-xs"
                style={{
                  width: header.width,
                  minWidth: header.minWidth,
                  justifyContent:
                    header.align === 'center' ? 'center' : header.align === 'right' ? 'flex-end' : 'flex-start',
                  paddingLeft: header.align === 'left' ? '8px' : '0',
                  paddingRight: header.align === 'right' ? '8px' : '0'
                }}
              >
                {header.key !== 'action' && (
                  <div className="flex items-center gap-1">
                    <span>{header.label}</span>
                    {header.type === 'number' && (
                      <>
                        <button className="flex flex-col hover:text-gray-200">
                          <LiaSortUpSolid />
                          <LiaSortDownSolid style={{ marginTop: -5 }} />
                        </button>
                        <button className="hover:text-gray-200">
                          <RiEyeCloseLine />
                        </button>
                      </>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Body */}
          <div ref={bodyRef} onScroll={handleBodyScroll} className="max-h-[280px] min-h-[280px] overflow-auto">
            <div className="divide-y divide-black-400">
              {tokens.length === 0 ? (
                <div className="flex h-32 items-center justify-center text-gray-400">No previous positions found</div>
              ) : (
                tokens.map((token, index) => (
                  <PreviousTokenRow
                    key={`${token.tokenAddress}-${index}`}
                    token={token}
                    index={index}
                    isCopied={isCopied}
                    onCopyAddress={onCopyAddress}
                    onTokenClick={onTokenClick}
                    onFlexClick={onFlexClick}
                    headers={headers}
                  />
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }
);

const PreviousPosition = () => {
  const router = useRouter();
  const [tokens, setTokens] = useState<TokenMetaData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isCopied, setIsCopied] = useState({
    address: '',
    index: -1
  });
  const [isPnlModalOpen, setIsPnlModalOpen] = useState(false);
  const [selectedToken, setSelectedToken] = useState<TokenMetaData | null>(null);

  const handleCopyAddress = useCallback(async (address: string, index: number) => {
    try {
      await window.navigator.clipboard.writeText(address);
      setIsCopied({ address, index });
      toast.success('Address copied to clipboard');
      setTimeout(() => {
        setIsCopied({ address: '', index: -1 });
      }, 2000);
    } catch (err) {
      console.log('Unable to copy to clipboard.', err);
    }
  }, []);

  const handleTokenClick = useCallback(
    (address: string) => {
      router.push(`/token/${address}`);
    },
    [router]
  );

  const handleFlexClick = useCallback((token: TokenMetaData) => {
    setSelectedToken(token);
    setIsPnlModalOpen(true);
  }, []);

  const handleClosePnlModal = useCallback(() => {
    setIsPnlModalOpen(false);
    setSelectedToken(null);
  }, []);

  useEffect(() => {
    const fetchPortfolioData = async () => {
      try {
        setLoading(true);

        // Fetch PNL data
        const { data: pnlResponse } = await axios.get('https://api.vanish.trade/v3/trade/pnl', {
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json'
          }
        });

        const pnlInfo = pnlResponse?.pnls;

        if (pnlInfo) {
          const tokenList: TokenMetaData[] = await Promise.all(
            Object.keys(pnlInfo)
              .filter((tokenAddress) => pnlInfo[tokenAddress].holding == 0) // Filter tokens with holding > 0
              .map(async (tokenAddress) => {
                const tokenData = pnlInfo[tokenAddress];

                // Fetch token metadata
                const response = await axios.get(
                  `/api/birdeye/defi?endpoint=token-info&address=${tokenAddress}`
                );

                const data = response.data;

                if (!data.success) {
                  throw new Error('Failed to fetch token metadata');
                }

                const metadata = data.data;

                // Process token data
                const logoURI = metadata.logoURI;
                const invested = tokenData.invested / Math.pow(10, 9);
                const sold = tokenData.sold / Math.pow(10, 9);
                const holding = tokenData.holding / Math.pow(10, 9);
                const profit = tokenData.profit / Math.pow(10, 9);
                const pnlPercentage = ((profit / invested) * 100).toFixed(2);

                return {
                  logoURI,
                  tokenAddress,
                  tokenName: metadata.name || tokenAddress,
                  invested,
                  sold,
                  holding,
                  profit,
                  pnlPercentage
                };
              })
          );

          setTokens(tokenList);
        }
      } catch (err: any) {
        console.log(err.message);
      } finally {
        setLoading(false);
      }
    };

    const fetchMockData = async () => {
      try {
        setLoading(true);

        // Example mock data
        const mockTokens: TokenMetaData[] = [
          {
            logoURI: '/images/FallbackCoin.webp',
            tokenAddress: 'So11111111111111111111111111111111111111112',
            tokenName: 'Solana',
            invested: 150,
            sold: 180,
            holding: 0,
            profit: 30,
            pnlPercentage: ((30 / 150) * 100).toFixed(2)
          },
          {
            logoURI: '/images/FallbackCoin.webp',
            tokenAddress: 'Bo11111111111111111111111111111111111111112',
            tokenName: 'Bonk',
            invested: 200,
            sold: 170,
            holding: 0,
            profit: -30,
            pnlPercentage: ((-30 / 200) * 100).toFixed(2)
          },
          {
            logoURI: '/images/FallbackCoin.webp',
            tokenAddress: 'Bo11111111111111111111111111111111111111113',
            tokenName: 'Bonk2',
            invested: 200,
            sold: 170,
            holding: 0,
            profit: -30,
            pnlPercentage: ((-30 / 200) * 100).toFixed(2)
          },
          {
            logoURI: '/images/FallbackCoin.webp',
            tokenAddress: 'Bo11111111111111111111111111111111111111114',
            tokenName: 'Bonk3',
            invested: 200,
            sold: 170,
            holding: 0,
            profit: -30,
            pnlPercentage: ((-30 / 200) * 100).toFixed(2)
          },
          {
            logoURI: '/images/FallbackCoin.webp',
            tokenAddress: 'Bo11111111111111111111111111111111111111115',
            tokenName: 'Bonk4',
            invested: 200,
            sold: 170,
            holding: 0,
            profit: -30,
            pnlPercentage: ((-30 / 200) * 100).toFixed(2)
          },
          {
            logoURI: '/images/FallbackCoin.webp',
            tokenAddress: 'Bo11111111111111111111111111111111111111116',
            tokenName: 'Bonk5',
            invested: 200,
            sold: 170,
            holding: 0,
            profit: -30,
            pnlPercentage: ((-30 / 200) * 100).toFixed(2)
          }
        ];

        setTokens(mockTokens);
      } catch (err: any) {
        setError(err.message || 'Unknown error');
      } finally {
        setLoading(false);
      }
    };

    fetchMockData();
  }, []);

  const memoizedTokens = useMemo(() => tokens, [tokens]);

  return (
    <>
      <div className="p-2">
        <PreviousPositionTable
          tokens={memoizedTokens}
          isCopied={isCopied}
          onCopyAddress={handleCopyAddress}
          onTokenClick={handleTokenClick}
          onFlexClick={handleFlexClick}
          loading={loading}
        />
      </div>

      {/* PNL Modal */}
      {selectedToken && (
        <PnlCard
          isOpen={isPnlModalOpen}
          onClose={handleClosePnlModal}
          profitAmount={Math.abs(selectedToken.profit)}
          silentRewardsAmount={selectedToken.profit * 0.05}
          referralLink="vanish.trade/ref=5TR9L"
        />
      )}
    </>
  );
};

export default PreviousPosition;
