import React, { useEffect, useMemo, useState } from 'react';
import { Activity, ArrowLeft, Check, ChevronRight, Clock3, Dumbbell, Gift, Sparkles, Target, Trophy, Zap } from 'lucide-react';
import { useGame } from '../context/GameContext';
import { navigationManager } from '../services/navigationManager';
import { sound } from '../services/soundEngine';
import './MissionPage.css';

const WEEKLY_TARGETS = [
  ['LEGS', 'CORE'],
  ['HANDS', 'ARMS'],
  ['LEGS', 'HANDS'],
  ['CORE', 'ARMS'],
  ['ARMS', 'LEGS'],
  ['HANDS', 'CORE'],
  ['CORE', 'LEGS'],
];

const DAILY_WORKOUTS = {
  LEGS: [
    { id: 'squat', name: 'Bodyweight squats', detector: 'squat', targetReps: 10, detail: 'Sit your hips back, then stand tall.', level: 'Beginner' },
    { id: 'knee_raise', name: 'Standing knee raises', detector: 'knee_raise', targetReps: 10, detail: 'Lift each knee toward your waist, alternating sides.', level: 'Beginner' },
    { id: 'reverse_lunge', name: 'Reverse lunges', detector: 'lunge', targetReps: 8, detail: 'Step one foot back, bend both knees, then stand and switch sides.', level: 'Easy' },
  ],
  ARMS: [
    { id: 'arm_curl', name: 'Standing arm curls', detector: 'arm_curl', targetReps: 10, detail: 'Bend your elbows and bring your hands toward your shoulders.', level: 'Beginner' },
    { id: 'overhead_press', name: 'Overhead reaches', detector: 'overhead_press', targetReps: 10, detail: 'Raise both hands above your shoulders, then lower.', level: 'Beginner' },
    { id: 'lateral_raise', name: 'Side arm raises', detector: 'lateral_raise', targetReps: 10, detail: 'Lift both arms out to the sides, then return them down.', level: 'Easy' },
  ],
  HANDS: [
    { id: 'hand_curl', name: 'Hand-to-shoulder raises', detector: 'arm_curl', targetReps: 10, detail: 'Bend your arms and bring your hands to your shoulders, then lower.', level: 'Beginner' },
    { id: 'hand_reach', name: 'Overhead hand reaches', detector: 'overhead_press', targetReps: 10, detail: 'Raise both hands over your head, then lower them slowly.', level: 'Beginner' },
    { id: 'hand_side_raise', name: 'Side hand raises', detector: 'lateral_raise', targetReps: 10, detail: 'Lift your hands out to the sides, then bring them back down.', level: 'Easy' },
  ],
  CORE: [
    { id: 'standing_twist', name: 'Standing torso turns', detector: 'standing_twist', targetReps: 10, detail: 'Turn your shoulders gently from side to side.', level: 'Beginner' },
    { id: 'knee_raise', name: 'Cross-body knee lifts', detector: 'knee_raise', targetReps: 10, detail: 'Lift one knee at a time while keeping your balance.', level: 'Beginner' },
    { id: 'side_reach', name: 'Overhead reaches', detector: 'overhead_press', targetReps: 10, detail: 'Reach both hands overhead, then lower and repeat.', level: 'Easy' },
  ],
};

