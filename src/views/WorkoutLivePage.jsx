import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Activity, ArrowLeft, Camera, Check, CircleHelp, Clock3, Dumbbell, Flame, Maximize2, Pause, Play, RotateCcw, ShieldCheck, Sparkles, Trophy, X } from 'lucide-react';
import { useGame } from '../context/GameContext';
import { navigationManager } from '../services/navigationManager';
import './WorkoutLivePage.css';

const POSES = [
  { name: 'ARMS WIDE', icon: '✳', hint: 'Stretch both arms out at shoulder height.' },
  { name: 'REACH HIGH', icon: '↟', hint: 'Raise both hands above your head.' },
  { name: 'WIDE STANCE', icon: '✣', hint: 'Stand tall with feet wider than your shoulders.' },
  { name: 'BALANCE', icon: '◉', hint: 'Lift one foot and hold your balance.' },
  { name: 'SQUAT HOLD', icon: '⌄', hint: 'Bend both knees and sit your hips back.' },
  { name: 'SIDE REACH', icon: '↗', hint: 'Reach one arm overhead and lean gently.' },
  { name: 'KNEE LIFT', icon: '⌃', hint: 'Lift one knee toward your waist.' },
  { name: 'ELBOW CURL', icon: '∩', hint: 'Bend your elbows and bring hands toward shoulders.' },
  { name: 'T-BALANCE', icon: '⊥', hint: 'Extend arms sideways and lift one leg behind you.' },
  { name: 'COOL DOWN', icon: '✧', hint: 'Stand tall and raise both arms for a final stretch.' }
];
const TASK_POSE_ORDER = {
  LEGS: [2, 3, 4, 6],
  HANDS: [1, 7, 0, 9],
  ARMS: [0, 1, 7, 8],
  CORE: [5, 6, 3, 9]
};

const REP_EXERCISE_POSES = {
  squat: { pose: 4, label: 'Squat' },
  knee_raise: { pose: 6, label: 'Knee raise' },
  lunge: { pose: 4, label: 'Reverse lunge' },
  arm_curl: { pose: 7, label: 'Arm curl' },
  overhead_press: { pose: 1, label: 'Overhead press' },
  lateral_raise: { pose: 0, label: 'Lateral raise' },
  standing_twist: { pose: 5, label: 'Standing twist' },
  side_reach: { pose: 5, label: 'Side reach' },
};

function repSignal(points, exerciseId) {
  if (!points || points.length < 33) return null;
  const get = (index) => points[index];
  const visibility = [11, 12, 13, 14, 15, 16, 23, 24, 25, 26, 27, 28].every(i => (get(i)?.visibility ?? 0) >= 0.3);
  if (!visibility) return null;
  const avgKnee = (angle(get(23), get(25), get(27)) + angle(get(24), get(26), get(28))) / 2;
  const avgElbow = (angle(get(11), get(13), get(15)) + angle(get(12), get(14), get(16))) / 2;
  const wristsHigh = get(15).y < get(11).y - 0.12 && get(16).y < get(12).y - 0.12;
  const handsWide = Math.abs(get(15).x - get(11).x) > Math.abs(get(11).x - get(12).x) * 0.48 && Math.abs(get(16).x - get(12).x) > Math.abs(get(11).x - get(12).x) * 0.48;
  const raisedKnee = Math.min(get(25).y - get(23).y, get(26).y - get(24).y) < -0.04;
  const shoulderSpan = Math.abs(get(11).x - get(12).x);
  const hipSpan = Math.max(0.04, Math.abs(get(23).x - get(24).x));
  const torsoTurn = shoulderSpan / hipSpan < 0.78;
  switch (exerciseId) {
    case 'squat': return avgKnee < 118;
    case 'knee_raise': return raisedKnee;
    case 'lunge': return Math.min(angle(get(23), get(25), get(27)), angle(get(24), get(26), get(28))) < 118;
    case 'arm_curl': return avgElbow < 105;
    case 'overhead_press': return wristsHigh;
    case 'lateral_raise': return handsWide && (get(15).y < get(11).y + 0.08 && get(16).y < get(12).y + 0.08);
    case 'standing_twist': return torsoTurn;
    case 'side_reach': return Math.abs(get(15).y - get(11).y) > 0.2 || Math.abs(get(16).y - get(12).y) > 0.2;
    default: return false;
  }
}

