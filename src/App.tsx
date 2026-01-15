import React from 'react';
import { ParticleBackground } from './components/ParticleBackground';
import { Header } from './components/Header';
import { StatsPanel } from './components/StatsPanel';
import { GameArea } from './components/GameArea';
import { NFTGallery } from './components/NFTGallery';
import { SuccessModal } from './components/SuccessModal';
import { ConnectPrompt } from './components/ConnectPrompt';
import { NetworkWarning } from './components/NetworkWarning';
import { useWallet } from './hooks/useWallet';
import { useGame } from './hooks/useGame';

function App() {
  const { wallet, isConnecting, connect, disconnect, switchNetwork, formatAddress, isCorrectNetwork } = useWallet();
  const { 
    balloons, 
    gameState, 
    userStats, 
    isClaiming, 
    showSuccess, 
    txHash,
    startGame, 
    popBalloon, 
    claimNFT,
    canClaimToday 
  } = useGame(wallet.address);

  const latestNFT = userStats?.nfts[userStats.nfts.length - 1] || null;

  return (
    <div className="min-h-screen bg-[#0F172A] relative">
      <ParticleBackground />
      
      <Header 
        wallet={wallet}
        isConnecting={isConnecting}
        isCorrectNetwork={isCorrectNetwork}
        onConnect={connect}
        onDisconnect={disconnect}
        onSwitchNetwork={switchNetwork}
        formatAddress={formatAddress}
      />

      {/* Network Warning Modal */}
      {wallet.isConnected && !isCorrectNetwork && (
        <NetworkWarning onSwitchNetwork={switchNetwork} />
      )}

      <main className="relative z-10 pt-28 pb-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        {wallet.isConnected ? (
          <div className="space-y-8">
            {/* Stats Panel */}
            <StatsPanel 
              userStats={userStats}
              gameState={gameState}
              canClaimToday={canClaimToday}
            />

            {/* Game Area */}
            <GameArea 
              balloons={balloons}
              gameState={gameState}
              canClaimToday={canClaimToday}
              onStartGame={startGame}
              onPopBalloon={popBalloon}
              onClaim={claimNFT}
              isClaiming={isClaiming}
            />

            {/* NFT Gallery */}
            <NFTGallery nfts={userStats?.nfts || []} />
          </div>
        ) : (
          <ConnectPrompt onConnect={connect} isConnecting={isConnecting} />
        )}
      </main>

      {/* Success Modal */}
      <SuccessModal 
        isOpen={showSuccess}
        onClose={() => {}}
        nft={latestNFT}
        txHash={txHash}
      />

      {/* Footer */}
      <footer className="relative z-10 border-t border-slate-800/50 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="text-sm text-slate-500">
              © 2025 Neura Protocol. Все права защищены.
            </p>
            <div className="flex items-center gap-6">
              <a href="https://docs.neuraprotocol.io/" target="_blank" rel="noopener noreferrer" className="text-sm text-slate-400 hover:text-purple-400 transition-colors">
                Документация
              </a>
              <a href="#" className="text-sm text-slate-400 hover:text-purple-400 transition-colors">
                Условия
              </a>
              <a href="#" className="text-sm text-slate-400 hover:text-purple-400 transition-colors">
                Конфиденциальность
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
