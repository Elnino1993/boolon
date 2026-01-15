import React from 'react';
import { AlertTriangle, ArrowRight } from 'lucide-react';
import { ACTIVE_NETWORK } from '../config/networks';

interface NetworkWarningProps {
  onSwitchNetwork: () => void;
  currentChainId: number | null;
}

export function NetworkWarning({ onSwitchNetwork, currentChainId }: NetworkWarningProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/90 backdrop-blur-sm">
      <div className="max-w-md w-full mx-4 bg-slate-800 rounded-2xl border border-amber-500/30 shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-amber-500/20 to-orange-500/20 p-6 border-b border-amber-500/20">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-xl bg-amber-500/20 flex items-center justify-center">
              <AlertTriangle className="w-8 h-8 text-amber-500" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white">Неверная сеть</h2>
              <p className="text-amber-400/80 text-sm">Требуется переключение</p>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 space-y-4">
          <p className="text-slate-300">
            Для использования Neura Daily необходимо подключиться к сети{' '}
            <span className="text-purple-400 font-semibold">{ACTIVE_NETWORK.chainName}</span>.
          </p>

          <div className="bg-slate-900/50 rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-slate-500 text-sm">Текущая сеть:</span>
              <span className="text-red-400 font-mono text-sm">
                Chain ID: {currentChainId || 'Неизвестно'}
              </span>
            </div>
            <div className="flex items-center justify-center">
              <ArrowRight className="w-5 h-5 text-slate-600" />
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-500 text-sm">Требуемая сеть:</span>
              <span className="text-emerald-400 font-mono text-sm">
                {ACTIVE_NETWORK.chainName} ({ACTIVE_NETWORK.chainId})
              </span>
            </div>
          </div>

          <div className="bg-slate-900/30 rounded-lg p-3 text-xs text-slate-400">
            <p><strong>RPC:</strong> {ACTIVE_NETWORK.rpcUrls[0]}</p>
            <p><strong>Валюта:</strong> {ACTIVE_NETWORK.nativeCurrency.symbol}</p>
            <p><strong>Explorer:</strong> {ACTIVE_NETWORK.blockExplorerUrls[0]}</p>
          </div>
        </div>

        {/* Actions */}
        <div className="p-6 pt-0">
          <button
            onClick={onSwitchNetwork}
            className="w-full py-4 rounded-xl bg-gradient-to-r from-purple-500 to-blue-500 hover:from-purple-600 hover:to-blue-600 text-white font-semibold shadow-lg shadow-purple-500/25 hover:shadow-purple-500/40 transition-all"
          >
            Переключить на {ACTIVE_NETWORK.chainName}
          </button>
        </div>
      </div>
    </div>
  );
}
