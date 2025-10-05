'use client';

import { memo, useState, useEffect, useCallback } from 'react';
import Image from 'next/image';
import { FaTelegramPlane, FaTwitter, FaGlobe, FaSearch, FaHourglass } from 'react-icons/fa';
import { toast } from 'react-toastify';
import Icons from '@/components/ui/icons';
import PnlCard from '@/components/ui/pnl-card';
import { useUser } from '@/providers/user-provider';
import { useTokenInfo } from '@/providers/tokenInfo-provider';
import useCopyToClipboard from '@/hooks/useCopyToClipboard';
import { useWatchList } from '@/hooks/useWatchList';
import { getRewardInfoByToken } from '@/utils/silent/getRewardsByToken';
import { formatPercent, formatLongNumber, truncateAddress, formatAmountByDecimal, getDateRange } from '@/utils';

interface StatDisplayProps {
  value: number | undefined;
  label: string;
  changePercent: number | undefined;
}

interface WalletStatProps {
  value: number | undefined;
  label: string;
  className?: string;
}

const StatDisplay = memo(({ value, label, changePercent }: StatDisplayProps) => (
  <div className="flex flex-col px-3 font-mono">
    <div className="flex items-center gap-1">
      <p className="text-lg font-[600] leading-none">{formatLongNumber(value, 'jsx')}</p>
      <p
        className={`text-left text-xs leading-none ${Number(changePercent) < 0 ? 'text-[#FF4D4D]' : 'text-[#3DFF74]'}`}
      >
        {formatPercent(changePercent)}%
      </p>
    </div>
    <span className="text-xs text-black-100">{label}</span>
  </div>
));

const WalletStat = memo(({ value, label, className = 'text-gray-200' }: WalletStatProps) => {
  return (
    <div className="flex flex-col px-3 font-mono">
      <div className={`flex items-center text-lg ${className}`}>
        {value && value < 0 ? '-' : ''}
        {(label === 'Rewards' || label === 'Profit') && <Icons icon="sol" size={20} />}
        <p className="font-[600] leading-none">
          {label === 'Rewards' || label === 'Profit' ? formatLongNumber(formatAmountByDecimal(value ?? 0, 9), 'jsx') : formatLongNumber(value)}
        </p>
        {label === '24H APY' && <span className="font-[600] leading-none">%</span>}
      </div>
      <span className="text-xs text-black-100 whitespace-nowrap">{label}</span>
    </div>
  );
});

const TokenImage = memo(({ src, alt }: { src: string; alt: string }) => (
  <Image
    className="h-8 w-8 rounded-full"
    src={src}
    width={32}
    height={32}
    alt={alt}
    onError={(e) => (e.currentTarget.src = '/images/FallbackCoin.webp')}
    unoptimized
  />
));

const SocialLinks = memo(({ tokenMetadata }: { tokenMetadata: any }) => (
  <div className="flex items-center gap-1 text-black-100">
    {tokenMetadata?.birdeye?.address && (
      <button
        className="hover:text-gray-200"
        onClick={() => window.open(`https://x.com/search?q=${tokenMetadata.birdeye.address}`, '_blank')}
      >
        <FaSearch className="h-3 w-3" />
      </button>
    )}
    {tokenMetadata?.birdeye?.extensions?.website && (
      <button className="hover:text-gray-200" onClick={() => window.open(tokenMetadata?.birdeye?.extensions?.website, '_blank')}>
        <FaGlobe className="h-3 w-3" />
      </button>
    )}
    {tokenMetadata?.birdeye?.extensions?.twitter && (
      <button className="hover:text-gray-200" onClick={() => window.open(tokenMetadata?.birdeye?.extensions?.twitter, '_blank')}>
        <FaTwitter className="h-3 w-3" />
      </button>
    )}
    {tokenMetadata?.birdeye?.extensions?.telegram && (
      <button className="hover:text-gray-200" onClick={() => window.open(tokenMetadata?.birdeye?.extensions?.telegram, '_blank')}>
        <FaTelegramPlane className="h-3 w-3" />
      </button>
    )}
  </div>
));

