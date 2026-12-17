import React, { useState } from 'react';
import { ArrowLeft, CheckCircle2, Sparkles, Lock, Award, PackageOpen } from 'lucide-react';
import { useGame } from '../context/GameContext';
import { navigationManager } from '../services/navigationManager';
import { sound } from '../services/soundEngine';
import { SciFiIcon } from '../components/icons/GameIcons';
import { VaultCharacterGallery } from '../components/vault/VaultCharacterGallery';
import confetti from 'canvas-confetti';

export const VaultPage = () => {
  const {
    fitCoins,
    blueCrystals,
    totalSteps,
    badges,
    unclaimedVaultRewards,
    vaultChests,
    claimVaultReward,
    openVaultChest,
    reduceMotion
  } = useGame();

  const [activeTab, setActiveTab] = useState('characters'); // 'rewards' | 'chests' | 'achievements'
  const [openedChestResult, setOpenedChestResult] = useState(null);
  const [statusMessage, setStatusMessage] = useState('');

  const handleClaim = (rewardId) => {
    const claimed = claimVaultReward(rewardId);
    if (claimed) {
      setStatusMessage(`Claimed "${claimed.title}": +${claimed.coins || 0} FitCoins, +${claimed.crystals || 0} Crystals, +${claimed.xp || 0} XP!`);
      if (!reduceMotion) {
        confetti({ particleCount: 55, spread: 60, origin: { y: 0.6 } });
      }
    }
  };

  const handleOpenChest = (chestId) => {
    const res = openVaultChest(chestId);
    if (res) {
      setOpenedChestResult(res);
      setStatusMessage(`Opened ${res.chest.name}!`);
      if (!reduceMotion) {
        confetti({ particleCount: 90, spread: 80, origin: { y: 0.55 } });
      }
    }
  };

  return (
    <div className="w-full h-full flex flex-col bg-[#050812] text-slate-100 select-none overflow-hidden">
      {/* Header */}
      <header className="h-16 px-6 border-b border-amber-500/20 bg-[#070b16]/90 flex items-center justify-between backdrop-blur-md">
        <div className="flex items-center space-x-4">
          <button
            onClick={() => {
              sound.playClick();
              navigationManager.goBack();
            }}
            className="flex items-center space-x-2 px-3 py-1.5 rounded-xl bg-slate-900/80 hover:bg-amber-500/20 text-slate-300 hover:text-amber-400 border border-slate-700/60 hover:border-amber-400 transition-all"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="font-cyber text-xs font-bold uppercase">BACK</span>
          </button>

          <div className="flex items-center space-x-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center text-black shadow-[0_0_14px_rgba(245,158,11,0.5)]">
              <SciFiIcon name="vault" size={20} />
            </div>
            <div>
              <h1 className="font-cyber font-black text-base tracking-wider text-white uppercase gold-glow-text">
                MONARCH VAULT
              </h1>
              <p className="text-[10px] text-slate-400 font-mono">
                Unclaimed Rewards, Fitness Chests &amp; Pioneer Achievements
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center space-x-3">
          <div className="px-3 py-1.5 rounded-xl bg-amber-950/40 border border-amber-500/30 text-amber-300 font-mono text-xs font-bold">
            🪙 {(fitCoins ?? 0).toLocaleString()}
          </div>
          <div className="px-3 py-1.5 rounded-xl bg-cyan-950/40 border border-cyan-500/30 text-cyan-300 font-mono text-xs font-bold">
            💎 {(blueCrystals ?? 0).toLocaleString()}
          </div>
        </div>
      </header>

      {/* Tabs */}
      <div className="px-6 pt-4 flex items-center gap-3 border-b border-slate-800/80 pb-3 overflow-x-auto">
        {[
          { id: 'characters', label: 'Character Vault' },
          { id: 'rewards', label: `Unclaimed Rewards (${unclaimedVaultRewards.length})` },
          { id: 'chests', label: `Fitness Chests (${vaultChests.reduce((a, c) => a + c.count, 0)})` },
          { id: 'achievements', label: 'Achievements' }
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => {
              sound.playClick();
              setActiveTab(tab.id);
            }}
            className={`px-4 py-2 rounded-xl font-cyber text-xs font-bold uppercase tracking-wider transition-all ${
              activeTab === tab.id
                ? 'bg-gradient-to-r from-amber-500 to-yellow-400 text-black shadow-[0_0_14px_rgba(245,158,11,0.4)]'
                : 'bg-slate-900 text-slate-300 border border-slate-800 hover:border-amber-500/50'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Main Content */}
      <div className={`flex-1 space-y-5 ${activeTab === 'characters' ? 'min-h-0 p-3 overflow-hidden' : 'p-6 overflow-y-auto'}`}>
        {statusMessage && (
          <div className="p-3 rounded-xl bg-emerald-500/15 border border-emerald-400/50 text-emerald-200 text-xs font-mono">
            {statusMessage}
          </div>
        )}

        {activeTab === 'characters' && <VaultCharacterGallery />}

        {activeTab === 'rewards' && (
          <div className="space-y-3">
            {unclaimedVaultRewards.length === 0 ? (
              <div className="p-10 rounded-3xl bg-[#090f1f]/90 border border-slate-800 text-center space-y-2">
                <Sparkles className="w-10 h-10 text-amber-400 mx-auto" />
                <div className="font-cyber text-sm font-black text-white uppercase">
                  ALL VAULT REWARDS COLLECTED!
                </div>
                <p className="text-xs text-slate-400 font-mono">
                  Complete daily steps, missions, or workouts to fill your vault with new treasures.
                </p>
              </div>
            ) : (
              unclaimedVaultRewards.map((reward) => (
                <div
                  key={reward.id}
                  className="p-4 rounded-2xl bg-[#090f1f]/95 border border-amber-500/40 shadow-[0_0_20px_rgba(245,158,11,0.12)] flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div>
                    <div className="text-[10px] font-mono text-amber-400 uppercase">{reward.source}</div>
                    <div className="font-cyber text-sm font-black text-white">{reward.title}</div>
                    <div className="text-xs font-mono text-slate-300 mt-1">
                      {reward.coins ? `+${reward.coins} FitCoins ` : ''}
                      {reward.crystals ? `• +${reward.crystals} Crystals ` : ''}
                      {reward.xp ? `• +${reward.xp} XP` : ''}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleClaim(reward.id)}
                    className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-400 text-black font-cyber text-xs font-black uppercase tracking-wider hover:brightness-110 min-h-[44px]"
                  >
                    CLAIM REWARD
                  </button>
                </div>
              ))
            )}
          </div>
        )}

        {activeTab === 'chests' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {vaultChests.length === 0 ? (
              <div className="col-span-full p-10 rounded-3xl bg-[#090f1f]/90 border border-slate-800 text-center">
                <PackageOpen className="w-10 h-10 text-cyan-400 mx-auto mb-2" />
                <div className="font-cyber text-sm font-black text-white">NO SEALED CHESTS</div>
                <p className="text-xs text-slate-400 font-mono mt-1">
                  Earn Fitness Chests by completing daily step goals and missions.
                </p>
              </div>
            ) : (
              vaultChests.map((chest) => (
                <div
                  key={chest.id}
                  className={`p-6 rounded-2xl border bg-[#090f1f]/95 flex flex-col items-center text-center space-y-3 ${
                    chest.rarity === 'LEGENDARY'
                      ? 'border-amber-400 shadow-[0_0_24px_rgba(245,158,11,0.25)]'
                      : 'border-cyan-500/50 shadow-[0_0_20px_rgba(24,186,250,0.2)]'
                  }`}
                >
                  <div className="text-5xl">🧰</div>
                  <div className="text-[10px] font-mono uppercase tracking-widest text-amber-300">
                    {chest.rarity} • x{chest.count} AVAILABLE
                  </div>
                  <div className="font-cyber text-base font-black text-white">{chest.name}</div>
                  <button
                    type="button"
                    onClick={() => handleOpenChest(chest.id)}
                    className="w-full py-3 rounded-xl bg-gradient-to-r from-cyan-400 to-blue-500 text-black font-cyber text-xs font-black uppercase tracking-wider hover:brightness-110"
                  >
                    OPEN CHEST
                  </button>
                </div>
              ))
            )}
          </div>
        )}

        {activeTab === 'achievements' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 rounded-2xl bg-[#090f1f]/90 border border-cyan-500/40 flex items-center justify-between">
              <div>
                <div className="text-[10px] font-mono text-cyan-300 uppercase">LIFETIME STEP MILESTONE</div>
                <div className="font-cyber text-sm font-black text-white">Walk 100,000 Total Steps</div>
                <div className="text-xs font-mono text-slate-400 mt-1">
                  {(totalSteps ?? 0).toLocaleString()} / 100,000 steps
                </div>
              </div>
              <Award className={`w-7 h-7 ${totalSteps >= 100000 ? 'text-amber-400' : 'text-slate-600'}`} />
            </div>

            {(badges || []).map((badge) => (
              <div
                key={badge.id}
                className={`p-4 rounded-2xl border flex items-center justify-between ${
                  badge.unlocked
                    ? 'bg-[#090f1f]/90 border-amber-500/40'
                    : 'bg-slate-950/60 border-slate-800 opacity-75'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className="text-3xl">{badge.icon}</span>
                  <div>
                    <div className="font-cyber text-xs font-black text-white">{badge.name}</div>
                    <div className="text-[11px] text-slate-400">{badge.desc}</div>
                  </div>
                </div>
                {badge.unlocked ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                ) : (
                  <Lock className="w-5 h-5 text-slate-600 shrink-0" />
                )}
              </div>
            ))}
          </div>
        )}

        {openedChestResult && (
          <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
            <div className="max-w-sm w-full p-6 rounded-3xl bg-[#0b1122] border-2 border-amber-400 text-center space-y-3 shadow-[0_0_50px_rgba(255,194,26,0.45)]">
              <div className="text-5xl">✨🧰✨</div>
              <div className="font-cyber text-xs text-amber-300 uppercase tracking-widest">
                CHEST UNLOCKED!
              </div>
              <h2 className="font-cyber text-xl font-black text-white">
                {openedChestResult.chest.name}
              </h2>
              <div className="p-3 rounded-xl bg-slate-900/90 border border-slate-700 font-mono text-xs text-cyan-200 space-y-1">
                <div>+{openedChestResult.loot.coins} FitCoins 🪙</div>
                <div>+{openedChestResult.loot.crystals} Blue Crystals 💎</div>
                <div>+{openedChestResult.loot.xp} XP ⚡</div>
              </div>
              <button
                type="button"
                onClick={() => setOpenedChestResult(null)}
                className="w-full py-2.5 rounded-xl bg-amber-400 text-black font-cyber text-xs font-black uppercase"
              >
                COLLECT
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
