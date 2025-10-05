'use client';

import { useState } from 'react';
import { Menu, MenuButton, MenuItems, MenuItem, Transition } from '@headlessui/react';
import Icons from '@/components/ui/icons';

interface Option {
  id: number;
  label: string;
  value: string;
}

interface DexSelectProps {
  options: Option[];
  onChange: (selected: Option) => void;
}

export default function DexSelect({ options, onChange }: DexSelectProps) {
  const [selected, setSelected] = useState<number>(0);

  return (
    <Menu as="div" className="relative inline-flex font-mono">
      {({ open }) => (
        <>
          <MenuButton
            className="btn w-full min-w-[160px] justify-between rounded-[4px] border-black-400 bg-black-800 text-gray-300 hover:border-black-100 hover:text-gray-100"
            aria-label="Select option"
          >
            <span className="flex items-center">
              <span>{options[selected].label}</span>
            </span>
            <svg className="ml-1 shrink-0 fill-current text-black-100" width="11" height="7" viewBox="0 0 11 7">
              <path d="M5.4 6.8L0 1.4 1.4 0l4 4 4-4 1.4 1.4z" />
            </svg>
          </MenuButton>
          <Transition
            as="div"
            className="absolute left-0 top-full z-10 mt-1 w-full overflow-hidden rounded-[4px] border border-gray-700/60 bg-black-800 shadow-lg"
            enter="transition ease-out duration-100 transform"
            enterFrom="opacity-0 -translate-y-2"
            enterTo="opacity-100 translate-y-0"
            leave="transition ease-out duration-100"
            leaveFrom="opacity-100"
            leaveTo="opacity-0"
          >
            <MenuItems className="divide-y divide-gray-200 divide-gray-700/60 text-sm font-medium text-gray-300 focus:outline-none">
              {options.map((option, optionIndex) => (
                <MenuItem key={optionIndex}>
                  {({ active }) => (
                    <button
                      className={`flex w-full cursor-pointer items-center gap-1 px-3 py-2 ${active ? 'bg-gray-700/20' : ''
                        } ${option.id === selected ? 'text-cyan-300' : ''}`}
                      onClick={() => {
                        setSelected(option.id);
                        onChange(option);
                      }}
                    >
                      <Icons icon="check" className={`text-cyan-300 ${option.id !== selected ? 'invisible' : ''}`} />
                      <span>{option.label}</span>
                    </button>
                  )}
                </MenuItem>
              ))}
            </MenuItems>
          </Transition>
        </>
      )}
    </Menu>
  );
}
