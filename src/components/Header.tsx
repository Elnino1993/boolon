import React from 'react';
import { Wallet, ChevronDown, ExternalLink, Zap, AlertTriangle } from 'lucide-react';
import { WalletState } from '../types';
import { ACTIVE_NETWORK } from '../config/networks';

interface HeaderProps {
  wallet: WalletState;
  isConnecting: boolean;
  isCorrectNetwork?: boolean;
  onConnect: () => void;
  onDisconnect: () => void;
  onSwitchNetwork?: () => void;
  formatAddress: (address: string | null) => string;
}

export function Header({ 
  wallet, 
  isConnecting, 
  isCorrectNetwork = true,
  onConnect, 
  onDisconnect, 
  onSwitchNetwork,
  formatAddress 
}: HeaderProps) {
  return (
    <header className="fixed top-0 left-0 right-0 z-50 backdrop-blur-xl bg-slate-900/80 border-b border-slate-800/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Logo */}
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center shadow-lg shadow-purple-500/25">
                <Zap className="w-7 h-7 text-white" />
              </div>
              <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-emerald-500 rounded-full border-2 border-slate-900 animate-pulse" />
            </div>
            <div>
              <h1 className="text-xl font-bold bg-gradient-to-r from-white to-slate-300 bg-clip-text text-transparent">
                Neura Daily
              </h1>
              <p className="text-xs text-slate-500">Pop & Earn NFTs</p>
            </div>
          </div>

          {/* Network & Wallet */}
          <div className="flex items-center gap-3">
            {/* Network Badge */}
            {wallet.isConnected && (
              <div 
                className={`hidden sm:flex items-center gap-2 px-4 py-2 rounded-xl border transition-all cursor-pointer ${
                  isCorrectNetwork 
                    ? 'bg-slate-800/50 border-slate-700/50 hover:border-purple-500/50' 
                    : 'bg-amber-500/10 border-amber-500/50 hover:bg-amber-500/20'
                }`}
                onClick={!isCorrectNetwork ? onSwitchNetwork : undefined}
              >
                {isCorrectNetwork ? (
                  <>
                    <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                    <span className="text-sm text-slate-300">{ACTIVE_NETWORK.chainName}</span>
                  </>
                ) : (
                  <>
                    <AlertTriangle className="w-4 h-4 text-amber-500" />
                    <span className="text-sm text-amber-500">Переключить сеть</span>
                  </>
                )}
              </div>
            )}

            {/* Wallet Button */}
            {wallet.isConnected ? (
              <div className="relative group">
                <button className="flex items-center gap-3 px-4 py-2.5 rounded-xl bg-gradient-to-r from-purple-500/20 to-blue-500/20 border border-purple-500/30 hover:border-purple-500/50 transition-all">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center">
                      <Wallet className="w-4 h-4 text-white" />
                    </div>
                    <div className="text-left">
                      <p className="text-sm font-medium text-white">
                        {formatAddress(wallet.address)}
                      </p>
                      <p className="text-xs text-purple-400">
                        {wallet.balance} ANKR
                      </p>
                    </div>
                  </div>
                  <ChevronDown className="w-4 h-4 text-slate-400 group-hover:text-white transition-colors" />
                </button>

                {/* Dropdown */}
                <div className="absolute right-0 top-full mt-2 w-64 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 transform group-hover:translate-y-0 translate-y-2">
                  <div className="bg-slate-800 rounded-xl border border-slate-700 shadow-xl overflow-hidden">
                    <div className="p-4 border-b border-slate-700">
                      <p className="text-xs text-slate-500 mb-1">Подключен к</p>
                      <p className="text-sm text-white font-mono">{wallet.address}</p>
                    </div>
                    <div className="p-2">
                      <a
                        href={`${ACTIVE_NETWORK.blockExplorerUrls[0]}/address/${wallet.address}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-slate-700/50 transition-colors text-slate-300 hover:text-white"
                      >
                        <ExternalLink className="w-4 h-4" />
                        <span className="text-sm">Открыть в Explorer</span>
                      </a>
                      <button
                        onClick={onDisconnect}
                        className="w-full flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-red-500/10 transition-colors text-red-400 hover:text-red-300"
                      >
                        <Wallet className="w-4 h-4" />
                        <span className="text-sm">Отключить</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <button
                onClick={onConnect}
                disabled={isConnecting}
                className="flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-purple-500 to-blue-500 hover:from-purple-600 hover:to-blue-600 text-white font-medium shadow-lg shadow-purple-500/25 hover:shadow-purple-500/40 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isConnecting ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    <span>Подключение...</span>
                  </>
                ) : (
                  <>
                    <Wallet className="w-5 h-5" />
                    <span>Подключить</span>
                  </>
                )}
              </button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
