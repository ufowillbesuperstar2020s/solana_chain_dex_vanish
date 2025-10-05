'use client';

import SettingsProvider from '@/providers/settings-provider';
import { MenuPanel } from './menu-panel';
import { SettingsContent } from './content';
import { Actions } from './actions';

export default function Settings() {
  return (
    <SettingsProvider>
      <div className="font-consolas px-4 py-2">
        <div className="font-consolas rounded-[4px] border border-black-400">
          <div className="p-4">
            <h1 className="text-[30px] font-bold text-gray-200">Settings</h1>
          </div>
          <div className="flex divide-x divide-black-400 border-t border-black-400">
            <MenuPanel />
            <div className="flex h-[650px] w-full flex-col divide-y divide-black-400">
              <div className="flex-1">
                <SettingsContent />
              </div>
              <Actions />
            </div>
          </div>
        </div>
      </div>
    </SettingsProvider>
  );
}
