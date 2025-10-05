'use client';

import { memo } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { DEFAULT_TOKEN_ROUTE } from '@/utils/constants';

interface LogoProps {
  sidebarExpanded: boolean;
}

const Logo = memo(function Logo({ sidebarExpanded }: LogoProps) {
  return (
    <Link href={DEFAULT_TOKEN_ROUTE}>
      {sidebarExpanded ? (
        <div className="relative h-[38px] w-[140px]">
          <Image
            src="/images/logos/logo.svg"
            alt="Vanish Logo"
            fill
            style={{ objectFit: 'contain', objectPosition: 'left' }}
            unoptimized
            priority
          />
        </div>
      ) : (
        <div className="relative h-[34px] w-[34px]">
          <Image
            src="/images/logos/logo_avatar.svg"
            alt="Vanish Logo"
            fill
            style={{ objectFit: 'contain', objectPosition: 'left' }}
            unoptimized
            priority
          />
        </div>
      )}
    </Link>
  );
});

export default Logo;
