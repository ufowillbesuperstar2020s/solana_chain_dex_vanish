'use client';

import { useEffect, useState, useMemo, useCallback, useRef, memo, RefObject } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { FaChartLine } from 'react-icons/fa6';
import { IoWalletSharp } from 'react-icons/io5';
import { IoIosArrowForward, IoIosArrowBack, IoIosArrowDown, IoIosArrowUp } from 'react-icons/io';
import { Icons } from './icons';
import { getBalances } from '@/utils/wallet/getBalance';
import { processWalletBalances } from '@/utils/token/getTokenInfo';
import { getTokenInfo } from '@/utils/token/getTokenInfo';
import { useUser } from '@/providers/user-provider';
import { TokenInfo } from '@/types/api';

// Extract social links component
const SocialLinks = memo(function SocialLinks() {
  return (
    <div className="flex items-center gap-3">
      <button
        className="text-black-100 hover:text-gray-200"
        onClick={() => window.open('https://x.com/vanishtrade', '_blank')}
      >
        <Icons icon="twitter" size={16} height={12} />
      </button>
      <button
        className="text-black-100 hover:text-gray-200"
        onClick={() => window.open('https://discord.gg/vanishtrade', '_blank')}
      >
        <Icons icon="discord" size={16} height={12} />
      </button>
      <button
        className="flex items-center gap-1 text-black-100 hover:text-gray-200"
        onClick={() => window.open('https://docs.vanish.trade', '_blank')}
      >
        <Icons icon="docs" size={16} height={14} />
        <span className="font-mono text-sm font-normal leading-none">Docs</span>
      </button>
    </div>
  );
});

// Extract token item component
const TokenItem = memo(function TokenItem({ token, onClick }: { token: TokenInfo; onClick: () => void }) {
  const tokenValue = token.tokenBalance.toFixed(2);
  const tokenPnl = token.tokenBalance.toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 3
  });
  const isPnlNegative = Number(token.tokenBalance) < 0;

  return (
    <div
      onClick={onClick}
      className="token-item flex shrink-0 cursor-pointer items-center gap-2 text-gray-200"
      title={`value: ${tokenValue}, pnl: ${tokenPnl}`}
    >
      <div className="flex items-center gap-1">
        <Image
          className="box-content h-[20px] w-[20px] rounded-full border-2 border-white dark:border-gray-800"
          src={token.tokenLogo || '/images/FallbackCoin.webp'}
          width={20}
          height={20}
          alt={`${token.tokenName} logo`}
          unoptimized
        />
        <p className="text-ConsolasBold text-xs">{token.tokenSymbol}</p>
      </div>
      <div className="flex items-center gap-1">
        <div className="flex items-center font-mono text-xs leading-none text-gray-200">
          <Icons icon="sol" size={16} />
          {tokenValue}
        </div>
        <div
          className={`flex items-center font-mono text-xs leading-none ${isPnlNegative ? 'text-[#FF4D4D]' : 'text-[#3DFF74]'
            }`}
        >
          {isPnlNegative ? '-' : '+'}
          <Icons icon="sol" size={16} />
          {tokenPnl}
        </div>
      </div>
    </div>
  );
});