const CONNECTIONS = [
  [11, 12], [11, 13], [13, 15], [12, 14], [14, 16], [11, 23], [12, 24], [23, 24],
  [23, 25], [25, 27], [27, 29], [27, 31], [24, 26], [26, 28], [28, 30], [28, 32]
];

const angle = (a, b, c) => {
  if (!a || !b || !c) return 180;
  const ab = [a.x - b.x, a.y - b.y];
  const cb = [c.x - b.x, c.y - b.y];
  const dot = ab[0] * cb[0] + ab[1] * cb[1];
  const mag = Math.hypot(...ab) * Math.hypot(...cb);
  return mag ? Math.acos(Math.max(-1, Math.min(1, dot / mag))) * 180 / Math.PI : 180;
};

function poseMatch(points, index) {
  if (!points || points.length < 33) return 0;
  const [ls, rs, le, re, lw, rw, lh, rh, lk, rk, la, ra] = [11, 12, 13, 14, 15, 16, 23, 24, 25, 26, 27, 28].map(i => points[i]);
  const visibility = [ls, rs, lw, rw, lh, rh, la, ra].reduce((sum, p) => sum + (p?.visibility ?? 0), 0) / 8;
  if (visibility < 0.35 || !ls || !rs || !lw || !rw || !lh || !rh || !la || !ra) return 0;
  const shoulderWidth = Math.max(0.08, Math.abs(ls.x - rs.x));
  const armsLevel = Math.abs((lw.y + rw.y) / 2 - (ls.y + rs.y) / 2);
  const armsWide = Math.min(Math.abs(lw.x - ls.x), Math.abs(rw.x - rs.x)) / shoulderWidth;
  const kneeBend = (angle(lh, lk, la) + angle(rh, rk, ra)) / 2;
  const hipKnee = (lh.y + rh.y) / 2 - (lk.y + rk.y) / 2;
  const oneKneeUp = Math.min(Math.abs(lk.y - lh.y), Math.abs(rk.y - rh.y));
  const anklesApart = Math.abs(la.x - ra.x) / shoulderWidth;
  const handsUp = (lw.y < ls.y - 0.08 && rw.y < rs.y - 0.08);
  let score = 0;
  switch (index) {
    case 0: score = Math.min(armsWide / 1.05, 1) * Math.max(0, 1 - armsLevel / 0.2); break;
    case 1: score = handsUp ? 1 : Math.max(0, 1 - ((lw.y + rw.y) / 2 - (ls.y + rs.y) / 2 + 0.1) / 0.3); break;
    case 2: score = Math.min(anklesApart / 1.45, 1); break;
    case 3: score = Math.min(Math.abs(la.y - ra.y) / 0.17, 1); break;
    case 4: score = Math.max(0, Math.min((150 - kneeBend) / 45, (hipKnee + 0.02) / 0.16, 1)); break;
    case 5: score = Math.min(Math.abs(lw.y - ls.y) / 0.24, 1) * Math.min(Math.abs((ls.y + rs.y) - (lh.y + rh.y)) / 0.18 + 0.4, 1); break;
    case 6: score = Math.max(0, Math.min((oneKneeUp - 0.05) / 0.2, 1)); break;
    case 7: score = Math.max(0, Math.min((180 - (angle(ls, le, lw) + angle(rs, re, rw)) / 2) / 85, 1)); break;
    case 8: score = Math.min(armsWide / 1.05, 1) * Math.min(Math.abs(la.y - ra.y) / 0.14, 1); break;
    default: score = handsUp ? 1 : Math.min(armsWide / 1.05, 1) * Math.max(0, 1 - armsLevel / 0.2);
  }
  return Math.round(Math.max(0, Math.min(100, score * Math.min(1, visibility + 0.25))));
}

function Skeleton({ points }) {
  if (!points?.length) return null;
  return <svg className="pose-skeleton" viewBox="0 0 1 1" preserveAspectRatio="none" aria-hidden="true">
    {CONNECTIONS.map(([a, b]) => {
      const p = points[a], q = points[b];
      if (!p || !q || (p.visibility ?? 0) < 0.3 || (q.visibility ?? 0) < 0.3) return null;
      return <line key={`${a}-${b}`} x1={p.x} y1={p.y} x2={q.x} y2={q.y} />;
    })}
    {points.map((p, i) => (i >= 11 && i <= 32 && (p.visibility ?? 0) >= 0.35)
      ? <circle key={i} cx={p.x} cy={p.y} r=".008" className={i >= 23 ? 'pose-joint leg-joint' : 'pose-joint'} /> : null)}
  </svg>;
}

