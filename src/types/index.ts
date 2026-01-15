export interface Balloon {
  id: string;
  x: number;
  y: number;
  size: number;
  speed: number;
  color: string;
  popped: boolean;
  swayOffset: number;
  swaySpeed: number;
}

export interface UserStats {
  address: string;
  streak: number;
  lastClaimTime: number;
  totalClaims: number;
  nfts: NFTData[];
}

export interface NFTData {
  tokenId: number;
  streak: number;
  mintedAt: number;
  tier: 'Bronze' | 'Silver' | 'Gold';
  txHash?: string;
}

export interface GameState {
  isPlaying: boolean;
  balloonsPopped: number;
  balloonsRequired: number;
  canClaim: boolean;
  timeRemaining: number;
}

export interface WalletState {
  isConnected: boolean;
  address: string | null;
  chainId: number | null;
  balance: string;
}
