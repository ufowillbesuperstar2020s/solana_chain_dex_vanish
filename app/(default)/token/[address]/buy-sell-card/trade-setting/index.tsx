'use client';

import { useState } from 'react';
import PreviewSetting from './preview-setting';
import { Icons } from '@/components/ui/icons';
import { TradeSettings as TradeSetting } from '@/components/shared/TradeSettings';
import { useSettings } from '@/providers/settings-provider';

export default function TradeSettings({
  isEditing,
  setIsEditing,
  activeTab,
  setActiveTab
}: {
  isEditing: boolean;
  setIsEditing: (e: boolean) => void;
  activeTab: string;
  setActiveTab: (e: string) => void;
}) {
  const { saveTradeSettings } = useSettings();
  const [isSaving, setIsSaving] = useState(false);

  const handleSave = async () => {
    try {
      setIsSaving(true);
      await saveTradeSettings();
      setIsEditing(false);
    } catch (error) {
      console.error('Error saving trade settings:', error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleButtonClick = () => {
    if (isEditing) {
      handleSave();
    } else {
      setIsEditing(true);
    }
  };

  return (
    <div className="mt-2 flex flex-col gap-2">
      <div className="flex justify-between">
        <PreviewSetting activeTab={activeTab} />
        <button className="flex items-center gap-0.5 text-[#42FFFC]" onClick={handleButtonClick} disabled={isSaving}>
          <span className="text-[10px]">
            {isEditing ? 'Save' : 'Settings'}
          </span>
          <Icons
            icon={isSaving ? 'loading' : isEditing ? 'check' : 'edit'}
            size={10}
            className={`${isSaving ? 'text-gray-200' : isEditing ? 'text-[#42FFFC]' : 'text-gray-200 hover:text-white'}`}
          />
        </button>
      </div>
      {isEditing && <TradeSetting />}
    </div>
  );
}
