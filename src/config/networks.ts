// Neura Protocol Network Configuration
export const NEURA_TESTNET = {
  chainId: 267,
  chainIdHex: '0x10B',
  chainName: 'Neura Testnet',
  nativeCurrency: {
    name: 'ANKR',
    symbol: 'ANKR',
    decimals: 18,
  },
  rpcUrls: ['https://testnet.rpc.neuraprotocol.io/'],
  blockExplorerUrls: ['https://testnet-blockscout.infra.neuraprotocol.io/'],
  iconUrls: ['https://neuraprotocol.io/logo.png'],
};

export const NEURA_MAINNET = {
  chainId: 2121,
  chainIdHex: '0x849',
  chainName: 'Neura Protocol',
  nativeCurrency: {
    name: 'ANKR',
    symbol: 'ANKR',
    decimals: 18,
  },
  rpcUrls: ['https://rpc.neuraprotocol.io'],
  blockExplorerUrls: ['https://explorer.neuraprotocol.io'],
  iconUrls: ['https://neuraprotocol.io/logo.png'],
};

// Contract addresses
export const CONTRACT_ADDRESSES = {
  testnet: {
    neuraDailyNFT: '0x0000000000000000000000000000000000000000', // Will be updated after deployment
  },
  mainnet: {
    neuraDailyNFT: '0x0000000000000000000000000000000000000000',
  },
};

// Current active network
export const ACTIVE_NETWORK = NEURA_TESTNET;
export const ACTIVE_CONTRACTS = CONTRACT_ADDRESSES.testnet;
