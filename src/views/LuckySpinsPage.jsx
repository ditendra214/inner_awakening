import React, { useState, useEffect } from 'react';
import { ArrowLeft, Sparkles, Clock, Gift, Trophy, Zap } from 'lucide-react';
import { useGame } from '../context/GameContext';
import { navigationManager } from '../services/navigationManager';
import { sound } from '../services/soundEngine';
import { SciFiIcon } from '../components/icons/GameIcons';
import confetti from 'canvas-confetti';

const WHEEL_PRIZES = [
  { id: 'p1', label: '150 FitCoins', coins: 150, rarity: 'COMMON', color: '#1e293b', icon: '🪙' },
  { id: 'p2', label: '25 Crystals', crystals: 25, rarity: 'RARE', color: '#0e3a5c', icon: '💎' },
  { id: 'p3', label: '+200 XP Boost', xp: 200, rarity: 'COMMON', color: '#1e293b', icon: '⚡' },
  { id: 'p4', label: '2 Research Pts', researchPoints: 2, rarity: 'EPIC', color: '#3b1c5a', icon: '🔬' },
  { id: 'p5', label: '350 FitCoins', coins: 350, rarity: 'RARE', color: '#0e3a5c', icon: '🪙' },
  { id: 'p6', label: '60 Crystals', crystals: 60, rarity: 'EPIC', color: '#3b1c5a', icon: '💎' },
  { id: 'p7', label: '+450 XP Surge', xp: 450, rarity: 'RARE', color: '#1e293b', icon: '🔥' },
  { id: 'p8', label: '1,000 Coins + 80💎', coins: 1000, crystals: 80, rarity: 'LEGENDARY', color: '#784804', icon: '👑' }
];

const SPIN_COST_CRYSTALS = 30;
const PITY_THRESHOLD = 10;

