import { useWallet, type Wallet } from '@solana/wallet-adapter-react';
import type { PublicKey } from '@solana/web3.js';
import { useCallback, useMemo } from 'react';

type ButtonState = {
  onConnect?: () => void;
  onSelectWallet?: () => void;
  publicKey?: PublicKey;
  walletIcon?: Wallet['adapter']['icon'];
  walletName?: Wallet['adapter']['name'];
};

type Config = {
  onSelectWallet: (config: {
    onSelectWallet: (walletName: Wallet['adapter']['name']) => void;
    wallets: Wallet[];
  }) => void;
};

export default function useWalletButton({ onSelectWallet }: Config): ButtonState {
  const { connect, publicKey, select, wallet, wallets } = useWallet();

  const handleConnect = useCallback(() => {
    connect().catch((error) => {
      console.error('Wallet connection failed:', error);
      // Silently catch because any errors are caught by the context `onError` handler
    });
  }, [connect]);

  const handleSelectWallet = useCallback(() => {
    onSelectWallet({ onSelectWallet: select, wallets });
  }, [onSelectWallet, select, wallets]);

  return useMemo(
    () => ({
      onConnect: handleConnect,
      onSelectWallet: handleSelectWallet,
      publicKey: publicKey ?? undefined,
      walletIcon: wallet?.adapter.icon,
      walletName: wallet?.adapter.name
    }),
    [handleConnect, handleSelectWallet, publicKey, wallet?.adapter.icon, wallet?.adapter.name]
  );
}
