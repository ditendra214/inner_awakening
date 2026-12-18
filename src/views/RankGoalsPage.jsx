import React from 'react';
import { ChevronLeft, X, Target, CheckCircle2 } from 'lucide-react';
import { useGame } from '../context/GameContext';
import { navigationManager } from '../services/navigationManager';
import { sound } from '../services/soundEngine';
import { FITNESS_RANKS, getRankByPoints } from '../utils/rankSystem';
import './RankGoalsPage.css';

export const RankGoalsPage = () => {
  const { rankScore } = useGame();
  const points = Number.isFinite(Number(rankScore)) ? Number(rankScore) : 0;
  const activeRank = getRankByPoints(points);
  const ranksAscending = FITNESS_RANKS.slice().reverse();
  const close = () => { sound.playClick(); navigationManager.goBack(); };

  return (
    <main className="rank-goals-page">
      <div className="rank-goals-wallpaper" aria-hidden="true" />
      <header className="rank-goals-topbar">
        <button type="button" className="rank-goals-back" onClick={close}><ChevronLeft size={17} /> RANK</button>
        <button type="button" className="rank-goals-close" aria-label="Return to rank page" onClick={close}><X size={22} /></button>
      </header>
      <section className="rank-goals-content">
        <div className="rank-goals-title">
          <span><Target size={15} /> YOUR PROGRESSION PATH</span>
          <h1>RANK GOALS</h1>
          <p>Ranks are ordered from your first tier to the highest. Earn RP in missions to unlock each one.</p>
          <div className="rank-goals-current-score"><strong>{points.toLocaleString()} RP</strong><span>YOUR CURRENT SCORE · {activeRank.name}</span></div>
        </div>
        <div className="rank-goals-list" aria-label="Ranks from lowest to highest">
          {ranksAscending.map((rank, index) => {
            const reached = points >= rank.minRp;
            const isCurrent = rank.id === activeRank.id;
            return (
              <article key={rank.id} className={`rank-goal-row ${isCurrent ? 'is-current' : ''} ${reached ? 'is-reached' : ''}`} style={{ '--tier-color': rank.color, '--tier-glow': rank.glowColor }}>
                <span className="rank-goal-order">{String(index + 1).padStart(2, '0')}</span>
                <span className="rank-goal-badge"><img src={rank.badge} alt={`${rank.name} badge`} /></span>
                <div className="rank-goal-name"><strong>{rank.name}</strong><small>{rank.title}</small></div>
                <div className="rank-goal-reward"><small>RANK PERK</small><span>{rank.bonusText}</span></div>
                <div className="rank-goal-required"><small>REQUIRED SCORE</small><strong>{rank.minRp.toLocaleString()} <span>RP</span></strong></div>
                <span className="rank-goal-state" title={isCurrent ? 'Current rank' : reached ? 'Reached' : 'Locked'}>
                  {isCurrent ? <><CheckCircle2 size={14} /> YOU</> : reached ? 'REACHED' : 'LOCKED'}
                </span>
              </article>
            );
          })}
        </div>
        <button type="button" className="rank-goals-workout" onClick={() => { sound.playClick(); navigationManager.openPage('missions'); }}>
          START WORKOUT <span>Earn RP in missions</span>
        </button>
      </section>
    </main>
  );
};

export default RankGoalsPage;
