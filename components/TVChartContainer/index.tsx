import styles from './index.module.css';
import { useEffect, useRef } from 'react';
import {
  ChartingLibraryWidgetOptions,
  LanguageCode,
  ResolutionString,
  widget,
  IChartingLibraryWidget,
} from '@/public/static/charting_library';
import Datafeed from './api/';
import { useTokenInfo } from '@/providers/tokenInfo-provider';
import { isSolanaAddress } from '../utils/format';

export const TVChartContainer = (props: Partial<ChartingLibraryWidgetOptions>) => {

  const { tokenAddress } = useTokenInfo();
  const chartContainerRef = useRef<HTMLDivElement>() as React.MutableRefObject<HTMLInputElement>;
  const tvWidgetRef = useRef<IChartingLibraryWidget | null>(null);
  const lastHeightRef = useRef<number>(0);
  const resizeTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Create widget only once
  useEffect(() => {
    if (isSolanaAddress(tokenAddress)) {
      const widgetOptions: ChartingLibraryWidgetOptions = {
        symbol: props.symbol,
        datafeed: Datafeed,
        interval: '1' as ResolutionString,
        container: chartContainerRef.current,
        library_path: props.library_path,
        locale: props.locale as LanguageCode,
        disabled_features: [
          'use_localstorage_for_settings',
          'header_symbol_search',
          'header_compare',
          'timeframes_toolbar',
          'adaptive_logo'
        ],
        enabled_features: [],
        charts_storage_url: props.charts_storage_url,
        charts_storage_api_version: props.charts_storage_api_version,
        client_id: props.client_id,
        user_id: props.user_id,
        fullscreen: props.fullscreen,
        autosize: props.autosize || true, // Use autosize from props or default to true
        theme: 'dark',
        timezone: 'Europe/London',
        height: props.height || 400,
        compare_symbols: [],
      };

      const tvWidget = new widget(widgetOptions);
      tvWidgetRef.current = tvWidget;
      lastHeightRef.current = props.height || 400;

      tvWidget.onChartReady(() => {
        tvWidget.headerReady().then(() => {
          const btnShowHide = tvWidget.createButton();
          btnShowHide.setAttribute('title', 'Show My Trades');
          btnShowHide.classList.add('apply-common-tooltip');
          btnShowHide.innerHTML = 'Show My Trades';
          btnShowHide.addEventListener('click', () => {
            if (btnShowHide.innerHTML === 'Show My Trades') {
              btnShowHide.innerHTML = 'Hide My Trades';
            } else {
              btnShowHide.innerHTML = 'Show My Trades';
            }
          });

          const btnOther = tvWidget.createButton();
          btnOther.setAttribute('title', 'Show / Hide My Trades');
          btnOther.classList.add('apply-common-tooltip');
          btnOther.addEventListener('click', () =>
            tvWidget.showNoticeDialog({
              title: 'Notification',
              body: 'TradingView Charting Library API works correctly',
              callback: () => {
                console.log('Noticed!');
              },
            }),
          );
          btnOther.innerHTML = 'Other Trades';

          const btnPrice = tvWidget.createButton();
          btnPrice.setAttribute('title', 'Show / Hide My Trades');
          btnPrice.classList.add('apply-common-tooltip');
          btnPrice.addEventListener('click', () =>
            tvWidget.showNoticeDialog({
              title: 'Notification',
              body: 'TradingView Charting Library API works correctly',
              callback: () => {
                console.log('Noticed!');
              },
            }),
          );
          btnPrice.innerHTML = 'Price/MCap';

          const btnAverage = tvWidget.createButton();
          btnAverage.setAttribute('title', 'Show / Hide My Trades');
          btnAverage.classList.add('apply-common-tooltip');
          btnAverage.addEventListener('click', () =>
            tvWidget.showNoticeDialog({
              title: 'Notification',
              body: 'TradingView Charting Library API works correctly',
              callback: () => {
                console.log('Noticed!');
              },
            }),
          );
          btnAverage.innerHTML = 'Show Average Price';

          const btnOrderLine = tvWidget.createButton();
          btnOrderLine.setAttribute('title', 'Show / Hide My Trades');
          btnOrderLine.classList.add('apply-common-tooltip');
          btnOrderLine.addEventListener('click', () =>
            tvWidget.showNoticeDialog({
              title: 'Notification',
              body: 'TradingView Charting Library API works correctly',
              callback: () => {
                console.log('Noticed!');
              },
            }),
          );
          btnOrderLine.innerHTML = 'Show Order Line';
        });
      });
    }

    return () => {
      if (tvWidgetRef.current) {
        tvWidgetRef.current.remove();
        tvWidgetRef.current = null;
      }
    };
  }, [props.symbol, tokenAddress, props.library_path, props.locale, props.autosize]); // Removed props.height

  // Handle height changes without recreating the widget
  useEffect(() => {
    if (tvWidgetRef.current && chartContainerRef.current && props.height) {
      try {
        const currentHeight = props.height;
        const previousHeight = lastHeightRef.current;
        const isIncreasing = currentHeight > previousHeight;

        // Update our height reference
        lastHeightRef.current = currentHeight;

        // Clear any pending resize timeout
        if (resizeTimeoutRef.current) {
          clearTimeout(resizeTimeoutRef.current);
        }

        if (isIncreasing) {
          // For height increases, apply changes immediately for responsive dragging
          if (chartContainerRef.current) {
            const iframe = chartContainerRef.current.querySelector('iframe');
            if (iframe) {
              // Immediately set the new height without any delay
              iframe.style.height = `${currentHeight}px`;
              iframe.style.width = '100%';
              iframe.style.border = 'none';
              iframe.style.overflow = 'hidden';

              // Trigger immediate resize notification
              const resizeEvent = new Event('resize');
              window.dispatchEvent(resizeEvent);
              if (iframe.contentWindow) {
                iframe.contentWindow.dispatchEvent(new Event('resize'));
              }
            }
          }

          // Only use debounced percentage-based sizing after dragging stops
          resizeTimeoutRef.current = setTimeout(() => {
            const iframe = chartContainerRef.current?.querySelector('iframe');
            if (iframe) {
              iframe.style.height = '100%';
              iframe.style.width = '100%';
              // Final resize notification
              window.dispatchEvent(new Event('resize'));
              if (iframe.contentWindow) {
                iframe.contentWindow.dispatchEvent(new Event('resize'));
              }
            }
          }, 150); // Only switch to percentage after dragging likely stopped

        } else {
          // For decreases, immediate handling works well
          const iframe = chartContainerRef.current.querySelector('iframe');
          if (iframe) {
            iframe.style.height = '100%';
            iframe.style.width = '100%';
          }

          const resizeEvent = new Event('resize');
          window.dispatchEvent(resizeEvent);
          if (iframe && iframe.contentWindow) {
            iframe.contentWindow.dispatchEvent(new Event('resize'));
          }
        }

      } catch (error) {
        console.warn('Failed to resize chart:', error);
      }
    }

    // Cleanup timeout on unmount
    return () => {
      if (resizeTimeoutRef.current) {
        clearTimeout(resizeTimeoutRef.current);
      }
    };
  }, [props.height]); // Only watch height changes

  return (
    <>
      <div
        ref={chartContainerRef}
        className={styles.TVChartContainer}
        style={{
          width: '100%',
          height: '100%',
          minHeight: props.height ? `${props.height}px` : '300px',
          position: 'relative',
          overflow: 'hidden' // Ensure no content spills outside
        }}
      />
    </>
  );
};
