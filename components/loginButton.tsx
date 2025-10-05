'use client';

import { useEffect, useCallback, useRef, useState } from 'react';
import Image from 'next/image';
import { useWallet } from '@solana/wallet-adapter-react';
import { useWalletModal } from '@solana/wallet-adapter-react-ui';
import { useUser } from '@/providers/user-provider';
import useWalletButton from '@/hooks/useWalletButton';
import walletLogin from '@/utils/auth/walletLogin';
import { setCookie } from '@/utils/cookie';

export default function LoginButton() {
  const { signMessage, connecting, connected, wallet, publicKey } = useWallet();
  const { setVisible: setModalVisible } = useWalletModal();
  const { refreshAuth, isAuth } = useUser();

  // Track signing state to prevent double modals
  const [isSigning, setIsSigning] = useState(false);
  const hasAttemptedLogin = useRef(false);

  // detect wallet selection in wallet list modal
  const { onConnect } = useWalletButton({
    onSelectWallet() {
      setModalVisible(true);
    }
  });

  // Auto-connect when wallet is selected
  useEffect(() => {
    if (!wallet || !onConnect || connecting || connected) return;

    const timer = setTimeout(() => {
      onConnect();
    }, 100); // Small delay to ensure wallet is ready

    return () => clearTimeout(timer);
  }, [wallet, onConnect, connecting, connected]);

  // Handle login when wallet connects
  const handleLogin = useCallback(async () => {
    // Prevent multiple concurrent signing attempts
    if (!connected || !publicKey || !signMessage || isAuth || isSigning || hasAttemptedLogin.current) return;

    try {
      setIsSigning(true);
      hasAttemptedLogin.current = true;

      const type = 'PUBLIC_KEY';
      const message = 'Login to Vanish:' + Math.floor(Date.now() / 1000);
      const address = publicKey.toBase58();

      const encodedMessage = new TextEncoder().encode(message);

      // Use the wallet adapter's signMessage method instead of window.solana
      const signature = await signMessage(encodedMessage);
      const signedMessage = btoa(String.fromCharCode(...Array.from(signature)));

      const authToken = await walletLogin(type, address, message, signedMessage);

      if (authToken?.access_token) {
        setCookie('auth-token', authToken.access_token);
        await refreshAuth();
      }
    } catch (error) {
      console.log('Error during wallet login:', error);
      // Reset login attempt on error to allow retry
      hasAttemptedLogin.current = false;
    } finally {
      setIsSigning(false);
    }
  }, [connected, publicKey, signMessage, isAuth, isSigning, refreshAuth]);

  // Reset login attempt when wallet disconnects
  useEffect(() => {
    if (!connected) {
      hasAttemptedLogin.current = false;
    }
  }, [connected]);

  // Detect wallet connection and trigger login
  useEffect(() => {
    if (connected && publicKey && signMessage && !isAuth && !isSigning && !hasAttemptedLogin.current) {
      handleLogin();
    }
  }, [connected, publicKey, signMessage, isAuth, isSigning, handleLogin]);

  const getButtonText = () => {
    if (connecting || isSigning || isAuth) return 'Connecting...';
    return 'Connect Wallet';
  };

  const isButtonLoading = connecting || isSigning || isAuth;

  return (
    <button
      onClick={() => setModalVisible(true)}
      className="flex items-center justify-center gap-2 rounded-md bg-gradient-to-r from-[#0BE5E5] to-[#067F7F] px-5 py-2 text-sm text-gray-200 transition-all duration-300 hover:from-[#0BE5E5]/80 hover:to-[#067F7F]/80"
    >
      {isButtonLoading ? (
        <div className="flex justify-center items-center h-4 w-4 animate-spin rounded-full border-2 border-gray-200 border-t-transparent" />
      ) : (
        <Image src={'/images/logos/Phantom-Icon.png'} width={15} height={15} alt="Wallet icon" unoptimized />
      )}
      {getButtonText()}
    </button>
  );
}
