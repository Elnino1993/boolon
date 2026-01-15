import { useState, useCallback } from 'react';
import { web3Provider } from '../utils/web3Provider';
import { ACTIVE_CONTRACTS } from '../config/networks';
import { encodeClaimDaily } from '../utils/contractABI';

export interface ContractState {
  isLoading: boolean;
  error: string | null;
  lastTxHash: string | null;
}

export function useContract() {
  const [state, setState] = useState<ContractState>({
    isLoading: false,
    error: null,
    lastTxHash: null,
  });

  const claimDailyNFT = useCallback(async (): Promise<string | null> => {
    setState({ isLoading: true, error: null, lastTxHash: null });

    try {
      const contractAddress = ACTIVE_CONTRACTS.neuraDailyNFT;
      
      if (contractAddress === '0x0000000000000000000000000000000000000000') {
        throw new Error('Контракт еще не развернут. Используется демо-режим.');
      }

      const data = encodeClaimDaily();
      
      const txHash = await web3Provider.sendTransaction({
        to: contractAddress,
        data,
      });

      setState({ isLoading: false, error: null, lastTxHash: txHash });
      
      // Wait for transaction confirmation
      await web3Provider.waitForTransaction(txHash);
      
      return txHash;
    } catch (err: any) {
      const errorMessage = err.message || 'Ошибка при минте NFT';
      setState({ isLoading: false, error: errorMessage, lastTxHash: null });
      throw err;
    }
  }, []);

  const clearError = useCallback(() => {
    setState(prev => ({ ...prev, error: null }));
  }, []);

  return {
    ...state,
    claimDailyNFT,
    clearError,
  };
}
