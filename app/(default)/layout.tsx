'use client';

import { useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Sidebar from '@/components/ui/sidebar';
import Header from '@/components/ui/header';
import Footer from '@/components/ui/footer';
import { TokenInfoProvider } from '@/providers/tokenInfo-provider';
import { useUser } from '@/providers/user-provider';

interface DefaultLayoutProps {
  children: React.ReactNode;
}

export default function DefaultLayout({ children }: DefaultLayoutProps) {
  const router = useRouter();
  const { isAuth, walletAddress } = useUser();

  const handleWalletRedirect = useCallback(() => {
    if (isAuth && walletAddress === 'no_wallet') {
      router.push('/generate-wallet');
    }
  }, [isAuth, walletAddress, router]);

  useEffect(() => {
    handleWalletRedirect();
  }, [handleWalletRedirect]);

  return (
    <div className="flex h-[100dvh] overflow-hidden">
      <Sidebar />
      <TokenInfoProvider>
        <div className="relative flex flex-1 flex-col overflow-y-auto overflow-x-hidden">
          <Header />
          <main className={`grow [&>*:first-child]:scroll-mt-16`}>{children}</main>
          <Footer />
        </div>
      </TokenInfoProvider>
    </div>
  );
}
