import { memo, useCallback } from 'react';
import Image from 'next/image';
import { MemeData } from './types';
import Icons from '@/components/ui/icons';
import ProgressBar from '@/components/ui/progress-bar';

// Extracted components for better performance
const TokenInfo = memo(({ symbol, name, timeAgo }: Pick<MemeData, 'symbol' | 'name' | 'timeAgo'>) => (
  <div className="flex items-center gap-2">
    <p className="text-md text-gray-200">{symbol}</p>
    <p className="text-sm text-black-100">{name}</p>
    <div className="flex items-center gap-1">
      <Icons icon="wait" size={6} className="text-[#3DFF74]" />
      <span className="text-xxs text-[#3DFF74]">{timeAgo}</span>
    </div>
  </div>
));

const AddressBar = memo(({ address, handleCopy }: { address: string; handleCopy: (text: string) => Promise<void> }) => (
  <div className="flex items-center justify-between">
    <div className="flex items-center gap-2">
      <div className="flex items-center gap-1">
        <p className="text-xxs text-black-100">{address}</p>
        <button className="text-black-100" onClick={() => handleCopy(address)}>
          <Icons icon="copy" size={8} />
        </button>
      </div>
      <div className="flex items-center gap-1 text-black-100">
        <Icons icon="loading" size={8} />
        <Icons icon="website" size={8} />
        <Icons icon="twitter" size={8} />
        <Icons icon="telegram" size={8} />
        <Icons icon="medicine" size={8} />
      </div>
    </div>
  </div>
));

const StatsRow = memo(({ data }: { data: MemeData }) => (
  <div className="flex items-center justify-between">
    <div className="flex items-center gap-2">
      <div className="flex items-center gap-1">
        <Icons icon="king" size={8} className="text-gray-200" />
        <span className="text-xs text-[#3DFF74]">{data.kingPercentage}%</span>
      </div>
      <div className="flex items-center gap-1">
        <Icons icon="dev" size={8} className="text-gray-200" />
        <span className="text-xs text-[#FD4E4E]">{data.devPercentage}%</span>
      </div>
      <div className="flex items-center gap-1">
        <Icons icon="match" size={8} className="text-gray-200" />
        <span className="text-xs text-[#FD4E4E]">{data.matchCount}</span>
      </div>
    </div>
    <div className="flex items-center gap-2">
      <div className="flex items-center gap-1">
        <Icons icon="user" size={8} className="text-gray-200" />
        <span className="text-xs text-gray-200">{data.userCount}</span>
      </div>
      <div className="flex items-center gap-1">
        <Icons icon="bot" size={8} className="text-gray-200" />
        <span className="text-xs text-gray-200">{data.botCount}</span>
      </div>
      <p className="text-xs text-gray-200">
        <span className="text-[#3DFF74]">{data.positiveCount}</span>/
        <span className="text-[#FD4E4E]">{data.negativeCount}</span>
      </p>
    </div>
  </div>
));

const MarketInfo = memo(({ data, onAction }: { data: MemeData; onAction: () => void }) => (
  <div className="flex flex-row items-center justify-center gap-4 sm:flex-col sm:items-end sm:gap-1 lg:flex-row lg:items-center lg:gap-4 2xl:flex-col 2xl:items-end 2xl:gap-1">
    <p className="text-sm">
      <span className="text-black-100">MC</span>&nbsp;
      <span className="text-[#42FFFC]">${data.marketCap.toLocaleString()}K</span>
    </p>
    <p className="text-xs">
      <span className="text-black-100">V</span>&nbsp;
      <span className="text-[#42FFFC]">${data.volume.toLocaleString()}K</span>
    </p>
    <button
      onClick={(e) => {
        e.stopPropagation();
        onAction();
      }}
      className="flex h-[24px] w-[51px] items-center justify-center rounded-[2px] border border-[rgba(11,229,229,0.40)] bg-[#111] shadow-sm"
    >
      <Icons icon="lightning" size={15} className="text-gray-200" />
    </button>
  </div>
));

interface MemeCardProps {
  data: MemeData;
  onAction: () => void;
}

const MemeCard = memo(({ data, onAction }: MemeCardProps) => {
  const handleCopy = useCallback(async (text: string) => {
    await navigator.clipboard.writeText(text);
  }, []);

  return (
    <div className="flex w-full flex-col justify-between gap-4 rounded-lg bg-[#181818] px-4 py-6 shadow-lg sm:flex-row lg:flex-col 2xl:flex-row 2xl:items-center">
      <div className="flex flex-1 justify-between gap-4">
        <div className="relative min-h-[64px] min-w-[64px]">
          <Image
            src={data.imageUrl || '/images/FallbackCoin.webp'}
            alt={`${data.name} image`}
            width={64}
            height={64}
            className="rounded-full"
            unoptimized
          />
          <Icons icon="medicine" className="absolute bottom-1 right-1" size={16} />
        </div>
        <div className="flex w-full flex-col gap-1">
          <TokenInfo symbol={data.symbol} name={data.name} timeAgo={data.timeAgo} />
          <AddressBar address={data.address} handleCopy={handleCopy} />
          <ProgressBar progress={data.progress} />
          <StatsRow data={data} />
        </div>
      </div>
      <MarketInfo data={data} onAction={onAction} />
    </div>
  );
});

export default MemeCard;
