'use client';

import { createContext, Dispatch, SetStateAction, useContext, useState } from 'react';

interface ContextProps {
  step: number;
  setStep: Dispatch<SetStateAction<number>>;
  generatedWalletAddress: string,
  setGenerateWalletAddress: Dispatch<SetStateAction<string>>,
  generatedWalletPrivateKey: string,
  setGeneratedWalletPrivateKey: Dispatch<SetStateAction<string>>
}

const GenerateWalletContext = createContext<ContextProps>({
  step: 1,
  setStep: (): number => 1,
  generatedWalletAddress: "",
  setGenerateWalletAddress: () => {},
  generatedWalletPrivateKey: "",
  setGeneratedWalletPrivateKey: () => {}
});

export default function GenerateWalletProvider({ children }: { children: React.ReactNode }) {
  
  const [step, setStep] = useState(1);
  const [generatedWalletAddress, setGenerateWalletAddress] = useState("")
  const [generatedWalletPrivateKey, setGeneratedWalletPrivateKey] = useState("")

  return (
    <GenerateWalletContext.Provider value={{ step, setStep, generatedWalletAddress, setGenerateWalletAddress, generatedWalletPrivateKey, setGeneratedWalletPrivateKey }}>
      {children}
    </GenerateWalletContext.Provider>
  );
}

export const useGenerateWallet = () => useContext(GenerateWalletContext);
