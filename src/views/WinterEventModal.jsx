import React, { useEffect, useState } from 'react';
import { ArrowLeft, CalendarDays, Check, CheckCircle2, Clock3, Gift, LockKeyhole, Play, Snowflake, Sparkles, Trophy, X, Zap } from 'lucide-react';
import { useGame } from '../context/GameContext';
import { navigationManager } from '../services/navigationManager';
import { sound } from '../services/soundEngine';
import './WinterEventModal.css';

const WINTER_DAYS = [
  { day: 1, bodyPart: 'LEGS', name: 'Bodyweight squats', detector: 'squat', targetReps: 12, hint: 'Sit your hips back, then stand tall.' },
  { day: 2, bodyPart: 'ARMS', name: 'Standing arm curls', detector: 'arm_curl', targetReps: 10, hint: 'Bend your elbows, bring hands to your shoulders, then lower.' },
  { day: 3, bodyPart: 'CORE', name: 'Cross-body knee lifts', detector: 'knee_raise', targetReps: 12, hint: 'Lift one knee at a time and keep your balance.' },
  { day: 4, bodyPart: 'ARMS', name: 'Side arm raises', detector: 'lateral_raise', targetReps: 10, hint: 'Lift both arms out to the sides, then lower.' },
  { day: 5, bodyPart: 'LEGS', name: 'Reverse lunges', detector: 'lunge', targetReps: 8, hint: 'Step one foot back, bend both knees, then stand tall.' },
];

const WINTER_REWARDS = [
  { id: 'vanguard', title: 'Frost Vanguard', kind: 'NEW MALE HUNTER', level: 25, unlockDay: 1, image: '/assets/season-strength-warrior.jpg', xp: 100 },
  { id: 'crystals', title: 'Diamond Cache', kind: 'BLUE CRYSTALS', level: 10, unlockDay: 2, image: '/assets/winter-diamond-bag.svg', crystals: 120 },
  { id: 'aurora', title: 'Aurora Warden', kind: 'NEW FEMALE HUNTER', level: 18, unlockDay: 3, image: '/assets/winter-reward-female.jpg', xp: 100 },
  { id: 'companion', title: 'Snowtrail Companion', kind: 'WINTER PET', level: 5, unlockDay: 4, image: '/assets/winter-pet-husky.jpg', xp: 100 },
];

const EMPTY_PROGRESS = { completedDays: [], claimedRewards: [], bonusClaimed: false };
function readProgress() {
  try { return { ...EMPTY_PROGRESS, ...JSON.parse(localStorage.getItem('ia_winter_event_progress') || '{}') }; }
  catch { return EMPTY_PROGRESS; }
}

