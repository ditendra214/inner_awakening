import React, { useState } from 'react';
import { Crown, Flame, Dumbbell, ChevronRight, X, CheckCircle2 } from 'lucide-react';
import { useGame } from '../context/GameContext';
import { CharacterViewer3D } from '../components/CharacterViewer3D';
import { WorkoutModal } from '../components/WorkoutModal';
import { navigationManager } from '../services/navigationManager';
import { sound } from '../services/soundEngine';
import './RankView.css';
import { 
  FITNESS_RANKS, getRankByPoints, getNextRank, calculateRankProgress
} from '../utils/rankSystem';
import confetti from 'canvas-confetti';

export const RankView = () => {
  const { 
    rankScore, 
    playerEquipment,
    selectedLobbyCharacter,
    streak,
    reduceMotion,
    displayRankInLobby,
    setDisplayRankInLobby
  } = useGame();

  const [workoutModalOpen, setWorkoutModalOpen] = useState(false);
  const [rankUpCelebration, setRankUpCelebration] = useState(false);
  const [promotedModal, setPromotedModal] = useState(null);

  // Current Rank Calculations from dynamic RP
  const currentPoints = Number.isFinite(Number(rankScore)) ? Number(rankScore) : 0;
  const currentRank = getRankByPoints(currentPoints);
  const nextRank = getNextRank(currentRank.id);
  const progressPercent = calculateRankProgress(currentPoints, currentRank);
  const pointsToNext = nextRank ? Math.max(0, nextRank.minRp - currentPoints) : 0;

  // Streak, Workouts, Calories statistics
  const fitnessStats = {
    streak: streak ?? 0,
    workouts: 178,
    calories: 52340
  };

  const handleOpenWorkout = () => {
    sound.playClick();
    setWorkoutModalOpen(true);
  };

  const handleRankUpEvent = ({ oldRank, newRank }) => {
    setRankUpCelebration(true);
    setPromotedModal({ oldRank, newRank });
    setTimeout(() => setRankUpCelebration(false), 5000);
  };

  return (
    <div className={`rank-view-shell w-full h-full flex flex-col bg-[#03060f] text-slate-100 select-none overflow-hidden relative font-sans ${reduceMotion ? 'rank-reduce-motion' : ''}`}>
      
      {/* 0. ATMOSPHERIC DEEP NEON GAME LIGHTING IN BACKGROUND */}
      <div className="absolute inset-0 bg-radial-gradient pointer-events-none opacity-60" />
      <div className="absolute -top-40 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-amber-500/10 blur-[150px] pointer-events-none rounded-full" />
      <div className="absolute bottom-0 right-10 w-[600px] h-[350px] bg-blue-600/10 blur-[140px] pointer-events-none rounded-full" />

      <header className="rank-close-bar" aria-label="Rank screen controls">
        <button
          type="button"
          className="rank-close-button"
          aria-label="Close rank screen and return to lobby"
          title="Return to lobby"
          onClick={() => { sound.playClick(); navigationManager.returnToLobby(); }}
        >
          <X size={24} strokeWidth={2.2} />
        </button>
      </header>

      {/* ========================================================================= */}
      {/* Rank arena: selected lobby athlete, progression, and session action */}
      {/* ========================================================================= */}
      <div className="rank-view-stage flex-1 grid grid-cols-12 gap-0 overflow-hidden relative">
        <div className="rank-view-wallpaper" aria-hidden="true" />
        
        {/* ----------------------------------------------------------------------- */}
        {/* CENTER COLUMN: OPEN 3D CHARACTER VIEWPORT (NO BOX, PBR LIGHTING) */}
        {/* ----------------------------------------------------------------------- */}
        <div className="rank-character-stage col-span-12 md:col-span-8 lg:col-span-8 relative flex items-center justify-center min-h-[420px] md:min-h-0 overflow-visible z-10">
          
          {/* Subtle atmospheric ambient glow ring behind character */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

          <div className="rank-character-halo" aria-hidden="true" />
          <div className="rank-character-caption" aria-hidden="true">
            <Crown size={14} /> <span>YOUR RANKED ATHLETE</span>
          </div>

          {/* Reuses the lobby-selected model and equipment, with lobby-only selectors hidden. */}
          <div className="rank-character-renderer w-full h-full flex items-center justify-center">
            <CharacterViewer3D 
              className="w-full h-full"
              selectedModelProp={selectedLobbyCharacter || 'ch02'}
              celebrateRankUp={rankUpCelebration}
              equippedOverride={playerEquipment}
              showTopBar={false}
              showBottomBar={false}
              compact={true}
              futuristicLobby={true}
              showFuturisticEnvironment={false}
              showGroundPedestal={false}
              modelHeight={2.15}
              cameraDistance={4.15}
              cameraHeight={0.05}
              reduceMotion={reduceMotion}
            />
          </div>
        </div>

        {/* ----------------------------------------------------------------------- */}
        {/* RIGHT COLUMN: RANK DASHBOARD & PROGRESSION LADDER (Matches Reference Layout) */}
        {/* ----------------------------------------------------------------------- */}
        <div className="rank-dashboard col-span-12 md:col-span-4 lg:col-span-4 p-4 md:p-5 flex flex-col justify-center z-20 overflow-y-auto space-y-3">
          
          {/* 1. RANK CREST & DETAILS CARD */}
          <div className="rank-current-card p-4 rounded-2xl bg-gradient-to-b from-slate-900/80 via-[#0a0e1c]/90 to-slate-950/95 border border-amber-500/30 flex flex-col items-center justify-center relative overflow-hidden shadow-[0_0_30px_rgba(245,158,11,0.15)]" style={{ '--rank-accent': currentRank.color, '--rank-glow': currentRank.glowColor }}>
            
            <div className="rank-card-glow" aria-hidden="true" />

            {/* Rank Badge Header */}
            <div className="text-[10px] font-cyber text-amber-400 font-bold tracking-widest uppercase mb-1">
              CURRENT RANK
            </div>

            {/* Official 3D Emblem with Floating Glow Animation */}
            <div className="rank-current-badge relative w-32 h-32 md:w-36 md:h-36 flex items-center justify-center my-1 transition-transform hover:scale-105 duration-300">
              <img 
                src={currentRank.badge} 
                alt={currentRank.name}
                className="w-full h-full object-contain filter drop-shadow-[0_0_20px_var(--rank-glow)]"
              />
            </div>

            {/* Rank Name Glowing Title */}
            <div className="font-cyber font-black text-2xl tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-yellow-400 to-amber-500 uppercase">
              {currentRank.name}
            </div>
            <div className="text-[10px] font-mono text-slate-400 mt-0.5">
              {currentRank.title}
            </div>

            {/* Animated Rank Points Counter & Progress Bar */}
            <div className="w-full mt-3 px-2">
              <div className="flex justify-between items-center text-xs mb-1 font-mono">
                <span className="text-amber-400 font-bold flex items-center space-x-1">
                  <Flame className="w-3.5 h-3.5 text-amber-500 inline fill-amber-500" />
                  <span>RANK POINTS</span>
                </span>
                <span className="text-slate-200 font-bold">
                  {currentPoints.toLocaleString()} / {currentRank.maxRp.toLocaleString()} RP
                </span>
              </div>

              {/* Progress Bar */}
              <div className="w-full h-3 bg-slate-800/80 rounded-full overflow-hidden p-0.5 border border-slate-700/60">
                <div 
                  className="h-full rounded-full bg-gradient-to-r from-yellow-500 via-amber-400 to-yellow-300 transition-all duration-700 shadow-[0_0_12px_rgba(245,158,11,0.8)]"
                  style={{ width: `${Math.min(100, Math.max(0, progressPercent))}%` }}
                />
              </div>

              {/* Next Rank Info */}
              <div className="flex justify-between items-center text-[10px] font-mono text-slate-400 mt-1">
                <span>Progress: {progressPercent}%</span>
                {nextRank ? (
                  <span>{pointsToNext} RP to {nextRank.name}</span>
                ) : currentPoints < currentRank.maxRp ? (
                  <span>{currentRank.maxRp - currentPoints} RP TO RANK CAP</span>
                ) : (
                  <span className="text-amber-400 font-bold">MAX RANK SCORE REACHED</span>
                )}
              </div>
            </div>

            <label className="rank-display-toggle">
              <input
                type="checkbox"
                checked={Boolean(displayRankInLobby)}
                onChange={(event) => { sound.playClick(); setDisplayRankInLobby(event.target.checked); }}
              />
              <span className="rank-toggle-check"><CheckCircle2 size={16} /></span>
              <span>Display rank in lobby</span>
            </label>

            {/* 3 Quick Fitness Statistic Cards */}
            <div className="w-full grid grid-cols-3 gap-2 mt-4 pt-3 border-t border-slate-800/80">
              <div className="bg-slate-950/60 p-2 rounded-xl border border-slate-800/80 text-center">
                <div className="text-[9px] text-slate-400 uppercase tracking-wider flex items-center justify-center space-x-1">
                  <Flame className="w-3 h-3 text-red-500 fill-red-500" />
                  <span>STREAK</span>
                </div>
                <div className="text-sm font-black text-white font-mono mt-0.5">
                  {fitnessStats.streak} DAYS
                </div>
              </div>

              <div className="bg-slate-950/60 p-2 rounded-xl border border-slate-800/80 text-center">
                <div className="text-[9px] text-slate-400 uppercase tracking-wider flex items-center justify-center space-x-1">
                  <Dumbbell className="w-3 h-3 text-blue-400" />
                  <span>WORKOUTS</span>
                </div>
                <div className="text-sm font-black text-white font-mono mt-0.5">
                  {fitnessStats.workouts}
                </div>
              </div>

              <div className="bg-slate-950/60 p-2 rounded-xl border border-slate-800/80 text-center">
                <div className="text-[9px] text-slate-400 uppercase tracking-wider flex items-center justify-center space-x-1">
                  <Flame className="w-3 h-3 text-amber-500 fill-amber-500" />
                  <span>CALORIES</span>
                </div>
                <div className="text-sm font-black text-white font-mono mt-0.5">
                  {fitnessStats.calories.toLocaleString()}
                </div>
              </div>
            </div>
          </div>

          {/* Compact progression strip keeps every tier visible at a glance. */}
          <div className="rank-progression-panel p-3 rounded-xl bg-slate-900/50 border border-slate-800 text-center">
            <div className="text-[10px] font-cyber text-slate-300 uppercase tracking-wider mb-2">
              RANK LADDER
            </div>
            <div className="flex items-center justify-between overflow-x-auto py-1 px-1">
              {FITNESS_RANKS.slice().reverse().map((r, idx, arr) => {
                const isActive = r.id === currentRank.id;
                return (
                  <React.Fragment key={r.id}>
                    <div className="flex flex-col items-center flex-shrink-0" title={`${r.name} (${r.minRp}+ RP)`}>
                      <div className={`w-7 h-7 rounded-lg p-0.5 flex items-center justify-center transition-all ${
                        isActive 
                          ? 'ring-2 ring-amber-400 scale-110 bg-amber-500/30 shadow-[0_0_10px_rgba(245,158,11,0.6)]' 
                          : 'opacity-50 hover:opacity-80'
                      }`}>
                        <img src={r.badge} alt={r.name} className="w-full h-full object-contain" />
                      </div>
                      <span className={`text-[9px] font-mono mt-0.5 font-black ${isActive ? 'text-amber-400' : 'text-slate-500'}`}>
                        {r.id}
                      </span>
                    </div>
                    {idx < arr.length - 1 && (
                      <span className="text-slate-600 text-xs mx-0.5">→</span>
                    )}
                  </React.Fragment>
                );
              })}
            </div>
          </div>

          <div className="rank-promotion-banner" aria-live="polite">
            <div className="rank-promotion-icon"><Flame size={17} /></div>
            <div className="rank-promotion-copy">
              <span>{nextRank ? 'NEXT PROMOTION' : 'MONARCH STATUS'}</span>
              <strong>{nextRank ? `${pointsToNext.toLocaleString()} RP TO ${nextRank.name}` : 'YOU ARE AT THE TOP TIER'}</strong>
              <small>{nextRank ? nextRank.bonusText : currentRank.bonusText}</small>
            </div>
          </div>

          {/* Primary action: start a workout to earn rank points. */}
          <button
            onClick={handleOpenWorkout}
            className="rank-workout-cta w-full py-3.5 rounded-xl bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-500 hover:from-amber-400 hover:to-yellow-300 text-black font-cyber font-black text-xs md:text-sm tracking-widest uppercase shadow-[0_0_30px_rgba(245,158,11,0.6)] border border-yellow-300 transition-all duration-200 transform hover:-translate-y-0.5 active:translate-y-0 flex items-center justify-center space-x-2"
          >
            <Dumbbell className="w-4 h-4 text-black" />
            <span>START WORKOUT</span>
            <ChevronRight className="w-4 h-4 text-black" />
          </button>
        </div>
      </div>

      {/* Workout and rank-up feedback */}
      <WorkoutModal 
        isOpen={workoutModalOpen} 
        onClose={() => setWorkoutModalOpen(false)}
        onRankUpCelebration={handleRankUpEvent}
      />

      {/* RANK UP FANFARE MODAL */}
      {promotedModal && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 animate-scale-up">
          <div className="w-full max-w-md p-8 rounded-3xl bg-gradient-to-b from-[#181104] via-[#0d0901] to-black border-2 border-amber-400 shadow-[0_0_60px_rgba(245,158,11,0.5)] text-center space-y-4">
            <div className="w-24 h-24 mx-auto my-2 filter drop-shadow-[0_0_25px_rgba(255,215,0,0.8)]">
              <img src={promotedModal.newRank.badge} alt="Promoted" className="w-full h-full object-contain animate-bounce" />
            </div>
            <div className="text-amber-400 font-cyber font-black text-xs tracking-widest uppercase">
              RANK PROMOTION ATTAINED!
            </div>
            <h2 className="font-cyber font-black text-2xl text-white uppercase gold-glow-text">
              {promotedModal.newRank.name}
            </h2>
            <p className="text-xs text-slate-300 font-mono">
              Congratulations! Your consistent training has elevated your hunter tier to {promotedModal.newRank.title}.
            </p>
            <button
              onClick={() => {
                sound.playClick();
                setPromotedModal(null);
              }}
              className="mt-4 px-8 py-3 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-400 text-black font-cyber text-xs font-black uppercase tracking-wider shadow-lg border border-yellow-300"
            >
              ACCEPT HONOR & CONTINUE
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
