'use client';

import { useEffect, useRef, useState, useCallback, useMemo } from 'react';
import { useSelectedLayoutSegments, redirect } from 'next/navigation';
import { Transition } from '@headlessui/react';
import { GiFallingStar } from 'react-icons/gi';
import { FaRankingStar } from 'react-icons/fa6';
import { IoWalletSharp } from 'react-icons/io5';
import { FaRegCompass, FaUserFriends, FaRegChartBar } from 'react-icons/fa';
import { toast } from 'react-toastify';
import Logo from './logo';
import Icons from './icons';
import { getBreakpoint } from '../utils/format';
import useCopyToClipboard from '@/hooks/useCopyToClipboard';
import { useUser } from '@/providers/user-provider';
import { useAppProvider } from '@/providers/app-provider';

export default function Sidebar({ variant = 'default' }: { variant?: 'default' | 'v2' }) {
  const segments = useSelectedLayoutSegments();
  const sidebar = useRef<HTMLDivElement>(null);
  const { isAuth, referralId } = useUser();
  const { sidebarOpen, setSidebarOpen } = useAppProvider();
  const { copyToClipboard, isCopied } = useCopyToClipboard();

  const [isHovered, setIsHovered] = useState<boolean>(false);
  const [mounted, setMounted] = useState<boolean>(false);
  const [breakpoint, setBreakpoint] = useState<string | undefined>(undefined);

  const MenuList = useMemo(
    () => [
      {
        link: '/explore',
        key: 'explore',
        name: 'Explore',
        Icon: (props: any) => <FaRegCompass {...props} />,
        isActive: true
      },
      // {
      //   link: '/memescope',
      //   key: 'memescope',
      //   name: 'Memescope',
      //   Icon: (props: any) => <GiFallingStar {...props} />,
      //   isActive: true
      // },
      {
        link: '/portfolio',
        key: 'portfolio',
        name: 'Portfolio',
        Icon: (props: any) => <FaRegChartBar {...props} />,
        isActive: isAuth
      },
      {
        link: '/manage-funds',
        key: 'manage-funds',
        name: 'Manage Funds',
        Icon: (props: any) => <IoWalletSharp {...props} />,
        isActive: isAuth
      },
      {
        link: '/rewards',
        key: 'rewards',
        name: 'Rewards',
        Icon: (props: any) => <FaRankingStar {...props} />,
        isActive: isAuth
      }
    ],
    [isAuth]
  );

  const handleBreakpoint = useCallback(() => {
    const newBreakpoint = getBreakpoint();
    setBreakpoint(newBreakpoint);
    if (newBreakpoint === 'lg' || newBreakpoint === 'xl' || newBreakpoint === '2xl') {
      setSidebarOpen(false);
    }
  }, [setSidebarOpen]);

  useEffect(() => {
    const clickHandler = ({ target }: { target: EventTarget | null }): void => {
      if (!sidebar.current) return;
      if (!sidebarOpen || sidebar.current.contains(target as Node)) return;
      setSidebarOpen(false);
    };
    document.addEventListener('click', clickHandler);
    return () => document.removeEventListener('click', clickHandler);
  }, [sidebarOpen, setSidebarOpen]);

  useEffect(() => {
    window.addEventListener('resize', handleBreakpoint);
    return () => {
      window.removeEventListener('resize', handleBreakpoint);
    };
  }, [handleBreakpoint]);

  useEffect(() => {
    setMounted(true);
    setBreakpoint(getBreakpoint());
  }, []);

  const isSidebarExpanded = useMemo(() => {
    if (!mounted) return false;

    if (breakpoint === 'xs' || breakpoint === 'sm' || breakpoint === 'md') {
      return sidebarOpen;
    }

    return isHovered;
  }, [breakpoint, sidebarOpen, isHovered, mounted]);

  return (
    <div className={`relative z-40 ${mounted && isSidebarExpanded ? 'sidebar-expanded' : ''}`}>
      <Transition
        as="div"
        className="fixed inset-0 z-40 bg-black-900 bg-opacity-30 lg:z-auto lg:hidden"
        show={sidebarOpen}
        enter="transition-opacity ease-out duration-200"
        enterFrom="opacity-0"
        enterTo="opacity-100"
        leave="transition-opacity ease-out duration-100"
        leaveFrom="opacity-100"
        leaveTo="opacity-0"
        aria-hidden="true"
      />

      {/* Fixed width container to prevent layout shifts */}
      <div className="hidden lg:block lg:w-20"></div>

      <Transition
        show={sidebarOpen}
        unmount={false}
        as="div"
        id="sidebar"
        ref={sidebar}
        className={`${sidebarOpen ? 'bg-black-800' : 'bg-black-800/[0.9]'} m-h-fit no-scrollbar absolute left-0 top-0 z-40 flex h-[100dvh] shrink-0 flex-col overflow-y-scroll p-4 font-mono transition-all duration-200 ease-in-out lg:fixed lg:left-0 lg:top-0 lg:!flex lg:translate-x-0 lg:overflow-y-auto ${variant === 'v2' ? 'border-r border-gray-200 border-gray-700/60' : 'shadow-sm'} ${mounted && isSidebarExpanded ? 'w-60' : 'w-20'}`}
        enterFrom="-translate-x-full"
        enterTo="translate-x-0"
        leaveFrom="translate-x-0"
        leaveTo="-translate-x-full"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        <div
          className={`mb-10 flex ${sidebarOpen ? 'justify-between lg:justify-start' : 'justify-center'}`}
        >
          <Logo sidebarExpanded={(mounted && isSidebarExpanded) || sidebarOpen} />
          <button className="text-black-100 hover:text-gray-200 lg:hidden" onClick={() => setSidebarOpen(!sidebarOpen)}>
            <Icons icon="close" size={24} />
          </button>
        </div>

        <div className="space-y-8">
          <div className="space-y-3">
            <h3
              className={`${(mounted && isSidebarExpanded) || sidebarOpen ? 'text-left' : 'text-center'} text-xs font-semibold uppercase text-black-100`}
            >
              Pages
            </h3>
            <ul className="space-y-1">
              {MenuList.filter(menu => menu.isActive).map((menu, index) => (
                <li
                  key={index}
                  onClick={() => redirect(menu.link)}
                  className={`flex h-[34px] cursor-pointer items-center truncate rounded-[4px] pl-4 pr-3 text-black-100 transition hover:text-gray-200 ${segments.includes(menu.key)
                    ? 'bg-[linear-gradient(135deg,var(--tw-gradient-stops))] to-[#0BE5E50A] from-[#0BE5E51F]'
                    : `${sidebarOpen ? 'bg-black-900/[0.2]' : 'bg-black-800'} transition-colors duration-200 hover:bg-[linear-gradient(135deg,var(--tw-gradient-stops))] hover:from-[#0BE5E51F] hover:to-[#0BE5E50A]`
                    }`}
                >
                  <menu.Icon size={16} className={`${segments.includes(menu.key) ? 'text-[#42FFFC]' : ''}`} />
                  {(mounted && isSidebarExpanded) || sidebarOpen ? (
                    <span
                      className={`ml-4 text-sm font-medium duration-200 ${segments.includes(menu.key) ? 'text-gray-200' : ''}`}
                    >
                      {menu.name}
                    </span>
                  ) : null}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="absolute bottom-4 w-[calc(100%-32px)]">
          <ul className="space-y-2">
            {isAuth && (
              <li
                className={`h-[34px] cursor-pointer rounded-lg px-4 text-black-100 hover:text-gray-200 ${segments.includes('referral-dashboard')
                  ? 'bg-[linear-gradient(135deg,var(--tw-gradient-stops))] from-[#0BE5E51F] to-[#0BE5E50A]'
                  : `${sidebarOpen ? 'bg-black-900/[0.2]' : 'bg-black-800'}`
                  }`}
                onClick={() =>
                  copyToClipboard({
                    text: location.origin + '/' + referralId,
                    onSuccess: () => {
                      toast.success('Referral link copied to clipboard');
                    }
                  })
                }
              >
                <div className="flex h-[34px] items-center">
                  <span>
                    <FaUserFriends size={16} className="text-[#42FFFC]" />
                  </span>
                  {(mounted && isSidebarExpanded) || sidebarOpen ? (
                    <div className="ml-4 flex w-full items-center justify-between">
                      <span className="text-sm font-normal duration-200">{isCopied ? 'Copied!' : 'Referral Link:'}</span>
                      <Icons icon={isCopied ? 'doubleCheck' : 'copy'} size={16} />
                    </div>
                  ) : null}
                </div>
              </li>
            )}
            <li>
              <div
                className="flex cursor-pointer items-center justify-center gap-2"
                onClick={() => window.open('https://charts.vanish.trade/', '_blank')}
              >
                {((mounted && isSidebarExpanded) || sidebarOpen) && (
                  <span className="text-sm text-gray-200">Powered by</span>
                )}
                <button
                  className={`${(mounted && isSidebarExpanded) || sidebarOpen ? 'h-[24px] w-[24px]' : 'h-[34px] rounded-lg px-4'} flex items-center justify-center bg-black-800 text-gray-200 hover:text-white`}
                >
                  <Icons icon="poweredBy" size={17} height={12} />
                </button>
              </div>
            </li>
          </ul>
        </div>
      </Transition>
    </div>
  );
}
