import Image from 'next/image';
import { useGenerateWallet } from './generateWalletProvider';

interface StepButtonProps {
  index: number;
  step: number;
  setStep: (step: number) => void;
}

export const StepButton: React.FC<StepButtonProps> = ({ index, step, setStep }) => {
  const isDisabled = index > step;

  return (
    <button
      className={`trasition-[4s] relative flex h-6 w-6 items-center justify-center rounded-full text-xs font-semibold text-black-800 active:scale-[1.15] ${step >= index ? 'bg-[#42FFFC]' : 'bg-black-100'} ${isDisabled ? 'cursor-not-allowed' : 'cursor-pointer'}`}
      onClick={() => !isDisabled && setStep(index)}
      disabled={isDisabled}
    >
      {step === index ? (
        <Image
          src="/images/logos/vanish_icon_medium.png"
          alt=""
          fill
          style={{ objectFit: 'cover', objectPosition: 'center' }}
          className="rounded"
          unoptimized
        />
      ) : (
        index
      )}
    </button>
  );
};

export default function Progress() {
  const { step, setStep } = useGenerateWallet();

  return (
    <div className="mx-auto w-[440px] pb-10 pt-12">
      <div className="relative">
        <div className="absolute left-0 top-1/2 -mt-px h-0.5 w-full bg-black-100" />
        <div className="relative flex w-full justify-between">
          <StepButton index={1} step={step} setStep={setStep} />
          <StepButton index={2} step={step} setStep={setStep} />
          <StepButton index={3} step={step} setStep={setStep} />
          <StepButton index={4} step={step} setStep={setStep} />
        </div>
      </div>
    </div>
  );
}