// Extract token list component with drag scroll functionality
const TokenList = memo(function TokenList({
  tokens,
  onTokenClick,
  sliderRef,
  showLeftGradient,
  showRightGradient,
  onScroll,
  dragHandlers
}: {
  tokens: TokenInfo[];
  onTokenClick: (address: string) => void;
  sliderRef: RefObject<HTMLDivElement>;
  showLeftGradient: boolean;
  showRightGradient: boolean;
  onScroll: (e: React.UIEvent<HTMLDivElement>) => void;
  dragHandlers: {
    onMouseDown: (e: React.MouseEvent) => void;
    onMouseUp: () => void;
    onMouseMove: (e: React.MouseEvent) => void;
    onMouseLeave: () => void;
    onTouchStart: (e: React.TouchEvent) => void;
    onTouchEnd: () => void;
    onTouchMove: (e: React.TouchEvent) => void;
  };
}) {
  return (
    <div className="relative flex w-full items-center">
      {showLeftGradient && (
        <div className="pointer-events-none absolute left-0 top-0 z-10 h-full w-12 bg-gradient-to-r from-black-800 to-transparent" />
      )}
      <div
        ref={sliderRef}
        className="flex w-full cursor-grab items-center gap-3 overflow-hidden active:cursor-grabbing"
        onMouseDown={dragHandlers.onMouseDown}
        onMouseUp={dragHandlers.onMouseUp}
        onMouseMove={dragHandlers.onMouseMove}
        onMouseLeave={dragHandlers.onMouseLeave}
        onTouchStart={dragHandlers.onTouchStart}
        onTouchEnd={dragHandlers.onTouchEnd}
        onTouchMove={dragHandlers.onTouchMove}
        onScroll={onScroll}
        key={tokens.length}
      >
        {tokens.map((token, index) => (
          <TokenItem
            key={`${token.tokenAddress}-${index}`}
            token={token}
            onClick={() => onTokenClick(token.tokenAddress)}
          />
        ))}
      </div>
      {showRightGradient && (
        <div className="pointer-events-none absolute right-0 top-0 z-10 h-full w-12 bg-gradient-to-l from-black-800 to-transparent" />
      )}
    </div>
  );
});

