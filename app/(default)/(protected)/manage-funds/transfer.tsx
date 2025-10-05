import { useMemo, useState } from 'react';
import 'rsuite/dist/rsuite.css';
import ReactSlider from 'react-slider';
import { useUser } from '@/providers/user-provider';
import { PiSunDim } from 'react-icons/pi';
import Image from 'next/image';
import { GoArrowSwitch } from 'react-icons/go';
import { CryptoDropdown } from './crypto-dropdown';
import { TokenInfo } from '@/types/api';
import { useCallback, useEffect } from 'react';
import { getBalances } from '@/utils/wallet/getBalance';
import { processWalletBalances } from '@/utils/token/getTokenInfo';
import { toast } from 'react-toastify';
import styled from 'styled-components';

export enum DEPOSITTO {
  VANISH = 'Vanish',
  PUBLIC = 'Public'
}

const Transfer = () => {
  const userData = useUser();

  const [depositTo, setDepositTo] = useState<string>(DEPOSITTO.VANISH);
  const [selectedToken, setSelectedToken] = useState<TokenInfo | null>(null);
  const [holdingTokens, setHoldingTokens] = useState<TokenInfo[]>([]);

  const [walletBalance, setWalletBalance] = useState();
  const { authToken } = useUser();
  const [solAmount, setSolAmount] = useState('');

  const fetchBalances = useCallback(async () => {
    const isVanishSelected = depositTo === DEPOSITTO.VANISH;
    const balance = await getBalances(isVanishSelected);
    const tokens = await processWalletBalances(balance ?? null);

    setHoldingTokens(tokens);

    const addressToSet = 'So11111111111111111111111111111111111111112';
    const token = tokens.find((token) => token.tokenAddress === addressToSet);

    if (token) {
      setSelectedToken(token); // Set selectedToken if the token with the address is found
    } else {
      console.log('Token not found for the given address:', addressToSet);
    }
  }, [depositTo]);

  useEffect(() => {
    fetchBalances();
  }, [fetchBalances]);

  const handleTransfer = async () => {
    if (!selectedToken) return;

    // Determine if it is a withdrawal based on depositTo
    const isWithdraw = depositTo === DEPOSITTO.VANISH; // If Vanish, is_withdraw is true; otherwise false

    // Construct the payload
    const payload = {
      token: selectedToken.tokenAddress,
      amount: Number(amount) * 10 ** 9,
      is_withdraw: isWithdraw
    };

    try {
      const response = await fetch('https://api.vanish.trade/v3/transfer', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json'
        },
        body: JSON.stringify(payload)
      });

      if (response.ok) {
        const result = await response.json();

        if (result.status == 'success' || result.status == 'initiated') {
          toast.success(`Successfully transfered ${amount} ${selectedToken.tokenSymbol}`);
          userData.refreshWallet();
          fetchBalances();
        }
      } else {
        console.log('Transfer failed:', response.status);
      }
    } catch (error) {
      console.log('An error occurred during the transfer:', error);
      // Handle the error (e.g., show a notification)
    }
  };

  const [value, setValue] = useState(0);
  const [amount, setAmount] = useState('0');

  useEffect(
    () =>
      setAmount(
        (((selectedToken?.tokenBalance ?? 0) / 100) * value).toLocaleString(undefined, {
          minimumFractionDigits: 3,
          maximumFractionDigits: 3
        })
      ),
    [value]
  );

  // Toggle function to switch between Vanish and Public
  const toggleDepositTo = () => {
    setDepositTo((prevDepositTo) => (prevDepositTo === DEPOSITTO.VANISH ? DEPOSITTO.PUBLIC : DEPOSITTO.VANISH));
  };

  useEffect(() => {
    if (selectedToken) setValue((Number(solAmount) * 100) / selectedToken.tokenBalance);
  }, [solAmount]);

  useEffect(() => {
    if (value && selectedToken?.tokenBalance) setSolAmount(((selectedToken.tokenBalance * value) / 100).toFixed(2));
  }, [value]);

  return (
    <section className="flex w-[480px] flex-col gap-4">
      <div className="flex items-end gap-4">
        <div>
          <p className="text-base font-bold text-gray-200">From:</p>
          <p className={'text-2xl ' + (depositTo == DEPOSITTO.VANISH ? 'text-[#42FFFC]' : 'text-gray-200')}>
            {depositTo == DEPOSITTO.VANISH ? DEPOSITTO.VANISH : DEPOSITTO.PUBLIC}
          </p>
        </div>
        <div className="mb-0.5">
          <GoArrowSwitch size={24} color="#E6E6E6" onClick={toggleDepositTo} className="hover:cursor-pointer" />
        </div>
        <div>
          <p className="text-base font-bold text-gray-200">To:</p>
          <p className={'text-2xl ' + (depositTo == DEPOSITTO.PUBLIC ? 'text-[#42FFFC]' : 'text-gray-200')}>
            {depositTo == DEPOSITTO.PUBLIC ? DEPOSITTO.VANISH : DEPOSITTO.PUBLIC}
          </p>
        </div>
      </div>

      <div>
        <p className="font-consolas text-base font-bold text-gray-200">Select Currency to Transfer:</p>
        <CryptoDropdown tokenList={holdingTokens} selectedToken={selectedToken} setSelectedToken={setSelectedToken} />
      </div>

      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <span className="text-base font-bold text-gray-200">Amount:</span>
          <span className="text-sm text-[#42FFFC] underline">Max</span>
        </div>
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-0.5 whitespace-nowrap rounded-[4px] border border-black-400 bg-black-800 px-3 py-2 text-center">
            <input
              className="h-[22px] w-[40px] border-none bg-transparent p-0 focus:shadow-none focus:outline-none focus:ring-0"
              value={solAmount}
              onChange={(e) => setSolAmount(e.target.value)}
            />
            <span className="">{`${selectedToken?.tokenSymbol || 'SOL'}`}</span>
          </div>
          <StyledReactSlider className="relative w-full">
            <ReactSlider
              min={0}
              max={100}
              className="horizontal-slider flex h-0.5 w-full items-center bg-black-400"
              thumbClassName="cursor-pointer"
              trackClassName="bg-[#42FFFC] rounded-full w-2 h-2 text-gray-200 cursor-pointer z-30"
              value={value}
              onChange={(value) => setValue(value)}
            />
            <>
              {[...Array(5)].map((_, index) => (
                <div
                  key={index}
                  className="absolute z-10 h-2 w-2 rounded-full bg-black-400"
                  style={{ top: -3, left: `${index * 25}%` }}
                >
                  <p className="-ml-1 mt-1.5">{index * 25}%</p>
                </div>
              ))}
            </>
          </StyledReactSlider>
        </div>
      </div>

      <div className="mt-3 flex justify-center">
        <div
          className="border border-black-400 bg-black-800 px-3 py-2 text-center hover:cursor-pointer hover:bg-black-700"
          onClick={handleTransfer}
        >
          <span>Transfer</span>
        </div>
      </div>
    </section>
  );
};

export const StyledReactSlider = styled.div`
  .z-30-0 {
    display: none;
  }
`;

export default Transfer;
