import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Zap,
  Sparkles,
  Check,
  AlertTriangle,
  Coins,
  Gem,
  ArrowUpCircle,
  Shield,
  Crown,
  Footprints,
  CircleDot,
  Lock,
  X
} from 'lucide-react';

import { useGame } from '../context/GameContext';
import { navigationManager } from '../services/navigationManager';
import { sound } from '../services/soundEngine';
import { INITIAL_ARTIFACT_CORES } from '../data/artifactGearDatabase';
import confetti from 'canvas-confetti';

const SLOT_ICONS = {
  head: Crown,
  body: Shield,
  lower_body: Shield,
  shoes: Footprints,
  rings: CircleDot
};

const getSlotKey = (artifact) => {
  const value = `${artifact.slot || artifact.type || artifact.name || ''}`
    .toLowerCase()
    .replace(/[^a-z]/g, '');

  if (value.includes('head')) return 'head';
  if (value.includes('body') && !value.includes('lower')) return 'body';
  if (value.includes('lower')) return 'lower_body';
  if (value.includes('shoe') || value.includes('boot')) return 'shoes';
  if (value.includes('ring')) return 'rings';

  return 'head';
};

const rarityColor = (rarity = '') => {
  const value = rarity.toLowerCase();

  if (value.includes('mythic') || value.includes('legendary')) {
    return 'text-amber-300 border-amber-400/50';
  }
  if (value.includes('s-rank') || value.includes('epic')) {
    return 'text-purple-300 border-purple-400/50';
  }
  if (value.includes('a-rank') || value.includes('rare')) {
    return 'text-cyan-300 border-cyan-400/40';
  }

  return 'text-slate-300 border-slate-500/40';
};

