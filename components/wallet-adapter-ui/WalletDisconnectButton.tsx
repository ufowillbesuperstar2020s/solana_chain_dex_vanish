import React from 'react';
import { BaseWalletDisconnectButton } from './BaseWalletDisconnectButton.jsx';
import type { CustomButtonProps } from './Button.jsx';

const LABELS = {
    disconnecting: 'Disconnecting ...',
    'has-wallet': 'Disconnect',
    'no-wallet': 'Disconnect Wallet',
} as const;

export function WalletDisconnectButton(props: CustomButtonProps) {
    return <BaseWalletDisconnectButton {...props} labels={LABELS} />;
}