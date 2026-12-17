import React, { useMemo, useState } from 'react';
import {
  ArrowLeft, Check, ChevronLeft, ChevronRight, CircleHelp, Clock3, Crown,
  Gift, LockKeyhole, MessageSquareText, Sparkles, Star, Target, Trophy, X, Zap
} from 'lucide-react';
import { useGame } from '../context/GameContext';
import { navigationManager } from '../services/navigationManager';
import { sound } from '../services/soundEngine';
import './PassPage.css';

const SEASON_MILESTONES = [
  { level: 1, xpNeeded: 100, free: { label: '100 FitCoins', coins: 100, icon: '◉', tone: 'coin' }, premium: { label: '25 Crystals', crystals: 25, icon: '◆', tone: 'crystal' } },
  { level: 2, xpNeeded: 250, free: { label: '150 XP Boost', xp: 150, icon: 'ϟ', tone: 'xp' }, premium: { label: '250 FitCoins', coins: 250, icon: '◉', tone: 'coin' } },
  { level: 3, xpNeeded: 400, free: { label: '150 FitCoins', coins: 150, icon: '◉', tone: 'coin' }, premium: { label: '45 Crystals', crystals: 45, icon: '◆', tone: 'crystal' } },
  { level: 4, xpNeeded: 600, free: { label: '15 Crystals', crystals: 15, icon: '◆', tone: 'crystal' }, premium: { label: '350 XP Core', xp: 350, icon: 'ϟ', tone: 'xp' } },
  { level: 5, xpNeeded: 850, free: { label: '300 FitCoins', coins: 300, icon: '◉', tone: 'coin' }, premium: { label: 'Monarch Trail', coins: 500, crystals: 60, icon: '♛', tone: 'legendary' } },
  { level: 6, xpNeeded: 1150, free: { label: '25 Crystals', crystals: 25, icon: '◆', tone: 'crystal' }, premium: { label: '750 FitCoins', coins: 750, icon: '◉', tone: 'coin' } },
];
const PREMIUM_PASS_COST = 250;

const getRewardProgress = (passXp, milestones) => {
  const completed = milestones.filter((milestone) => passXp >= milestone.xpNeeded);
  const next = milestones.find((milestone) => passXp < milestone.xpNeeded);
  const previousXp = completed.at(-1)?.xpNeeded ?? 0;
  const percentage = next
    ? Math.max(0, Math.min(100, Math.round(((passXp - previousXp) / (next.xpNeeded - previousXp)) * 100)))
    : 100;
  return { tier: completed.length, next, percentage };
};

