'use client';

import { memo, useMemo } from 'react';
import { SETTINGS, useSettings } from '@/providers/settings-provider';
import { MyAccount } from './content/my-account';
import { TradingSetup } from './content/trading-setup';
import { Security } from './content/security';

const SettingsContent = memo(() => {
  const { curMenu } = useSettings();

  const ContentComponent = useMemo(() => {
    switch (curMenu) {
      case SETTINGS.MYACCOUNT:
        return MyAccount;
      case SETTINGS.TRADINGSETUP:
        return TradingSetup;
      case SETTINGS.SECURITY:
        return Security;
      default:
        return null;
    }
  }, [curMenu]);

  if (!ContentComponent) {
    return null;
  }

  return (
    <div className="px-3 py-4">
      <ContentComponent />
    </div>
  );
});

export { SettingsContent };
