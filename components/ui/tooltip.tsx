'use client';

import { useState } from 'react';
import { Transition } from '@headlessui/react';
import { FaCircleQuestion } from 'react-icons/fa6';

interface TooltipProps {
  children: React.ReactNode;
  header?: React.ReactNode;
  className?: string;
  bg?: 'dark' | 'light' | null;
  size?: 'sm' | 'md' | 'lg' | 'none';
  position?: 'top' | 'bottom' | 'left' | 'right' | 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
}

export default function Tooltip({
  children,
  header,
  className = '',
  bg = null,
  size = 'none',
  position = 'top'
}: TooltipProps) {
  const [tooltipOpen, setTooltipOpen] = useState<boolean>(false);

  const positionOuterClasses = (position: TooltipProps['position']) => {
    switch (position) {
      case 'right':
        return 'left-full top-1/2 -translate-y-1/2';
      case 'left':
        return 'right-full top-1/2 -translate-y-1/2';
      case 'bottom':
        return 'top-full left-1/2 -translate-x-1/2';
      case 'bottom-left':
        return 'top-full left-0';
      case 'bottom-right':
        return 'top-full right-0';
      case 'top-left':
        return 'bottom-full left-0';
      case 'top-right':
        return 'bottom-full right-0';
      default:
        return 'bottom-full left-1/2 -translate-x-1/2';
    }
  };

  const sizeClasses = (size: TooltipProps['size']) => {
    switch (size) {
      case 'lg':
        return 'min-w-[18rem]';
      case 'md':
        return 'min-w-[14rem]';
      case 'sm':
        return 'min-w-[11rem]';
      default:
        return '';
    }
  };

  const colorClasses = (bg: TooltipProps['bg']) => {
    switch (bg) {
      case 'light':
        return 'bg-white border-gray-200';
      case 'dark':
        return 'bg-black-800 border-black-400';
      default:
        return 'text-gray-600 bg-white dark:bg-black-800 dark:text-gray-100 border-gray-200 dark:border-gray-700/60';
    }
  };

  const positionInnerClasses = (position: TooltipProps['position']) => {
    switch (position) {
      case 'right':
        return 'ml-2';
      case 'left':
        return 'mr-2';
      case 'bottom':
        return 'mt-2';
      default:
        return 'mb-2';
    }
  };

  return (
    <div
      className={`relative ${className}`}
      onMouseEnter={() => setTooltipOpen(true)}
      onMouseLeave={() => setTooltipOpen(false)}
      onFocus={() => setTooltipOpen(true)}
      onBlur={() => setTooltipOpen(false)}
    >
      <div aria-haspopup="true" aria-expanded={tooltipOpen} onClick={(e) => e.preventDefault()}>
        {header ? <>{header}</> : <FaCircleQuestion size={8} />}
      </div>
      <div className={`absolute z-10 ${positionOuterClasses(position)}`}>
        <Transition
          show={tooltipOpen}
          as="div"
          className={`overflow-hidden rounded-[4px] border shadow-lg ${sizeClasses(size)} ${bg && colorClasses(bg)} ${positionInnerClasses(position)}`}
          enter="transition ease-out duration-200 transform"
          enterFrom="opacity-0 -translate-y-2"
          enterTo="opacity-100 translate-y-0"
          leave="transition ease-out duration-200"
          leaveFrom="opacity-100"
          leaveTo="opacity-0"
          unmount={false}
        >
          {children}
        </Transition>
      </div>
    </div>
  );
}
