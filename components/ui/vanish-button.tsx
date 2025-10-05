'use client';

import { useUser } from '@/providers/user-provider';

interface VanishTradeButtonProps {
  silenceClassName?: string;
  className?: string;
  onClick?: () => Promise<void>;
  text: string;
}

const VanishTradeButton = ({ silenceClassName = '', className = '', onClick, text }: VanishTradeButtonProps) => {
  const { isVanish } = useUser();

  return (
    <button
      onClick={onClick}
      className={`${className} btn w-full rounded-[4px] font-consolas text-gray-200 hover:text-black-900 active:scale-[1.05] ${isVanish ? `border bg-transparent ${silenceClassName}` : 'text-black-800'
        }`}
    >
      {text}
    </button>
  );
};

export default VanishTradeButton;
