import React from 'react';
import { Flame, Target, Trophy, Clock, Coins } from 'lucide-react';
import { UserStats, GameState } from '../types';
import { ACTIVE_NETWORK } from '../config/networks';

interface StatsPanelProps {
  userStats: UserStats | null;
  gameState: GameState;
  canClaimToday: boolean;
}

export function StatsPanel({ userStats, gameState, canClaimToday }: StatsPanelProps) {
  const formatTimeRemaining = (ms: number) => {
    if (ms <= 0) return 'Доступно!';
    const hours = Math.floor(ms / (1000 * 60 * 60));
    const minutes = Math.floor((ms % (1000 * 60 * 60)) / (1000 * 60));
    return `${hours}ч ${minutes}м`;
  };

  const getTierInfo = (streak: number) => {
    if (streak <= 10) return { name: 'Bronze', color: 'from-amber-600 to-orange-500', progress: streak / 10 };
    if (streak <= 20) return { name: 'Silver', color: 'from-slate-400 to-slate-300', progress: (streak - 10) / 10 };
    return { name: 'Gold', color: 'from-yellow-400 to-amber-500', progress: (streak - 20) / 10 };
  };

  const tierInfo = getTierInfo(userStats?.streak || 0);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      {/* Streak Card */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-slate-800/80 to-slate-900/80 border border-slate-700/50 p-6 backdrop-blur-sm">
        <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-orange-500/10 to-transparent rounded-full -translate-y-1/2 translate-x-1/2" />
        <div className="relative">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-orange-500 to-red-500 flex items-center justify-center shadow-lg shadow-orange-500/25">
              <Flame className="w-6 h-6 text-white" />
            </div>
            <div>
              <p className="text-sm text-slate-400">Текущая серия</p>
              <p className="text-3xl font-bold text-white">{userStats?.streak || 0}</p>
            </div>
          </div>
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-slate-400">Уровень</span>
              <span className={`font-medium bg-gradient-to-r ${tierInfo.color} bg-clip-text text-transparent`}>
                {tierInfo.name}
              </span>
            </div>
            <div className="h-2 bg-slate-700 rounded-full overflow-hidden">
              <div 
                className={`h-full bg-gradient-to-r ${tierInfo.color} transition-all duration-500`}
                style={{ width: `${tierInfo.progress * 100}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Today's Goal Card */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-slate-800/80 to-slate-900/80 border border-slate-700/50 p-6 backdrop-blur-sm">
        <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-purple-500/10 to-transparent rounded-full -translate-y-1/2 translate-x-1/2" />
        <div className="relative">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center shadow-lg shadow-purple-500/25">
              <Target className="w-6 h-6 text-white" />
            </div>
            <div>
              <p className="text-sm text-slate-400">Цель на сегодня</p>
              <p className="text-3xl font-bold text-white">
                {gameState.balloonsPopped}/{gameState.balloonsRequired}
              </p>
            </div>
          </div>
          <div className="h-2 bg-slate-700 rounded-full overflow-hidden">
            <div 
              className="h-full bg-gradient-to-r from-purple-500 to-blue-500 transition-all duration-300"
              style={{ width: `${Math.min((gameState.balloonsPopped / gameState.balloonsRequired) * 100, 100)}%` }}
            />
          </div>
          <p className="text-xs text-slate-500 mt-2">
            Лопните {gameState.balloonsRequired} шариков для получения NFT
          </p>
        </div>
      </div>

      {/* Total NFTs Card */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-slate-800/80 to-slate-900/80 border border-slate-700/50 p-6 backdrop-blur-sm">
        <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-emerald-500/10 to-transparent rounded-full -translate-y-1/2 translate-x-1/2" />
        <div className="relative">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-500 flex items-center justify-center shadow-lg shadow-emerald-500/25">
              <Trophy className="w-6 h-6 text-white" />
            </div>
            <div>
              <p className="text-sm text-slate-400">Всего NFT</p>
              <p className="text-3xl font-bold text-white">{userStats?.totalClaims || 0}</p>
            </div>
          </div>
          <div className="flex gap-2">
            <div className="flex-1 p-2 rounded-lg bg-slate-700/30 text-center">
              <p className="text-xs text-slate-500">Bronze</p>
              <p className="text-sm font-bold text-amber-500">
                {userStats?.nfts.filter(n => n.tier === 'Bronze').length || 0}
              </p>
            </div>
            <div className="flex-1 p-2 rounded-lg bg-slate-700/30 text-center">
              <p className="text-xs text-slate-500">Silver</p>
              <p className="text-sm font-bold text-slate-300">
                {userStats?.nfts.filter(n => n.tier === 'Silver').length || 0}
              </p>
            </div>
            <div className="flex-1 p-2 rounded-lg bg-slate-700/30 text-center">
              <p className="text-xs text-slate-500">Gold</p>
              <p className="text-sm font-bold text-yellow-500">
                {userStats?.nfts.filter(n => n.tier === 'Gold').length || 0}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Network Info Card */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-slate-800/80 to-slate-900/80 border border-slate-700/50 p-6 backdrop-blur-sm">
        <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-blue-500/10 to-transparent rounded-full -translate-y-1/2 translate-x-1/2" />
        <div className="relative">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center shadow-lg shadow-blue-500/25">
              <Coins className="w-6 h-6 text-white" />
            </div>
            <div>
              <p className="text-sm text-slate-400">Сеть</p>
              <p className="text-lg font-bold text-white">{ACTIVE_NETWORK.chainName}</p>
            </div>
          </div>
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-slate-400">Газ</span>
              <span className="text-emerald-400 font-medium">ANRK</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-slate-400">Chain ID</span>
              <span className="text-slate-300 font-mono">{ACTIVE_NETWORK.chainId}</span>
            </div>
            <div className="flex items-center gap-2 mt-2">
              <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-xs text-emerald-400">Подключено</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
