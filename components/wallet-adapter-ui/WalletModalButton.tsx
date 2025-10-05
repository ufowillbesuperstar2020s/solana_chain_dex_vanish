import type { FC, MouseEvent } from 'react';
import React, { useCallback } from 'react';
import type { CustomButtonProps } from './Button';
import CustomButton from './Button';
import { useWalletModal } from './useWalletModal.jsx';

export const WalletModalButton: FC<CustomButtonProps> = ({ children = 'Select Wallet', onClick, ...props }) => {
    const { visible, setVisible } = useWalletModal();

    const handleClick = useCallback(
        (event: MouseEvent<HTMLButtonElement>) => {
            if (onClick) onClick(event);
            if (!event.defaultPrevented) setVisible(!visible);
        },
        [onClick, setVisible, visible]
    );

    return (
        <CustomButton {...props} className="wallet-adapter-button-trigger" onClick={handleClick}>
            {children}
        </CustomButton>
    );
};