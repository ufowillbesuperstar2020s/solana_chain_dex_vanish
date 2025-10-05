import { useEffect, useState } from 'react';
import { LuRefreshCw } from 'react-icons/lu';
import { Button } from '@/components/ui/button';
import InputAndCopy from '@/components/ui/inputAndCopy';
import { useGenerateWallet } from './generateWalletProvider';
import { useUser } from '@/providers/user-provider';
import { getBalance } from '@/utils/wallet/getBalance';
import { shrinkAddress } from '@/utils';

const StepC = () => {
  const { walletAddress } = useUser();
  const { generatedWalletAddress, setStep } = useGenerateWallet();
  const [balance, setBalance] = useState(0);
  const [isWalletKey, setIsWalletKey] = useState(true);

  useEffect(() => {
    const init = async () => {
      const solBalance = await getBalance(walletAddress, '11111111111111111111111111111111', true);
      setBalance(solBalance);
    };
    init();
  }, []);
  return (
    <section className="flex flex-col gap-10">
      <div className="flex flex-col gap-4">
        <p className="text-3xl text-white">
          Your wallet needs some <br />
          funds to start trading...
        </p>
        <InputAndCopy
          inputValue={shrinkAddress(generatedWalletAddress, 22)}
          disabled={true}
          onChange={() => { }}
        />
        <div className="flex items-center gap-1 text-gray-200">
          You have a balance of <span className="cursor-pointer underline">{balance} SOL</span>
          <LuRefreshCw className="cursor-pointer hover:text-gray-200" />
        </div>
      </div>
      <div className="flex items-center justify-between">
        <p
          className="text-sm text-black-100 underline hover:cursor-pointer"
          onClick={() => setStep((prev) => prev - 1)}
        >{`<- Back`}</p>
        <Button
          onClick={() => setStep((prev) => prev + 1)}
          type="button"
          className={
            '!rounded-[4px] !border !bg-black-800 !text-gray-200 ' +
            (isWalletKey ? '!border-[#42FFFC]' : '!border-black-400')
          }
        >
          Next Step -&gt;
        </Button>
      </div>
    </section>
  );
};

export default StepC;