export function WinterEventModal({ onClose }) {
  const { addBlueCrystals, addFitCoins, addXP } = useGame();
  const [progress, setProgress] = useState(readProgress);
  const [selectedDay, setSelectedDay] = useState(() => Math.min(5, (Math.max(0, ...readProgress().completedDays) + 1)));
  const [notice, setNotice] = useState('');
  const day = WINTER_DAYS[selectedDay - 1];
  const lastDoneDay = Math.max(0, ...progress.completedDays);

  const saveProgress = (next) => {
    setProgress(next);
    localStorage.setItem('ia_winter_event_progress', JSON.stringify(next));
  };

  useEffect(() => {
    const stored = sessionStorage.getItem('ia_winter_event_result');
    if (!stored) return;
    sessionStorage.removeItem('ia_winter_event_result');
    try {
      const result = JSON.parse(stored);
      if (result.eventId !== 'winter_frostbound') return;
      setSelectedDay(result.day);
      if (result.completedReps >= result.targetReps) {
        const current = readProgress();
        const next = { ...current, completedDays: [...new Set([...current.completedDays, result.day])].sort((a, b) => a - b) };
        localStorage.setItem('ia_winter_event_progress', JSON.stringify(next));
        setProgress(next);
        setNotice(`Day ${result.day} complete — claim your winter gift.`);
      } else {
        setNotice(`Day ${result.day}: ${result.completedReps} of ${result.targetReps} reps. Try again when ready.`);
      }
    } catch { setNotice('Your workout ended. Choose a winter challenge day to continue.'); }
  }, []);

  const startWorkout = () => {
    sound.playClick();
    navigationManager.openPage('workout-live', {
      task: day.bodyPart,
      exercise: {
        id: `winter_day_${day.day}_${day.detector}`,
        name: day.name,
        bodyPart: day.bodyPart,
        detector: day.detector,
        targetReps: day.targetReps,
        detail: day.hint,
        eventId: 'winter_frostbound',
        eventDay: day.day,
      },
    });
  };

  const claimReward = (reward) => {
    if (!progress.completedDays.includes(reward.unlockDay) || progress.claimedRewards.includes(reward.id)) return;
    if (reward.crystals) addBlueCrystals(reward.crystals);
    if (reward.xp) addXP(reward.xp);
    const next = { ...progress, claimedRewards: [...progress.claimedRewards, reward.id] };
    saveProgress(next);
    setNotice(`${reward.title} added to your Winter collection.`);
    sound.playLevelUp();
  };

  const claimBonus = () => {
    if (progress.completedDays.length < 5 || progress.bonusClaimed) return;
    addFitCoins(150);
    addXP(150);
    const next = { ...progress, bonusClaimed: true };
    saveProgress(next);
    setNotice('Five-day bonus collected: 150 FitCoins and 150 XP.');
    sound.playLevelUp();
  };

  return (
    <div className="frost-event-overlay" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <section className="frost-event-panel" role="dialog" aria-modal="true" aria-labelledby="frost-event-title">
        <div className="frost-event-backdrop" aria-hidden="true" />
        <header className="frost-event-header">
          <button type="button" className="frost-event-back" onClick={onClose}><ArrowLeft size={17} /> LOBBY</button>
          <div className="frost-event-heading"><span><Snowflake size={14} /> LIMITED WINTER EVENT · FIVE WORKOUT DAYS</span><h2 id="frost-event-title">FROSTBOUND <em>TRIAL</em></h2><p>Complete one camera-counted workout each day to collect the winter gifts.</p></div>
          <div className="frost-event-window"><Clock3 size={17} /><div><b>5-DAY EVENT</b><small>{progress.completedDays.length}/5 sessions complete</small></div></div>
          <button type="button" className="frost-event-close" onClick={onClose} aria-label="Close event"><X size={19} /></button>
        </header>

        <nav className="frost-event-seasons" aria-label="Seasonal events">
          <span className="is-live"><Snowflake size={14} /> WINTER · LIVE</span>
          <span><Sparkles size={13} /> DIWALI · COMING SOON</span>
          <span><Zap size={13} /> ANIME COLLAB · COMING SOON</span>
        </nav>

        {notice && <div className="frost-event-notice" role="status"><Check size={15} /> {notice}<button type="button" onClick={() => setNotice('')} aria-label="Dismiss">×</button></div>}

        <div className="frost-event-content">
          <section className="frost-challenge-column" aria-label="Five-day workout challenge">
            <div className="frost-challenge-intro"><span>THE WINTER TRAINING PATH</span><h3>Five days.<br /><b>Four winter gifts.</b></h3><p>Pick the next open day, start its exercise, and follow the on-screen camera guide.</p></div>
            <div className="frost-day-selector" aria-label="Choose a challenge day">
              {WINTER_DAYS.map((item) => {
                const complete = progress.completedDays.includes(item.day);
                const locked = item.day > lastDoneDay + 1;
                return <button type="button" key={item.day} disabled={locked} className={`${selectedDay === item.day ? 'is-selected' : ''} ${complete ? 'is-complete' : ''}`} onClick={() => setSelectedDay(item.day)} aria-label={`Day ${item.day}: ${item.bodyPart}${complete ? ', complete' : locked ? ', locked' : ''}`}>
                  {complete ? <CheckCircle2 size={16} /> : locked ? <LockKeyhole size={14} /> : <span>0{item.day}</span>}
                  <small>DAY {item.day}</small>
                </button>;
              })}
            </div>
            <article className="frost-active-workout">
              <div className="frost-workout-kicker"><CalendarDays size={14} /> DAY 0{day.day} · {day.bodyPart} TARGET</div>
              <h4>{day.name}</h4><p>{day.hint}</p>
              <div className="frost-workout-target"><span><Trophy size={15} /> TARGET</span><b>{day.targetReps} controlled reps</b></div>
              <button type="button" className="frost-start-workout" onClick={startWorkout}><Play size={16} fill="currentColor" /> {progress.completedDays.includes(day.day) ? 'REPLAY WORKOUT' : `START DAY ${day.day} WORKOUT`}</button>
              <small className="frost-camera-note">Camera starts after you press Start Workout. It turns off when the target is reached or you leave.</small>
            </article>
          </section>

          <section className="frost-rewards-column" aria-label="Winter event gifts">
            <div className="frost-rewards-title"><div><span>FROSTBOUND COLLECTION</span><h3>WINTER GIFTS</h3></div><span>{progress.claimedRewards.length}/4 COLLECTED</span></div>
            <div className="frost-gift-grid">
              {WINTER_REWARDS.map((reward) => {
                const complete = progress.completedDays.includes(reward.unlockDay);
                const claimed = progress.claimedRewards.includes(reward.id);
                return <article className={`frost-gift-card ${claimed ? 'is-claimed' : ''}`} key={reward.id}>
                  <div className="frost-gift-art"><img src={reward.image} alt={`${reward.title} reward`} /><span className="frost-gift-level">Lv. {reward.level}</span>{claimed && <span className="frost-gift-check"><Check size={14} /> COLLECTED</span>}</div>
                  <div className="frost-gift-info"><span>{reward.kind} · DAY {reward.unlockDay}</span><h4>{reward.title}</h4><button type="button" disabled={!complete || claimed} onClick={() => claimReward(reward)}>{claimed ? 'COLLECTED' : complete ? <><Gift size={13} /> CLAIM GIFT</> : <><LockKeyhole size={12} /> COMPLETE DAY {reward.unlockDay}</>}</button></div>
                </article>;
              })}
            </div>
            <div className={`frost-final-bonus ${progress.bonusClaimed ? 'is-claimed' : ''}`}><div><Trophy size={19} /><span><b>5-DAY FINISH BONUS</b><small>Complete all five workouts</small></span></div><button type="button" disabled={progress.completedDays.length < 5 || progress.bonusClaimed} onClick={claimBonus}>{progress.bonusClaimed ? 'COLLECTED' : progress.completedDays.length >= 5 ? '+150 FITCOINS' : `${progress.completedDays.length}/5 DAYS`}</button></div>
          </section>
        </div>

        <footer className="frost-event-footer"><div className="frost-progress-copy"><span>WINTER EVENT PROGRESS</span><b>{progress.completedDays.length} / 5 WORKOUT DAYS</b></div><div className="frost-progress-track" role="progressbar" aria-valuemin={0} aria-valuemax={5} aria-valuenow={progress.completedDays.length}><i style={{ width: `${progress.completedDays.length * 20}%` }} /></div><span className="frost-event-footer-tag">MOVE · COLLECT · REPEAT</span></footer>
      </section>
    </div>
  );
}
