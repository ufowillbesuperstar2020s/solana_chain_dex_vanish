'use client';

import { useCallback, useRef, useState } from 'react';
import { redirect } from 'next/navigation';
import { IoPersonSharp } from 'react-icons/io5';
import { IoIosArrowDown } from 'react-icons/io';
import Icons from './icons';
import { useWallet } from '@solana/wallet-adapter-react';
import useClickOutside from '@/hooks/useClickOutSide';
import { useUser } from '@/providers/user-provider';

interface MenuItem {
  label: string | React.ReactNode;
  icon: React.ReactNode;
  onClick: () => void;
}

export default function UserInfoButton() {
  const { disconnect } = useWallet();
  const { refreshAuth, clearAuth, userName } = useUser();
  const dropdownRef = useRef<HTMLDivElement>(null);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const handleLogOut = useCallback(async () => {
    if (isLoggingOut) return;

    try {
      setIsLoggingOut(true);
      setIsMenuOpen(false);

      // Clear auth token first using the new clearAuth function
      clearAuth();

      // Disconnect wallet and ensure it's properly reset
      await disconnect();

      // Small delay to ensure wallet state is cleared
      await new Promise((resolve) => setTimeout(resolve, 100));

      // Refresh auth state to ensure UI updates
      await refreshAuth();
    } catch (error) {
      console.error('Error during logout:', error);
      // Still try to refresh auth even if disconnect fails
      try {
        await refreshAuth();
      } catch (refreshError) {
        console.error('Error refreshing auth after logout:', refreshError);
      }
    } finally {
      setIsLoggingOut(false);
    }
  }, [disconnect, refreshAuth, clearAuth, isLoggingOut]);

  const handleSettings = useCallback(() => {
    setIsMenuOpen(false);
    redirect('/settings');
  }, []);

  const menuItems: MenuItem[] = [
    {
      label: <span className="text-gray-200">Settings</span>,
      icon: <Icons icon="setting" className="text-gray-200" size={16} />,
      onClick: handleSettings
    },
    {
      label: (
        <span className={isLoggingOut ? 'text-gray-400' : 'text-[#FF3A68]'}>
          {isLoggingOut ? 'Logging out...' : 'Log Out'}
        </span>
      ),
      icon: <Icons icon="logout" className={isLoggingOut ? 'text-gray-400' : 'text-[#FF3A68]'} size={16} />,
      onClick: handleLogOut
    }
  ];

  useClickOutside(dropdownRef, () => {
    if (!isLoggingOut) {
      setIsMenuOpen(false);
    }
  });

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => !isLoggingOut && setIsMenuOpen(!isMenuOpen)}
        disabled={isLoggingOut}
        className="w-30 flex items-center justify-between gap-1 text-sm text-gray-200 disabled:opacity-50"
        aria-label="User menu"
        aria-expanded={isMenuOpen}
      >
        <IoPersonSharp size={16} className="text-black-100" />
        <span className="truncate" title={userName}>
          {userName}
        </span>
        <IoIosArrowDown color="#42FFFC" />
      </button>
      {isMenuOpen && (
        <div className="absolute left-[0px] top-[100%] z-[9999] flex w-full flex-col bg-black-900">
          <div className="h-[1px] w-full bg-black-100"></div>
          <ul className="rounded-[4px] shadow-lg">
            {menuItems.map((item, index) => (
              <li
                key={index}
                className={`flex cursor-pointer items-center gap-2 px-3 py-1 text-sm text-gray-200 hover:bg-black-800 ${isLoggingOut && index === 1 ? 'cursor-not-allowed opacity-50' : ''
                  }`}
                onClick={item.onClick}
              >
                {item.icon}
                {item.label}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
