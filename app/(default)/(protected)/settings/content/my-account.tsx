import { useState, useCallback, memo } from 'react';
import Image from 'next/image';
import Logo from 'public/images/logo.svg';
import { useUser } from '@/providers/user-provider';

// Types
interface AccountFieldProps {
  label: string;
  description: string;
  value: string;
  onChange: (value: string) => void;
  buttonText: string;
  onButtonClick: () => void;
  inputWidth?: string;
}

// Components
const AccountField = memo(({
  label,
  description,
  value,
  onChange,
  buttonText,
  onButtonClick,
  inputWidth = 'w-[300px]'
}: AccountFieldProps) => (
  <div className="space-y-4">
    <div className="space-y-1">
      <p className="text-xl font-bold">{label}</p>
      <p className="text-sm text-black-100">{description}</p>
    </div>
    <div className="flex gap-2">
      <input
        className={`${inputWidth} form-input rounded-[4px]`}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={`Enter ${label.toLowerCase()}`}
      />
      <button
        className="rounded-[4px] border border-black-400 bg-black-800 px-3 py-2 hover:cursor-pointer hover:border-black-100 transition-colors"
        onClick={onButtonClick}
        type="button"
        aria-label={`${buttonText} ${label.toLowerCase()}`}
      >
        <span className="text-sm text-black-100">{buttonText}</span>
      </button>
    </div>
  </div>
));

const UserAvatar = memo(({ userName }: { userName: string }) => (
  <div className="flex items-center gap-4">
    <div className="flex h-20 w-20 items-center justify-center rounded-full border border-black-400 bg-black-800">
      <Image
        src={Logo}
        width={48}
        height={48}
        alt={`${userName}'s avatar`}
        priority
      />
    </div>
    <p className="text-xl font-bold text-gray-200">{userName}</p>
    <button
      className="rounded-[4px] border border-black-400 px-2 py-1 hover:cursor-pointer hover:border-black-100 transition-colors"
      type="button"
      aria-label="Change profile picture"
    >
      <span className="text-sm text-black-100">Change</span>
    </button>
  </div>
));

export const MyAccount = memo(() => {
  const { userName, referralId, setReferralId } = useUser();

  // Remove unused state variables that were defined but never used
  const [isLoading, setIsLoading] = useState(false);

  const handleUsernameChange = useCallback(() => {
    if (isLoading) return;
    // TODO: Implement username change logic
  }, [isLoading]);

  const handleReferralChange = useCallback(() => {
    if (isLoading) return;
    // TODO: Implement referral ID change logic
  }, [isLoading]);

  return (
    <div className="text-gray-200">
      <header className="border-b border-black-400 pb-4">
        <h1 className="text-2xl font-bold">My Account</h1>
      </header>

      <div className="flex flex-col gap-6 py-4">
        <UserAvatar userName={userName} />

        <AccountField
          label="Referrals"
          description="Claim your referral link"
          value={referralId}
          onChange={setReferralId}
          buttonText="Change"
          onButtonClick={handleReferralChange}
        />
      </div>
    </div>
  );
});