function TargetGuide({ index }) {
  const armsUp = index === 1 || index === 9;
  const squat = index === 4;
  const oneLeg = [3, 6, 8].includes(index);
  const lean = index === 5;
  const armsBent = index === 7;
  const leftArm = armsUp ? [43, 50] : armsBent ? [38, 53] : lean ? [41, 40] : [22, 40];
  const rightArm = armsUp ? [57, 50] : armsBent ? [62, 53] : [78, 40];
  const leftHip = squat ? [47, 58] : lean ? [47, 54] : [47, 52];
  const rightHip = squat ? [53, 58] : lean ? [53, 54] : [53, 52];
  const leftKnee = squat ? [40, 72] : oneLeg ? [42, 72] : [46, 73];
  const rightKnee = squat ? [60, 72] : oneLeg ? [62, 66] : [54, 73];
  return <div className="target-guide" aria-label={`Pose guide: ${POSES[index].name}`}><span>GHOST TARGET</span><svg viewBox="0 0 100 100" aria-hidden="true">
    <circle cx="50" cy="17" r="7"/><line x1="50" y1="24" x2={lean ? 53 : 50} y2="50"/><line x1="50" y1="31" x2={leftArm[0]} y2={leftArm[1]}/><line x1={leftArm[0]} y1={leftArm[1]} x2={armsUp ? 34 : lean ? 37 : armsBent ? 48 : 11} y2={armsUp ? 23 : lean ? 28 : armsBent ? 46 : 43}/><line x1="50" y1="31" x2={rightArm[0]} y2={rightArm[1]}/><line x1={rightArm[0]} y1={rightArm[1]} x2={armsUp ? 66 : armsBent ? 52 : 89} y2={armsUp ? 23 : armsBent ? 46 : 43}/><line x1="50" y1="50" x2={leftHip[0]} y2={leftHip[1]}/><line x1="50" y1="50" x2={rightHip[0]} y2={rightHip[1]}/><line x1={leftHip[0]} y1={leftHip[1]} x2={leftKnee[0]} y2={leftKnee[1]}/><line x1={leftKnee[0]} y1={leftKnee[1]} x2={oneLeg && index === 3 ? 27 : 42} y2={oneLeg && index === 3 ? 86 : 91}/><line x1={rightHip[0]} y1={rightHip[1]} x2={rightKnee[0]} y2={rightKnee[1]}/><line x1={rightKnee[0]} y1={rightKnee[1]} x2={oneLeg ? 70 : 58} y2={oneLeg ? 90 : 91}/>
  </svg></div>;
}

function mediaError(error) {
  if (error?.name === 'NotAllowedError' || error?.name === 'SecurityError') return 'Camera access was blocked. Allow camera access in your browser settings, then try again.';
  if (error?.name === 'NotFoundError' || error?.name === 'DevicesNotFoundError') return 'No camera was found. Connect a camera and try again.';
  if (error?.name === 'NotReadableError' || error?.name === 'TrackStartError') return 'The camera is busy in another app. Close that app and retry.';
  if (!window.isSecureContext) return 'Camera access needs HTTPS or localhost. Open this app through its local development server.';
  return 'Camera setup could not start. Check browser permission and try again.';
}

