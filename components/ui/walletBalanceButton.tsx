'use client';

import { useCallback, useRef, useState } from 'react';
import { redirect } from 'next/navigation';
import { toast } from 'react-toastify';
import { IoWalletSharp } from 'react-icons/io5';
import { Icons } from './icons';
import { useUser } from '@/providers/user-provider';
import useClickOutside from '@/hooks/useClickOutSide';
import useCopyToClipboard from '@/hooks/useCopyToClipboard';

interface DropdownItem {
  label: string | React.ReactNode;
  onClick: () => void;
}

export default function WalletBalanceButton() {
  const dropdownRef = useRef<HTMLDivElement>(null);
  const { copyToClipboard, isCopied } = useCopyToClipboard();
  const { vanishBalance, walletAddress } = useUser();
  const [isDropDown, setIsDropDown] = useState<boolean>(false);

  const handleClick = useCallback(() => {
    setIsDropDown(true);
  }, []);

  const handleManageFunds = useCallback(() => {
    setIsDropDown(false);
    redirect('/manage-funds');
  }, [redirect]);

  const handleCopyDepositAddress = useCallback(() => {
    copyToClipboard({
      text: walletAddress,
      onSuccess: () => {
        toast.success('Deposit address copied!');
      }
    });
  }, [walletAddress]);

  const dropdownItems: DropdownItem[] = [
    {
      label: <span className="text-sm text-gray-200">Manage Funds</span>,
      onClick: handleManageFunds
    },
    {
      label: (
        <div className="flex items-center gap-1 whitespace-nowrap">
          <span className="text-[10px] text-gray-200">Deposit Address</span>
          <Icons icon={isCopied ? 'doubleCheck' : 'copy'} size={12} />
        </div>
      ),
      onClick: handleCopyDepositAddress
    }
  ];

  useClickOutside(dropdownRef, () => setIsDropDown(false));

  return (
    <div className="relative flex flex-col" ref={dropdownRef}>
      <button
        onClick={handleClick}
        className="flex cursor-pointer items-center justify-between gap-2 text-sm"
        aria-label="Wallet balance"
      >
        <IoWalletSharp size={16} className="text-black-100" />
        <div className="flex items-center">
          <Icons icon="gradientSol" size={18} />
          <span className="text-gray-200" title={vanishBalance.toString()}>
            {vanishBalance?.toFixed(3) ?? '0.000'}
          </span>
        </div>
      </button>
      {isDropDown && (
        <div className="absolute left-1/2 top-[100%] z-[9999] flex w-full min-w-[120px] -translate-x-1/2 flex-col bg-black-900">
          <div className="h-[1px] w-full bg-black-100"></div>
          {dropdownItems.map((item, index) => (
            <button key={index} className="px-3 py-1 text-gray-200 hover:bg-black-800" onClick={item.onClick}>
              {item.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
