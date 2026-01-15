import { ACTIVE_NETWORK } from '../config/networks';

declare global {
  interface Window {
    ethereum?: any;
  }
}

export class Web3Provider {
  private static instance: Web3Provider;
  
  private constructor() {}
  
  static getInstance(): Web3Provider {
    if (!Web3Provider.instance) {
      Web3Provider.instance = new Web3Provider();
    }
    return Web3Provider.instance;
  }

  async isMetaMaskInstalled(): Promise<boolean> {
    return typeof window.ethereum !== 'undefined';
  }

  async getCurrentChainId(): Promise<number | null> {
    if (!window.ethereum) return null;
    try {
      const chainId = await window.ethereum.request({ method: 'eth_chainId' });
      return parseInt(chainId, 16);
    } catch {
      return null;
    }
  }

  async switchToNeuraNetwork(): Promise<boolean> {
    if (!window.ethereum) return false;
    
    try {
      await window.ethereum.request({
        method: 'wallet_switchEthereumChain',
        params: [{ chainId: ACTIVE_NETWORK.chainIdHex }],
      });
      return true;
    } catch (switchError: any) {
      // Chain not added, try to add it
      if (switchError.code === 4902) {
        return await this.addNeuraNetwork();
      }
      console.error('Failed to switch network:', switchError);
      return false;
    }
  }

  async addNeuraNetwork(): Promise<boolean> {
    if (!window.ethereum) return false;
    
    try {
      await window.ethereum.request({
        method: 'wallet_addEthereumChain',
        params: [{
          chainId: ACTIVE_NETWORK.chainIdHex,
          chainName: ACTIVE_NETWORK.chainName,
          nativeCurrency: ACTIVE_NETWORK.nativeCurrency,
          rpcUrls: ACTIVE_NETWORK.rpcUrls,
          blockExplorerUrls: ACTIVE_NETWORK.blockExplorerUrls,
        }],
      });
      return true;
    } catch (error) {
      console.error('Failed to add Neura network:', error);
      return false;
    }
  }

  async connectWallet(): Promise<string | null> {
    if (!window.ethereum) {
      throw new Error('MetaMask не установлен');
    }

    try {
      const accounts = await window.ethereum.request({
        method: 'eth_requestAccounts',
      });
      
      // Switch to Neura network after connecting
      await this.switchToNeuraNetwork();
      
      return accounts[0] || null;
    } catch (error: any) {
      if (error.code === 4001) {
        throw new Error('Подключение отклонено пользователем');
      }
      throw error;
    }
  }

  async getBalance(address: string): Promise<string> {
    if (!window.ethereum) return '0';
    
    try {
      const balance = await window.ethereum.request({
        method: 'eth_getBalance',
        params: [address, 'latest'],
      });
      
      // Convert from wei to ANKR (18 decimals)
      const balanceInAnkr = parseInt(balance, 16) / 1e18;
      return balanceInAnkr.toFixed(4);
    } catch {
      return '0';
    }
  }

  async sendTransaction(params: {
    to: string;
    data: string;
    value?: string;
  }): Promise<string> {
    if (!window.ethereum) {
      throw new Error('MetaMask не установлен');
    }

    const accounts = await window.ethereum.request({
      method: 'eth_accounts',
    });

    if (!accounts || accounts.length === 0) {
      throw new Error('Кошелек не подключен');
    }

    const txParams = {
      from: accounts[0],
      to: params.to,
      data: params.data,
      value: params.value || '0x0',
    };

    try {
      const txHash = await window.ethereum.request({
        method: 'eth_sendTransaction',
        params: [txParams],
      });
      return txHash;
    } catch (error: any) {
      if (error.code === 4001) {
        throw new Error('Транзакция отклонена пользователем');
      }
      throw error;
    }
  }

  async waitForTransaction(txHash: string, maxAttempts = 60): Promise<any> {
    for (let i = 0; i < maxAttempts; i++) {
      try {
        const receipt = await window.ethereum.request({
          method: 'eth_getTransactionReceipt',
          params: [txHash],
        });
        
        if (receipt) {
          return receipt;
        }
      } catch {
        // Continue waiting
      }
      
      await new Promise(resolve => setTimeout(resolve, 2000));
    }
    
    throw new Error('Таймаут ожидания транзакции');
  }

  onAccountsChanged(callback: (accounts: string[]) => void): void {
    if (window.ethereum) {
      window.ethereum.on('accountsChanged', callback);
    }
  }

  onChainChanged(callback: (chainId: string) => void): void {
    if (window.ethereum) {
      window.ethereum.on('chainChanged', callback);
    }
  }

  removeAllListeners(): void {
    if (window.ethereum) {
      window.ethereum.removeAllListeners('accountsChanged');
      window.ethereum.removeAllListeners('chainChanged');
    }
  }
}

export const web3Provider = Web3Provider.getInstance();
