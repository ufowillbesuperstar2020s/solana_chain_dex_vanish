'use client';

import { Fragment, useState } from 'react';
import { Popover, PopoverButton, PopoverPanel, Transition } from '@headlessui/react';
import Icons from '@/components/ui/icons';
import { TradeSettings } from '@/components/shared/TradeSettings';

export default function AmountSetting() {
  const [amount, setAmount] = useState('0.00');

  return (
    <div className="flex items-center gap-2 font-mono text-gray-200">
      <p className="font-semibold text-[#42FFFC]">P1</p>
      <Icons icon="lightning" size={12} height={16} className="text-gray-200" />
      <div className="relative">
        <p className="absolute -top-6 left-1/2 -translate-x-1/2 text-sm font-bold text-gray-100">Amount</p>
        <div className="form-input flex h-[32px] items-center gap-1 rounded-[4px] bg-transparent px-2 py-1">
          <Icons icon="gradientSol" size={16} />
          <input
            type="text"
            inputMode="numeric"
            pattern="[0-9]*"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="h-5 w-12 border-none bg-transparent p-0 text-sm outline-none ring-0 focus:ring-0"
          />
        </div>
      </div>
      <Popover className="relative">
        {({ open, close }) => (
          <div>
            <PopoverButton className="flex items-center outline-none">
              <Icons icon="setting" size={16} className="text-black-100" />
            </PopoverButton>
            <Transition
              as={Fragment}
              show={open}
              enter="transition ease-out duration-200"
              enterFrom="opacity-0 translate-y-10"
              enterTo="opacity-100 translate-y-0"
              leave="transition ease-in duration-150"
              leaveFrom="opacity-100 translate-y-0"
              leaveTo="opacity-0 translate-y-10"
            >
              <PopoverPanel
                static
                className="fixed right-0 top-[150px] z-50 w-[240px] rounded-[4px] border border-black-400 bg-black-900 p-2 shadow-xl"
              >
                <button onClick={close} className="absolute right-3 top-2 text-xs text-gray-200">
                  ✕
                </button>
                <TradeSettings />
              </PopoverPanel>
            </Transition>
          </div>
        )}
      </Popover>
    </div>
  );
}
