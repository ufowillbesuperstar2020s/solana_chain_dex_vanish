import React from 'react';
import { BaseWalletMultiButton } from './BaseWalletMultiButton';
import type { CustomButtonProps } from './Button.jsx';

const LABELS = {
    'change-wallet': 'Change wallet',
    connecting: 'Connecting ...',
    'copy-address': 'Copy address',
    copied: 'Copied',
    disconnect: 'Disconnect',
    'has-wallet': 'Connect',
    'no-wallet': 'Select Wallet',
} as const;

export function WalletMultiButton(props: CustomButtonProps) {
    return <BaseWalletMultiButton {...props} labels={LABELS} />;
}