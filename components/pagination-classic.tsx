import { useMemo } from 'react';
import { cn } from '@/utils';
import { Icons } from '@/components/ui/icons';

interface PaginationProps {
  offset: number;
  limit: number;
  total: number;
  onPageChange: (newOffset: number) => void;
}

export default function PaginationClassic({ offset, limit, total, onPageChange }: PaginationProps) {
  const { start, end, isPrevDisabled, isNextDisabled } = useMemo(
    () => ({
      start: offset + 1,
      end: offset + limit,
      isPrevDisabled: offset === 0,
      isNextDisabled: total < limit
    }),
    [offset, limit, total]
  );

  const handlePrevious = () => {
    if (!isPrevDisabled) {
      onPageChange(offset - limit);
    }
  };

  const handleNext = () => {
    if (!isNextDisabled) {
      onPageChange(offset + limit);
    }
  };

  const buttonBaseStyles = 'btn flex items-center gap-2 rounded-none border border-black-400 bg-black-800 px-3 py-2 rounded-[4px]';

  const buttonDisabledStyles = 'pointer-events-none opacity-80 text-black-100';

  const buttonEnabledStyles = 'text-gray-300 hover:border-black-100 hover:text-gray-200';

  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div className="text-center text-sm text-black-100 sm:text-left">
        Showing <span className="font-medium text-gray-600 dark:text-gray-300">{start}</span> to{' '}
        <span className="font-medium text-gray-600 dark:text-gray-300">{end}</span>
      </div>
      <div className="flex justify-center gap-3">
        <button
          type="button"
          className={cn(buttonBaseStyles, isPrevDisabled ? buttonDisabledStyles : buttonEnabledStyles)}
          onClick={handlePrevious}
          disabled={isPrevDisabled}
          aria-label="Previous page"
        >
          <Icons icon="previous" />
          <span>Previous</span>
        </button>
        <button
          type="button"
          className={cn(buttonBaseStyles, isNextDisabled ? buttonDisabledStyles : buttonEnabledStyles)}
          onClick={handleNext}
          disabled={isNextDisabled}
          aria-label="Next page"
        >
          <span>Next</span>
          <Icons icon="next" />
        </button>
      </div>
    </div>
  );
}
