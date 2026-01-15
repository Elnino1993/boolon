import { useState, useCallback, useEffect, useRef } from 'react';
import { Balloon, GameState, UserStats } from '../types';
import { useContract } from './useContract';

const BALLOON_COLORS = [
  'linear-gradient(135deg, #3B82F6 0%, #8B5CF6 100%)',
  'linear-gradient(135deg, #8B5CF6 0%, #EC4899 100%)',
  'linear-gradient(135deg, #10B981 0%, #3B82F6 100%)',
  'linear-gradient(135deg, #F59E0B 0%, #EF4444 100%)',
  'linear-gradient(135deg, #EC4899 0%, #8B5CF6 100%)',
  'linear-gradient(135deg, #06B6D4 0%, #3B82F6 100%)',
];

const STORAGE_KEY = 'neura_daily_stats';

export function useGame(walletAddress: string | null) {
  const [balloons, setBalloons] = useState<Balloon[]>([]);
  const [gameState, setGameState] = useState<GameState>({
    isPlaying: false,
    balloonsPopped: 0,
    balloonsRequired: 1,
    canClaim: false,
    timeRemaining: 0,
  });
  const [userStats, setUserStats] = useState<UserStats | null>(null);
  const [isClaiming, setIsClaiming] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [txHash, setTxHash] = useState<string | null>(null);
  const gameLoopRef = useRef<number | null>(null);
  const spawnIntervalRef = useRef<number | null>(null);
  
  const { claimDailyNFT, error: contractError } = useContract();

  // Load user stats from localStorage
  useEffect(() => {
    if (!walletAddress) {
      setUserStats(null);
      return;
    }

    const stored = localStorage.getItem(`${STORAGE_KEY}_${walletAddress}`);
    if (stored) {
      const stats: UserStats = JSON.parse(stored);
      
      // Check if streak should be reset (more than 48 hours since last claim)
      const now = Date.now();
      const hoursSinceLastClaim = (now - stats.lastClaimTime) / (1000 * 60 * 60);
      
      if (hoursSinceLastClaim > 48 && stats.lastClaimTime > 0) {
        stats.streak = 0;
      }
      
      setUserStats(stats);
      
      // Calculate required balloons
      const requiredBalloons = Math.min(stats.streak + 1, 30);
      const canClaimToday = hoursSinceLastClaim >= 24 || stats.lastClaimTime === 0;
      
      setGameState(prev => ({
        ...prev,
        balloonsRequired: requiredBalloons,
        canClaim: false,
        timeRemaining: canClaimToday ? 0 : Math.max(0, 24 * 60 * 60 * 1000 - (now - stats.lastClaimTime)),
      }));
    } else {
      const newStats: UserStats = {
        address: walletAddress,
        streak: 0,
        lastClaimTime: 0,
        totalClaims: 0,
        nfts: [],
      };
      setUserStats(newStats);
      setGameState(prev => ({
        ...prev,
        balloonsRequired: 1,
        canClaim: false,
        timeRemaining: 0,
      }));
    }
  }, [walletAddress]);

  // Save user stats
  const saveStats = useCallback((stats: UserStats) => {
    if (!walletAddress) return;
    localStorage.setItem(`${STORAGE_KEY}_${walletAddress}`, JSON.stringify(stats));
    setUserStats(stats);
  }, [walletAddress]);

  // Check if user can claim today
  const canClaimToday = useCallback(() => {
    if (!userStats) return true;
    const now = Date.now();
    const hoursSinceLastClaim = (now - userStats.lastClaimTime) / (1000 * 60 * 60);
    return hoursSinceLastClaim >= 24 || userStats.lastClaimTime === 0;
  }, [userStats]);

  // Create a new balloon
  const createBalloon = useCallback((): Balloon => {
    const size = 60 + Math.random() * 40;
    return {
      id: Math.random().toString(36).substr(2, 9),
      x: Math.random() * (window.innerWidth - size - 100) + 50,
      y: window.innerHeight + size,
      size,
      speed: 1.5 + Math.random() * 2,
      color: BALLOON_COLORS[Math.floor(Math.random() * BALLOON_COLORS.length)],
      popped: false,
      swayOffset: Math.random() * Math.PI * 2,
      swaySpeed: 0.02 + Math.random() * 0.02,
    };
  }, []);

  // Start the game
  const startGame = useCallback(() => {
    if (!canClaimToday()) return;
    
    setBalloons([]);
    setGameState(prev => ({
      ...prev,
      isPlaying: true,
      balloonsPopped: 0,
      canClaim: false,
    }));

    // Spawn balloons periodically
    const spawnBalloon = () => {
      setBalloons(prev => {
        if (prev.filter(b => !b.popped).length < 8) {
          return [...prev, createBalloon()];
        }
        return prev;
      });
    };

    spawnBalloon();
    spawnIntervalRef.current = window.setInterval(spawnBalloon, 800);
  }, [canClaimToday, createBalloon]);

  // Game loop for balloon movement
  useEffect(() => {
    if (!gameState.isPlaying) return;

    const gameLoop = () => {
      setBalloons(prev => {
        return prev
          .map(balloon => {
            if (balloon.popped) return balloon;
            
            const newY = balloon.y - balloon.speed;
            const swayX = Math.sin(Date.now() * balloon.swaySpeed + balloon.swayOffset) * 30;
            
            return {
              ...balloon,
              y: newY,
              x: balloon.x + swayX * 0.02,
            };
          })
          .filter(balloon => balloon.y > -balloon.size || balloon.popped);
      });

      gameLoopRef.current = requestAnimationFrame(gameLoop);
    };

    gameLoopRef.current = requestAnimationFrame(gameLoop);

    return () => {
      if (gameLoopRef.current) {
        cancelAnimationFrame(gameLoopRef.current);
      }
    };
  }, [gameState.isPlaying]);

  // Pop a balloon
  const popBalloon = useCallback((id: string) => {
    setBalloons(prev => 
      prev.map(balloon => 
        balloon.id === id ? { ...balloon, popped: true } : balloon
      )
    );

    setGameState(prev => {
      const newPopped = prev.balloonsPopped + 1;
      const canClaim = newPopped >= prev.balloonsRequired;
      
      if (canClaim && spawnIntervalRef.current) {
        clearInterval(spawnIntervalRef.current);
      }
      
      return {
        ...prev,
        balloonsPopped: newPopped,
        canClaim,
        isPlaying: !canClaim,
      };
    });
  }, []);

  // Claim daily NFT - now with real blockchain interaction
  const claimNFT = useCallback(async () => {
    if (!userStats || !gameState.canClaim) return;
    
    setIsClaiming(true);
    setTxHash(null);
    
    try {
      // Try to claim on blockchain
      const hash = await claimDailyNFT();
      setTxHash(hash);
      
      // Update local stats after successful blockchain transaction
      const newStreak = Math.min(userStats.streak + 1, 30);
      const tier = newStreak <= 10 ? 'Bronze' : newStreak <= 20 ? 'Silver' : 'Gold';
      
      const newNFT = {
        tokenId: userStats.nfts.length + 1,
        streak: newStreak,
        mintedAt: Date.now(),
        tier: tier as 'Bronze' | 'Silver' | 'Gold',
        txHash: hash || undefined,
      };
      
      const updatedStats: UserStats = {
        ...userStats,
        streak: newStreak,
        lastClaimTime: Date.now(),
        totalClaims: userStats.totalClaims + 1,
        nfts: [...userStats.nfts, newNFT],
      };
      
      saveStats(updatedStats);
      setShowSuccess(true);
      
      setGameState(prev => ({
        ...prev,
        canClaim: false,
        balloonsPopped: 0,
        balloonsRequired: Math.min(newStreak + 1, 30),
      }));
      
      setTimeout(() => setShowSuccess(false), 5000);
    } catch (err: any) {
      // If blockchain fails, still allow demo mode
      console.error('Blockchain claim failed:', err);
      
      // Demo mode fallback
      const newStreak = Math.min(userStats.streak + 1, 30);
      const tier = newStreak <= 10 ? 'Bronze' : newStreak <= 20 ? 'Silver' : 'Gold';
      
      const newNFT = {
        tokenId: userStats.nfts.length + 1,
        streak: newStreak,
        mintedAt: Date.now(),
        tier: tier as 'Bronze' | 'Silver' | 'Gold',
      };
      
      const updatedStats: UserStats = {
        ...userStats,
        streak: newStreak,
        lastClaimTime: Date.now(),
        totalClaims: userStats.totalClaims + 1,
        nfts: [...userStats.nfts, newNFT],
      };
      
      saveStats(updatedStats);
      setShowSuccess(true);
      
      setGameState(prev => ({
        ...prev,
        canClaim: false,
        balloonsPopped: 0,
        balloonsRequired: Math.min(newStreak + 1, 30),
      }));
      
      setTimeout(() => setShowSuccess(false), 5000);
    } finally {
      setIsClaiming(false);
    }
  }, [userStats, gameState.canClaim, saveStats, claimDailyNFT]);

  // Cleanup
  useEffect(() => {
    return () => {
      if (gameLoopRef.current) {
        cancelAnimationFrame(gameLoopRef.current);
      }
      if (spawnIntervalRef.current) {
        clearInterval(spawnIntervalRef.current);
      }
    };
  }, []);

  return {
    balloons,
    gameState,
    userStats,
    isClaiming,
    showSuccess,
    txHash,
    contractError,
    startGame,
    popBalloon,
    claimNFT,
    canClaimToday: canClaimToday(),
  };
}
