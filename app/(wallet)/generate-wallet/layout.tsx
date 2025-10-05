'use client';

import GenerateWalletProvider, { useGenerateWallet } from './generateWalletProvider';
import GenerateWalletHeader from './header';

export default function GenerateWallet({ children }: { children: React.ReactNode }) {
  return (
    <GenerateWalletProvider>
      <Component children={children} />
    </GenerateWalletProvider>
  );
}

function Component({ children }: { children: React.ReactNode }) {
  const { step } = useGenerateWallet();
  return (
    <main
      className="h-full min-h-[100vh] overflow-hidden bg-center bg-no-repeat"
      style={{
        backgroundImage:
          step == 1
            ? 'url("/images/signup/signup-a.png")'
            : step == 2
              ? 'url("/images/signup/signup-b.png")'
              : step == 3
                ? 'url("/images/signup/signup-c.png")'
                : 'url("/images/signup/signup-e.png")',
        backgroundSize: '100% 100%',
      }}
    >
      <div className="relative h-full">
        <GenerateWalletHeader />
        <div className="m-auto w-full md:w-1/2">
          <div className="flex h-full flex-col after:flex-1">{children}</div>
        </div>
      </div>
    </main>
  );
}
