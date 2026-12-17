import React, { useState } from 'react';
import { ArrowLeft, Lock, Check, Crown, Sparkles, Clock } from 'lucide-react';
import { useGame } from '../context/GameContext';
import { navigationManager } from '../services/navigationManager';
import { sound } from '../services/soundEngine';
import { SciFiIcon } from '../components/icons/GameIcons';

const SEASON_MILESTONES = [
  { level: 1, xpNeeded: 100, free: { label: '100 FitCoins', coins: 100, icon: '🪙' }, premium: { label: '25 Crystals', crystals: 25, icon: '💎' } },
  { level: 2, xpNeeded: 250, free: { label: '+150 XP Boost', xp: 150, icon: '⚡' }, premium: { label: '250 FitCoins', coins: 250, icon: '🪙' } },
  { level: 3, xpNeeded: 400, free: { label: '150 FitCoins', coins: 150, icon: '🪙' }, premium: { label: '45 Crystals', crystals: 45, icon: '💎' } },
  { level: 4, xpNeeded: 600, free: { label: '15 Crystals', crystals: 15, icon: '💎' }, premium: { label: '+350 XP Core', xp: 350, icon: '🔥' } },
  { level: 5, xpNeeded: 850, free: { label: '300 FitCoins', coins: 300, icon: '🪙' }, premium: { label: 'Monarch Trail Pass', coins: 500, crystals: 60, icon: '👑' } },
  { level: 6, xpNeeded: 1150, free: { label: '25 Crystals', crystals: 25, icon: '💎' }, premium: { label: '750 FitCoins', coins: 750, icon: '🛡️' } }
];

const PREMIUM_PASS_COST = 250;

