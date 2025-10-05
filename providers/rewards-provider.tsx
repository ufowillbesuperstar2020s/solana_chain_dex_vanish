'use client';

import React, { createContext, useContext, ReactNode, useState } from 'react';

interface RewardsContextType {
	value: number;
	setValue: (e: number) => void;
}

const RewardsContext = createContext<RewardsContextType | undefined>(undefined);

export function RewardsProvider({ children }: { children: ReactNode }) {

  const [value, setValue] = useState(0);

  return <RewardsContext.Provider value={{ value, setValue }}>{children}</RewardsContext.Provider>;
}

// Custom hook for using auth context
export function useRewards() {
  const context = useContext(RewardsContext);

  if (context === undefined) {
    throw new Error('useRewards must be used within an RewardsProvider');
  }

  return context;
}
