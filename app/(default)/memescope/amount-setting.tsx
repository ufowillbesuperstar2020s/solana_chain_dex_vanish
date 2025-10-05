'use client';

import { Fragment, useState } from 'react';
import { Popover, PopoverButton, PopoverPanel, Transition } from '@headlessui/react';
import Icons from '@/components/ui/icons';
import { TradeSettings } from '@/components/shared/TradeSettings';

export default function AmountSetting() {
  const [amount, setAmount] = useState('0.00');
  const [isEditing, setIsEditing] = useState(false);

  return (
    <div className="flex flex-col items-center">
      <p className="text-md pl-4 text-gray-200">Amount</p>
      <div className="flex items-center gap-2 font-mono text-gray-200">
        <p className="text-md font-semibold text-[#42FFFC]">P1</p>
        <Icons icon="lightning" size={10} height={14} />
        <input
          type="text"
          readOnly
          value={amount}
          className="w-20 rounded border border-gray-600 bg-black-800 px-2 py-1 text-center text-sm text-gray-300 dark:border-black-400"
        />
        <Popover className="relative">
          {({ open, close }) => (
            <div>
              <PopoverButton onClick={() => setIsEditing(!isEditing)}>
                <Icons icon="setting" size={16} />
              </PopoverButton>
              <Transition
                as={Fragment}
                show={open}
                enter="transition ease-out duration-200"
                enterFrom="opacity-0 translate-y-0"
                enterTo="opacity-100 translate-y-10"
                leave="transition ease-in duration-150"
                leaveFrom="opacity-100 translate-y-10"
                leaveTo="opacity-0 translate-y-0"
              >
                <PopoverPanel
                  static
                  className="absolute right-0 top-0 z-50 rounded-[4px] border border-black-400 bg-black-800 p-3 shadow-xl"
                >
                  <TradeSettings />
                </PopoverPanel>
              </Transition>
            </div>
          )}
        </Popover>
      </div>
    </div>
  );
}
