'use client';
import { useState } from 'react';

export function PortfolioTabs() {
  const TABS = ['Overview', 'Vanish', 'Public'];
  const [curTab, setCurTab] = useState('Overview');

  return (
    <div className="flex gap-4 border-b-2 border-black-400">
      {TABS.map((tab, index) => (
        <div key={index} className="relative hover:cursor-pointer" onClick={() => setCurTab(tab)}>
          <p className={`font-consolas text-2xl font-bold ${curTab == tab ? 'text-cyan-300' : ''}`}>
            {tab}
          </p>
          {curTab == tab && <div className="absolute w-full border border-cyan-300" />}
        </div>
      ))}
    </div>
  );
}