export default function Footer() {
  const router = useRouter();
  const { vanishBalance, walletAddress, isVanish, isAuth } = useUser();
  const [holdingTokens, setHoldingTokens] = useState<TokenInfo[]>([]);
  const [solPrice, setSolPrice] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [showPositions, setShowPositions] = useState(false);
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [startX, setStartX] = useState(0);
  const [scrollLeft, setScrollLeft] = useState(0);
  const [showLeftGradient, setShowLeftGradient] = useState(false);
  const [showRightGradient, setShowRightGradient] = useState(false);
  const sliderRef = useRef<HTMLDivElement>(null);

  const fetchData = useCallback(async () => {
    if (!walletAddress || !isAuth) return;

    setIsLoading(true);
    try {
      const balance = await getBalances(true);
      if (!balance) return;

      const tokens = await processWalletBalances(balance);
      setHoldingTokens(tokens);

      const solanaInfo = await getTokenInfo('So11111111111111111111111111111111111111112');
      setSolPrice(solanaInfo?.price ?? 0);
    } catch (error) {
      console.error('Error fetching wallet data:', error);
    } finally {
      setIsLoading(false);
    }
  }, [walletAddress, isAuth]);

  useEffect(() => {
    fetchData();
  }, [fetchData, isVanish]);

  const togglePositions = useCallback(() => {
    setShowPositions((prev) => !prev);
  }, []);

  const toggleMobileMenu = useCallback(() => {
    setShowMobileMenu((prev) => !prev);
  }, []);

  // Memoize filtered tokens
  const filteredTokens = useMemo(
    () => holdingTokens.filter((token) => token.tokenBalance > 0 && token.tokenSymbol !== 'SOL'),
    [holdingTokens]
  );

  // Memoize drag handlers
  const dragHandlers = useMemo(
    () => ({
      onMouseDown: (e: React.MouseEvent) => {
        if (!sliderRef.current) return;
        setIsDragging(true);
        setStartX(e.pageX - sliderRef.current.offsetLeft);
        setScrollLeft(sliderRef.current.scrollLeft);
      },
      onMouseUp: () => setIsDragging(false),
      onMouseMove: (e: React.MouseEvent) => {
        if (!isDragging || !sliderRef.current) return;
        e.preventDefault();
        const x = e.pageX - sliderRef.current.offsetLeft;
        const walk = (x - startX) * 2;
        sliderRef.current.scrollLeft = scrollLeft - walk;
      },
      onMouseLeave: () => setIsDragging(false),
      onTouchStart: (e: React.TouchEvent) => {
        if (!sliderRef.current) return;
        setIsDragging(true);
        setStartX(e.touches[0].pageX - sliderRef.current.offsetLeft);
        setScrollLeft(sliderRef.current.scrollLeft);
      },
      onTouchEnd: () => setIsDragging(false),
      onTouchMove: (e: React.TouchEvent) => {
        if (!isDragging || !sliderRef.current) return;
        const x = e.touches[0].pageX - sliderRef.current.offsetLeft;
        const walk = (x - startX) * 2;
        sliderRef.current.scrollLeft = scrollLeft - walk;
      }
    }),
    [isDragging, startX, scrollLeft]
  );

  // Memoize token click handler
  const handleTokenClick = useCallback(
    (address: string) => {
      router.push(`/token/${address}`);
    },
    [router]
  );

  const checkScroll = useCallback(() => {
    if (!sliderRef.current) return;
    const { scrollLeft, scrollWidth, clientWidth } = sliderRef.current;
    setShowLeftGradient(scrollLeft > 0);
    setShowRightGradient(scrollLeft < scrollWidth - clientWidth - 1);
  }, []);

  useEffect(() => {
    if (!isAuth) {
      setHoldingTokens([]);
      setSolPrice(null);
      setIsLoading(false);
      setShowPositions(false);
      setShowMobileMenu(false);
    }
  }, [isAuth]);

  useEffect(() => {
    checkScroll();
    window.addEventListener('resize', checkScroll);
    return () => window.removeEventListener('resize', checkScroll);
  }, [checkScroll]);

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    checkScroll();
  };

  if (isLoading) {
    return (
      <div className="sticky bottom-0 mx-2 flex min-h-[34px] items-center bg-white px-2 shadow-sm dark:bg-black-800 sm:mx-4 sm:px-4">
        <p className="text-ConsolasBold text-sm text-gray-200">Loading positions...</p>
      </div>
    );
  }

  return (
    <footer className="sticky bottom-0">
      {/* Mobile Layout */}
      <div className="mx-2 bg-black-800 shadow-sm md:hidden">
        {/* Main Footer Bar */}
        <div className={`flex min-h-[34px] items-center ${isAuth ? 'justify-between' : 'justify-end'} px-3`}>
          {isAuth ? (
            <>
              {/* Left Section - Wallet Info */}
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-0.5" title="SOL Balance">
                  <IoWalletSharp color="#999999" size={14} />
                  <div className="flex items-center font-mono text-sm leading-none text-gray-200">
                    <Icons icon="gradientSol" size={16} />
                    <span title={vanishBalance.toString()}>{vanishBalance?.toFixed(3) ?? '0.000'}</span>
                  </div>
                </div>
                <div className="flex items-center gap-0.5" title="Positions Value">
                  <Icons icon="positions" size={14} className="text-gray-200" />
                  <div className="flex items-center font-mono text-sm leading-none text-gray-200">
                    <Icons icon="sol" size={16} />
                    0.00
                  </div>
                </div>
              </div>

              {/* Right Section - Controls */}
              <div className="flex items-center gap-2">
                <div className="flex items-center">
                  <Icons icon="gradientSol" size={16} />
                  <div className="font-mono text-sm font-normal leading-none text-gray-200" title={String(solPrice)}>
                    ${solPrice?.toFixed(2)}
                  </div>
                </div>
                <button
                  onClick={toggleMobileMenu}
                  className="flex touch-manipulation items-center gap-1"
                  aria-label="Toggle menu"
                >
                  {showMobileMenu ? (
                    <IoIosArrowDown color="#E5E7EB" size={16} />
                  ) : (
                    <IoIosArrowUp color="#E5E7EB" size={16} />
                  )}
                </button>
              </div>
            </>
          ) : (
            <SocialLinks />
          )}
        </div>

        {/* Expandable Section */}
        {showMobileMenu && (
          <div className="space-y-2 border-t border-black-400 px-3 py-2">
            <div className="flex items-center justify-between">
              {/* PNL */}
              <div
                className={`flex items-center gap-2 ${0 < 0 ? 'text-[#FF4D4D]' : 'text-[#3DFF74]'}`}
                title="Positions PNL"
              >
                <FaChartLine size={12} />
                <div className="flex items-center font-mono text-sm leading-none">
                  {Number(0) < 0 ? '-' : '+'}
                  <Icons icon="sol" size={16} />
                  {Math.abs(Number(0)).toFixed(2)}
                </div>
              </div>

              {/* Social Links */}
              <SocialLinks />
            </div>

            <div className="flex min-w-0 flex-1 items-center">
              <button
                onClick={togglePositions}
                className={`flex flex-shrink-0 items-center gap-1 ${showPositions ? 'flex-row-reverse' : ''}`}
              >
                {!showPositions && (
                  <span className="whitespace-nowrap font-mono text-sm text-gray-200">Show Positions</span>
                )}

                {showPositions ? (
                  <IoIosArrowBack color="#E5E7EB" size={18} />
                ) : (
                  <IoIosArrowForward color="#E5E7EB" size={18} />
                )}
              </button>
              {filteredTokens.length > 0 && (
                <div className="relative flex min-w-0 flex-1 items-center">
                  {showPositions && (
                    <div className="relative flex min-w-0 flex-1 items-center overflow-hidden">
                      <TokenList
                        tokens={filteredTokens}
                        onTokenClick={handleTokenClick}
                        sliderRef={sliderRef}
                        showLeftGradient={showLeftGradient}
                        showRightGradient={showRightGradient}
                        onScroll={handleScroll}
                        dragHandlers={dragHandlers}
                      />
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Desktop Layout */}
      <div
        className={`mx-4 hidden h-[34px] min-h-[34px] items-center ${isAuth ? 'justify-between' : 'justify-end'} bg-black-800 px-4 shadow-sm md:flex`}
      >
        {isAuth && (
          <div className="flex min-w-0 flex-1 gap-2 items-center">
            <div className="flex flex-shrink-0 items-center gap-2">
              <div className="flex items-center gap-0.5" title="SOL Balance">
                <IoWalletSharp color="#999999" size={14} />
                <div className="flex items-center font-mono text-sm leading-none text-gray-200">
                  <Icons icon="gradientSol" size={16} />
                  <span title={vanishBalance.toString()}>{vanishBalance?.toFixed(3) ?? '0.000'}</span>
                </div>
              </div>
              <div className="flex items-center gap-0.5" title="Positions Value">
                <Icons icon="positions" size={14} className="text-gray-200" />
                <div className="flex items-center font-mono text-sm leading-none text-gray-200">
                  <Icons icon="sol" size={16} />
                  0.00
                </div>
              </div>
              <div
                className={`flex items-center gap-0.5 ${0 < 0 ? 'text-[#FF4D4D]' : 'text-[#3DFF74]'}`}
                title="Positions PNL"
              >
                <FaChartLine size={14} />
                <div className="flex items-center font-mono text-sm leading-none">
                  {Number(0) < 0 ? '-' : '+'}
                  <Icons icon="sol" size={16} />
                  {Math.abs(Number(0)).toFixed(2)}
                </div>
              </div>
            </div>
            {filteredTokens.length > 0 && (
              <div className="relative flex min-w-0 flex-1 items-center">
                <button
                  onClick={togglePositions}
                  className={`flex flex-shrink-0 items-center gap-1 ${showPositions ? 'flex-row-reverse' : ''}`}
                >
                  {!showPositions && (
                    <span className="whitespace-nowrap font-mono text-sm text-gray-200">Show Positions</span>
                  )}

                  {showPositions ? (
                    <IoIosArrowBack color="#E5E7EB" size={18} />
                  ) : (
                    <IoIosArrowForward color="#E5E7EB" size={18} />
                  )}
                </button>
                {showPositions && (
                  <div className="relative flex min-w-0 flex-1 items-center overflow-hidden">
                    <TokenList
                      tokens={filteredTokens}
                      onTokenClick={handleTokenClick}
                      sliderRef={sliderRef}
                      showLeftGradient={showLeftGradient}
                      showRightGradient={showRightGradient}
                      onScroll={handleScroll}
                      dragHandlers={dragHandlers}
                    />
                  </div>
                )}
              </div>
            )}
          </div>
        )}
        <div className="relative z-20 flex flex-shrink-0 items-center gap-3">
          {isAuth && (
            <div className="flex items-center gap-0.5">
              <Icons icon="gradientSol" size={16} />
              <div className="font-mono text-sm font-normal leading-none text-gray-200" title={String(solPrice)}>
                ${solPrice?.toFixed(2)}
              </div>
            </div>
          )}
          <SocialLinks />
        </div>
      </div>
    </footer>
  );
}