export const PassPage = () => {
  const {
    blueCrystals,
    passXp,
    premiumPassOwned,
    claimedPassLevels,
    claimPassReward,
    buyPremiumPass
  } = useGame();

  const [selectedMilestone, setSelectedMilestone] = useState(SEASON_MILESTONES[0]);
  const [feedback, setFeedback] = useState('');

  const currentSeasonLevel = SEASON_MILESTONES.reduce(
    (acc, m) => (passXp >= m.xpNeeded ? m.level : acc),
    0
  );
  const nextMilestone = SEASON_MILESTONES.find((m) => passXp < m.xpNeeded);
  const progressPct = nextMilestone
    ? Math.min(100, Math.round((passXp / nextMilestone.xpNeeded) * 100))
    : 100;

  const handleClaim = (lvl, tier, reward) => {
    const key = `${lvl}_${tier}`;
    if (claimedPassLevels.includes(key)) return;
    if (tier === 'premium' && !premiumPassOwned) {
      setFeedback('Unlock Premium Pass to claim Premium Track rewards.');
      return;
    }
    const ok = claimPassReward(key, reward);
    if (ok) {
      setFeedback(`Claimed Lv.${lvl} ${tier.toUpperCase()} reward: ${reward.label}!`);
    }
  };

  const handleBuyPremium = () => {
    const res = buyPremiumPass(PREMIUM_PASS_COST);
    setFeedback(res.message);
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
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-amber-500 to-yellow-600 flex items-center justify-center text-black shadow-[0_0_14px_rgba(245,158,11,0.5)]">
              <SciFiIcon name="pass" size={20} />
            </div>
            <div>
              <h1 className="font-cyber font-black text-base tracking-wider text-white uppercase gold-glow-text">
                SEASON 1 PASS // AWAKENING TRACK
              </h1>
              <p className="text-[10px] text-slate-400 font-mono flex items-center gap-1.5">
                <Clock className="w-3 h-3 text-cyan-400" />
                <span>24 Days Remaining • Free &amp; Premium Milestones</span>
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center space-x-3">
          <div className="px-3 py-1.5 rounded-xl bg-cyan-950/40 border border-cyan-500/30 text-cyan-300 font-mono text-xs font-bold">
            💎 {(blueCrystals ?? 0).toLocaleString()}
          </div>
          {!premiumPassOwned ? (
            <button
              type="button"
              onClick={handleBuyPremium}
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-400 text-black font-cyber text-xs font-black uppercase tracking-wider shadow-[0_0_16px_rgba(245,158,11,0.5)] hover:brightness-110"
            >
              BUY PREMIUM PASS ({PREMIUM_PASS_COST} 💎)
            </button>
          ) : (
            <span className="px-3 py-1.5 rounded-xl bg-amber-500/20 border border-amber-400 text-amber-300 font-cyber text-xs font-bold flex items-center gap-1.5">
              <Crown className="w-3.5 h-3.5" /> PREMIUM ACTIVE
            </span>
          )}
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1 p-6 overflow-y-auto space-y-5">
        {/* Progress Bar */}
        <div className="p-5 rounded-2xl bg-[#090f1f]/90 border border-cyan-500/30">
          <div className="flex items-center justify-between text-xs font-mono mb-2">
            <span className="text-cyan-300 font-bold">
              SEASON TIER {currentSeasonLevel} / {SEASON_MILESTONES.length}
            </span>
            <span className="text-slate-300">
              {passXp.toLocaleString()} {nextMilestone ? `/ ${nextMilestone.xpNeeded.toLocaleString()} PASS XP` : 'MAX TIER'}
            </span>
          </div>
          <div className="w-full h-3 rounded-full bg-slate-800 overflow-hidden border border-slate-700">
            <div
              className="h-full bg-gradient-to-r from-cyan-400 via-blue-500 to-amber-400 transition-all duration-500"
              style={{ width: `${progressPct}%` }}
            />
          </div>
          {feedback && (
            <div className="mt-3 text-xs font-mono text-amber-300">{feedback}</div>
          )}
        </div>

        {/* Horizontal Scrollable Milestone Track */}
        <div className="flex gap-4 overflow-x-auto pb-4">
          {SEASON_MILESTONES.map((m) => {
            const unlocked = passXp >= m.xpNeeded;
            const freeClaimed = claimedPassLevels.includes(`${m.level}_free`);
            const premClaimed = claimedPassLevels.includes(`${m.level}_premium`);

            return (
              <div
                key={m.level}
                onClick={() => setSelectedMilestone(m)}
                className={`min-w-[210px] rounded-2xl p-4 border transition-all cursor-pointer flex flex-col gap-3 ${
                  selectedMilestone.level === m.level
                    ? 'border-amber-400 bg-[#101830]'
                    : 'border-slate-800 bg-[#090f1f]/90 hover:border-cyan-500/40'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-cyber text-xs font-black text-white">TIER {m.level}</span>
                  <span className={`text-[10px] font-mono px-2 py-0.5 rounded-full ${unlocked ? 'bg-emerald-500/20 text-emerald-300' : 'bg-slate-800 text-slate-400'}`}>
                    {m.xpNeeded} XP
                  </span>
                </div>

                {/* Free Reward Box */}
                <div className="p-3 rounded-xl bg-slate-900/90 border border-slate-700/70 space-y-2">
                  <div className="text-[10px] font-mono text-cyan-300 uppercase">FREE TRACK</div>
                  <div className="flex items-center gap-2 text-xs font-bold text-white">
                    <span className="text-lg">{m.free.icon}</span>
                    <span>{m.free.label}</span>
                  </div>
                  <button
                    type="button"
                    disabled={!unlocked || freeClaimed}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleClaim(m.level, 'free', m.free);
                    }}
                    className={`w-full py-1.5 rounded-lg font-cyber text-[10px] font-black uppercase ${
                      freeClaimed
                        ? 'bg-emerald-950/60 text-emerald-300 border border-emerald-500/40'
                        : unlocked
                          ? 'bg-cyan-400 text-black hover:brightness-110'
                          : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                    }`}
                  >
                    {freeClaimed ? '✓ CLAIMED' : unlocked ? 'CLAIM' : 'LOCKED'}
                  </button>
                </div>

                {/* Premium Reward Box */}
                <div className="p-3 rounded-xl bg-gradient-to-b from-amber-950/40 to-slate-950 border border-amber-500/40 space-y-2 relative">
                  <div className="flex items-center justify-between text-[10px] font-mono text-amber-300 uppercase">
                    <span>PREMIUM</span>
                    {!premiumPassOwned && <Lock className="w-3 h-3 text-amber-400" />}
                  </div>
                  <div className="flex items-center gap-2 text-xs font-bold text-white">
                    <span className="text-lg">{m.premium.icon}</span>
                    <span>{m.premium.label}</span>
                  </div>
                  <button
                    type="button"
                    disabled={!unlocked || !premiumPassOwned || premClaimed}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleClaim(m.level, 'premium', m.premium);
                    }}
                    className={`w-full py-1.5 rounded-lg font-cyber text-[10px] font-black uppercase ${
                      premClaimed
                        ? 'bg-emerald-950/60 text-emerald-300 border border-emerald-500/40'
                        : unlocked && premiumPassOwned
                          ? 'bg-amber-400 text-black hover:brightness-110'
                          : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                    }`}
                  >
                    {premClaimed ? '✓ CLAIMED' : !premiumPassOwned ? 'PASS REQUIRED' : unlocked ? 'CLAIM' : 'LOCKED'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Selected Milestone Details */}
        <div className="p-4 rounded-2xl bg-[#090f1f]/80 border border-slate-800 flex items-center justify-between">
          <div>
            <div className="text-[10px] font-cyber text-amber-400 uppercase">
              TIER {selectedMilestone.level} MILESTONE DETAILS
            </div>
            <div className="text-sm font-bold text-white mt-0.5">
              Free: {selectedMilestone.free.label} • Premium: {selectedMilestone.premium.label}
            </div>
          </div>
          <Sparkles className="w-5 h-5 text-amber-400" />
        </div>
      </div>
    </div>
  );
};
