'use client';

import { GrNext } from 'react-icons/gr';
import generateWallet from '@/utils/wallet/generateWallet';
import { useGenerateWallet } from './generateWalletProvider';
import { Button } from '@/components/ui/button';

export default function StepA() {
  const { setStep, setGenerateWalletAddress, setGeneratedWalletPrivateKey } = useGenerateWallet();

  const handleWalletGenerate = async () => {
    const walletInfo = await generateWallet();

    if (walletInfo) {
      setGenerateWalletAddress(walletInfo.address || '0x0000000000000000000000000000000000');
      setGeneratedWalletPrivateKey(walletInfo.privateKey || '0x11111111111111111111111111111');
    }

    setStep((step) => step + 1);
  };

  return (
    <section className="flex flex-col gap-10">
      <div>
        <p className="text-2xl text-gray-200">
          Welcome to <span className="text-turquoise-200">Vanish</span>{' '}
        </p>
        <p className="text-3xl text-gray-200">The trading platform built for seamless on-chain anonymity.</p>
        <br />
        <p className="text-3xl text-gray-200">
          We keep your trades protected and <span className="text-turquoise-200">obscure</span> from outside listeners.
        </p>
      </div>
      <div className="flex justify-end">
        <Button
          onClick={handleWalletGenerate}
          type="button"
          className="!rounded-[4px] !border !border-[#42FFFC] !bg-black-800 !text-gray-200"
        >
          Next Step&nbsp;<span className="text-[#42FFFC]">{`->`}</span>
        </Button>
      </div>
    </section>
  );
}
