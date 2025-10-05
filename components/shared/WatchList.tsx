'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { IoIosArrowUp, IoIosArrowForward, IoIosArrowDown } from 'react-icons/io';
import Icons from '@/components/ui/icons';
import { Switch } from '@/components/ui/switch';
import { useWatchList } from '@/hooks/useWatchList';
import { formatMC, formatLongNumber } from '@/utils';

export default function WatchList() {
  const [isOpen, setIsOpen] = useState(true);
  const [isPriceOrMC, setIsPriceOrMC] = useState('price');
  const { watchlist } = useWatchList();
  const router = useRouter();
  const [isDragging, setIsDragging] = useState(false);
  const [startX, setStartX] = useState(0);
  const [scrollLeft, setScrollLeft] = useState(0);
  const [showLeftGradient, setShowLeftGradient] = useState(false);
  const [showRightGradient, setShowRightGradient] = useState(false);
  const sliderRef = useRef<HTMLDivElement>(null);

  const handleTokenClick = (address: string) => {
    router.push(`/token/${address}`);
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    if (!sliderRef.current) return;
    setIsDragging(true);
    setStartX(e.pageX - sliderRef.current.offsetLeft);
    setScrollLeft(sliderRef.current.scrollLeft);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    if (!sliderRef.current) return;
    setIsDragging(true);
    setStartX(e.touches[0].pageX - sliderRef.current.offsetLeft);
    setScrollLeft(sliderRef.current.scrollLeft);
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const handleTouchEnd = () => {
    setIsDragging(false);
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging || !sliderRef.current) return;
    e.preventDefault();
    const x = e.pageX - sliderRef.current.offsetLeft;
    const walk = (x - startX) * 2;
    sliderRef.current.scrollLeft = scrollLeft - walk;
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isDragging || !sliderRef.current) return;
    const x = e.touches[0].pageX - sliderRef.current.offsetLeft;
    const walk = (x - startX) * 2;
    sliderRef.current.scrollLeft = scrollLeft - walk;
  };

  const handleMouseLeave = () => {
    setIsDragging(false);
  };

  const checkScroll = useCallback(() => {
    if (!sliderRef.current) return;
    const { scrollLeft, scrollWidth, clientWidth } = sliderRef.current;
    setShowLeftGradient(scrollLeft > 0);
    setShowRightGradient(scrollLeft < scrollWidth - clientWidth - 1);
  }, []);

  useEffect(() => {
    checkScroll();
    window.addEventListener('resize', checkScroll);
    return () => window.removeEventListener('resize', checkScroll);
  }, [checkScroll]);

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    checkScroll();
  };

  return (
    <div className="font-consolas text-gray-200">
      {isOpen ? (
        <div className="flex w-full items-center justify-between gap-2 sm:gap-4">
          <div className="flex min-w-0 flex-1 items-center">
            <div className="flex flex-shrink-0 items-center gap-2">
              <Icons icon="watch" size={16} className="text-[#42FFFC]" />
              <p className="text-base">Watchlist</p>
              <IoIosArrowForward color="#E5E7EB" size={16} />
            </div>
            <div className="relative flex min-w-0 flex-1 items-center">
              {showLeftGradient && (
                <div className="pointer-events-none absolute left-0 top-0 z-10 h-full w-12 bg-gradient-to-r from-black-900 to-transparent" />
              )}
              <div
                ref={sliderRef}
                className="flex w-full cursor-grab items-center gap-0 divide-x divide-black-400 overflow-hidden text-xs leading-normal active:cursor-grabbing"
                onMouseDown={handleMouseDown}
                onMouseUp={handleMouseUp}
                onMouseMove={handleMouseMove}
                onMouseLeave={handleMouseLeave}
                onTouchStart={handleTouchStart}
                onTouchEnd={handleTouchEnd}
                onTouchMove={handleTouchMove}
                onScroll={handleScroll}
                key={watchlist.length}
              >
                {watchlist.length > 0 ? (
                  watchlist.map((token, index) => (
                    <div
                      key={`${token.address}-${index}`}
                      className="flex flex-shrink-0 cursor-pointer gap-1 whitespace-nowrap px-2 transition-colors hover:text-[#42FFFC]"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleTokenClick(token.address);
                      }}
                    >
                      <span>{token.symbol}</span>
                      <span>
                        {isPriceOrMC === 'price' ? <>${formatLongNumber(token.price, 'jsx')}</> : formatMC(token.marketCap)}
                      </span>
                    </div>
                  ))
                ) : (
                  <div className="flex flex-shrink-0 gap-1 px-2 text-gray-400">
                    <span>No tokens in watchlist</span>
                  </div>
                )}
              </div>
              {showRightGradient && (
                <div className="pointer-events-none absolute right-0 top-0 z-10 h-full w-12 bg-gradient-to-l from-black-900 to-transparent" />
              )}
            </div>
          </div>
          <div className="flex flex-shrink-0 items-center gap-2">
            <div className="flex items-center gap-1 text-xs text-gray-200">
              Price
              <Switch
                checked={isPriceOrMC === 'mc'}
                onCheckedChange={() => setIsPriceOrMC(isPriceOrMC === 'price' ? 'mc' : 'price')}
                size="sm"
                variant="cyan"
                label={`Toggle insta buy ${isPriceOrMC ? 'on' : 'off'}`}
              />
              MC
            </div>
            <button
              className="flex items-center gap-1 whitespace-nowrap text-xs leading-none"
              onClick={() => setIsOpen(!isOpen)}
            >
              <span>Hide</span>
              <IoIosArrowUp color="#E5E7EB" size={16} />
            </button>
          </div>
        </div>
      ) : (
        <div className="flex w-full justify-end">
          <button
            className="flex items-center gap-2 rounded-b-[4px] bg-black-800 px-2 py-1 text-xs leading-none"
            onClick={() => setIsOpen(!isOpen)}
          >
            <Icons icon="watch" size={16} className="text-[#42FFFC]" />
            <span>Watchlist</span>
            <IoIosArrowDown color="#E5E7EB" size={16} />
          </button>
        </div>
      )}
    </div>
  );
}
