import type { WalletName } from '@solana/wallet-adapter-base';
import React from 'react';
import CustomButton, { type CustomButtonProps  } from './Button';
import { WalletIcon } from './WalletIcon';

// Add 'typeof' here before Button
type Props =  CustomButtonProps & {
    walletIcon?: string;
    walletName?: WalletName;
};

export function BaseWalletConnectionButton({ walletIcon, walletName, ...props }: Props) {
    return (
        <CustomButton
            {...props}
            className="wallet-adapter-button-trigger"
            startIcon={
                walletIcon && walletName ? (
                    <WalletIcon wallet={{ adapter: { icon: walletIcon, name: walletName } }} />
                ) : undefined
            }
        />
    );
}