export const LuckySpinsPage = () => {
  const {
    fitCoins,
    blueCrystals,
    freeSpinReadyAt,
    pityCounter,
    spinHistory,
    recordSpinResult,
    reduceMotion
  } = useGame();

  const [isSpinning, setIsSpinning] = useState(false);
  const [wheelAngle, setWheelAngle] = useState(0);
  const [wonPrize, setWonPrize] = useState(null);
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  const isFreeAvailable = now >= freeSpinReadyAt;
  const msRemaining = Math.max(0, freeSpinReadyAt - now);
  const hoursLeft = Math.floor(msRemaining / 3600000);
  const minsLeft = Math.floor((msRemaining % 3600000) / 60000);

  const handleSpin = (useFree) => {
    if (isSpinning) return;
    if (useFree && !isFreeAvailable) return;
    if (!useFree && blueCrystals < SPIN_COST_CRYSTALS) return;

    sound.playClick();
    setWonPrize(null);

    // Guarantee legendary on pity threshold
    const targetIdx = pityCounter + 1 >= PITY_THRESHOLD
      ? WHEEL_PRIZES.length - 1
      : Math.floor(Math.random() * WHEEL_PRIZES.length);
    const chosen = WHEEL_PRIZES[targetIdx];

    const segAngle = 360 / WHEEL_PRIZES.length;
    const targetCenter = targetIdx * segAngle + segAngle / 2;
    const extraTurns = reduceMotion ? 360 : 360 * 5;
    const nextAngle = wheelAngle + extraTurns + (360 - targetCenter - (wheelAngle % 360));

    setIsSpinning(true);
    setWheelAngle(nextAngle);

    const spinDuration = reduceMotion ? 600 : 3600;
    setTimeout(() => {
      recordSpinResult(chosen, {
        isFree: useFree,
        costCrystals: useFree ? 0 : SPIN_COST_CRYSTALS
      });
      setIsSpinning(false);
      setWonPrize(chosen);
      sound.playLevelUp();
      if (!reduceMotion) {
        confetti({ particleCount: 70, spread: 70, origin: { y: 0.55 } });
      }
    }, spinDuration);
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
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-purple-600 to-cyan-500 flex items-center justify-center text-white shadow-[0_0_14px_rgba(168,85,247,0.5)]">
              <SciFiIcon name="lucky-spins" size={20} />
            </div>
            <div>
              <h1 className="font-cyber font-black text-base tracking-wider text-white uppercase gold-glow-text">
                LUCKY SPINS
              </h1>
              <p className="text-[10px] text-slate-400 font-mono">
                Daily Free Spin &amp; Pity-Guaranteed Prize Wheel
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

      {/* Main Content */}
      <div className="flex-1 grid grid-cols-12 gap-6 p-6 overflow-y-auto">
        {/* Left/Center: Prize Wheel & Spin Controls */}
        <div className="col-span-12 lg:col-span-7 flex flex-col items-center justify-center bg-[#090f1f]/90 border border-cyan-500/30 rounded-3xl p-6 relative overflow-hidden">
          <div className="mb-3 flex items-center space-x-3 text-xs font-mono">
            <span className="px-3 py-1 rounded-full bg-purple-950/60 border border-purple-400/40 text-purple-200">
              Pity Guarantee: {pityCounter}/{PITY_THRESHOLD}
            </span>
            <span className="px-3 py-1 rounded-full bg-slate-900 border border-slate-700 text-cyan-300 flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5" />
              {isFreeAvailable ? 'Free Daily Spin Ready!' : `Free Spin in ${hoursLeft}h ${minsLeft}m`}
            </span>
          </div>

          {/* Pointer */}
          <div className="w-0 h-0 border-l-[14px] border-r-[14px] border-t-[24px] border-l-transparent border-r-transparent border-t-amber-400 drop-shadow-[0_0_10px_rgba(255,194,26,0.9)] z-20 mb-[-8px]" />

          {/* Wheel */}
          <div className="relative w-72 h-72 sm:w-80 sm:h-80 rounded-full border-4 border-amber-400 shadow-[0_0_35px_rgba(24,186,250,0.35)] overflow-hidden">
            <div
              className="w-full h-full rounded-full relative"
              style={{
                transform: `rotate(${wheelAngle}deg)`,
                transition: isSpinning
                  ? `transform ${reduceMotion ? '0.6s' : '3.6s'} cubic-bezier(0.15, 0.85, 0.25, 1)`
                  : 'none',
                background:
                  'conic-gradient(#1e293b 0deg 45deg, #0e3a5c 45deg 90deg, #1e293b 90deg 135deg, #3b1c5a 135deg 180deg, #0e3a5c 180deg 225deg, #3b1c5a 225deg 270deg, #1e293b 270deg 315deg, #784804 315deg 360deg)'
              }}
            >
              {WHEEL_PRIZES.map((prize, idx) => {
                const angle = idx * 45 + 22.5;
                return (
                  <div
                    key={prize.id}
                    className="absolute inset-0 flex justify-center pt-5"
                    style={{ transform: `rotate(${angle}deg)` }}
                  >
                    <div className="flex flex-col items-center text-center">
                      <span className="text-xl">{prize.icon}</span>
                      <span className="text-[9px] font-cyber font-bold text-white max-w-[64px] leading-tight mt-0.5">
                        {prize.label}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="absolute inset-1/2 -translate-x-1/2 -translate-y-1/2 w-14 h-14 rounded-full bg-[#090e1c] border-2 border-amber-400 flex items-center justify-center font-cyber text-xs font-black text-amber-300 shadow-lg">
              SPIN
            </div>
          </div>

          {/* Action Buttons */}
          <div className="mt-6 flex flex-wrap items-center justify-center gap-4">
            <button
              type="button"
              disabled={!isFreeAvailable || isSpinning}
              onClick={() => handleSpin(true)}
              className={`px-6 py-3 rounded-xl font-cyber text-xs font-black uppercase tracking-wider transition-all min-h-[46px] ${
                isFreeAvailable && !isSpinning
                  ? 'bg-gradient-to-r from-emerald-400 to-cyan-400 text-black shadow-[0_0_20px_rgba(16,185,129,0.5)] hover:scale-105'
                  : 'bg-slate-800 text-slate-500 border border-slate-700 cursor-not-allowed'
              }`}
            >
              {isSpinning ? 'SPINNING…' : isFreeAvailable ? 'FREE DAILY SPIN' : 'FREE SPIN COOLDOWN'}
            </button>

            <button
              type="button"
              disabled={blueCrystals < SPIN_COST_CRYSTALS || isSpinning}
              onClick={() => handleSpin(false)}
              className={`px-6 py-3 rounded-xl font-cyber text-xs font-black uppercase tracking-wider transition-all min-h-[46px] ${
                blueCrystals >= SPIN_COST_CRYSTALS && !isSpinning
                  ? 'bg-gradient-to-r from-amber-500 to-yellow-400 text-black shadow-[0_0_20px_rgba(245,158,11,0.5)] hover:scale-105'
                  : 'bg-slate-800 text-slate-500 border border-slate-700 cursor-not-allowed'
              }`}
            >
              SPIN ({SPIN_COST_CRYSTALS} 💎)
            </button>
          </div>

          {wonPrize && (
            <div className="mt-4 px-5 py-3 rounded-2xl bg-amber-500/15 border border-amber-400 text-center animate-fade-in">
              <div className="text-[10px] font-cyber uppercase tracking-widest text-amber-300">
                REWARD ACQUIRED ({wonPrize.rarity})
              </div>
              <div className="text-lg font-black text-white mt-0.5">
                {wonPrize.icon} {wonPrize.label}
              </div>
            </div>
          )}
        </div>

        {/* Right: Possible Prizes & Recent Wins Ticker */}
        <div className="col-span-12 lg:col-span-5 flex flex-col gap-4">
          <div className="bg-[#090f1f]/90 border border-slate-800 rounded-2xl p-5">
            <h2 className="font-cyber text-xs font-black uppercase tracking-wider text-cyan-300 mb-3 flex items-center gap-2">
              <Gift className="w-4 h-4" />
              <span>POSSIBLE WHEEL PRIZES</span>
            </h2>
            <div className="grid grid-cols-2 gap-2.5">
              {WHEEL_PRIZES.map((prize) => (
                <div
                  key={prize.id}
                  className="p-2.5 rounded-xl bg-slate-900/80 border border-slate-700/70 flex items-center gap-2.5"
                >
                  <span className="text-xl">{prize.icon}</span>
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-white truncate">{prize.label}</div>
                    <div className="text-[10px] font-mono text-amber-400">{prize.rarity}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-[#090f1f]/90 border border-slate-800 rounded-2xl p-5 flex-1">
            <h2 className="font-cyber text-xs font-black uppercase tracking-wider text-amber-300 mb-3 flex items-center gap-2">
              <Trophy className="w-4 h-4" />
              <span>RECENT WINS TICKER</span>
            </h2>
            <div className="space-y-2 max-h-56 overflow-y-auto">
              {spinHistory.map((entry) => (
                <div
                  key={entry.id}
                  className="px-3 py-2 rounded-xl bg-slate-950/80 border border-slate-800 flex items-center justify-between text-xs"
                >
                  <span className="font-bold text-slate-200">{entry.prize}</span>
                  <span className="font-mono text-slate-400 text-[10px]">{entry.time}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