export const UpgradeArtifactPage = () => {
  const {
    fitCoins,
    setFitCoins,
    blueCrystals,
    setBlueCrystals,
    purchasedArtifacts
  } = useGame();

  const navParams = navigationManager.getParams();

  const initialTarget =
    INITIAL_ARTIFACT_CORES.find(
      item => item.id === navParams?.artifactId
    ) || INITIAL_ARTIFACT_CORES[0];

  const [selectedId, setSelectedId] = useState(initialTarget?.id);
  const [artifact, setArtifact] = useState(initialTarget);
  const [isUpgrading, setIsUpgrading] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [upgradeSuccess, setUpgradeSuccess] = useState(false);

  const upgradeTimerRef = useRef(null);
  const successTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (upgradeTimerRef.current) {
        clearTimeout(upgradeTimerRef.current);
      }
      if (successTimerRef.current) {
        clearTimeout(successTimerRef.current);
      }
    };
  }, []);

  const userCoins = Number(fitCoins ?? 0);
  const userShards = Number(blueCrystals ?? 0);

  const nextLevel = artifact.level + 1;
  const isMaxLevel = artifact.level >= artifact.maxLevel;

  // Original upgrade cost formula retained.
  const coinsCost = artifact.level * 600;
  const shardsCost = artifact.level * 25;

  const previewStat = artifact.statValue + 12;

  const hasEnoughCoins = userCoins >= coinsCost;
  const hasEnoughShards = userShards >= shardsCost;

  const canUpgrade =
    hasEnoughCoins &&
    hasEnoughShards &&
    !isMaxLevel;

  const ownedArtifacts = useMemo(() => {
    const ownedIds = Array.isArray(purchasedArtifacts)
      ? purchasedArtifacts
      : [];

    return INITIAL_ARTIFACT_CORES.filter(
      item => ownedIds.includes(item.id) || item.id === initialTarget?.id
    );
  }, [purchasedArtifacts, initialTarget?.id]);

  const selectArtifact = (item) => {
    if (isUpgrading) return;

    sound.playClick();
    setSelectedId(item.id);
    setArtifact(item);
    setUpgradeSuccess(false);
    setShowConfirmModal(false);
  };

  const handleConfirmUpgrade = () => {
    if (!canUpgrade || isUpgrading) return;

    sound.playLevelUp();
    setIsUpgrading(true);
    setShowConfirmModal(false);
    setUpgradeSuccess(false);

    // Deduct the actual GameContext balances.
    setFitCoins(previous => Math.max(0, previous - coinsCost));
    setBlueCrystals(previous => Math.max(0, previous - shardsCost));

    upgradeTimerRef.current = setTimeout(() => {
      setArtifact(previous => ({
        ...previous,
        level: previous.level + 1,
        statValue: previous.statValue + 12,
        statBonus: `+${previous.statValue + 12} Raw Power Output`
      }));

      setIsUpgrading(false);
      setUpgradeSuccess(true);

      confetti({
        particleCount: 100,
        spread: 80,
        origin: { y: 0.6 },
        colors: ['#fbbf24', '#38bdf8', '#ffffff', '#a78bfa']
      });

      successTimerRef.current = setTimeout(() => {
        setUpgradeSuccess(false);
      }, 3000);
    }, 600);
  };

  const SlotIcon = SLOT_ICONS[getSlotKey(artifact)] || Zap;

  return (
    <div className="relative w-full h-full min-h-0 flex flex-col overflow-hidden bg-[#040711] text-slate-100 select-none">

      {/* AMBIENT BACKGROUND */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-32 left-1/3 w-96 h-96 rounded-full bg-cyan-500/[0.07] blur-[120px]" />
        <div className="absolute bottom-0 right-0 w-96 h-96 rounded-full bg-amber-500/[0.06] blur-[120px]" />

        <div
          className="absolute inset-0 opacity-[0.035]"
          style={{
            backgroundImage:
              'linear-gradient(rgba(56,189,248,0.35) 1px, transparent 1px), linear-gradient(90deg, rgba(56,189,248,0.35) 1px, transparent 1px)',
            backgroundSize: '40px 40px'
          }}
        />
      </div>

      {/* HEADER */}
      <header className="relative z-20 shrink-0 min-h-16 px-4 sm:px-6 py-3 flex items-center justify-between gap-3 border-b border-cyan-400/15 bg-[#070b16]/90 backdrop-blur-xl">

        <div className="flex items-center gap-3 sm:gap-4 min-w-0">
          <button
            onClick={() => {
              sound.playClick();
              navigationManager.goBack();
            }}
            className="flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-900/80 border border-slate-700 hover:border-cyan-400/50 hover:text-cyan-300 text-slate-300 transition-all"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="text-xs font-bold font-cyber">BACK</span>
          </button>

          <div className="w-px h-8 bg-slate-700 hidden sm:block" />

          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 shrink-0 rounded-xl bg-gradient-to-br from-amber-400 to-amber-700 text-black flex items-center justify-center shadow-[0_0_22px_rgba(245,158,11,0.25)]">
              <Zap className="w-5 h-5 fill-current" />
            </div>

            <div className="min-w-0">
              <h1 className="font-cyber font-black text-sm sm:text-base tracking-wider text-white uppercase">
                CORE <span className="text-amber-400">ENHANCEMENT</span>
              </h1>
              <p className="text-[9px] sm:text-[10px] text-slate-500 font-mono tracking-wider">
                ARTIFACT RESONANCE FACILITY
              </p>
            </div>
          </div>
        </div>

        <div className="hidden sm:flex items-center gap-2 text-[10px] font-mono text-emerald-300 px-3 py-2 rounded-full bg-emerald-950/30 border border-emerald-400/20">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
          SYSTEM ONLINE
        </div>
      </header>

      {/* MAIN WORKSHOP */}
      <main className="relative z-10 flex-1 min-h-0 overflow-y-auto p-3 sm:p-5">

        <div className="max-w-[1500px] mx-auto grid grid-cols-12 gap-4 lg:gap-5">

          {/* LEFT PANEL: FITCOINS */}
          <aside className="col-span-12 lg:col-span-2 flex flex-row lg:flex-col gap-3">

            <div className="flex-1 lg:flex-none rounded-2xl border border-amber-400/25 bg-gradient-to-br from-amber-950/40 to-[#0b101e] p-4 shadow-[0_0_25px_rgba(245,158,11,0.05)]">

              <div className="flex items-center gap-2 text-amber-300 mb-3">
                <Coins className="w-5 h-5" />
                <span className="font-cyber text-[10px] font-bold tracking-wider">
                  FITCOINS
                </span>
              </div>

              <div className="text-xl sm:text-2xl font-black text-amber-200 font-mono tabular-nums">
                {userCoins.toLocaleString()}
              </div>

              <div className="text-[9px] text-amber-500/70 font-mono mt-1">
                AVAILABLE BALANCE
              </div>
            </div>

            <div className="hidden lg:block rounded-2xl border border-slate-700/70 bg-[#0a1020]/80 p-4">
              <div className="text-[10px] text-slate-400 font-cyber tracking-wider mb-3">
                EQUIPMENT SLOTS
              </div>

              <div className="space-y-2">
                {['HEAD', 'BODY', 'LOWER BODY', 'SHOES', 'RINGS'].map((slot) => (
                  <div
                    key={slot}
                    className="flex items-center gap-2 px-2 py-2 rounded-lg bg-slate-900/60 border border-slate-800 text-[9px] font-mono text-slate-400"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
                    {slot}
                  </div>
                ))}
              </div>
            </div>

            <div className="hidden lg:block mt-auto rounded-2xl border border-cyan-400/15 bg-cyan-950/10 p-4">
              <Sparkles className="w-5 h-5 text-cyan-300 mb-2" />
              <p className="text-[10px] text-slate-400 leading-relaxed">
                Strengthen your artifact cores to increase their power and unlock higher resonance levels.
              </p>
            </div>
          </aside>

          {/* CENTER: CIRCULAR ENHANCEMENT */}
          <section className="col-span-12 lg:col-span-7 rounded-3xl border border-cyan-400/20 bg-gradient-to-br from-[#0c1729]/95 via-[#091222]/95 to-[#080c19]/95 p-4 sm:p-6 relative overflow-hidden shadow-[0_15px_60px_rgba(0,0,0,0.3)]">

            <div className="absolute top-0 left-1/4 right-1/4 h-px bg-gradient-to-r from-transparent via-cyan-300/70 to-transparent" />

            <div className="flex items-center justify-between mb-5">
              <div>
                <div className="flex items-center gap-2 text-cyan-300 mb-1">
                  <Sparkles className="w-4 h-4" />
                  <span className="text-[10px] font-mono tracking-[0.18em]">
                    ENHANCEMENT CHAMBER
                  </span>
                </div>
                <h2 className="font-cyber font-black text-white text-base sm:text-lg tracking-wider">
                  ARTIFACT RESONANCE
                </h2>
              </div>

              <span className="text-[9px] font-mono text-emerald-300 px-3 py-1.5 rounded-full border border-emerald-400/20 bg-emerald-950/30">
                {isMaxLevel ? 'MAX LEVEL' : 'READY'}
              </span>
            </div>

            {/* SELECTED ARTIFACT */}
            <div className="flex flex-col items-center py-3">

              <div className="text-[10px] text-slate-500 font-mono tracking-[0.2em] mb-4">
                SELECTED CORE // {artifact.rarity || 'ARTIFACT'}
              </div>

              {/* CIRCULAR MACHINE */}
              <div className="relative w-[230px] h-[230px] sm:w-[290px] sm:h-[290px] flex items-center justify-center">

                <div className="absolute inset-0 rounded-full border border-cyan-400/20 shadow-[0_0_35px_rgba(34,211,238,0.08)]" />

                <div className="absolute inset-[12px] rounded-full border border-dashed border-cyan-300/30 animate-[spin_35s_linear_infinite]" />

                <div className="absolute inset-[27px] rounded-full border-[3px] border-slate-700/70 border-t-cyan-400 border-r-amber-400 shadow-[0_0_20px_rgba(34,211,238,0.12)] animate-[spin_12s_linear_infinite]" />

                <div className="absolute inset-[43px] rounded-full border border-amber-400/30" />

                <div className="absolute inset-[55px] rounded-full bg-gradient-to-br from-cyan-500/[0.09] via-[#111a2b] to-amber-500/[0.08] border border-cyan-400/25 shadow-[inset_0_0_35px_rgba(34,211,238,0.1)]" />

                {/* ORBIT MARKERS */}
                {[0, 90, 180, 270].map((angle) => (
                  <div
                    key={angle}
                    className="absolute w-3 h-3 rounded-full bg-amber-300 border-2 border-[#111827] shadow-[0_0_12px_rgba(251,191,36,0.8)]"
                    style={{
                      top: '50%',
                      left: '50%',
                      transform: `rotate(${angle}deg) translateY(-137px) translate(-50%, -50%)`
                    }}
                  />
                ))}

                {/* ARTIFACT CORE */}
                <div className="relative z-10 flex flex-col items-center justify-center text-center">
                  <div className="text-6xl sm:text-7xl mb-2 drop-shadow-[0_0_22px_rgba(251,191,36,0.35)]">
                    {artifact.icon || '⚡'}
                  </div>

                  <div className="font-cyber font-black text-white text-xs sm:text-sm uppercase max-w-[145px] leading-tight">
                    {artifact.name}
                  </div>

                  <div className="mt-2 px-3 py-1 rounded-full bg-amber-500/15 border border-amber-400/40 text-amber-300 text-[10px] font-mono font-bold">
                    LVL {artifact.level}
                  </div>
                </div>

                {isUpgrading && (
                  <div className="absolute inset-0 z-20 rounded-full bg-cyan-400/10 animate-pulse flex items-center justify-center">
                    <div className="absolute inset-0 rounded-full border-4 border-cyan-300/70 animate-ping" />
                  </div>
                )}

              </div>

              <h3 className="mt-5 text-sm sm:text-base font-cyber font-black text-white uppercase tracking-wider text-center">
                {artifact.name}
              </h3>

              <span className={`mt-2 px-3 py-1 rounded-full border text-[9px] font-mono font-bold ${rarityColor(artifact.rarity)}`}>
                {artifact.rarity || 'CORE'}
              </span>

              <p className="text-[10px] text-slate-500 text-center mt-2 max-w-sm">
                {artifact.description || artifact.lore || 'A powerful artifact core ready for enhancement.'}
              </p>
            </div>

            {/* STAT COMPARISON */}
            <div className="mt-5 grid grid-cols-1 sm:grid-cols-[1fr_auto_1fr] items-center gap-3">

              <div className="rounded-2xl border border-slate-700 bg-slate-950/60 p-4">
                <div className="text-[9px] text-slate-500 font-mono tracking-wider mb-2">
                  CURRENT POWER
                </div>
                <div className="text-xs text-slate-300 mb-1">
                  {artifact.primaryStat || 'CORE POWER'}
                </div>
                <div className="text-2xl font-black text-white font-mono">
                  +{artifact.statValue}
                </div>
                <div className="text-[9px] text-slate-500 font-mono mt-1">
                  LEVEL {artifact.level}
                </div>
              </div>

              <div className="flex justify-center">
                <div className="w-9 h-9 rounded-full bg-amber-500/15 border border-amber-400/40 flex items-center justify-center text-amber-300">
                  <ArrowRight className="w-4 h-4" />
                </div>
              </div>

              <div className="rounded-2xl border border-amber-400/35 bg-gradient-to-br from-amber-950/30 to-slate-950/70 p-4">
                <div className="text-[9px] text-amber-400 font-mono tracking-wider mb-2">
                  NEXT RESONANCE
                </div>
                <div className="text-xs text-amber-100 mb-1">
                  {artifact.primaryStat || 'CORE POWER'}
                </div>
                <div className="text-2xl font-black text-emerald-300 font-mono">
                  +{isMaxLevel ? artifact.statValue : previewStat}
                </div>
                <div className="text-[9px] text-amber-500/70 font-mono mt-1">
                  {isMaxLevel ? 'MAX LEVEL' : `LEVEL ${nextLevel}`}
                </div>
              </div>

            </div>

            {/* UPGRADE COSTS */}
            <div className="mt-4 rounded-2xl border border-slate-700/80 bg-[#070d19]/90 p-4">

              <div className="flex items-center justify-between mb-3">
                <span className="text-[10px] font-cyber font-bold text-slate-300 tracking-wider">
                  REQUIRED MATERIALS
                </span>
                <span className="text-[9px] text-slate-500 font-mono">
                  PER UPGRADE
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3">

                <div className={`rounded-xl border p-3 ${
                  hasEnoughCoins
                    ? 'border-amber-400/30 bg-amber-950/20'
                    : 'border-rose-400/40 bg-rose-950/20'
                }`}>
                  <div className="flex items-center gap-2 mb-2">
                    <Coins className="w-4 h-4 text-amber-300" />
                    <span className="text-[9px] text-slate-400 font-mono">
                      FITCOINS
                    </span>
                  </div>
                  <div className="text-sm font-bold text-amber-200 font-mono">
                    {coinsCost.toLocaleString()}
                  </div>
                  <div className={`text-[9px] mt-1 font-mono ${hasEnoughCoins ? 'text-emerald-400' : 'text-rose-400'}`}>
                    {userCoins.toLocaleString()} / {coinsCost.toLocaleString()}
                  </div>
                </div>

                <div className={`rounded-xl border p-3 ${
                  hasEnoughShards
                    ? 'border-cyan-400/30 bg-cyan-950/20'
                    : 'border-rose-400/40 bg-rose-950/20'
                }`}>
                  <div className="flex items-center gap-2 mb-2">
                    <Gem className="w-4 h-4 text-cyan-300" />
                    <span className="text-[9px] text-slate-400 font-mono">
                      BLUE DIAMONDS
                    </span>
                  </div>
                  <div className="text-sm font-bold text-cyan-200 font-mono">
                    {shardsCost.toLocaleString()}
                  </div>
                  <div className={`text-[9px] mt-1 font-mono ${hasEnoughShards ? 'text-emerald-400' : 'text-rose-400'}`}>
                    {userShards.toLocaleString()} / {shardsCost.toLocaleString()}
                  </div>
                </div>

              </div>

              {!canUpgrade && !isMaxLevel && (
                <div className="flex items-start gap-2 mt-3 text-rose-400 text-[10px] font-mono leading-relaxed">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>
                    Insufficient resources. Earn more FitCoins or Blue Diamonds to continue.
                  </span>
                </div>
              )}

              {isMaxLevel && (
                <div className="mt-3 text-center text-amber-300 text-[10px] font-mono">
                  ★ THIS CORE HAS REACHED MAXIMUM RESONANCE.
                </div>
              )}

              <button
                disabled={!canUpgrade || isUpgrading}
                onClick={() => {
                  sound.playClick();
                  setShowConfirmModal(true);
                }}
                className={`mt-4 w-full py-4 rounded-xl flex items-center justify-center gap-2 font-cyber font-black text-xs tracking-[0.16em] transition-all ${
                  canUpgrade && !isUpgrading
                    ? 'bg-gradient-to-r from-amber-500 via-yellow-300 to-amber-500 text-black border border-yellow-200 shadow-[0_0_25px_rgba(245,158,11,0.3)] hover:shadow-[0_0_38px_rgba(245,158,11,0.5)] hover:-translate-y-0.5'
                    : 'bg-slate-800/70 text-slate-500 border border-slate-700 cursor-not-allowed'
                }`}
              >
                <ArrowUpCircle className="w-5 h-5" />
                {isUpgrading ? 'ENHANCING CORE...' : isMaxLevel ? 'MAXIMUM RESONANCE' : 'UPGRADE ARTIFACT'}
              </button>

            </div>
          </section>

          {/* RIGHT PANEL: INVENTORY + BLUE DIAMONDS */}
          <aside className="col-span-12 lg:col-span-3 rounded-3xl border border-cyan-400/20 bg-gradient-to-br from-[#101a2b]/95 to-[#080e1b]/95 p-4 relative overflow-hidden">

            <div className="absolute top-0 left-1/4 right-1/4 h-px bg-gradient-to-r from-transparent via-cyan-400/60 to-transparent" />

            {/* BLUE DIAMONDS BALANCE */}
            <div className="rounded-2xl border border-cyan-400/30 bg-gradient-to-br from-cyan-950/50 to-[#091322] p-4 mb-5 shadow-[0_0_25px_rgba(34,211,238,0.06)]">

              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] text-cyan-300 font-cyber tracking-wider">
                  BLUE DIAMONDS
                </span>
                <Gem className="w-5 h-5 text-cyan-300" />
              </div>

              <div className="text-2xl font-black text-cyan-100 font-mono tabular-nums">
                {userShards.toLocaleString()}
              </div>

              <div className="text-[9px] text-cyan-500/70 font-mono mt-1">
                AVAILABLE CRYSTAL BALANCE
              </div>
            </div>

            {/* INVENTORY */}
            <div className="flex items-center justify-between mb-3">
              <div>
                <div className="text-[10px] text-cyan-300 font-mono tracking-wider mb-1">
                  CORE COLLECTION
                </div>
                <h3 className="font-cyber text-sm font-black text-white">
                  ARTIFACT INVENTORY
                </h3>
              </div>

              <span className="text-[9px] text-slate-500 font-mono">
                {ownedArtifacts.length} ITEMS
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2">

              {ownedArtifacts.map((item) => {
                const active = selectedId === item.id;

                return (
                  <button
                    key={item.id}
                    type="button"
                    disabled={isUpgrading}
                    onClick={() => selectArtifact(item)}
                    className={`relative min-w-0 rounded-xl border p-3 text-center transition-all duration-200 ${
                      active
                        ? 'border-amber-400/70 bg-amber-950/30 shadow-[0_0_18px_rgba(245,158,11,0.12)]'
                        : 'border-slate-700/80 bg-slate-950/50 hover:border-cyan-400/40 hover:bg-cyan-950/20'
                    }`}
                  >
                    {active && (
                      <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-amber-300 shadow-[0_0_8px_rgba(251,191,36,0.9)]" />
                    )}

                    <div className="h-14 flex items-center justify-center text-3xl drop-shadow-[0_0_12px_rgba(34,211,238,0.2)]">
                      {item.icon || '⚡'}
                    </div>

                    <div className="text-[9px] text-white font-bold leading-tight line-clamp-2 min-h-[24px]">
                      {item.name}
                    </div>

                    <div className="mt-2 text-[9px] text-slate-400 font-mono">
                      LVL {item.level}
                    </div>

                    <div className={`mt-1 text-[8px] font-mono uppercase ${rarityColor(item.rarity).split(' ')[0]}`}>
                      {item.rarity || 'CORE'}
                    </div>
                  </button>
                );
              })}

            </div>

            {ownedArtifacts.length === 0 && (
              <div className="py-10 text-center">
                <Lock className="w-8 h-8 text-slate-600 mx-auto mb-2" />
                <p className="text-xs text-slate-500">
                  No artifact cores available.
                </p>
              </div>
            )}

            <div className="mt-5 p-3 rounded-xl bg-slate-950/60 border border-slate-800">
              <div className="flex items-center gap-2 text-amber-300 mb-2">
                <Sparkles className="w-4 h-4" />
                <span className="text-[9px] font-cyber font-bold tracking-wider">
                  SELECTED CORE
                </span>
              </div>

              <p className="text-xs text-white font-bold">
                {artifact.name}
              </p>

              <p className="text-[10px] text-slate-500 mt-1">
                {artifact.primaryStat || 'Core attributes'}: +{artifact.statValue}
              </p>
            </div>

          </aside>
        </div>
      </main>

      {/* CONFIRMATION MODAL */}
      {showConfirmModal && (
        <div className="absolute inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">

          <div className="relative w-full max-w-md rounded-3xl border-2 border-amber-400/70 bg-gradient-to-br from-[#151c2d] to-[#080d18] p-6 text-center shadow-[0_0_55px_rgba(245,158,11,0.2)]">

            <button
              onClick={() => setShowConfirmModal(false)}
              className="absolute top-4 right-4 text-slate-500 hover:text-white"
              aria-label="Close confirmation"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="w-16 h-16 mx-auto rounded-2xl bg-amber-500/15 border border-amber-400/40 flex items-center justify-center mb-4 shadow-[0_0_20px_rgba(245,158,11,0.12)]">
              <Zap className="w-8 h-8 text-amber-300" />
            </div>

            <div className="text-[10px] text-amber-400 font-mono tracking-[0.2em] mb-2">
              SYSTEM AUTHORIZATION
            </div>

            <h3 className="font-cyber font-black text-lg text-white uppercase tracking-wider">
              CONFIRM ENHANCEMENT
            </h3>

            <p className="text-xs text-slate-300 leading-relaxed mt-3">
              Upgrade <strong className="text-amber-300">{artifact.name}</strong> to{' '}
              <strong className="text-emerald-300">Level {nextLevel}</strong>?
            </p>

            <div className="grid grid-cols-2 gap-3 mt-5">

              <div className="rounded-xl border border-amber-400/25 bg-amber-950/20 p-3">
                <Coins className="w-4 h-4 text-amber-300 mx-auto mb-1" />
                <div className="text-xs text-amber-200 font-mono font-bold">
                  {coinsCost.toLocaleString()}
                </div>
                <div className="text-[9px] text-slate-500">FITCOINS</div>
              </div>

              <div className="rounded-xl border border-cyan-400/25 bg-cyan-950/20 p-3">
                <Gem className="w-4 h-4 text-cyan-300 mx-auto mb-1" />
                <div className="text-xs text-cyan-200 font-mono font-bold">
                  {shardsCost}
                </div>
                <div className="text-[9px] text-slate-500">BLUE DIAMONDS</div>
              </div>

            </div>

            <div className="grid grid-cols-2 gap-3 mt-5">

              <button
                onClick={() => {
                  sound.playClick();
                  setShowConfirmModal(false);
                }}
                className="py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-cyber text-xs font-bold tracking-wider border border-slate-600 transition-all"
              >
                CANCEL
              </button>

              <button
                onClick={handleConfirmUpgrade}
                disabled={!canUpgrade}
                className="py-3 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-300 hover:from-amber-400 hover:to-yellow-200 text-black font-cyber text-xs font-black tracking-wider border border-yellow-200 shadow-[0_0_20px_rgba(245,158,11,0.2)] transition-all disabled:opacity-50"
              >
                CONFIRM
              </button>

            </div>
          </div>
        </div>
      )}

      {/* SUCCESS MESSAGE */}
      {upgradeSuccess && (
        <div className="absolute top-20 left-1/2 -translate-x-1/2 z-50 max-w-[90%] px-5 py-3 rounded-full bg-emerald-950/95 border border-emerald-400 text-emerald-300 font-cyber text-[10px] sm:text-xs font-black uppercase tracking-wider shadow-[0_0_30px_rgba(52,211,153,0.4)] flex items-center gap-2 text-center">
          <Check className="w-4 h-4 shrink-0" />
          <span>ENHANCEMENT SUCCESSFUL — CORE POWER INCREASED</span>
        </div>
      )}

    </div>
  );
};
