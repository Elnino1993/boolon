import React from 'react';
import { Play, Gift, Loader2, Sparkles } from 'lucide-react';
import { Balloon, GameState } from '../types';

interface GameAreaProps {
  balloons: Balloon[];
  gameState: GameState;
  canClaimToday: boolean;
  onStartGame: () => void;
  onPopBalloon: (id: string) => void;
  onClaim: () => void;
  isClaiming: boolean;
}

export function GameArea({ 
  balloons, 
  gameState, 
  canClaimToday, 
  onStartGame, 
  onPopBalloon, 
  onClaim,
  isClaiming 
}: GameAreaProps) {
  return (
    <div className="relative">
      {/* Game Container */}
      <div className="relative h-[500px] rounded-3xl overflow-hidden bg-gradient-to-b from-slate-800/50 to-slate-900/50 border border-slate-700/50 backdrop-blur-sm">
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-5">
          <div className="absolute inset-0" style={{
            backgroundImage: `radial-gradient(circle at 2px 2px, white 1px, transparent 0)`,
            backgroundSize: '40px 40px'
          }} />
        </div>

        {/* Balloons */}
        {gameState.isPlaying && balloons.map(balloon => (
          <div
            key={balloon.id}
            className={`absolute cursor-pointer transition-transform hover:scale-110 ${
              balloon.popped ? 'animate-pop' : 'animate-float'
            }`}
            style={{
              left: balloon.x,
              top: balloon.y,
              width: balloon.size,
              height: balloon.size * 1.2,
              opacity: balloon.popped ? 0 : 1,
              pointerEvents: balloon.popped ? 'none' : 'auto',
            }}
            onClick={() => !balloon.popped && onPopBalloon(balloon.id)}
          >
            <svg viewBox="0 0 100 130" className="w-full h-full drop-shadow-lg">
              <defs>
                <linearGradient id={`grad-${balloon.id}`} x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor={balloon.color.includes('#3B82F6') ? '#3B82F6' : balloon.color.includes('#8B5CF6') ? '#8B5CF6' : balloon.color.includes('#10B981') ? '#10B981' : balloon.color.includes('#F59E0B') ? '#F59E0B' : balloon.color.includes('#EC4899') ? '#EC4899' : '#06B6D4'} />
                  <stop offset="100%" stopColor={balloon.color.includes('#8B5CF6') ? '#8B5CF6' : balloon.color.includes('#EC4899') ? '#EC4899' : balloon.color.includes('#3B82F6') ? '#3B82F6' : balloon.color.includes('#EF4444') ? '#EF4444' : balloon.color.includes('#8B5CF6') ? '#8B5CF6' : '#3B82F6'} />
                </linearGradient>
                <filter id={`glow-${balloon.id}`}>
                  <feGaussianBlur stdDeviation="2" result="coloredBlur"/>
                  <feMerge>
                    <feMergeNode in="coloredBlur"/>
                    <feMergeNode in="SourceGraphic"/>
                  </feMerge>
                </filter>
              </defs>
              <ellipse cx="50" cy="45" rx="40" ry="45" fill={balloon.color.split(' ')[0].replace('linear-gradient(135deg,', '').trim()} filter={`url(#glow-${balloon.id})`} />
              <ellipse cx="35" cy="30" rx="10" ry="15" fill="rgba(255,255,255,0.3)" />
              <path d="M50 90 Q50 100 45 110 Q50 105 55 110 Q50 100 50 90" fill={balloon.color.split(' ')[2]?.replace('100%)', '').trim() || '#8B5CF6'} />
              <line x1="50" y1="110" x2="50" y2="130" stroke="rgba(255,255,255,0.5)" strokeWidth="2" />
            </svg>
          </div>
        ))}

        {/* Center Content */}
        {!gameState.isPlaying && (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-center">
              {gameState.canClaim ? (
                <div className="space-y-6">
                  <div className="inline-flex items-center justify-center w-24 h-24 rounded-full bg-gradient-to-br from-emerald-500/20 to-teal-500/20 border border-emerald-500/30 animate-pulse">
                    <Gift className="w-12 h-12 text-emerald-400" />
                  </div>
                  <div>
                    <h3 className="text-2xl font-bold text-white mb-2">
                      Цель достигнута! 🎉
                    </h3>
                    <p className="text-slate-400 mb-6">
                      Вы лопнули все шарики. Заберите свой NFT!
                    </p>
                    <button
                      onClick={onClaim}
                      disabled={isClaiming}
                      className="inline-flex items-center gap-3 px-8 py-4 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white font-bold text-lg shadow-lg shadow-emerald-500/25 hover:shadow-emerald-500/40 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {isClaiming ? (
                        <>
                          <Loader2 className="w-6 h-6 animate-spin" />
                          <span>Минтинг NFT...</span>
                        </>
                      ) : (
                        <>
                          <Sparkles className="w-6 h-6" />
                          <span>Забрать NFT</span>
                        </>
                      )}
                    </button>
                    <p className="text-xs text-slate-500 mt-3">
                      Газ будет оплачен в ANRK
                    </p>
                  </div>
                </div>
              ) : canClaimToday ? (
                <div className="space-y-6">
                  <div className="inline-flex items-center justify-center w-24 h-24 rounded-full bg-gradient-to-br from-purple-500/20 to-blue-500/20 border border-purple-500/30">
                    <Play className="w-12 h-12 text-purple-400 ml-1" />
                  </div>
                  <div>
                    <h3 className="text-2xl font-bold text-white mb-2">
                      Готовы играть?
                    </h3>
                    <p className="text-slate-400 mb-6">
                      Лопните {gameState.balloonsRequired} шариков, чтобы получить NFT
                    </p>
                    <button
                      onClick={onStartGame}
                      className="inline-flex items-center gap-3 px-8 py-4 rounded-2xl bg-gradient-to-r from-purple-500 to-blue-500 hover:from-purple-600 hover:to-blue-600 text-white font-bold text-lg shadow-lg shadow-purple-500/25 hover:shadow-purple-500/40 transition-all transform hover:scale-105"
                    >
                      <Play className="w-6 h-6" />
                      <span>Начать игру</span>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-6">
                  <div className="inline-flex items-center justify-center w-24 h-24 rounded-full bg-gradient-to-br from-slate-500/20 to-slate-600/20 border border-slate-500/30">
                    <Gift className="w-12 h-12 text-slate-400" />
                  </div>
                  <div>
                    <h3 className="text-2xl font-bold text-white mb-2">
                      Уже получено сегодня
                    </h3>
                    <p className="text-slate-400">
                      Возвращайтесь завтра за новым NFT!
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Progress Bar during game */}
        {gameState.isPlaying && (
          <div className="absolute bottom-6 left-6 right-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-slate-400">Прогресс</span>
              <span className="text-sm font-bold text-white">
                {gameState.balloonsPopped} / {gameState.balloonsRequired}
              </span>
            </div>
            <div className="h-3 bg-slate-700/50 rounded-full overflow-hidden backdrop-blur-sm">
              <div 
                className="h-full bg-gradient-to-r from-purple-500 to-blue-500 transition-all duration-300 rounded-full"
                style={{ width: `${(gameState.balloonsPopped / gameState.balloonsRequired) * 100}%` }}
              />
            </div>
          </div>
        )}
      </div>

      <style>{`
        @keyframes pop {
          0% { transform: scale(1); opacity: 1; }
          50% { transform: scale(1.5); opacity: 0.5; }
          100% { transform: scale(0); opacity: 0; }
        }
        .animate-pop {
          animation: pop 0.3s ease-out forwards;
        }
        @keyframes float {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-10px); }
        }
        .animate-float {
          animation: float 2s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
}
