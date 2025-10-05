'use client';

import dynamic from 'next/dynamic';
import Script from 'next/script';
import { useState } from 'react';
import TokenHeader from './token-header';
import { useTokenInfo } from '@/providers/tokenInfo-provider';
import type { ChartingLibraryWidgetOptions, LanguageCode } from '@/public/static/charting_library';

const TVChartContainer = dynamic(() => import('@/components/TVChartContainer').then((mod) => mod.TVChartContainer), {
  ssr: false
});

interface TradingViewProps {
  height?: number;
}

const TradingView = ({ height }: TradingViewProps) => {
  const [isScriptReady, setIsScriptReady] = useState(false);
  const { tokenMetadata } = useTokenInfo();

  const widgetProps: Partial<ChartingLibraryWidgetOptions> | null = tokenMetadata
    ? {
      symbol: tokenMetadata?.birdeye?.name ?? '',
      library_path: '/static/charting_library/',
      locale: 'en' as LanguageCode,
      charts_storage_url: 'https://saveload.tradingview.com',
      charts_storage_api_version: '1.1',
      client_id: 'tradingview.com',
      user_id: 'public_user_id',
      fullscreen: false,
      autosize: true, // Enable native TradingView responsive behavior
      height: height ? height - 54 : 340 // Account for TokenHeader height
    }
    : null;

  return (
    <>
      <Script src="/static/datafeeds/udf/dist/bundle.js" strategy="lazyOnload" onReady={() => setIsScriptReady(true)} />
      <div
        className="flex w-full h-full flex-col bg-transparent shadow-sm md:shadow-lg"
      >
        <TokenHeader />
        {isScriptReady && widgetProps && (
          <div className="w-full flex-1 overflow-hidden">
            <TVChartContainer {...widgetProps} />
          </div>
        )}
      </div>
    </>
  );
};

export default TradingView;
