import React from 'react';
import { Wallet, Zap, Shield, Gift } from 'lucide-react';

interface ConnectPromptProps {
  onConnect: () => void;
  isConnecting: boolean;
}

export function ConnectPrompt({ onConnect, isConnecting }: ConnectPromptProps) {
  return (
    <div className="min-h-[60vh] flex items-center justify-center">
      <div className="text-center max-w-lg mx-auto space-y-8">
        {/* Animated logo */}
        <div className="relative w-32 h-32 mx-auto">
          <div className="absolute inset-0 rounded-3xl bg-gradient-to-br from-purple-500 to-pink-500 animate-pulse-glow" />
          <div className="absolute inset-0 flex items-center justify-center">
            <Zap className="w-16 h-16 text-white" />
          </div>
          {/* Orbiting elements */}
          <div className="absolute inset-0 animate-spin" style={{ animationDuration: '10s' }}>
            <div className="absolute -top-2 left-1/2 -translate-x-1/2 w-4 h-4 rounded-full bg-cyan-400" />
          </div>
          <div className="absolute inset-0 animate-spin" style={{ animationDuration: '15s', animationDirection: 'reverse' }}>
            <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-3 h-3 rounded-full bg-pink-400" />
          </div>
        </div>

        <div className="space-y-4">
          <h1 className="text-4xl md:text-5xl font-bold font-display gradient-text">
            Daily Check-in
          </h1>
          <p className="text-lg text-slate-400 max-w-md mx-auto">
            Pop balloons, build your streak, and mint unique NFTs every day with Neura Protocol
          </p>
        </div>

        {/* Features */}
        <div className="grid grid-cols-3 gap-4">
          <div className="glass rounded-2xl p-4 space-y-2">
            <div className="w-10 h-10 mx-auto rounded-xl bg-gradient-to-br from-purple-500/20 to-pink-500/20 flex items-center justify-center">
              <Gift className="w-5 h-5 text-purple-400" />
            </div>
            <p className="text-sm text-slate-400">Daily NFT Rewards</p>
          </div>
          <div className="glass rounded-2xl p-4 space-y-2">
            <div className="w-10 h-10 mx-auto rounded-xl bg-gradient-to-br from-orange-500/20 to-red-500/20 flex items-center justify-center">
              <Zap className="w-5 h-5 text-orange-400" />
            </div>
            <p className="text-sm text-slate-400">30-Day Streaks</p>
          </div>
          <div className="glass rounded-2xl p-4 space-y-2">
            <div className="w-10 h-10 mx-auto rounded-xl bg-gradient-to-br from-emerald-500/20 to-teal-500/20 flex items-center justify-center">
              <Shield className="w-5 h-5 text-emerald-400" />
            </div>
            <p className="text-sm text-slate-400">On-chain NFTs</p>
          </div>
        </div>

        {/* Connect button */}
        <button
          onClick={onConnect}
          disabled={isConnecting}
          className="btn-primary px-10 py-4 rounded-2xl font-bold text-lg text-white flex items-center gap-3 mx-auto disabled:opacity-50"
        >
          {isConnecting ? (
            <>
              <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              <span>Connecting...</span>
            </>
          ) : (
            <>
              <Wallet className="w-6 h-6" />
              <span>Connect Wallet to Start</span>
            </>
          )}
        </button>

        <p className="text-sm text-slate-500">
          Powered by <a href="https://docs.neuraprotocol.io/" target="_blank" rel="noopener noreferrer" className="text-purple-400 hover:text-purple-300 transition-colors">Neura Protocol</a>
        </p>
      </div>
    </div>
  );
}
