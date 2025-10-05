import { createSolanaRpc, type Signature } from '@solana/kit';
import axios from 'axios';
import { toast } from 'react-toastify';

const rpc_url = 'https://kaylyn-wl8f0a-fast-mainnet.helius-rpc.com';
const rpc = createSolanaRpc(rpc_url);

export interface ConfirmAndCommitOptions {
  signature: string;
  coreApiUrl: string;
  operation?: string; // For logging purposes (e.g., 'deposit', 'buy', 'sell')
  successMessage?: string;
}

export interface ConfirmAndCommitResult {
  success: boolean;
  confirmed: boolean;
  committed: boolean;
  signature: string;
  error?: string;
  transaction?: any;
}

export async function confirmTransaction(signature: string) {
  try {
    console.log(`Confirming transaction: ${signature}`);

    const signatures = [signature as unknown as Signature];
    const config = {
      searchTransactionHistory: true
    };

    const signatureStatus = await rpc.getSignatureStatuses(signatures, config).send();
    console.log('signatureStatus=>', signatureStatus);

    if (signatureStatus?.value?.[0]) {
      const status = signatureStatus.value[0];
      const isConfirmed = status.confirmationStatus === 'confirmed' || status.confirmationStatus === 'finalized';
      const isFinalized = status.confirmationStatus === 'finalized';
      const hasError = status.err !== null;

      console.log(`Transaction status: ${status.confirmationStatus}, Error: ${status.err}, Slot: ${status.slot}`);

      if (hasError) {
        return {
          success: false,
          transaction: status,
          confirmed: false,
          finalized: isFinalized,
          error: `Transaction failed: ${JSON.stringify(status.err)}`
        };
      }

      if (isConfirmed) {
        return {
          success: true,
          transaction: status,
          confirmed: true,
          finalized: isFinalized,
          confirmationStatus: status.confirmationStatus,
          slot: status.slot,
          error: null
        };
      } else {
        return {
          success: false,
          transaction: status,
          confirmed: false,
          finalized: false,
          confirmationStatus: status.confirmationStatus,
          error: `Transaction not yet confirmed (status: ${status.confirmationStatus})`
        };
      }
    } else {
      console.log('Transaction not found or not yet processed');
      return {
        success: false,
        transaction: null,
        confirmed: false,
        finalized: false,
        error: 'Transaction not found or not yet processed'
      };
    }
  } catch (error) {
    console.error('Error confirming transaction:', error);
    return {
      success: false,
      transaction: null,
      confirmed: false,
      finalized: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    };
  }
}

export async function waitForConfirmation(signature: string) {
  const maxWaitTime = 5000; // 5 seconds
  const pollInterval = 1000; // 1 second
  const maxAttempts = Math.floor(maxWaitTime / pollInterval); // 5 attempts

  console.log(`Waiting for transaction confirmation: ${signature}`);

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    const result = await confirmTransaction(signature);
    console.log(`Attempt ${attempt}/${maxAttempts}:`, result);

    // Check for transaction errors
    if (result.transaction && result.transaction.err !== null) {
      return {
        success: false,
        transaction: result.transaction,
        confirmed: false,
        finalized: false,
        error: result.error
      };
    }

    // Check if transaction is confirmed
    if (result.success && result.confirmed) {
      return {
        success: true,
        transaction: result.transaction,
        confirmed: true,
        finalized: result.finalized,
        confirmationStatus: result.confirmationStatus,
        slot: result.slot,
        error: null
      };
    }

    // Wait before next attempt (except on last attempt)
    if (attempt < maxAttempts) {
      await new Promise((resolve) => setTimeout(resolve, pollInterval));
    }
  }

  return {
    success: false,
    transaction: null,
    confirmed: false,
    finalized: false,
    error: 'Transaction expired'
  };
}

export async function confirmAndCommitTransaction(options: ConfirmAndCommitOptions): Promise<ConfirmAndCommitResult> {
  const {
    signature,
    coreApiUrl,
    successMessage = 'Transaction completed successfully!',
    operation = 'transaction'
  } = options;

  try {
    console.log(`Starting confirmation and commit process for ${operation}: ${signature}`);

    // Step 1: Wait for transaction confirmation
    console.log('Waiting for transaction confirmation...');
    const confirmationResult = await waitForConfirmation(signature);

    if (!confirmationResult.success || !confirmationResult.confirmed) {
      const errorMsg = confirmationResult.error || 'Transaction confirmation failed';
      toast.error(errorMsg);
      console.error('Confirmation failed:', confirmationResult.error);

      return {
        success: false,
        confirmed: false,
        committed: false,
        signature,
        error: errorMsg,
        transaction: confirmationResult.transaction
      };
    }

    // Step 2: Transaction confirmed successfully
    toast.success('Transaction confirmed successfully!');
    console.log('Transaction confirmed:', confirmationResult.transaction);

    // Step 3: Call commit API
    try {
      console.log('Calling commit API...');
      const commitResponse = await axios.post('/api/commit', {
        tx_id: signature,
        core_api_url: coreApiUrl
      });

      if (commitResponse.data && commitResponse.data.success) {
        toast.success(successMessage);
        console.log(`${operation} committed successfully`);

        return {
          success: true,
          confirmed: true,
          committed: true,
          signature,
          transaction: confirmationResult.transaction
        };
      } else {
        const commitError = 'Failed to commit transaction';
        toast.error(commitError);
        console.error('Commit API failed:', commitResponse.data);

        return {
          success: false,
          confirmed: true,
          committed: false,
          signature,
          error: commitError,
          transaction: confirmationResult.transaction
        };
      }
    } catch (commitError) {
      const commitErrorMsg = 'Error calling commit API';
      toast.error(commitErrorMsg);
      console.error('Commit API error:', commitError);

      return {
        success: false,
        confirmed: true,
        committed: false,
        signature,
        error: commitErrorMsg,
        transaction: confirmationResult.transaction
      };
    }
  } catch (error) {
    const errorMsg = `Error during ${operation} confirmation process: ${error instanceof Error ? error.message : 'Unknown error'}`;
    toast.error(errorMsg);
    console.error(`${operation} confirmation process error:`, error);

    return {
      success: false,
      confirmed: false,
      committed: false,
      signature,
      error: errorMsg
    };
  }
}
