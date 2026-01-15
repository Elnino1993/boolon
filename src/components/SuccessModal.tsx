import React from 'react';
import { CheckCircle, ExternalLink, Sparkles, X } from 'lucide-react';
import { NFTData } from '../types';
import { ACTIVE_NETWORK } from '../config/networks';

interface SuccessModalProps {
  isOpen: boolean;
  onClose: () => void;
  nft: NFTData | null;
  txHash?: string | null;
}

export function SuccessModal({ isOpen, onClose, nft, txHash }: SuccessModalProps) {
  if (!isOpen || !nft) return null;

  const tierColors = {
    Bronze: 'from-amber-600 to-orange-500',
    Silver: 'from-slate-400 to-slate-300',
    Gold: 'from-yellow-400 to-amber-500',
  };

  const tierGlow = {
    Bronze: 'shadow-amber-500/30',
    Silver: 'shadow-slate-400/30',
    Gold: 'shadow-yellow-500/30',
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-slate-900/90 backdrop-blur-sm"
        onClick={onClose}
      />
      
      {/* Modal */}
      <div className="relative w-full max-w-md transform animate-in zoom-in-95 duration-300">
        <div className="relative bg-slate-800 rounded-3xl border border-slate-700 overflow-hidden shadow-2xl">
          {/* Close button */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 z-10 p-2 rounded-full bg-slate-700/50 hover:bg-slate-700 transition-colors"
          >
            <X className="w-5 h-5 text-slate-400" />
          </button>

          {/* Confetti effect */}
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            {[...Array(20)].map((_, i) => (
              <div
                key={i}
                className="absolute w-2 h-2 rounded-full animate-confetti"
                style={{
                  left: `${Math.random() * 100}%`,
                  top: '-10px',
                  backgroundColor: ['#8B5CF6', '#3B82F6', '#10B981', '#F59E0B', '#EC4899'][i % 5],
                  animationDelay: `${Math.random() * 2}s`,
                  animationDuration: `${2 + Math.random() * 2}s`,
                }}
              />
            ))}
          </div>

          {/* Header */}
          <div className="relative pt-8 pb-4 px-6 text-center">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-emerald-500/20 mb-4">
              <CheckCircle className="w-10 h-10 text-emerald-500" />
            </div>
            <h2 className="text-2xl font-bold text-white mb-2">
              NFT Получен! 🎉
            </h2>
            <p className="text-slate-400">
              Поздравляем с новым достижением!
            </p>
          </div>

          {/* NFT Preview */}
          <div className="px-6 pb-6">
            <div className={`relative rounded-2xl overflow-hidden shadow-xl ${tierGlow[nft.tier]}`}>
              {/* NFT Card */}
              <div className={`bg-gradient-to-br ${tierColors[nft.tier]} p-1`}>
                <div className="bg-slate-900 rounded-xl p-6">
                  {/* Balloon SVG */}
                  <div className="relative w-32 h-40 mx-auto mb-4">
                    <svg viewBox="0 0 100 130" className="w-full h-full">
                      <defs>
                        <linearGradient id="balloonGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                          <stop offset="0%" stopColor={nft.tier === 'Gold' ? '#F59E0B' : nft.tier === 'Silver' ? '#94A3B8' : '#3B82F6'} />
                          <stop offset="100%" stopColor={nft.tier === 'Gold' ? '#EF4444' : nft.tier === 'Silver' ? '#64748B' : '#8B5CF6'} />
                        </linearGradient>
                        <filter id="glow">
                          <feGaussianBlur stdDeviation="2" result="coloredBlur"/>
                          <feMerge>
                            <feMergeNode in="coloredBlur"/>
                            <feMergeNode in="SourceGraphic"/>
                          </feMerge>
                        </filter>
                      </defs>
                      <ellipse cx="50" cy="45" rx="35" ry="42" fill="url(#balloonGradient)" filter="url(#glow)" />
                      <ellipse cx="38" cy="32" rx="8" ry="12" fill="rgba(255,255,255,0.3)" />
                      <path d="M50 87 Q50 95 45 105 Q50 100 55 105 Q50 95 50 87" fill={nft.tier === 'Gold' ? '#EF4444' : nft.tier === 'Silver' ? '#64748B' : '#8B5CF6'} />
                      <line x1="50" y1="105" x2="50" y2="125" stroke={nft.tier === 'Gold' ? '#F59E0B' : nft.tier === 'Silver' ? '#94A3B8' : '#3B82F6'} strokeWidth="2" />
                      <text x="50" y="52" fontFamily="Arial Black" fontSize="24" fill="white" textAnchor="middle" filter="url(#glow)">
                        {nft.streak}
                      </text>
                    </svg>
                  </div>

                  {/* NFT Info */}
                  <div className="text-center">
                    <div className="flex items-center justify-center gap-2 mb-2">
                      <Sparkles className="w-5 h-5 text-purple-400" />
                      <span className={`text-lg font-bold bg-gradient-to-r ${tierColors[nft.tier]} bg-clip-text text-transparent`}>
                        {nft.tier} Tier
                      </span>
                    </div>
                    <p className="text-2xl font-bold text-white mb-1">
                      День {nft.streak}
                    </p>
                    <p className="text-sm text-slate-400">
                      Neura Daily Balloon #{nft.tokenId}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Transaction Hash */}
            {txHash && (
              <div className="mt-4 p-3 rounded-xl bg-slate-900/50 border border-slate-700">
                <p className="text-xs text-slate-500 mb-1">Хэш транзакции:</p>
                <a
                  href={`${ACTIVE_NETWORK.blockExplorerUrls[0]}/tx/${txHash}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 text-sm text-purple-400 hover:text-purple-300 transition-colors font-mono"
                >
                  <span className="truncate">{txHash}</span>
                  <ExternalLink className="w-4 h-4 flex-shrink-0" />
                </a>
              </div>
            )}

            {/* Stats */}
            <div className="mt-4 grid grid-cols-2 gap-3">
              <div className="p-3 rounded-xl bg-slate-900/50 border border-slate-700 text-center">
                <p className="text-xs text-slate-500 mb-1">Серия</p>
                <p className="text-lg font-bold text-white">{nft.streak} дней</p>
              </div>
              <div className="p-3 rounded-xl bg-slate-900/50 border border-slate-700 text-center">
                <p className="text-xs text-slate-500 mb-1">Газ оплачен в</p>
                <p className="text-lg font-bold text-emerald-400">ANRK</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes confetti {
          0% {
            transform: translateY(0) rotate(0deg);
            opacity: 1;
          }
          100% {
            transform: translateY(400px) rotate(720deg);
            opacity: 0;
          }
        }
        .animate-confetti {
          animation: confetti 3s ease-out forwards;
        }
      `}</style>
    </div>
  );
}
