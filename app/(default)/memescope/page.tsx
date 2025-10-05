'use client';
import { useState, useCallback } from 'react';
import DropDownFilter, { DropdownFilterValues } from './dropdown-filter';
import AmountSetting from './amount-setting';
import MemeCard from './meme-card';
import { mockMemes } from './mock-data';

const MemeScope = () => {
  const [filters, setFilters] = useState<DropdownFilterValues>({});

  const handleFilterApply = useCallback((newFilters: DropdownFilterValues) => {
    setFilters(newFilters);
  }, []);

  const handleMemeAction = useCallback((memeId: string) => {
    console.log('Meme action triggered:', memeId);
  }, []);

  return (
    <div className="relative">
      <div className="mx-auto w-full space-y-4 px-8 py-4 font-mono sm:px-4">
        <div className="mb-1 sm:flex sm:items-center sm:justify-between">
          <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-100 md:text-3xl">
            Memescope
          </h1>
          <AmountSetting />
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 xl:grid-cols-3">
          <section>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-800 dark:text-gray-200">
                New Creations
              </h2>
              <DropDownFilter onApply={handleFilterApply} />
            </div>
            <div className="flex flex-col gap-4">
              {mockMemes.map((meme, index) => (
                <MemeCard
                  key={`${meme.symbol}-${index}`}
                  data={meme}
                  onAction={() => handleMemeAction(meme.symbol)}
                />
              ))}
            </div>
          </section>
          <section>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-800 dark:text-gray-200">
                About to Graduate
              </h2>
              <DropDownFilter onApply={handleFilterApply} />
            </div>
            <div className="flex flex-col gap-4">
              {mockMemes.map((meme, index) => (
                <MemeCard
                  key={`${meme.symbol}-${index}`}
                  data={meme}
                  onAction={() => handleMemeAction(meme.symbol)}
                />
              ))}
            </div>
          </section>
          <section>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-800 dark:text-gray-200">Graduated</h2>
              <DropDownFilter onApply={handleFilterApply} />
            </div>
            <div className="flex flex-col gap-4">
              {mockMemes.map((meme, index) => (
                <MemeCard
                  key={`${meme.symbol}-${index}`}
                  data={meme}
                  onAction={() => handleMemeAction(meme.symbol)}
                />
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};

export default MemeScope;