export const PassPage = () => {
  const {
    blueCrystals = 0, fitCoins = 0, passXp = 0, premiumPassOwned = false,
    claimedPassLevels = [], claimPassReward, buyPremiumPass,
    dailySteps = 0, stepGoal = 8000, streak = 0,
  } = useGame();

  const [activeTab, setActiveTab] = useState('pass');
  const [selectedLevel, setSelectedLevel] = useState(() => Math.max(1, SEASON_MILESTONES.reduce((level, milestone) => (passXp >= milestone.xpNeeded ? milestone.level : level), 0)));
  const [feedback, setFeedback] = useState('');
  const [helpOpen, setHelpOpen] = useState(false);
  const [rail, setRail] = useState(null);
  const progress = useMemo(() => getRewardProgress(passXp, SEASON_MILESTONES), [passXp]);
  const selectedMilestone = SEASON_MILESTONES.find((item) => item.level === selectedLevel) ?? SEASON_MILESTONES[0];

  const handleClaim = (level, tier, reward) => {
    const claimKey = `${level}_${tier}`;
    if (claimedPassLevels.includes(claimKey)) return;
    if (tier === 'premium' && !premiumPassOwned) {
      setFeedback('Unlock the Premium Pass to claim this reward.');
      return;
    }
    const ok = claimPassReward(claimKey, reward);
    if (ok) setFeedback(`Tier ${level} ${tier} reward claimed: ${reward.label}.`);
  };

  const handleBuyPremium = () => {
    const result = buyPremiumPass(PREMIUM_PASS_COST);
    setFeedback(result.message);
  };

  const openMissions = () => {
    sound.playClick();
    navigationManager.openPage('missions');
  };

  const goals = [
    { title: 'Walk the Night Road', detail: 'Reach your daily step target', value: dailySteps, target: Math.max(1, stepGoal), display: `${dailySteps.toLocaleString()} / ${stepGoal.toLocaleString()} steps`, icon: '⌁', color: 'cyan' },
    { title: 'Hold Your Streak', detail: 'Keep your movement streak alive', value: Math.min(streak, 7), target: 7, display: `${streak} / 7 days`, icon: '✦', color: 'gold' },
    { title: 'Earn Season XP', detail: 'Complete activity to advance the pass', value: passXp, target: SEASON_MILESTONES.at(-1).xpNeeded, display: `${passXp.toLocaleString()} / ${SEASON_MILESTONES.at(-1).xpNeeded.toLocaleString()} XP`, icon: 'ϟ', color: 'violet' },
  ];

  return (
    <main className="season-pass" aria-label="Season of Night pass">
      <div className="season-pass__backdrop" />
      <div className="season-pass__strength-backdrop" aria-hidden="true" />
      <div className="season-pass__grain" />

      <header className="season-header">
        <div className="season-header__utility">
          <button className="season-round-button" aria-label="Back to lobby" title="Back to lobby" onClick={() => { sound.playClick(); navigationManager.goBack(); }}><ArrowLeft /></button>
          <button className="season-round-button" aria-label="Season pass help" title="Help" onClick={() => { sound.playClick(); setHelpOpen(true); }}><CircleHelp /></button>
          <button className="season-round-button" aria-label="Open notifications" title="Notifications" onClick={() => { sound.playClick(); navigationManager.openPage('notifications'); }}><MessageSquareText /></button>
        </div>
        <div className="season-title-lockup">
          <span className="season-title-lockup__rule"><i /></span>
          <div className="season-title-lockup__eyebrow">AWAKENING SEASON • 01</div>
          <h1>Season of Night</h1>
          <span className="season-title-lockup__sub">THE MOONLIT AWAKENING</span>
        </div>
        <div className="season-wallet" aria-label={`${blueCrystals.toLocaleString()} blue crystals`}>
          <span className="season-wallet__gem"><img src="/assets/season-crystal.svg" alt="" /></span>
          <span className="season-wallet__amount">{blueCrystals.toLocaleString()}</span>
          <span className="season-wallet__label">CRYSTALS</span>
        </div>
      </header>

      <nav className="season-tabs" aria-label="Season sections">
        <button className={activeTab === 'pass' ? 'is-active' : ''} onClick={() => { sound.playClick(); setActiveTab('pass'); }}>SEASON PASS</button>
        <button className={activeTab === 'goals' ? 'is-active' : ''} onClick={() => { sound.playClick(); setActiveTab('goals'); }}>SEASON GOALS</button>
      </nav>

      {activeTab === 'pass' ? (
        <section className="season-content" aria-label="Season reward track">
          <aside className="season-hero" aria-label="Season featured champion">
            <img src="/assets/season-strength-warrior.jpg" alt="Armored sci-fi champion surrounded by electric-blue storm energy" />
            <div className="season-hero__veil" />
            <div className="season-hero__copy">
              <span>STRENGTH CHAMPION</span>
              <h2>Stormforged Vanguard</h2>
              <p>Power is earned. Claim your legend.</p>
            </div>
            <div className="season-hero__seal"><Star size={15} fill="currentColor" /> FEATURED REWARD</div>
          </aside>

          <div className="season-main-column">
            <div className="season-overview">
              <div className="season-pass-card">
                <div className="season-card-emblem"><Crown size={27} /></div>
                <div className="season-pass-card__text"><span>MY PASS</span><strong>{premiumPassOwned ? 'Premium Pass' : 'Free Pass'}</strong><small>{premiumPassOwned ? 'ALL REWARD TRACKS UNLOCKED' : 'UPGRADE TO UNLOCK THE GOLD TRACK'}</small></div>
                {!premiumPassOwned && <button className="season-premium-button" onClick={handleBuyPremium}><Crown size={15} /> UNLOCK <b>{PREMIUM_PASS_COST}</b><span>◆</span></button>}
              </div>

              <div className="season-progress-card">
                <div className="season-progress-card__top"><span>SEASON PROGRESS</span><span className="season-tier">TIER <b>{progress.tier}</b><i>/ 6</i></span></div>
                <div className="season-progress-card__xp">{progress.next ? `${Math.max(0, passXp - (SEASON_MILESTONES[progress.tier - 1]?.xpNeeded ?? 0)).toLocaleString()} / ${(progress.next.xpNeeded - (SEASON_MILESTONES[progress.tier - 1]?.xpNeeded ?? 0)).toLocaleString()} XP` : 'MAX TIER REACHED'}</div>
                <div className="season-meter"><div style={{ width: `${progress.percentage}%` }} /></div>
                <small>{passXp.toLocaleString()} TOTAL PASS XP {progress.next ? `• ${progress.next.xpNeeded - passXp} TO NEXT TIER` : '• ALL TIERS COMPLETE'}</small>
              </div>
            </div>

            <div className="season-track-panel">
              <div className="season-track-heading">
                <div><span>REWARD PATH</span><strong>Choose your next claim</strong></div>
                <div className="season-track-controls">
                  <button aria-label="Scroll rewards left" onClick={() => rail?.scrollBy({ left: -300, behavior: 'smooth' })}><ChevronLeft /></button>
                  <button aria-label="Scroll rewards right" onClick={() => rail?.scrollBy({ left: 300, behavior: 'smooth' })}><ChevronRight /></button>
                </div>
              </div>
              <div className="season-track-legend"><span><i className="free-dot" /> FREE TRACK</span><span><i className="premium-dot" /> PREMIUM TRACK</span><span className="season-track-legend__coins"><img src="/assets/season-fitcoin.svg" alt="" /> {fitCoins.toLocaleString()} FITCOINS</span></div>

              <div className="season-reward-track" ref={setRail}>
                {SEASON_MILESTONES.map((milestone) => {
                  const unlocked = passXp >= milestone.xpNeeded;
                  const isSelected = selectedLevel === milestone.level;
                  const freeClaimed = claimedPassLevels.includes(`${milestone.level}_free`);
                  const premiumClaimed = claimedPassLevels.includes(`${milestone.level}_premium`);
                  return (
                    <article key={milestone.level} className={`season-tier-card ${isSelected ? 'is-selected' : ''} ${unlocked ? 'is-unlocked' : ''}`} onClick={() => { sound.playClick(); setSelectedLevel(milestone.level); }}>
                      <button className="season-tier-card__level" aria-label={`Select tier ${milestone.level}`}><span>{milestone.level}</span></button>
                      <div className="season-tier-card__xp">{milestone.xpNeeded.toLocaleString()} XP</div>
                      <RewardTile track="FREE" reward={milestone.free} unlocked={unlocked} claimed={freeClaimed} onClaim={() => handleClaim(milestone.level, 'free', milestone.free)} />
                      <RewardTile track="PREMIUM" reward={milestone.premium} unlocked={unlocked} claimed={premiumClaimed} locked={!premiumPassOwned} onClaim={() => handleClaim(milestone.level, 'premium', milestone.premium)} />
                    </article>
                  );
                })}
              </div>
              <div className="season-selected-line"><Sparkles size={15} /><span>TIER {selectedMilestone.level} REWARDS</span><b>{selectedMilestone.free.label}</b><i>+</i><b>{selectedMilestone.premium.label}</b></div>
              {feedback && <div className="season-feedback" role="status">{feedback}<button aria-label="Dismiss message" onClick={() => setFeedback('')}><X size={14} /></button></div>}
              <footer className="season-track-footer"><span><Clock3 size={14} /> SEASON ENDS IN <b>24 DAYS</b></span><span>Earn pass XP through movement and missions</span></footer>
            </div>
          </div>
        </section>
      ) : (
        <section className="season-goals-view" aria-label="Season goals">
          <div className="season-goals-intro"><div><span>THE MOONLIT TRIALS</span><h2>Season Goals</h2><p>Turn daily movement into progress on your Season Pass.</p></div><div className="season-goals-medal"><Trophy size={32} /><span>SEASON 01</span></div></div>
          <div className="season-goal-grid">
            {goals.map((goal) => {
              const percent = Math.min(100, Math.round((goal.value / goal.target) * 100));
              const complete = percent >= 100;
              return <article className={`season-goal-card tone-${goal.color}`} key={goal.title}>
                <div className="season-goal-card__icon">{goal.icon}</div>
                <div className="season-goal-card__kicker">{complete ? 'TRIAL COMPLETE' : 'ACTIVE TRIAL'}</div>
                <h3>{goal.title}</h3><p>{goal.detail}</p>
                <div className="season-goal-card__progress"><div><span>{goal.display}</span><b>{percent}%</b></div><i><em style={{ width: `${percent}%` }} /></i></div>
                <div className="season-goal-card__reward"><Gift size={17} /><span>PASS XP PROGRESS</span><strong>{complete ? <Check size={16} /> : <Zap size={15} />}</strong></div>
                <button className="season-goal-card__button" onClick={openMissions}>{complete ? 'VIEW MISSIONS' : 'OPEN MISSIONS'} <ChevronRight size={15} /></button>
              </article>;
            })}
          </div>
          <div className="season-goals-note"><Target size={18} /><span>Season XP is earned from verified activity. Your pass progress updates automatically as you move.</span></div>
          {feedback && <div className="season-feedback" role="status">{feedback}<button aria-label="Dismiss message" onClick={() => setFeedback('')}><X size={14} /></button></div>}
        </section>
      )}

      {helpOpen && <div className="season-help-scrim" role="presentation" onClick={() => setHelpOpen(false)}><section className="season-help-dialog" role="dialog" aria-modal="true" aria-labelledby="season-help-title" onClick={(event) => event.stopPropagation()}><button className="season-help-close" aria-label="Close help" onClick={() => setHelpOpen(false)}><X /></button><div className="season-help-icon"><CircleHelp /></div><span>FIELD GUIDE</span><h2 id="season-help-title">How the pass works</h2><p>Earn Season XP through movement and missions. Reaching a tier unlocks its Free reward. Premium rewards need the Premium Pass and the same tier unlock.</p><p>Choose a reward card to inspect it, then claim each unlocked reward once. Premium Pass costs {PREMIUM_PASS_COST} Blue Crystals.</p><button className="season-help-ok" onClick={() => setHelpOpen(false)}>UNDERSTOOD</button></section></div>}
    </main>
  );
};

function RewardTile({ track, reward, unlocked, claimed, locked = false, onClaim }) {
  const rewardArtwork = reward.tone === 'coin'
    ? '/assets/season-fitcoin.svg'
    : reward.tone === 'crystal'
      ? '/assets/season-crystal.svg'
      : null;
  return <div className={`season-reward-tile ${track === 'PREMIUM' ? 'is-premium' : 'is-free'} ${reward.tone}`}>
    <span className="season-reward-tile__track">{track}</span>
    <div className={`season-reward-tile__art art-${reward.tone}`}>{rewardArtwork ? <img src={rewardArtwork} alt="" /> : reward.icon}</div>
    <strong>{reward.label}</strong>
    <button className={`season-claim ${claimed ? 'is-claimed' : ''}`} disabled={claimed || locked || !unlocked} onClick={(event) => { event.stopPropagation(); onClaim(); }}>
      {claimed ? <><Check size={13} /> CLAIMED</> : locked ? <><LockKeyhole size={12} /> PREMIUM</> : unlocked ? 'CLAIM' : <><LockKeyhole size={11} /> LOCKED</>}
    </button>
  </div>;
}
