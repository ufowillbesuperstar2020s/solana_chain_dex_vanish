'use client';

import { useGenerateWallet } from './generateWalletProvider';
import Progress from './progress';
import StepA from './StepA';
import StepB from './StepB';
import StepC from './StepC';
import StepD from './StepD';

import { redirect } from 'next/navigation';

import { useUser } from '@/providers/user-provider';

export default function GenerateWallet() {
  const { step } = useGenerateWallet();

  const { isAuth, walletAddress } = useUser();

  if (walletAddress != 'no_wallet' || walletAddress.length > 10) {
    redirect('/token/6ydBLn9Y21a6rp4ktuvyri8TeFX1dr4XyruqD7gspump');
  }

  return (
    <div className="relative m-auto flex flex-col items-center justify-center font-mono">
      <Progress />
      <div className="w-[480px] pt-20">
        {step === 1 && <StepA />}
        {step === 2 && <StepB />}
        {step === 3 && <StepC />}
        {step === 4 && <StepD />}
      </div>
    </div>
  );
}