export function WorkoutLivePage() {
  const { logActivity } = useGame();
  const routeParams = navigationManager.getParams();
  const routeTask = routeParams.task?.toUpperCase();
  const taskName = TASK_POSE_ORDER[routeTask] ? routeTask : '';
  const exercise = routeParams.exercise ?? null;
  const exercisePose = exercise ? REP_EXERCISE_POSES[exercise.detector] : null;
  const exerciseMode = Boolean(exercise && exercisePose);
  const activePoses = useMemo(() => exerciseMode
    ? [{ pose: { ...POSES[exercisePose.pose], name: exercise.name, hint: `Complete ${exercise.targetReps} controlled reps. Return to the starting position between reps.` }, index: exercisePose.pose }]
    : (TASK_POSE_ORDER[taskName] || POSES.map((_, index) => index)).map(index => ({ pose: POSES[index], index })), [exerciseMode, exercisePose, exercise, taskName]);
  const challengeLength = exerciseMode ? exercise.targetReps : activePoses.length;
  const videoRef = useRef(null);
  const landmarkerRef = useRef(null);
  const streamRef = useRef(null);
  const loopRef = useRef(0);
  const holdRef = useRef(0);
  const lastVideoTimeRef = useRef(-1);
  const cameraRequestIdRef = useRef(0);
  const countRef = useRef(0);
  const repActiveRef = useRef(false);
  const sessionLoggedRef = useRef(false);
  const lastPoseTickRef = useRef(0);
  const [cameraState, setCameraState] = useState('idle');
  const [cameraError, setCameraError] = useState('');
  const [sessionActive, setSessionActive] = useState(false);
  const [points, setPoints] = useState(null);
  const [selectedPose, setSelectedPose] = useState(0);
  const currentPose = activePoses[Math.min(selectedPose, challengeLength - 1)];
  const [match, setMatch] = useState(0);
  const [hold, setHold] = useState(0);
  const [completed, setCompleted] = useState(0);
  const [score, setScore] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(120);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [notice, setNotice] = useState('Enable your camera to begin the pose challenge.');
  const [paused, setPaused] = useState(false);
  const [autoCapture, setAutoCapture] = useState(false);
  const [captureReady, setCaptureReady] = useState(false);
  const [capturePreview, setCapturePreview] = useState('');
  const [showResult, setShowResult] = useState(false);

  const captureFrame = useCallback(() => {
    const video = videoRef.current;
    if (!video?.videoWidth || !video?.videoHeight) return;
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const context = canvas.getContext('2d');
    context.translate(canvas.width, 0);
    context.scale(-1, 1);
    context.drawImage(video, 0, 0, canvas.width, canvas.height);
    setCapturePreview(canvas.toDataURL('image/jpeg', 0.88));
  }, []);

  const releaseCamera = useCallback(() => {
    cameraRequestIdRef.current += 1;
    cancelAnimationFrame(loopRef.current);
    streamRef.current?.getTracks().forEach(track => track.stop());
    streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
    landmarkerRef.current?.close();
    landmarkerRef.current = null;
  }, []);

  useEffect(() => () => releaseCamera(), [releaseCamera]);

  const onDetected = useCallback((landmarks) => {
    const body = landmarks?.[0] || null;
    setPoints(body);
    if (exerciseMode) {
      if (!body || paused || !sessionActive) {
        repActiveRef.current = false;
        setMatch(0);
        return;
      }
      const active = repSignal(body, exercise.detector);
      setMatch(active ? 100 : 0);
      if (active === true) {
        repActiveRef.current = true;
        setNotice('Move through the exercise with control.');
      } else if (active === false && repActiveRef.current) {
        repActiveRef.current = false;
        countRef.current += 1;
        setCompleted(countRef.current);
        setScore(countRef.current * 100);
        setCaptureReady(true);
        setNotice(`REP ${countRef.current} COMPLETE`);
      } else if (active === false) {
        setNotice('Start from the upright position and move into the exercise.');
      } else {
        setNotice('Step back until your full body is visible.');
      }
      return;
    }
    if (!body || paused || !sessionActive) {
      holdRef.current = 0;
      setHold(0);
      setMatch(0);
      if (!body && sessionActive) setNotice('Step back until your full body is visible.');
      return;
    }
    const nextMatch = poseMatch(body, currentPose.index);
    setMatch(nextMatch);
    if (nextMatch >= 72) {
      const now = performance.now();
      if (lastPoseTickRef.current) holdRef.current += Math.min((now - lastPoseTickRef.current) / 1000, 0.12);
      lastPoseTickRef.current = now;
      const nextHold = Math.min(2.2, holdRef.current);
      setHold(nextHold);
      setNotice(nextHold >= 1.8 ? 'GREAT! Pose locked.' : 'Good match — hold steady.');
      if (nextHold >= 2.2) {
        holdRef.current = 0;
        countRef.current += 1;
        setCompleted(countRef.current);
        setScore(prev => prev + 100);
        setCaptureReady(true);
        if (autoCapture) captureFrame();
        setNotice('POSE COMPLETE · Nice work!');
        setSelectedPose(prev => (prev + 1) % challengeLength);
      }
    } else {
      holdRef.current = 0;
      lastPoseTickRef.current = 0;
      setHold(0);
      setNotice(nextMatch > 45 ? 'Almost there — adjust your position.' : 'Match the highlighted pose.');
    }
  }, [autoCapture, captureFrame, challengeLength, currentPose.index, exercise, exerciseMode, paused, sessionActive]);

  const startCamera = async () => {
    const requestId = ++cameraRequestIdRef.current;
    setCameraError('');
    setCameraState('loading');
    setNotice('Requesting camera access…');
    try {
      if (!navigator.mediaDevices?.getUserMedia) throw new Error('secure-context');
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: { ideal: 960 }, height: { ideal: 540 } }, audio: false });
      if (requestId !== cameraRequestIdRef.current) { stream.getTracks().forEach(track => track.stop()); return; }
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setCameraState('loading');
      setNotice('Loading pose tracking…');
      const { FilesetResolver, PoseLandmarker } = await import('@mediapipe/tasks-vision');
      if (requestId !== cameraRequestIdRef.current) return;
      const vision = await FilesetResolver.forVisionTasks('https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.4.0/wasm');
      if (requestId !== cameraRequestIdRef.current) return;
      const landmarker = await PoseLandmarker.createFromOptions(vision, {
        baseOptions: { modelAssetPath: 'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task' },
        runningMode: 'VIDEO', numPoses: 1, minPoseDetectionConfidence: 0.45, minTrackingConfidence: 0.45
      });
      if (requestId !== cameraRequestIdRef.current) { landmarker.close(); return; }
      landmarkerRef.current = landmarker;
      setCameraState('ready');
      setSessionActive(true);
      setPaused(false);
      setNotice('Camera ready — match the first pose to start.');
    } catch (error) {
      if (requestId !== cameraRequestIdRef.current) return;
      releaseCamera();
      setCameraState('idle');
      setCameraError(error?.message === 'secure-context' ? mediaError({ name: 'SecurityError' }) : mediaError(error));
      setNotice('Camera unavailable');
    }
  };

  useEffect(() => {
    if (cameraState !== 'ready' || !sessionActive || paused) {
      cancelAnimationFrame(loopRef.current);
      return undefined;
    }
    let disposed = false;
    const renderLoop = () => {
      const video = videoRef.current;
      if (!disposed && video && video.readyState >= 2 && video.currentTime !== lastVideoTimeRef.current) {
        lastVideoTimeRef.current = video.currentTime;
        try { landmarkerRef.current?.detectForVideo(video, performance.now(), result => onDetected(result.landmarks)); }
        catch (e) { setCameraError('Pose tracking stopped unexpectedly. Restart the camera to continue.'); }
      }
      if (!disposed) loopRef.current = requestAnimationFrame(renderLoop);
    };
    loopRef.current = requestAnimationFrame(renderLoop);
    return () => { disposed = true; cancelAnimationFrame(loopRef.current); };
  }, [cameraState, onDetected, paused, sessionActive]);

  useEffect(() => {
    if (!sessionActive || paused) return undefined;
    const id = window.setInterval(() => {
      setElapsedSeconds(prev => prev + 1);
      if (!exerciseMode) setSecondsLeft(prev => {
        if (prev <= 1) {
          setSessionActive(false);
          setPaused(false);
          setNotice('TIME COMPLETE · Great session!');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [exerciseMode, sessionActive, paused]);

  useEffect(() => {
    if (sessionActive && (completed >= challengeLength || (!exerciseMode && secondsLeft === 0))) {
      setSessionActive(false);
      setPaused(false);
      setShowResult(true);
    }
  }, [challengeLength, completed, elapsedSeconds, exerciseMode, logActivity, secondsLeft, sessionActive]);

  useEffect(() => {
    if (!sessionActive && ((!exerciseMode && secondsLeft === 0) || completed >= challengeLength)) {
      if (!sessionLoggedRef.current) {
        sessionLoggedRef.current = true;
        if (elapsedSeconds >= 60 && completed > 0) logActivity('workout', Math.floor(elapsedSeconds / 60));
      }
      releaseCamera();
      setCameraState('idle');
      setNotice(!exerciseMode && secondsLeft === 0 ? 'TIME COMPLETE · Camera is off.' : 'TARGET REACHED · Camera is off.');
    }
  }, [challengeLength, completed, elapsedSeconds, exerciseMode, logActivity, releaseCamera, secondsLeft, sessionActive]);

  const resetSession = () => {
    setCompleted(0); countRef.current = 0; sessionLoggedRef.current = false; repActiveRef.current = false; setShowResult(false); setScore(0); setSecondsLeft(120); setElapsedSeconds(0); setCapturePreview('');
    holdRef.current = 0; lastPoseTickRef.current = 0; setHold(0); setMatch(0); setSelectedPose(0); setCaptureReady(false);
    if (cameraState === 'ready') { setSessionActive(true); setPaused(false); }
    setNotice(cameraState === 'ready' ? 'Session reset — match the first pose.' : 'Enable your camera to begin the pose challenge.');
  };

  const finishSession = () => {
    setSessionActive(false); setPaused(false); releaseCamera(); setCameraState('idle');
    if (exerciseMode) setShowResult(true);
    if (!sessionLoggedRef.current) {
      sessionLoggedRef.current = true;
      if (elapsedSeconds >= 60 && completed > 0) logActivity('workout', Math.floor(elapsedSeconds / 60));
    }
    setNotice('Session ended. Camera is off.');
  };

  const formatTime = useMemo(() => `${String(Math.floor(secondsLeft / 60)).padStart(2, '0')}:${String(secondsLeft % 60).padStart(2, '0')}`, [secondsLeft]);
  const formatElapsed = useMemo(() => formatTimeElapsed(elapsedSeconds), [elapsedSeconds]);

  return <main className="workout-live-page">
    <header className="workout-topbar">
      <button className="workout-icon-button" type="button" onClick={() => { releaseCamera(); navigationManager.goBack(); }} aria-label="Return to lobby"><ArrowLeft size={18} /><span>LOBBY</span></button>
      <div className="workout-brand"><span className="workout-brand-mark"><Activity size={20} /></span><span>FITHUB <b>ARENA</b><small>{exerciseMode ? `${exercise.bodyPart} · ${exercise.name}` : taskName ? `${taskName} BODY TASK` : 'LIVE POSE TRAINING'}</small></span></div>
      <div className="workout-live-status"><i className={cameraState === 'ready' ? 'is-live' : ''} />{cameraState === 'ready' ? 'CAMERA ACTIVE' : 'CAMERA OFF'}</div>
    </header>

    <section className="workout-main-grid">
      <aside className="workout-side-stats">
        <div className="workout-stat-card timer-card"><span className="workout-card-label"><Clock3 size={15} /> {exerciseMode ? 'WORKOUT TIME' : 'TIME LEFT'}</span><strong>{exerciseMode ? formatElapsed : formatTime}</strong><div className="timer-track"><i style={{ width: `${exerciseMode ? completed / challengeLength * 100 : secondsLeft / 120 * 100}%` }} /></div></div>
        <div className="workout-stat-card form-card"><span className="workout-card-label">{exerciseMode ? 'REPETITIONS' : 'POSE MATCH'}</span><strong>{exerciseMode ? `${completed}/${challengeLength}` : cameraState === 'ready' ? `${match}%` : '—'}</strong><div className="match-meter"><i style={{ height: `${exerciseMode ? completed / challengeLength * 100 : match}%` }} /></div><small>{exerciseMode ? 'CONTROLLED REPS' : match >= 72 ? 'ON TARGET' : cameraState === 'ready' ? 'ADJUST POSE' : 'AWAITING CAMERA'}</small></div>
        <div className="workout-mini-card"><Flame size={18} /><span>{exerciseMode ? 'TARGET' : 'HOLD'}</span><b>{exerciseMode ? `${exercise.targetReps} reps` : `${hold.toFixed(1)}s / 2.2s`}</b></div>
      </aside>

      <section className="workout-stage-column">
        <div className="workout-title-block"><div className="workout-eyebrow"><Sparkles size={14} /> {exerciseMode ? `${exercise.bodyPart} · TODAY’S EXERCISE` : taskName ? `${taskName} FOCUS · DAILY TASK` : 'TRAINING BAY 01'}</div><h1>{exerciseMode ? <>COUNT YOUR <em>REPS!</em></> : <>MATCH THE <em>POSE!</em></>}</h1><p>{exerciseMode ? `Complete ${exercise.targetReps} controlled reps. The camera turns off when you finish.` : 'Follow the guide. Hold steady. Move at your own pace.'}</p></div>
        <div className={`workout-stage ${cameraState === 'ready' ? 'camera-enabled' : ''}`}>
          <div className="stage-scanlines" />
          <div className="stage-corner stage-corner-a" /><div className="stage-corner stage-corner-b" />
          <video ref={videoRef} className="workout-camera-video" playsInline muted aria-label="Live mirrored camera preview" />
          {cameraState !== 'ready' && <div className="camera-placeholder"><div className="placeholder-orbit"><Camera size={37} /></div><strong>YOUR TRAINING VIEW</strong><span>{exerciseMode ? 'The camera counts this exercise on your device and stops at the rep target.' : 'Your camera stays on this device for pose analysis.'}</span>{cameraState === 'loading' ? <div className="model-loading"><i />{notice}</div> : <button className="enable-camera-button" type="button" onClick={startCamera}><Camera size={17} /> {exerciseMode ? 'START WORKOUT' : 'ENABLE CAMERA'}</button>}</div>}
          <Skeleton points={points} />
          <div className="stage-target"><span>{exerciseMode ? `${exercise.targetReps} REP TARGET` : `POSE ${String(selectedPose + 1).padStart(2, '0')}`}</span><b>{currentPose.pose.name}</b><small>{currentPose.pose.hint}</small></div>
          <TargetGuide index={currentPose.index} />
          <div className="stage-feedback" aria-live="polite"><span className={match >= 72 ? 'feedback-dot feedback-good' : 'feedback-dot'} />{notice}</div>
          <button className="stage-fullscreen" type="button" aria-label="Toggle full screen" onClick={() => document.fullscreenElement ? document.exitFullscreen?.() : document.querySelector('.workout-stage')?.requestFullscreen?.()}><Maximize2 size={16} /></button>
          {cameraError && <div className="camera-error"><X size={15} />{cameraError}<button type="button" onClick={startCamera}>RETRY</button></div>}
        </div>
        <div className="workout-session-controls">
          <button type="button" className="session-control" onClick={() => { if (cameraState !== 'ready') startCamera(); else setPaused(!paused); }} disabled={cameraState === 'loading'}>{paused ? <Play size={17} /> : <Pause size={17} />}{cameraState === 'ready' ? paused ? 'RESUME' : 'PAUSE' : 'START CAMERA'}</button>
          <button type="button" className="session-control" onClick={resetSession}><RotateCcw size={16} /> RESET</button>
          <button type="button" className="session-control session-end" onClick={finishSession}><X size={16} /> END SESSION</button>
        </div>
      </section>

      <aside className="workout-score-panel">
        <div className="score-card"><div className="score-header"><span>{exerciseMode ? 'REPS' : 'POSES'}</span><b>{completed}<small> / {challengeLength}</small></b></div><div className="score-divider" /><div className="score-header score-points"><span>{exerciseMode ? 'EXERCISE' : 'SCORE'}</span><b>{exerciseMode ? exercise.name : score.toLocaleString()}</b></div><div className="pose-progress"><i style={{ width: `${completed / challengeLength * 100}%` }} /></div></div>
        <div className="pose-list-header"><span><Dumbbell size={16} /> {exerciseMode ? 'TODAY’S EXERCISE' : 'POSE SEQUENCE'}</span><small>{completed}/{challengeLength}</small></div>
        <div className={`pose-card-grid ${exerciseMode ? 'exercise-pose-card-grid' : ''}`}>{activePoses.map(({ pose, index }, i) => <button type="button" key={`${pose.name}-${index}`} aria-label={`${pose.name}. ${pose.hint}`} title={pose.hint} className={`pose-card pose-tone-${i % 5} ${i === selectedPose ? 'selected' : ''} ${i < completed ? 'done' : ''}`} onClick={() => { setSelectedPose(i); holdRef.current = 0; setHold(0); }}><span className="pose-card-glyph">{exerciseMode && exercise.id === 'hands_hand_curl' ? <img className="pose-card-exercise-image" src="/assets/exercise-hand-to-shoulder-curl.png" alt={`${exercise.name} movement demonstration`} /> : pose.icon}</span><small>{pose.name}</small>{i < completed && <Check className="pose-card-check" size={12} />}</button>)}</div>
        <div className="workout-score-footer"><Trophy size={19} /><div><b>{completed === challengeLength ? 'TASK COMPLETE' : completed ? 'KEEP GOING' : 'READY WHEN YOU ARE'}</b><small>{completed === challengeLength ? 'Great work!' : exerciseMode ? 'Return to the start after every rep.' : 'Hold a match for 2 seconds'}</small></div></div>
      </aside>
    </section>

    <footer className="workout-bottom-bar">
      <div className="privacy-pip"><ShieldCheck size={17} /><span>ON-DEVICE POSE ANALYSIS</span></div>
      <div className="bottom-instruction"><span className="capture-icon"><Camera size={22} /></span><b>{exerciseMode ? 'REP TRACKING' : captureReady ? 'POSE LOCKED!' : 'LIVE FORM GUIDE'}</b><i /> <span>{exerciseMode ? 'Move slowly and return to the starting position for each rep.' : captureReady ? 'Great work — ready for your next pose.' : 'Frame your full body to match the guide.'}</span></div>
      {!exerciseMode && <button type="button" className={`auto-capture-button ${autoCapture ? 'capture-enabled' : ''}`} onClick={() => { if (captureReady && cameraState === 'ready') captureFrame(); else setAutoCapture(v => !v); }}><Camera size={19} />{captureReady ? 'SAVE POSE SNAP' : autoCapture ? 'AUTO CAPTURE ON' : 'AUTO CAPTURE'}<span className="capture-toggle">{captureReady ? 'READY' : autoCapture ? 'ON' : 'OFF'}</span></button>}
    </footer>
    <p className="workout-privacy-note"><CircleHelp size={12} /> No video or photos are saved. Pose analysis runs in your browser. The pose engine loads from free Google-hosted files and may send basic usage/performance metrics.</p>
    {capturePreview && <div className="capture-dialog-backdrop" role="presentation" onClick={() => setCapturePreview('')}><section className="capture-dialog" role="dialog" aria-modal="true" aria-label="Pose photo preview" onClick={event => event.stopPropagation()}><button type="button" className="capture-close" aria-label="Close photo preview" onClick={() => setCapturePreview('')}><X size={18} /></button><div className="workout-eyebrow"><Camera size={14} /> POSE SNAPSHOT</div><h2>This photo stays on your device.</h2><img src={capturePreview} alt="Temporary pose snapshot preview" /><div className="capture-dialog-actions"><a href={capturePreview} download="fithub-pose-snapshot.jpg" className="capture-download">DOWNLOAD PHOTO</a><button type="button" className="capture-delete" onClick={() => setCapturePreview('')}>DELETE PHOTO</button></div><p>Temporary preview only. It will be discarded when you close this window.</p></section></div>}
    {exerciseMode && showResult && <div className="capture-dialog-backdrop" role="presentation"><section className="exercise-result-dialog" role="dialog" aria-modal="true" aria-labelledby="exercise-result-title"><div className="workout-eyebrow"><Trophy size={15} /> WORKOUT RESULT</div><h2 id="exercise-result-title">{completed >= challengeLength ? 'Target complete!' : 'Workout paused'}</h2><p>{exercise.name} · {exercise.bodyPart}</p><div className="exercise-result-count"><b>{completed}</b><span>/ {exercise.targetReps} REPS</span></div><div className="exercise-result-stats"><span>TIME</span><strong>{formatTimeElapsed(elapsedSeconds)}</strong><span>CAMERA</span><strong>OFF</strong></div><button type="button" className="capture-download" onClick={() => { sessionStorage.setItem('ia_last_exercise_result', JSON.stringify({ id: exercise.id, name: exercise.name, targetReps: exercise.targetReps, completedReps: completed })); if (exercise.eventId === 'winter_frostbound') sessionStorage.setItem('ia_winter_event_result', JSON.stringify({ eventId: exercise.eventId, day: exercise.eventDay, completedReps: completed, targetReps: exercise.targetReps })); releaseCamera(); navigationManager.goBack(); }}>{exercise.eventId === 'winter_frostbound' ? 'BACK TO WINTER REWARDS' : 'BACK TO DAILY PLAN & REWARDS'}</button></section></div>}
  </main>;
}

function formatTimeElapsed(seconds) {
  return `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;
}
