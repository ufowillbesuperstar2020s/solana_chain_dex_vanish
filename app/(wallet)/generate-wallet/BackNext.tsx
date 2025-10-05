import { useGenerateWallet } from './generateWalletProvider';
import { GrNext } from 'react-icons/gr';
import { IoIosArrowBack } from 'react-icons/io';

export default function BackNext() {
  const { step, setStep } = useGenerateWallet();
  const isBack = step > 1;
  const isNext = step < 4;
  const handleNext = () => {
    setStep((step) => step + 1);
  };
  const handleBack = () => {
    setStep((step) => step - 1);
  };

  return (
    <section className="absolute bottom-0 mt-[50px] w-full">
      {isBack && (
        <button
          onClick={handleBack}
          type="button"
          className="btn-lg float-left flex items-center gap-2 border-gray-200 bg-white text-sm text-gray-800 hover:border-gray-300 dark:border-gray-700/60 dark:bg-gray-800 dark:text-gray-300 dark:hover:border-gray-600"
        >
          <IoIosArrowBack />
          Back
        </button>
      )}
      {isNext && (
        <button
          onClick={handleNext}
          type="button"
          className="btn-lg -gap-2 float-right flex border-gray-200 bg-white text-sm text-gray-800 hover:border-gray-300 dark:border-gray-700/60 dark:bg-gray-800 dark:text-gray-300 dark:hover:border-gray-600"
        >
          Next
          <GrNext />
        </button>
      )}
    </section>
  );
}
