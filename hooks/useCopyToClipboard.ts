'use client';

import { useState, useCallback } from 'react';

interface CopyToClipboardProps {
  text: string;
  onSuccess?: () => void;
  onError?: (error: Error) => void;
}

const useCopyToClipboard = () => {
  const [isCopied, setIsCopied] = useState(false);
  const [clipboardText, setClipboardText] = useState('');

  const copyToClipboard = useCallback(async ({ text, onSuccess, onError }: CopyToClipboardProps) => {
    try {
      await navigator.clipboard.writeText(text);
      setIsCopied(true);
      onSuccess?.();
      setClipboardText(text);

      setTimeout(() => {
        setIsCopied(false);
        setClipboardText('');
      }, 500);
    } catch (error) {
      onError?.(error as Error);
      console.error('Failed to copy text:', error);
    }
  }, []);

  return {
    copyToClipboard,
    isCopied,
    clipboardText
  };
};

export default useCopyToClipboard;
