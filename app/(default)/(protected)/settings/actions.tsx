'use client';

import { useState, useCallback, useMemo } from 'react';
import { toast } from 'react-toastify';
import { Button } from '@/components/ui/button';
import Icons from '@/components/ui/icons';
import { useUser } from '@/providers/user-provider';
import { SETTINGS, useSettings } from '@/providers/settings-provider';

export function Actions() {
  const { userName } = useUser();
  const {
    curMenu,
    saveTradeSettings
  } = useSettings();
  const [isLoading, setIsLoading] = useState(false);

  const canSave = useMemo(() => {
    return Boolean(userName && curMenu === SETTINGS.TRADINGSETUP);
  }, [userName, curMenu]);



  const handleSave = useCallback(async () => {
    if (!canSave || isLoading) return;

    try {
      setIsLoading(true);

      if (curMenu === SETTINGS.TRADINGSETUP) {
        await saveTradeSettings();
      }
    } catch (error) {
      console.error('Failed to save settings:', error);
    } finally {
      setIsLoading(false);
    }
  }, [canSave, isLoading, curMenu, saveTradeSettings]);

  const handleCancel = useCallback(() => {
    // Reset logic can be added here if needed
    // toast.info('Changes cancelled');
  }, []);

  return (
    <div className="flex justify-end gap-2 px-4 pb-8 pt-4">
      <Button
        size="sm"
        variant="outline"
        disabled={isLoading}
        onClick={handleCancel}
      >
        Cancel
      </Button>
      <Button
        size="sm"
        className="w-32"
        variant="primary"
        onClick={handleSave}
        disabled={!canSave || isLoading}
      >
        {isLoading ? <Icons icon="loading" size={18} /> : 'Save Changes'}
      </Button>
    </div>
  );
}
