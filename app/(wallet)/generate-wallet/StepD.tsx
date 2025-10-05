'use client';
import { FaCheck } from 'react-icons/fa';
import { useGenerateWallet } from './generateWalletProvider';
import { useUser } from '@/providers/user-provider';

export default function StepD() {
  const { setStep } = useGenerateWallet();
  const { refreshWallet } = useUser();

  const startTrading = () => {
    refreshWallet();
  };

  return (
    <div className="flex flex-col gap-10">
      <div className="flex flex-col items-center gap-5">
        <div className="flex h-[60px] w-[60px] items-center justify-center rounded-full bg-[#42FFFC33]">
          <FaCheck color="#42FFFC" size={12} />
        </div>
        <div className="text-center text-3xl text-gray-200">
          Are you ready? Welcome to the unseen. Welcome to Vanish...
        </div>
        <button
          onClick={startTrading}
          className="float-left h-[38px] w-[158px] flex-shrink-0 rounded-[4px] border border-[#0BE5E5] bg-[#111] text-sm text-gray-200 shadow-[0px_1px_2px_0px_rgba(3,7,18,0.02)] transition hover:opacity-90 active:scale-[1.05]"
        >
          Start Trading
        </button>{' '}
      </div>
      <p
        className="text-sm text-black-100 underline hover:cursor-pointer"
        onClick={() => setStep((prev) => prev - 1)}
      >{`<- Back`}</p>
    </div>
  );
}
