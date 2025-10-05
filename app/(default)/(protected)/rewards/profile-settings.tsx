'use client';

import { useCallback, useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'react-toastify';
import Icons from '@/components/ui/icons';
import { useUser } from '@/providers/user-provider';
import useCopyToClipboard from '@/hooks/useCopyToClipboard';

export function ProfileSettings() {
  const router = useRouter();
  const { userName } = useUser();
  const { copyToClipboard, isCopied } = useCopyToClipboard();
  const [referralLink] = useState<string>('vanish.trade/ref=5TR9L');

  const handleCopyReferralLink = useCallback(() => {
    copyToClipboard({
      text: referralLink,
      onSuccess: () => {
        toast.success('Referral link copied!');
      }
    });
  }, [referralLink]);

  return (
    <div className="flex flex-col justify-between gap-3 xs:flex-row xs:items-center">
      <div className="flex items-center gap-3">
        <div className="flex h-20 w-20 items-center justify-center rounded-full border border-black-400">
          <Icons icon="snake" size={40} className="text-[#42FFFC]" />
        </div>
        <div className="flex flex-col items-start gap-2 lg:flex-row lg:items-center lg:gap-3">
          <p className="text-xl font-bold leading-none text-gray-200 lg:text-2xl">{userName}</p>
          <div className="flex flex-col items-start gap-0.5 lg:flex-row lg:items-center lg:gap-2">
            <p className="whitespace-nowrap text-sm font-bold leading-none text-gray-200 lg:text-base">
              Your Referral Link:
            </p>
            <div className="flex items-center gap-0.5">
              <p className="text-sm font-normal leading-none text-black-100 lg:text-base">{referralLink}</p>
              <button onClick={handleCopyReferralLink} className="text-black-100 hover:text-gray-200">
                <Icons icon={isCopied ? 'doubleCheck' : 'copy'} size={16} />
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="flex justify-end">
        <button
          className="h-9 w-36 rounded-[4px] border border-black-400 bg-black-800 font-mono text-xs text-gray-200 transition hover:border-black-100 active:scale-[1.1] disabled:opacity-50 sm:text-sm"
          onClick={() => router.push('/settings')}
        >
          Profile Settings
        </button>
      </div>
    </div>
  );
}