const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export const PlayView = () => {
  const { missions = [], completeMission, generateAIMission } = useGame();
  const today = new Date();
  const targets = WEEKLY_TARGETS[today.getDay()];
  const dayLabel = DAY_NAMES[today.getDay()];
  const [activeTab, setActiveTab] = useState('today');
  const [completedExercises, setCompletedExercises] = useState([]);
  const [resultMessage, setResultMessage] = useState('');

  useEffect(() => {
    const result = sessionStorage.getItem('ia_last_exercise_result');
    if (!result) return;
    sessionStorage.removeItem('ia_last_exercise_result');
    try {
      const completed = JSON.parse(result);
      setCompletedExercises((previous) => previous.includes(completed.id) ? previous : [...previous, completed.id]);
      setResultMessage(`${completed.name}: ${completed.completedReps} of ${completed.targetReps} reps. Your camera is off.`);
      setActiveTab('rewards');
      requestAnimationFrame(() => requestAnimationFrame(() => document.getElementById('mission-rewards')?.scrollIntoView({ behavior: 'smooth', block: 'start' })));
    } catch {
      setResultMessage('Your workout ended. Review today’s rewards below.');
    }
  }, []);

  const startExercise = (exercise) => {
    sound.playClick();
    navigationManager.openPage('workout-live', { task: exercise.bodyPart, exercise });
  };

  const activeMissions = missions.filter((mission) => !mission.completed);
  const collectedMissions = missions.filter((mission) => mission.completed);

  return (
    <main className="mission-screen" aria-label="Daily workout plan and rewards">
      <div className="mission-screen__backdrop" aria-hidden="true" />
      <div className="mission-shell">
        <header className="mission-header">
          <button type="button" className="mission-back-button" onClick={() => { sound.playClick(); navigationManager.goBack(); }} aria-label="Back to lobby"><ArrowLeft size={19} /><span>BACK</span></button>
          <div className="mission-header__title">
            <div className="mission-header__eyebrow"><span /> DAILY TRAINING PLAN · {dayLabel.toUpperCase()}</div>
            <h1>MISSIONS</h1>
            <p>Today’s plan focuses on <strong>{targets[0]}</strong> and <strong>{targets[1]}</strong>. Choose one exercise at a time.</p>
          </div>
          <button onClick={() => { sound.playClick(); generateAIMission(); }} className="mission-generate-button"><Sparkles size={17} /><span>NEW DAILY TASK</span></button>
        </header>

        <nav className="mission-tabs" aria-label="Mission sections">
          <button className={activeTab === 'today' ? 'is-active' : ''} onClick={() => { sound.playClick(); setActiveTab('today'); }}><Dumbbell size={15} /> TODAY’S WORKOUT</button>
          <button className={activeTab === 'rewards' ? 'is-active' : ''} onClick={() => { sound.playClick(); setActiveTab('rewards'); }}><Gift size={15} /> REWARDS</button>
        </nav>

        {resultMessage && <div className="mission-result-toast" role="status"><Check size={16} />{resultMessage}<button onClick={() => setResultMessage('')} aria-label="Dismiss result">×</button></div>}

        {activeTab === 'today' ? (
          <>
            <section className="mission-focus-banner" aria-label="Today's targeted body parts">
              <div className="mission-focus-banner__icon"><Target size={24} /></div>
              <div><span>TWO BODY PARTS FOR TODAY</span><strong>{targets[0]} <i>+</i> {targets[1]}</strong><small>Choose from three exercises for each part. The camera opens only after you start an exercise.</small></div>
              <div className="mission-focus-banner__day"><Clock3 size={15} /><b>{dayLabel}</b><small>6 exercises</small></div>
            </section>

            <div className="mission-part-grid">
              {targets.map((part, partIndex) => (
                <section className={`mission-part-panel mission-part-${part.toLowerCase()}`} key={part}>
                  <header className="mission-part-heading"><div className="mission-part-number">0{partIndex + 1}</div><div><span>TODAY’S TARGET</span><h2>{part}</h2></div><span className="mission-part-count">3 EXERCISES</span></header>
                  <div className="mission-exercise-list">
                    {DAILY_WORKOUTS[part].map((exercise, index) => {
                      const exerciseKey = `${part.toLowerCase()}_${exercise.id}`;
                      const complete = completedExercises.includes(exerciseKey);
                      return <article className={`mission-exercise-card ${complete ? 'is-complete' : ''}`} key={exerciseKey}>
                        <div className="mission-exercise-card__order">{String(index + 1).padStart(2, '0')}</div>
                        <div className="mission-exercise-card__body"><div className="mission-exercise-card__meta"><span>{exercise.level}</span><span>CAMERA REP COUNT</span></div><h3>{exercise.name}</h3><p>{exercise.detail}</p><div className="mission-exercise-card__target"><Target size={14} /><b>{exercise.targetReps} reps</b><span>·</span><span>{part}</span></div></div>
                        <button type="button" className="mission-start-button" onClick={() => startExercise({ ...exercise, id: exerciseKey, bodyPart: part })}>{complete ? <Check size={16} /> : <Activity size={16} />}<span>{complete ? 'REPEAT' : 'START WORKOUT'}</span><ChevronRight size={16} /></button>
                      </article>;
                    })}
                  </div>
                </section>
              ))}
            </div>
            <div className="mission-camera-note"><Activity size={17} /><span>Camera access is requested only after you start a workout. It counts the selected exercise’s reps and switches off when you reach the target or leave the workout.</span></div>
          </>
        ) : (
          <section className="mission-rewards-section" id="mission-rewards">
            <header className="mission-rewards-heading"><div><span>TRAINING REWARDS</span><h2>Your mission rewards</h2><p>Review available mission rewards and claim each completed mission once.</p></div><Trophy size={34} /></header>
            <div className="mission-reward-grid">
              {missions.map((mission) => <article className={`mission-reward-card ${mission.completed ? 'is-claimed' : ''}`} key={mission.id}>
                <span className="mission-reward-card__type">{mission.category || mission.type}</span><h3>{mission.title}</h3><p>{mission.description}</p>
                <div className="mission-reward-card__bounty"><span><Zap size={14} /> {mission.xpReward} XP</span><span><img src="/assets/season-fitcoin.svg" alt="" /> {mission.coinReward} FitCoins</span>{mission.crystalReward > 0 && <span><img src="/assets/season-crystal.svg" alt="" /> {mission.crystalReward} crystals</span>}</div>
                <button type="button" disabled={mission.completed} onClick={() => { sound.playClick(); completeMission(mission.id); }}><>{mission.completed ? <><Check size={15} /> CLAIMED</> : <><Gift size={15} /> CLAIM MISSION REWARD</>}</></button>
              </article>)}
              {missions.length === 0 && <div className="mission-empty-state"><Sparkles size={24} /><span>No mission rewards are available yet.</span></div>}
            </div>
            <button type="button" className="mission-return-workout" onClick={() => { sound.playClick(); setActiveTab('today'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}><ArrowLeft size={15} /> BACK TO TODAY’S WORKOUT</button>
          </section>
        )}

        <section className="mission-rewards-shortcut" id="mission-rewards-shortcut">
          <div><Gift size={17} /><span>MISSION REWARDS</span><small>{collectedMissions.length} claimed · {activeMissions.length} available</small></div>
          <button type="button" onClick={() => { sound.playClick(); setActiveTab('rewards'); }}><span>VIEW REWARDS</span><ChevronRight size={16} /></button>
        </section>
      </div>
    </main>
  );
};
