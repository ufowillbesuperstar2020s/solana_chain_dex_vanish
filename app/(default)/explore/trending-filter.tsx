'use client';

interface Props {
  onFetchNewPairs?: () => void;
  onFetchTrending?: () => void;
  onFetchGainers?: () => void;
  onFetchLosers?: () => void;
  setViewMode?: (mode: 'default') => void;
  viewMode?: 'default' | 'gainers' | 'losers';
  subViewMode?: 'trending' | 'new-pairs';
  setSubViewMode?: (mode: 'trending' | 'new-pairs') => void;
  setIsLoading?: (loading: boolean) => void;
}

export default function TrendingFilter({
  onFetchNewPairs,
  onFetchTrending,
  viewMode = 'default',
  subViewMode = 'trending',
  setSubViewMode,
  setIsLoading
}: Props) {
  const baseClass = 'btn rounded-none border border-black-400 bg-black-800 first:rounded-l-[4px] last:rounded-r-[4px]';

  const activeClass = 'text-[#42FFFC]';
  const inactiveClass = 'text-gray-300 hover:border-black-100 hover:text-gray-200';

  const handleTrendingClick = async () => {
    if (setIsLoading) setIsLoading(true);
    if (onFetchTrending) {
      onFetchTrending();
    }
    if (setSubViewMode) {
      setSubViewMode('trending');
    }
  };

  const handleNewPairsClick = async () => {
    if (setIsLoading) setIsLoading(true);
    if (onFetchNewPairs) {
      onFetchNewPairs();
    }
    if (setSubViewMode) {
      setSubViewMode('new-pairs');
    }
  };

  return (
    <section className="flex font-mono whitespace-nowrap">
      <button
        className={`${baseClass} ${viewMode === 'default' && subViewMode === 'trending' ? `${activeClass} border-r-0` : inactiveClass}`}
        onClick={handleTrendingClick}
      >
        Trending
      </button>
      <button
        className={`${baseClass} ${viewMode === 'default' && subViewMode === 'new-pairs' ? `${activeClass} border-l-0` : inactiveClass}`}
        onClick={handleNewPairsClick}
      >
        New Pairs
      </button>
    </section>
  );
}
