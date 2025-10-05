'use client';

import React, { Fragment, useState, useCallback, useRef, useEffect } from 'react';
import { Popover, PopoverButton, PopoverPanel, Transition } from '@headlessui/react';
import Activity from './activity';
import BuySellCard from './buy-sell-card';
import TradingView from './trading-view';
import Icons from '@/components/ui/icons';
import { useUser } from '@/providers/user-provider';

export default function Token() {
  const { isAuth } = useUser();
  const [tradingViewHeight, setTradingViewHeight] = useState(400); // Default height
  const [isResizing, setIsResizing] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const resizeHandleRef = useRef<HTMLDivElement>(null);
  const startYRef = useRef(0);
  const startHeightRef = useRef(0);

  const handleMouseDown = useCallback(
    (e: React.MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setIsResizing(true);
      setIsDragging(true);
      startYRef.current = e.clientY;
      startHeightRef.current = tradingViewHeight;

      // Capture pointer to ensure all mouse events come to this element
      if (resizeHandleRef.current && 'setPointerCapture' in resizeHandleRef.current) {
        try {
          (resizeHandleRef.current as any).setPointerCapture((e.nativeEvent as any).pointerId);
        } catch (err) {
          // Fallback if pointer capture fails
          console.log('Pointer capture not available, using fallback');
        }
      }
    },
    [tradingViewHeight]
  );

  const handleMouseMove = useCallback(
    (e: MouseEvent) => {
      if (!isResizing || !containerRef.current || !isDragging) return;

      e.preventDefault();
      e.stopPropagation();

      const deltaY = e.clientY - startYRef.current;
      const newHeight = startHeightRef.current + deltaY;

      // Dynamic min/max constraints based on viewport and container
      const viewportHeight = window.innerHeight;
      const containerRect = containerRef.current.getBoundingClientRect();

      // Reserve space for: header (if any), padding, resize handle, min activity height
      const reservedSpace = 100; // padding and margins
      const resizeHandleHeight = 16; // height of resize handle
      const minActivityHeight = 200; // minimum activity table height

      const availableHeight = viewportHeight - reservedSpace;
      const minChartHeight = 300;
      const maxChartHeight = availableHeight - minActivityHeight - resizeHandleHeight;

      const clampedHeight = Math.max(minChartHeight, Math.min(newHeight, maxChartHeight));
      setTradingViewHeight(clampedHeight);
    },
    [isResizing, isDragging]
  );

  const handleMouseUp = useCallback((e: MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    setIsResizing(false);
    setIsDragging(false);

    // Release pointer capture
    if (resizeHandleRef.current && 'releasePointerCapture' in resizeHandleRef.current) {
      try {
        (resizeHandleRef.current as any).releasePointerCapture((e as any).pointerId);
      } catch (err) {
        // Fallback if pointer capture release fails
        console.log('Pointer capture release not available');
      }
    }
  }, []);

  // Add global mouse event listeners when resizing
  useEffect(() => {
    if (isResizing) {
      // Use capture: true to ensure we get the events before other elements
      document.addEventListener('mousemove', handleMouseMove, { capture: true, passive: false });
      document.addEventListener('mouseup', handleMouseUp, { capture: true, passive: false });
      document.addEventListener('pointermove', handleMouseMove as any, { capture: true, passive: false });
      document.addEventListener('pointerup', handleMouseUp as any, { capture: true, passive: false });

      // Prevent text selection and set cursor globally
      document.body.style.cursor = 'ns-resize';
      document.body.style.userSelect = 'none';
      document.body.style.pointerEvents = 'none'; // Prevent other elements from capturing events

      // Allow pointer events only on our resize handle
      if (resizeHandleRef.current) {
        resizeHandleRef.current.style.pointerEvents = 'auto';
      }
    } else {
      document.removeEventListener('mousemove', handleMouseMove, { capture: true } as any);
      document.removeEventListener('mouseup', handleMouseUp, { capture: true } as any);
      document.removeEventListener('pointermove', handleMouseMove as any, { capture: true } as any);
      document.removeEventListener('pointerup', handleMouseUp as any, { capture: true } as any);

      // Restore normal behavior
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
      document.body.style.pointerEvents = '';

      if (resizeHandleRef.current) {
        resizeHandleRef.current.style.pointerEvents = '';
      }
    }

    return () => {
      document.removeEventListener('mousemove', handleMouseMove, { capture: true } as any);
      document.removeEventListener('mouseup', handleMouseUp, { capture: true } as any);
      document.removeEventListener('pointermove', handleMouseMove as any, { capture: true } as any);
      document.removeEventListener('pointerup', handleMouseUp as any, { capture: true } as any);

      // Cleanup styles
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
      document.body.style.pointerEvents = '';

      if (resizeHandleRef.current) {
        resizeHandleRef.current.style.pointerEvents = '';
      }
    };
  }, [isResizing, handleMouseMove, handleMouseUp]);

  // Double-click to reset to default height
  const handleDoubleClick = useCallback(() => {
    setTradingViewHeight(400);
  }, []);

  // Calculate activity height to fill remaining space
  const activityHeight = `calc(100vh - ${tradingViewHeight + 100}px)`; // 100px for padding, margins, and resize handle

  return (
    <div className="relative flex min-h-screen w-full gap-4 px-4 py-2">
      <div
        ref={containerRef}
        className={`flex h-screen max-w-full flex-1 flex-col gap-1 ${isAuth ? 'xl:max-w-[calc(100%-296px)]' : ''}`}
      >
        {/* Chart Container */}
        <div
          className={`relative flex-shrink-0 transition-all duration-75 ease-out ${
            isResizing ? 'pointer-events-none' : ''
          }`}
          style={{ height: `${tradingViewHeight}px` }}
        >
          <TradingView height={tradingViewHeight} />
          {/* Overlay to prevent TradingView from capturing mouse events during resize */}
          {isResizing && <div className="absolute inset-0 z-50 cursor-ns-resize bg-transparent" />}
        </div>

        {/* Enhanced Resize Handle */}
        <div
          ref={resizeHandleRef}
          className={`group relative flex h-4 flex-shrink-0 cursor-ns-resize items-center justify-center transition-all duration-200 ${
            isResizing ? 'z-50 h-4 bg-black-400' : 'hover:bg-black-800'
          }`}
          onMouseDown={handleMouseDown}
          onDoubleClick={handleDoubleClick}
          title="Drag to resize chart | Double-click to reset"
          style={{
            touchAction: 'none', // Prevent touch scrolling
            userSelect: 'none'
          }}
        >
          {/* Expanded clickable area for better grab experience */}
          <div className="absolute -inset-y-3 inset-x-0" />

          {/* Main drag handle */}
          <div
            className={`h-0.5 rounded-full transition-all duration-200 ${
              isResizing ? 'w-20 bg-[#42FFFC]' : 'w-12 bg-gray-600 group-hover:w-16 group-hover:bg-gray-200'
            }`}
          />

          {/* Resize indicator dots */}
          <div
            className={`absolute flex gap-1 transition-opacity duration-200 ${
              isResizing ? 'opacity-100' : 'opacity-0 group-hover:opacity-80'
            }`}
          >
            <div className={`h-1 w-1 rounded-full ${isResizing ? 'bg-[#42FFFC]' : 'bg-gray-200'}`} />
            <div className={`h-1 w-1 rounded-full ${isResizing ? 'bg-[#42FFFC]' : 'bg-gray-200'}`} />
            <div className={`h-1 w-1 rounded-full ${isResizing ? 'bg-[#42FFFC]' : 'bg-gray-200'}`} />
          </div>

          {/* Height indicator when resizing */}
          {isResizing && (
            <div className="absolute -right-16 top-1/2 z-50 -translate-y-1/2 rounded border border-black-100 bg-black-800 px-2 py-1 text-xs text-white shadow-lg">
              {Math.round(tradingViewHeight)}px
            </div>
          )}
        </div>

        {/* Activity Container - Expands to fill remaining space */}
        <div
          className={`flex-1 overflow-hidden transition-all duration-75 ease-out ${
            isResizing ? 'pointer-events-none' : ''
          }`}
          style={{
            minHeight: '200px',
            height: activityHeight
          }}
        >
          <Activity />
        </div>
      </div>

      {isAuth && (
        <>
          <div className="hidden xl:block">
            <BuySellCard />
          </div>
          <div className="absolute right-4 top-3 block xl:hidden">
            <Popover className="relative">
              {({ open, close }) => (
                <div>
                  <PopoverButton className="flex h-10 w-10 items-center justify-center rounded-full bg-[#42FFFC] shadow-lg">
                    <Icons icon="rightWithFinger" size={24} className="text-black-900" />
                  </PopoverButton>
                  <Transition
                    as={Fragment}
                    show={open}
                    enter="transition ease-out duration-200"
                    enterFrom="opacity-0 translate-y-10"
                    enterTo="opacity-100 translate-y-0"
                    leave="transition ease-in duration-150"
                    leaveFrom="opacity-100 translate-y-0"
                    leaveTo="opacity-0 translate-y-10"
                  >
                    <PopoverPanel static className="fixed right-4 top-[110px] z-50 shadow-xl">
                      <button onClick={close} className="absolute right-3 top-2 text-xs text-gray-200">
                        ✕
                      </button>
                      <BuySellCard />
                    </PopoverPanel>
                  </Transition>
                </div>
              )}
            </Popover>
          </div>
        </>
      )}
    </div>
  );
}
