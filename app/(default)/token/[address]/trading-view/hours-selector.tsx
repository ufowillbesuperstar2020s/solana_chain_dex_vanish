'use client';

import { useState } from 'react';
import { Menu, MenuButton, MenuItems, MenuItem, Transition } from '@headlessui/react';

export default function HoursSelector() {
  const options = [
    {
      id: 0,
      channel: '24H'
    },
    {
      id: 1,
      channel: '6H'
    },
    {
      id: 2,
      channel: '1H'
    },
    {
      id: 3,
      channel: '5M'
    }
  ];

  const [selected, setSelected] = useState<number>(0);

  return (
    <>
      <Menu as="div" className="relative">
        <MenuButton className="flex grow items-center truncate">
          <div className="truncate">
            <span className="text-sm font-medium group-hover:text-gray-800 dark:text-gray-300 dark:group-hover:text-gray-200">
              {options[selected].channel}
            </span>
          </div>
          <svg className="ml-1 h-3 w-3 shrink-0 fill-current text-gray-400 dark:text-black-100" viewBox="0 0 12 12">
            <path d="M5.9 11.4L.5 6l1.4-1.4 4 4 4-4L11.3 6z" />
          </svg>
        </MenuButton>
        <Transition
          as="div"
          className="absolute left-0 top-full z-10 mt-1 min-w-[10rem] origin-top-right overflow-hidden rounded-lg border border-gray-200 bg-white py-1.5 shadow-lg dark:border-gray-700/60 dark:bg-gray-800"
          enter="transition ease-out duration-200 transform"
          enterFrom="opacity-0 -translate-y-2"
          enterTo="opacity-100 translate-y-0"
          leave="transition ease-out duration-200"
          leaveFrom="opacity-100"
          leaveTo="opacity-0"
        >
          <MenuItems as="ul" className="focus:outline-none">
            {options.map((option, optionIndex) => (
              <MenuItem key={optionIndex} as="li">
                {({ active }) => (
                  <button
                    className={`block w-full px-3 py-1.5 text-sm font-medium ${active ? 'text-gray-800 dark:text-gray-200' : 'text-gray-600 dark:text-gray-300'}`}
                    onClick={() => {
                      setSelected(option.id);
                    }}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex grow items-center truncate">
                        <div className="truncate">{option.channel}</div>
                      </div>
                      <svg
                        className={`ml-1 h-3 w-3 shrink-0 fill-current text-violet-500 ${option.id !== selected && 'invisible'}`}
                        viewBox="0 0 12 12"
                      >
                        <path d="M10.28 1.28L3.989 7.575 1.695 5.28A1 1 0 00.28 6.695l3 3a1 1 0 001.414 0l7-7A1 1 0 0010.28 1.28z" />
                      </svg>
                    </div>
                  </button>
                )}
              </MenuItem>
            ))}
          </MenuItems>
        </Transition>
      </Menu>
    </>
  );
}
