'use client';

import { useEffect } from 'react';
import { useTheme } from 'next-themes';
import Icons from './icons';
import LoginButton from '../loginButton';
import UserInfoButton from './useinfo-button';
import WalletBalanceButton from './walletBalanceButton';
import SearchToken from '../shared/SearchToken';
import WatchList from '../shared/WatchList';
import { useAppProvider } from '@/providers/app-provider';
import { useUser } from '@/providers/user-provider';
import { getBalances } from '@/utils/wallet/getBalance';

type HeaderVariant = 'default' | 'v2' | 'v3';

interface HeaderProps {
  variant?: HeaderVariant;
}

export default function Header({ variant = 'default' }: HeaderProps) {
  const { setTheme } = useTheme();
  const { sidebarOpen, setSidebarOpen } = useAppProvider();
  const { isVanish, isAuth, userName, isLoading } = useUser();

  // Set theme to dark on mount
  useEffect(() => {
    setTheme('dark');
  }, [setTheme]);

  // Update balances when auth state changes
  useEffect(() => {
    if (isAuth && !isLoading) {
      getBalances(isVanish);
    }
  }, [isVanish, isAuth, isLoading]);

  // Build header classes based on variant
  const getHeaderClasses = () => {
    const baseClasses =
      'sticky top-0 z-30 before:absolute before:inset-0 before:-z-10 before:backdrop-blur-md max-lg:before:bg-white/90 dark:max-lg:before:bg-black-900/90';

    if (variant === 'v2' || variant === 'v3') {
      return `${baseClasses} before:bg-white after:absolute after:inset-x-0 after:top-full after:-z-10 after:h-px after:bg-gray-200 dark:after:bg-black-900/90 dark:before:bg-black-900`;
    }

    return `${baseClasses} max-lg:shadow-sm lg:before:bg-gray-100/90 dark:lg:before:bg-black-900/80`;
  };

  const getContainerClasses = () => {
    const baseClasses = 'flex h-12 items-center justify-between gap-2';
    return variant === 'v2' || variant === 'v3' ? baseClasses : `${baseClasses} border-black-400 lg:border-b`;
  };

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  const showAuthenticatedUI = isAuth && userName && !isLoading;

  return (
    <header className={getHeaderClasses()}>
      <div className="px-4">
        <div className={getContainerClasses()}>
          <div className="flex items-center gap-2">
            <button
              className="text-black-100 hover:text-gray-600 dark:hover:text-gray-400 lg:hidden"
              aria-controls="sidebar"
              aria-expanded={sidebarOpen}
              onClick={toggleSidebar}
            >
              <Icons icon="hamburger" size={24} className="text-gray-200" />
            </button>
            <SearchToken />
          </div>

          <div className="flex items-center space-x-2">
            {showAuthenticatedUI ? (
              <div className="flex items-center gap-4 font-mono">
                <div className="flex h-8 items-center justify-between gap-3 rounded bg-black-800 px-3 py-1.5">
                  <WalletBalanceButton />
                  <div className="h-6 min-w-[1px] bg-black-400" />
                  <UserInfoButton />
                </div>
              </div>
            ) : (
              <LoginButton />
            )}
          </div>
        </div>
        {isAuth && <WatchList />}
      </div>
    </header>
  );
}
