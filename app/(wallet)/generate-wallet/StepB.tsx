'use client';

import { useState } from 'react';
import { IoIosLock } from 'react-icons/io';
import { toast } from 'react-toastify';
import ModalBlank from '@/components/modal-blank';
import InputAndCopy from '@/components/ui/inputAndCopy';
import { Button } from '@/components/ui/button';
import Icons from '@/components/ui/icons';
import useCopyToClipboard from '@/hooks/useCopyToClipboard';
import { useGenerateWallet } from './generateWalletProvider';
import { shrinkAddress } from '@/utils';

export default function StepB() {
  const [isOpen, setIsOpen] = useState(false);
  const { isCopied, copyToClipboard } = useCopyToClipboard();
  const { generatedWalletAddress, generatedWalletPrivateKey, setStep } = useGenerateWallet();
  const [isUnlockPrivateKey, setIsUnlockPrivateKey] = useState(false);

  const handleNext = () => {
    setStep((step) => step + 1);
  };

  return (
    <section className="flex flex-col gap-10">
      {/* deposit address */}
      <div className="flex flex-col gap-4">
        <p className="text-3xl text-white">We've generated a deposit wallet for you.</p>
        <InputAndCopy inputValue={shrinkAddress(generatedWalletAddress, 22)} disabled={true} />
        <div className="text-sm text-gray-200">Don't share this address with anybody else...</div>
      </div>

      {/* private key */}
      <div className="flex flex-col gap-4">
        <p className="text-3xl text-white">Here's your private key.</p>
        <div className="flex w-full gap-2">
          <input
            type={isUnlockPrivateKey ? 'text' : 'password'}
            readOnly
            className="form-input h-10 w-full rounded-[4px]"
            defaultValue={shrinkAddress(generatedWalletAddress, 22)}
          />
          <button
            type="button"
            className="btn flex w-[120px] gap-2 rounded-[4px] border border-black-400 bg-black-800 font-mono text-sm text-gray-200 transition hover:border-black-100 active:scale-[1.1] disabled:opacity-50"
            onClick={() =>
              isUnlockPrivateKey
                ? copyToClipboard({
                    text: generatedWalletPrivateKey,
                    onSuccess: () => {
                      toast.success('Private key copied to clipboard');
                    }
                  })
                : setIsUnlockPrivateKey(true)
            }
          >
            {isUnlockPrivateKey ? (
              <Icons icon={isCopied ? 'doubleCheck' : 'copy'} size={16} />
            ) : (
              <IoIosLock color="#42FFFC" size={16} />
            )}
            <span className={`text-sm ${isUnlockPrivateKey ? 'text-gray-200' : 'text-[#42FFFC]'}`}>
              {isUnlockPrivateKey ? (isCopied ? 'Copied!' : 'Copy') : 'Unlock'}
            </span>
          </button>
        </div>
        <p className="text-sm text-gray-200">Write it down, your private key will not be accessible again.</p>
      </div>

      {/* confirmModal */}
      <ModalBlank isOpen={isOpen} setIsOpen={setIsOpen}>
        <div className="flex space-x-4 p-5">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gray-100 dark:bg-gray-700">
            <svg className="shrink-0 fill-current text-red-500" width="16" height="16" viewBox="0 0 16 16">
              <path d="M8 0C3.6 0 0 3.6 0 8s3.6 8 8 8 8-3.6 8-8-3.6-8-8-8zm0 12c-.6 0-1-.4-1-1s.4-1 1-1 1 .4 1 1-.4 1-1 1zm1-3H7V4h2v5z" />
            </svg>
          </div>
          <div>
            <div className="mb-2">
              <div className="text-lg font-semibold text-gray-800 dark:text-gray-100">
                Have your saved your private key?
              </div>
            </div>
            <div className="mb-10 text-sm">
              <div className="space-y-2">
                <p>It will not be accessible again.</p>
              </div>
            </div>
            <div className="flex flex-wrap justify-end space-x-2">
              <button
                className="btn-sm border-gray-200 px-4 py-2 text-gray-800 hover:border-gray-300 dark:border-gray-700/60 dark:text-gray-300 dark:hover:border-gray-600"
                onClick={() => setIsOpen(false)}
              >
                Go Back
              </button>
              <button
                className="btn-sm bg-red-500 px-4 py-2 text-gray-200 hover:bg-red-600"
                onClick={() => setIsOpen(false)}
              >
                I've Saved It
              </button>
            </div>
          </div>
        </div>
      </ModalBlank>
      <div className="flex items-center justify-between">
        <p
          className="text-sm text-black-100 underline hover:cursor-pointer"
          onClick={() => setStep((prev) => prev - 1)}
        >{`<- Back`}</p>
        <Button
          onClick={handleNext}
          type="button"
          className={
            '!rounded-[4px] !border !bg-black-800 !text-gray-200 ' +
            (generatedWalletAddress && generatedWalletPrivateKey ? '!border-[#42FFFC]' : '!border-black-400')
          }
        >
          Next Step&nbsp;<span className="text-[#42FFFC]">{`->`}</span>
        </Button>
      </div>
    </section>
  );
}
