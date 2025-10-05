'use client';

import { Icons } from '@/components/ui/icons';
import { useSettings } from '@/providers/settings-provider';

export default function PreviewSetting({ activeTab }: { activeTab: string }) {
  const { buySettings, sellSettings, curPreset } = useSettings();

  // Determine which settings to display based on activeTab
  const isBuyTab = activeTab === 'buy';
  const currentSettings = isBuyTab ? buySettings : sellSettings;

  // Get display values for gas and priority fee
  const getDisplayValue = (type: string, value: number | null) => {
    if (type === 'custom' && value !== null) {
      return `${value}`;
    }
    return type.charAt(0).toUpperCase() + type.slice(1);
  };

  const gasDisplay = getDisplayValue(currentSettings.gas.type, currentSettings.gas.value);
  const priorityDisplay = getDisplayValue(currentSettings.priority_fee.type, currentSettings.priority_fee.value);

  return (
    <div className="flex items-center justify-between gap-1 text-gray-200">
      <p className="text-[9px] text-[#42FFFC]">{curPreset.toUpperCase()}:</p>
      <div className="flex items-center gap-0.5">
        <Icons icon="gas" size={10} />
        <span className="text-[9px]">
          {gasDisplay}
        </span>
      </div>
      <div className="flex items-center gap-0.5">
        <Icons icon="priority" size={12} />
        <span className="text-[9px]">
          {priorityDisplay}
        </span>
      </div>
      <div className="flex items-center gap-0.5">
        <Icons icon="priorityMan" size={12} />
        <span className="text-[9px]">
          {currentSettings.slippage}%
        </span>
      </div>
      <div className="flex items-center gap-0.5">
        <Icons icon="robot" size={10} />
        <span className="text-[9px]">
          {currentSettings.anti_mev ? 'On' : 'Off'}
        </span>
      </div>
    </div>
  );
}
