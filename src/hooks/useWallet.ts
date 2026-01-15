import { useState, useCallback, useEffect } from 'react';
import { WalletState } from '../types';
import { web3Provider } from '../utils/web3Provider';
import { ACTIVE_NETWORK } from '../config/networks';

export function useWallet() {
  const [wallet, setWallet] = useState<WalletState>({
    isConnected: false,
    address: null,
    chainId: null,
    balance: '0',
  });
  const [isConnecting, setIsConnecting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Check if already connected on mount
  useEffect(() => {
    const checkConnection = async () => {
      if (!window.ethereum) return;
      
      try {
        const accounts = await window.ethereum.request({
          method: 'eth_accounts',
        });
        
        if (accounts && accounts.length > 0) {
          const chainId = await web3Provider.getCurrentChainId();
          const balance = await web3Provider.getBalance(accounts[0]);
          
          setWallet({
            isConnected: true,
            address: accounts[0],
            chainId,
            balance,
          });
        }
      } catch (err) {
        console.error('Error checking connection:', err);
      }
    };

    checkConnection();
  }, []);

  // Listen for account and chain changes
  useEffect(() => {
    web3Provider.onAccountsChanged(async (accounts) => {
      if (accounts.length === 0) {
        setWallet({
          isConnected: false,
          address: null,
          chainId: null,
          balance: '0',
        });
      } else {
        const balance = await web3Provider.getBalance(accounts[0]);
        setWallet(prev => ({
          ...prev,
          address: accounts[0],
          balance,
        }));
      }
    });

    web3Provider.onChainChanged(async (chainIdHex) => {
      const chainId = parseInt(chainIdHex, 16);
      setWallet(prev => ({
        ...prev,
        chainId,
      }));
      
      // Refresh balance on chain change
      if (wallet.address) {
        const balance = await web3Provider.getBalance(wallet.address);
        setWallet(prev => ({
          ...prev,
          balance,
        }));
      }
    });

    return () => {
      web3Provider.removeAllListeners();
    };
  }, [wallet.address]);

  const connect = useCallback(async () => {
    setIsConnecting(true);
    setError(null);
    
    try {
      // Check if MetaMask is installed
      const isInstalled = await web3Provider.isMetaMaskInstalled();
      if (!isInstalled) {
        throw new Error('Пожалуйста, установите MetaMask для подключения');
      }

      // Connect wallet
      const address = await web3Provider.connectWallet();
      if (!address) {
        throw new Error('Не удалось получить адрес кошелька');
      }

      // Get chain ID and balance
      const chainId = await web3Provider.getCurrentChainId();
      const balance = await web3Provider.getBalance(address);
      
      setWallet({
        isConnected: true,
        address,
        chainId,
        balance,
      });
    } catch (err: any) {
      setError(err.message || 'Ошибка подключения');
      console.error('Connection error:', err);
    } finally {
      setIsConnecting(false);
    }
  }, []);

  const disconnect = useCallback(() => {
    setWallet({
      isConnected: false,
      address: null,
      chainId: null,
      balance: '0',
    });
    setError(null);
  }, []);

  const switchNetwork = useCallback(async () => {
    try {
      await web3Provider.switchToNeuraNetwork();
      const chainId = await web3Provider.getCurrentChainId();
      setWallet(prev => ({
        ...prev,
        chainId,
      }));
    } catch (err: any) {
      setError(err.message || 'Ошибка переключения сети');
    }
  }, []);

  const formatAddress = useCallback((address: string | null) => {
    if (!address) return '';
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  }, []);

  const isCorrectNetwork = wallet.chainId === ACTIVE_NETWORK.chainId;

  return {
    wallet,
    isConnecting,
    error,
    connect,
    disconnect,
    switchNetwork,
    formatAddress,
    isCorrectNetwork,
  };
}