const TokenHeader = () => {
  const { isAuth, isLoading: authLoading } = useUser();
  const { tokenMetadata } = useTokenInfo();
  const { copyToClipboard, isCopied } = useCopyToClipboard();
  const { isInWatchlist, toggleWatchlist } = useWatchList();
  const [rewardInfo, setRewardInfo] = useState<any>(null);
  const [isLoadingRewards, setIsLoadingRewards] = useState(false);
  const [isPnlModalOpen, setIsPnlModalOpen] = useState(false);

  const handleClosePnlModal = useCallback(() => {
    setIsPnlModalOpen(false);
  }, []);

  const handleWatchClick = () => {
    if (tokenMetadata) {
      toggleWatchlist(tokenMetadata);
    }
  };

  useEffect(() => {
    const fetchRewardInfo = async () => {
      // Only fetch if user is authenticated and we have a token address
      if (!isAuth || authLoading || !tokenMetadata?.birdeye?.address) {
        setRewardInfo(null);
        return;
      }

      setIsLoadingRewards(true);
      try {
        const rewardData = await getRewardInfoByToken(tokenMetadata.birdeye.address);
        setRewardInfo(rewardData);
      } catch (error) {
        console.error('Error fetching reward info:', error);
        setRewardInfo(null);
      } finally {
        setIsLoadingRewards(false);
      }
    };

    fetchRewardInfo();
  }, [isAuth, authLoading, tokenMetadata?.birdeye?.address]);

  // Helper function to check if rewards should be displayed
  const shouldShowRewards = useCallback(() => {
    if (!isAuth || authLoading || isLoadingRewards || !rewardInfo) {
      return false;
    }

    // Convert values to numbers and check if any are greater than 0
    const rewardsLifetime = Number(rewardInfo.rewards_lifetime) || 0;
    const apy24h = Number(rewardInfo.apy_24h) || 0;

    return rewardsLifetime > 0 || apy24h > 0;
  }, [isAuth, authLoading, isLoadingRewards, rewardInfo]);

  return (
    <>
      <div className="bg-black-800 flex items-center justify-between gap-2 overflow-x-auto px-2 py-2">
        <div
          className="flex items-center justify-start gap-2 divide-x divide-black-400 font-mono"
          style={{ flex: '0 0 auto' }}
        >
          <div className="flex items-center gap-2">
            <TokenImage
              src={tokenMetadata?.birdeye?.logoURI || '/images/FallbackCoin.webp'}
              alt={tokenMetadata?.birdeye?.name || 'Token Image'}
            />
            <div className="flex flex-col justify-center leading-none">
              <div className="flex items-end gap-2">
                <p className="font-mono text-lg font-bold leading-none text-gray-200">
                  {tokenMetadata?.birdeye?.symbol || 'N/A'}
                </p>
                <div className="flex items-end gap-1 font-mono">
                  <p className="text-xs text-black-100">{tokenMetadata?.birdeye?.name || 'N/A'}</p>
                  <div className="flex items-center gap-0.5 text-xs text-[#3DFF74]">
                    <FaHourglass className="h-2.5 w-2.5" />
                    <span className="font-mono">{getDateRange(tokenMetadata?.jupiter?.firstPool?.createdAt)}</span>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1 text-black-100 hover:text-gray-200">
                  <p className="font-mono text-xs">{truncateAddress(tokenMetadata?.birdeye?.address)}</p>
                  <button
                    className="hover:text-gray-200"
                    onClick={() =>
                      copyToClipboard({
                        text: tokenMetadata?.birdeye?.address || '',
                        onSuccess: () => {
                          toast.success('Address copied to clipboard');
                        }
                      })
                    }
                  >
                    <Icons icon={isCopied ? 'doubleCheck' : 'copy'} size={14} />
                  </button>
                </div>
                <SocialLinks tokenMetadata={tokenMetadata} />
              </div>
            </div>
            <button onClick={handleWatchClick}>
              <Icons
                icon="watch"
                size={16}
                className={tokenMetadata?.birdeye && isInWatchlist(tokenMetadata?.birdeye?.address) ? 'text-[#42FFFC]' : 'text-black-100'}
              />
            </button>
          </div>
          <div className="flex items-center justify-between divide-x divide-black-400 text-gray-200">
            <StatDisplay
              value={tokenMetadata?.birdeye?.price}
              label="Price"
              changePercent={tokenMetadata?.birdeye?.priceChange24hPercent}
            />
            <StatDisplay
              value={tokenMetadata?.birdeye?.marketCap}
              label="Market Cap"
              changePercent={tokenMetadata?.birdeye?.priceChange24hPercent}
            />
            <StatDisplay
              value={tokenMetadata?.birdeye?.liquidity}
              label="Liquidity"
              changePercent={tokenMetadata?.birdeye?.v24hChangePercent}
            />
          </div>
        </div>
        {shouldShowRewards() && (
          <div className="flex items-center">
            <div className="flex items-center divide-x divide-black-400">
              <WalletStat value={rewardInfo?.rewards_lifetime} label="Rewards" className="text-[#42FFFC]" />
              <WalletStat value={rewardInfo?.apy_24h} label="24H APY" className="text-[#42FFFC]" />
              <WalletStat
                value={0}
                label="Profit"
                className={`${Number(0) < 0 ? 'text-[#FF4D4D]' : 'text-[#3DFF74]'}`}
              />
            </div>
            <button
              className="mr-10 rounded-[4px] border border-[#42FFFC] px-4 py-1 text-sm text-gray-200 shadow-[0px_1px_2px_0px_rgba(3,7,18,0.02)] hover:!bg-[#42FFFC] hover:text-black-400 xl:mr-0"
              style={{
                background: 'linear-gradient(100deg, rgba(11, 229, 229, 0.12) 0.22%, rgba(11, 229, 229, 0.04) 97.49%)'
              }}
              onClick={() => setIsPnlModalOpen(true)}
            >
              Flex
            </button>
          </div>
        )}
      </div>

      {rewardInfo && (
        <PnlCard
          isOpen={isPnlModalOpen}
          onClose={handleClosePnlModal}
          profitAmount={0}
          silentRewardsAmount={rewardInfo.rewards_lifetime}
          referralLink="vanish.trade/ref=5TR9L"
        />
      )}
    </>
  );
};

export default memo(TokenHeader);
