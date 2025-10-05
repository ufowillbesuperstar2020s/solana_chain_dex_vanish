'use client';

import { ChangeEvent, memo } from 'react';
import { toast } from 'react-toastify';
import Icons from './icons';
import useCopyToClipboard from '@/hooks/useCopyToClipboard';

interface InputAndCopyProps {
  inputValue: string;
  onChange?: (e: ChangeEvent<HTMLInputElement>) => void;
  disabled?: boolean;
  placeholder?: string;
  ariaLabel?: string;
  className?: string;
}

const InputAndCopy = memo(function InputAndCopy({
  inputValue,
  onChange,
  disabled = true,
  placeholder = '',
  ariaLabel = 'Input field',
  className = ''
}: InputAndCopyProps) {
  const { isCopied, copyToClipboard } = useCopyToClipboard();

  const handleClick = () => {
    if (inputValue) {
      copyToClipboard({
        text: inputValue,
        onSuccess: () => {
          toast.success('Address copied to clipboard');
        }
      });
    }
  };

  const handleOnChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (!disabled && onChange) {
      onChange(e);
    }
  };

  return (
    <div className="flex w-full gap-2">
      <input
        className={`form-input h-10 w-full rounded-[4px] ${className}`}
        type="text"
        value={inputValue}
        readOnly
        onChange={handleOnChange}
        placeholder={placeholder}
        aria-label={ariaLabel}
        aria-disabled={disabled}
      />
      <button
        className="btn flex w-[120px] gap-2 rounded-[4px] border border-black-400 bg-black-800 font-mono text-sm text-gray-200 transition hover:border-black-100 active:scale-[1.1] disabled:opacity-50"
        onClick={handleClick}
        disabled={!inputValue}
      >
        <Icons icon={isCopied ? 'doubleCheck' : 'copy'} size={16} />
        {isCopied ? 'Copied!' : 'Copy'}
      </button>
    </div>
  );
});

export default InputAndCopy;
