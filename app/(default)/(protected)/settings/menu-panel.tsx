import { memo, useCallback } from 'react';
import { useSettings } from '@/providers/settings-provider';

type SettingsType = (typeof import('@/providers/settings-provider').SETTINGS)[keyof typeof import('@/providers/settings-provider').SETTINGS];

interface MenuItemProps {
  icon: React.ReactNode;
  label: string;
  value: SettingsType;
  isActive: boolean;
  onClick: (value: SettingsType) => void;
}

const MenuItem = memo(({ icon, label, value, isActive, onClick }: MenuItemProps) => {
  const handleClick = useCallback(() => {
    onClick(value);
  }, [onClick, value]);

  return (
    <div
      className={
        'flex items-center gap-2 rounded-[4px] p-2 text-sm transition-colors hover:cursor-pointer ' +
        (isActive ? 'text-[#42FFFC]' : 'text-gray-200 hover:text-gray-100')
      }
      style={{
        background: isActive
          ? 'linear-gradient(to right, rgba(66, 255, 252, 0.12), rgba(66, 255, 252, 0.04))'
          : 'transparent'
      }}
      onClick={handleClick}
    >
      {icon}
      <p>{label}</p>
    </div>
  );
});

export const MenuPanel = memo(() => {
  const { SETTINGS_MENULIST, curMenu, setCurMenu } = useSettings();

  return (
    <div className="min-w-[240px] space-y-2 px-2 py-4">
      <p className="text-xs text-black-100">Account Settings</p>
      {SETTINGS_MENULIST.map((menu, index) => (
        <MenuItem
          key={index}
          icon={menu.icon}
          label={menu.label}
          value={menu.value}
          isActive={curMenu === menu.value}
          onClick={setCurMenu}
        />
      ))}
    </div>
  );
});