import React from 'react';
import { Image, ExternalLink, Sparkles } from 'lucide-react';
import { NFTData } from '../types';

interface NFTGalleryProps {
  nfts: NFTData[];
}

export function NFTGallery({ nfts }: NFTGalleryProps) {
  if (nfts.length === 0) {
    return (
      <div className="glass rounded-3xl p-8 text-center">
        <div className="w-20 h-20 mx-auto rounded-full bg-slate-700/50 flex items-center justify-center mb-4">
          <Image className="w-10 h-10 text-slate-500" />
        </div>
        <h3 className="text-xl font-bold font-display text-slate-400 mb-2">No NFTs Yet</h3>
        <p className="text-slate-500">Complete your first daily check-in to mint your first balloon NFT!</p>
      </div>
    );
  }

  const getTierGradient = (tier: string) => {
    switch (tier) {
      case 'Bronze': return 'from-amber-600 to-amber-400';
      case 'Silver': return 'from-slate-400 to-slate-200';
      case 'Gold': return 'from-yellow-500 to-amber-300';
      default: return 'from-purple-500 to-pink-500';
    }
  };

  const getBalloonGradient = (streak: number) => {
    if (streak <= 10) return 'from-blue-500 to-purple-500';
    if (streak <= 20) return 'from-purple-500 to-pink-500';
    return 'from-amber-500 to-red-500';
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold font-display text-white flex items-center gap-3">
          <Sparkles className="w-6 h-6 text-purple-400" />
          Your Collection
        </h2>
        <span className="text-slate-400">{nfts.length} NFTs</span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
        {nfts.slice().reverse().map((nft) => (
          <div 
            key={nft.tokenId}
            className="glass rounded-2xl p-4 group hover:scale-[1.02] transition-all cursor-pointer"
          >
            {/* NFT Preview */}
            <div className="relative aspect-square rounded-xl overflow-hidden mb-3 bg-slate-800">
              <svg viewBox="0 0 400 400" className="w-full h-full">
                <defs>
                  <linearGradient id={`grad-${nft.tokenId}`} x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" className={`text-${getBalloonGradient(nft.streak).split(' ')[0].replace('from-', '')}`} style={{ stopColor: nft.streak <= 10 ? '#3B82F6' : nft.streak <= 20 ? '#8B5CF6' : '#F59E0B' }} />
                    <stop offset="100%" className={`text-${getBalloonGradient(nft.streak).split(' ')[1].replace('to-', '')}`} style={{ stopColor: nft.streak <= 10 ? '#8B5CF6' : nft.streak <= 20 ? '#EC4899' : '#EF4444' }} />
                  </linearGradient>
                  <filter id={`glow-${nft.tokenId}`}>
                    <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
                    <feMerge>
                      <feMergeNode in="coloredBlur"/>
                      <feMergeNode in="SourceGraphic"/>
                    </feMerge>
                  </filter>
                </defs>
                <rect width="400" height="400" fill="#0F172A"/>
                <ellipse cx="200" cy="180" rx="80" ry="100" fill={`url(#grad-${nft.tokenId})`} filter={`url(#glow-${nft.tokenId})`}/>
                <ellipse cx="175" cy="145" rx="15" ry="25" fill="rgba(255,255,255,0.3)"/>
                <path d="M200 280 Q200 295 192 310 Q200 302 208 310 Q200 295 200 280" fill={nft.streak <= 10 ? '#8B5CF6' : nft.streak <= 20 ? '#EC4899' : '#EF4444'}/>
                <line x1="200" y1="310" x2="200" y2="340" stroke={nft.streak <= 10 ? '#3B82F6' : nft.streak <= 20 ? '#8B5CF6' : '#F59E0B'} strokeWidth="2"/>
                <text x="200" y="195" fontFamily="Arial Black" fontSize="48" fill="white" textAnchor="middle" filter={`url(#glow-${nft.tokenId})`}>{nft.streak}</text>
              </svg>
              
              {/* Hover overlay */}
              <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <ExternalLink className="w-8 h-8 text-white" />
              </div>
            </div>

            {/* NFT Info */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold text-white">Day {nft.streak}</span>
                <span className={`text-xs px-2 py-0.5 rounded-full bg-gradient-to-r ${getTierGradient(nft.tier)} text-white font-medium`}>
                  {nft.tier}
                </span>
              </div>
              <p className="text-xs text-slate-500">
                {new Date(nft.mintedAt).toLocaleDateString()}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
