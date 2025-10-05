'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { LuSearch } from 'react-icons/lu';
import { FaAngleDown, FaAngleUp } from 'react-icons/fa6';
import { TokenInfo } from '@/types/api';

interface CryptoDropdownProps {
  selectedToken: TokenInfo | null;
  setSelectedToken: (token: TokenInfo) => void;
  tokenList: TokenInfo[];
}

export function CryptoDropdown({
  selectedToken,
  setSelectedToken,
  tokenList,
}: CryptoDropdownProps) {
  const dropdownRef = useRef<HTMLDivElement>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [searchKey, setSearchKey] = useState('');

  const toggleDropdown = useCallback(() => {
    setIsOpen((prev) => !prev);
  }, []);

  const handleClickOutside = useCallback((event: MouseEvent) => {
    if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
      setIsOpen(false);
    }
  }, []);

  useEffect(() => {
    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, [handleClickOutside]);

  useEffect(() => {
    if (isOpen) {
      document.getElementById('searchInput')?.focus();
    }
  }, [isOpen]);

  const filteredTokens = tokenList.filter(
    (token) =>
      token.tokenSymbol.toLowerCase().includes(searchKey.toLowerCase()) ||
      token.tokenName.toLowerCase().includes(searchKey.toLowerCase()),
  );

  return (
    <div className="relative" ref={dropdownRef}>
      <div className="absolute z-30 h-full w-full cursor-pointer" onClick={toggleDropdown} />
      <div className="flex h-10 w-full items-center justify-end rounded-[4px] border border-black-400 bg-black-800 px-3 py-2 pl-10 pr-3">
        <div className="absolute left-3">
          <LuSearch size={20} color="#42FFFC" />
        </div>
        {isOpen ? (
          <div className="flex flex-1 items-center justify-between">
            <input
              id="searchInput"
              className="w-full border-none bg-transparent p-0 text-sm text-gray-200 placeholder:text-black-100 focus:outline-none focus:ring-0"
              type="text"
              placeholder="Asset not displayed? Search by CA"
              value={searchKey}
              onChange={(e) => setSearchKey(e.target.value)}
            />
          </div>
        ) : selectedToken ? (
          <div
            className="mr-2 flex w-full flex-1 items-center justify-between"
            onClick={(e) => {
              e.stopPropagation();
              toggleDropdown();
            }}
          >
            <div className="flex items-center gap-2">
              <p className="text-sm text-gray-200">{selectedToken.tokenSymbol}</p>
              <span className="text-sm text-black-100">{selectedToken.tokenName}</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1">
                <span className="text-xs text-black-100">
                  Available: {selectedToken.tokenBalance}
                </span>
                <div
                  className="rounded-full bg-cover bg-center"
                  style={{
                    minWidth: '20px',
                    minHeight: '20px',
                    maxWidth: '20px',
                    maxHeight: '20px',
                    backgroundImage: `url(${selectedToken.tokenLogo || '/images/FallbackCoin.webp'})`,
                  }}
                />
              </div>
            </div>
          </div>
        ) : (
          <span className="flex flex-1 justify-start text-sm text-black-100">
            Asset not displayed? Search by CA
          </span>
        )}
        {isOpen && filteredTokens.length > 0 ? <FaAngleUp color="#999999" /> : <FaAngleDown color="#999999" />}
      </div>
      {isOpen && filteredTokens.length > 0 && (
        <div
          className="absolute z-10 mt-0.5 w-full cursor-pointer"
          role="listbox"
          aria-label="Select a token"
          aria-orientation="vertical"
          aria-labelledby="dropdown-menu"
        >
          <div className="w-full rounded-sm border border-black-400 bg-black-800">
            {filteredTokens.map((token, index) => (
              <div
                key={`${token.tokenAddress}-${index}`}
                className="flex items-center justify-between px-3 py-1.5 hover:bg-black-700"
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedToken(token);
                  setIsOpen(false);
                }}
                role="menuitem"
              >
                <div className="flex items-center gap-3">
                  <div
                    className="rounded-full bg-cover bg-center"
                    style={{
                      minWidth: '20px',
                      minHeight: '20px',
                      maxWidth: '20px',
                      maxHeight: '20px',
                      backgroundImage: `url(${token.tokenLogo || '/images/FallbackCoin.webp'})`,
                    }}
                  />
                  <p className="text-sm text-gray-200">{token.tokenSymbol}</p>
                  <span className="text-sm text-black-100">{token.tokenName}</span>
                </div>
                <p className="text-sm text-gray-200">
                  {token.tokenBalance} {token.tokenSymbol}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
