'use client';

import { useEffect, useRef, useCallback, useMemo } from 'react';
import { ChevronDown } from 'lucide-react';

interface DropDownMenuProps {
  className?: string;
  btnClassName?: string;
  options: string[];
  selectedIndex: number;
  isOpen: boolean;
  setIsOpen?: (e: boolean) => void;
  onToggle: () => void;
  onSelect: (index: number) => void;
}

export default function DropDownMenu({
  className = '',
  btnClassName = '',
  options = [],
  selectedIndex,
  isOpen,
  setIsOpen,
  onToggle,
  onSelect
}: DropDownMenuProps) {
  const dropdownRef = useRef<HTMLDivElement>(null);

  const handleSelect = useCallback(
    (index: number) => {
      onSelect(index);
      onToggle();
    },
    [onSelect, onToggle]
  );

  const handleClickOutside = useCallback(
    (event: MouseEvent) => {
      const ref = dropdownRef.current;
      if (ref && !ref.contains(event.target as Node) && setIsOpen) {
        setIsOpen(false);
      }
    },
    [setIsOpen]
  );

  useEffect(() => {
    document.addEventListener('click', handleClickOutside);
    return () => {
      document.removeEventListener('click', handleClickOutside);
    };
  }, [handleClickOutside]);

  const menuItems = useMemo(
    () =>
      options.map((option, index) => (
        <div
          key={index}
          role="option"
          aria-selected={index === selectedIndex}
          className={`cursor-pointer px-2 py-1 hover:bg-black-700 ${
            index === selectedIndex ? 'text-gray-200' : ''
          } ${index === 0 ? 'rounded-t-md' : ''} ${index === options.length - 1 ? 'rounded-b-md' : ''}`}
          onClick={() => handleSelect(index)}
        >
          {option}
        </div>
      )),
    [options, selectedIndex, handleSelect]
  );

  return (
    <div
      className={`relative rounded-[4px] ${className} bg-black-800`}
      ref={dropdownRef}
      role="combobox"
      aria-expanded={isOpen}
      aria-haspopup="listbox"
    >
      <button
        onClick={onToggle}
        className={`group flex w-full items-center justify-between gap-1 rounded-[4px] border border-black-400 px-1 py-[3px] hover:border-black-100 focus:border-black-100 ${btnClassName}`}
        aria-label="Select an option"
      >
        <span>{options[selectedIndex]}</span>
        <ChevronDown
          className={`h-3 w-3 text-gray-200 transition-transform ${isOpen ? 'rotate-180' : ''}`}
          aria-hidden="true"
        />
      </button>

      {isOpen && (
        <div className="absolute z-10 mt-1 w-full rounded-[4px] border border-black-400 bg-black-800" role="listbox">
          {menuItems}
        </div>
      )}
    </div>
  );
}
