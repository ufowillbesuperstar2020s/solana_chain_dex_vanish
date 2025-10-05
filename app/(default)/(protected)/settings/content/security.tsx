import { useState, useCallback, memo } from 'react';
import { RadioButton } from '@/components/ui/radio-button';

export enum SECURITY {
  DISABLED = 'Disabled',
  AUTHENTICATIONAPP = 'Authentication App',
  PASSKEY = 'Passkey'
}

const SECURITY_OPTIONS = [
  { value: SECURITY.DISABLED, label: SECURITY.DISABLED },
  { value: SECURITY.AUTHENTICATIONAPP, label: SECURITY.AUTHENTICATIONAPP },
  { value: SECURITY.PASSKEY, label: SECURITY.PASSKEY }
] as const;

export const Security = memo(() => {
  const [selectedOption, setSelectedOption] = useState<SECURITY>(SECURITY.AUTHENTICATIONAPP);

  const handleOptionChange = useCallback((option: SECURITY) => {
    setSelectedOption(option);
    // TODO: Implement 2FA option change logic
  }, []);

  return (
    <div className="text-gray-200">
      <header className="border-b border-black-400 pb-4">
        <h2 className="text-2xl font-bold">Security</h2>
      </header>

      <section className="mt-4 space-y-2">
        <h3 className="text-lg">Two-factor authentication (2FA)</h3>
        <p className="text-sm text-black-100">
          Protect your account from unauthorized access by requiring a second authentication method.
        </p>
      </section>

      <fieldset className="mt-4 space-y-3">
        <legend className="sr-only">Two-factor authentication options</legend>
        {SECURITY_OPTIONS.map((option) => (
          <RadioButton
            key={option.value}
            label={option.label}
            checked={selectedOption === option.value}
            onChange={() => handleOptionChange(option.value)}
            className="text-sm transition-colors hover:text-gray-100"
          />
        ))}
      </fieldset>
    </div>
  );
});