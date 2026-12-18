import React, { useState, useRef, useEffect } from 'react';
import gsap from 'gsap';
import { useGame } from '../context/GameContext';
import { navigationManager } from '../services/navigationManager';
import { sound } from '../services/soundEngine';
import { CharacterViewer3D } from '../components/CharacterViewer3D';
import { SettingsModal } from '../components/SettingsModal';
import { SciFiIcon } from '../components/icons/GameIcons';
import { VAULT_CHARACTERS } from '../data/vaultCharacters';
import { PET_COMPANIONS } from '../data/petCompanions';
import './GameLobbyView.css';

const FRIENDS_LIST = [
  {
    id: 'f1',
    searchName: 'Ruxs',
    displayName: 'Ruxs',
    avatarBg: 'linear-gradient(135deg, #0ea5e9, #1e293b)',
    avatarEmoji: '⚡',
    state: 'Online - In Lobby',
    toast: 'Ruxs is Online — In Lobby',
    online: true
  },
  {
    id: 'f2',
    searchName: 'LIGHTROBOTY',
    displayName: 'LIGHTROBOTY',
    avatarBg: 'linear-gradient(135deg, #9333ea, #1e1b4b)',
    avatarEmoji: '🤖',
    state: 'Online - Training',
    toast: 'LIGHTROBOTY is Online — Training',
    online: true
  },
  {
    id: 'f3',
    searchName: 'RTIK',
    displayName: 'RTIK',
    avatarBg: 'linear-gradient(135deg, #d97706, #451a03)',
    avatarEmoji: '🛡️',
    state: 'Online - Ranked',
    toast: 'RTIK is Online — Ranked Arena',
    online: true
  },
  {
    id: 'f4',
    searchName: 'MIKEY',
    displayName: 'MIKEY',
    avatarBg: 'linear-gradient(135deg, #334155, #0f172a)',
    avatarEmoji: '🥷',
    state: 'Online - Lobby',
    toast: 'MIKEY is Online — In Lobby',
    online: true
  }
];

const POSE_OPTIONS = [
  { id: 'Idle', label: 'Idle' },
  { id: 'Walk', label: 'Walk' },
  { id: 'Run', label: 'Run' },
  { id: 'Squat', label: 'Squat' },
  { id: 'JumpingJack', label: 'Workout' },
  { id: 'Victory', label: 'Victory' }
];

export const GameLobbyView = () => {
  const {
    profile,
    level,
    xp,
    currentThreshold,
    hunterRank,
    rankScore,
    streak,
    energy,
    fitCoins,
    blueCrystals,
    playerEquipment,
    notifications,
    dailySteps,
    stepGoal,
    logValidatedSteps,
    unclaimedVaultRewards,
    reduceMotion,
    selectedLobbyCharacter,
    selectedVaultCharacter,
    setSelectedLobbyCharacter,
    selectedPetCompanion
  } = useGame();

  const [activeNav, setActiveNav] = useState('inventory');
  const [topTab, setTopTab] = useState('social'); // 'social' | 'nutrition' | 'activity'
  const [selectedRowId, setSelectedRowId] = useState(null);
  const [selectedModel, setSelectedModel] = useState(selectedLobbyCharacter || selectedVaultCharacter || 'ch02');
  const [previewAnim, setPreviewAnim] = useState('Idle');
  const [cinematicCamera, setCinematicCamera] = useState(true);
  const [cameraResetRequest, setCameraResetRequest] = useState(0);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [hydrationMl, setHydrationMl] = useState(1750);
  const [proteinGrams, setProteinGrams] = useState(110);
  const activePet = PET_COMPANIONS.find((pet) => pet.id === selectedPetCompanion) || PET_COMPANIONS[0];
  const [companionHovered, setCompanionHovered] = useState(false);
  const [companionPressed, setCompanionPressed] = useState(false);
  const [companionTapped, setCompanionTapped] = useState(false);

  const [toastMessage, setToastMessage] = useState('');
  const [toastVisible, setToastVisible] = useState(false);
  const toastTimerRef = useRef(null);
  const animationTimerRef = useRef(null);
  const companionNameTimerRef = useRef(null);
  const lobbyRootRef = useRef(null);

  const revealCompanionName = () => {
    setCompanionTapped(true);
    if (companionNameTimerRef.current) clearTimeout(companionNameTimerRef.current);
    companionNameTimerRef.current = window.setTimeout(() => setCompanionTapped(false), 1800);
  };

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
      if (animationTimerRef.current) clearTimeout(animationTimerRef.current);
      if (companionNameTimerRef.current) clearTimeout(companionNameTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!selectedLobbyCharacter || selectedLobbyCharacter === selectedModel) return;
    setSelectedModel(selectedLobbyCharacter);
    setPreviewAnim('Idle');
  }, [selectedLobbyCharacter, selectedModel]);

  useEffect(() => {
    if (selectedModel) setSelectedLobbyCharacter(selectedModel);
  }, [selectedModel, setSelectedLobbyCharacter]);

  // GSAP Entrance & Idle Micro-Animations (respects reduceMotion)
  useEffect(() => {
    if (!lobbyRootRef.current || reduceMotion) return undefined;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
      tl.from('.hud-top-bar', { y: -28, opacity: 0, duration: 0.5 })
        .from('.hud-left-stack .hud-nav-btn', { x: -18, stagger: 0.06, duration: 0.42 }, '-=0.3')
        .from('.hud-right-stack', { x: 34, opacity: 0, duration: 0.45 }, '-=0.35')
        .from('.hud-step-bar', { y: 18, opacity: 0, duration: 0.4 }, '-=0.25')
        .from('.hud-bottom-nav .hud-bottom-btn', { y: 12, stagger: 0.05, duration: 0.35 }, '-=0.25')
        .from('.hud-start-cta', { scale: 0.92, opacity: 0, duration: 0.4 }, '-=0.3');

      gsap.to('.cta-chevrons', {
        x: 5,
        opacity: 0.55,
        duration: 0.75,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut'
      });
    }, lobbyRootRef);

    return () => ctx.revert();
  }, [reduceMotion]);

  const showToast = (message) => {
    setToastMessage(message);
    setToastVisible(true);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => {
      setToastVisible(false);
    }, 2100);
  };

  const handleLeftNav = (id, label, targetPage, e) => {
    sound.playClick();
    setActiveNav(id);
    if (!reduceMotion && e?.currentTarget) {
      gsap.fromTo(
        e.currentTarget,
        { scale: 0.97 },
        { scale: 1, duration: 0.25, ease: 'back.out(2)' }
      );
    }
    showToast(`${label} opened`);
    if (targetPage) {
      navigationManager.openPage(targetPage);
    }
  };

  const handleQuickStepLog = (e) => {
    sound.playClick();
    const res = logValidatedSteps(1000, 10);
    showToast(res.message);
    if (!reduceMotion && e?.currentTarget) {
      gsap.fromTo(e.currentTarget, { scale: 0.92 }, { scale: 1, duration: 0.3, ease: 'back.out(2)' });
    }
    setPreviewAnim('Run');
    if (animationTimerRef.current) clearTimeout(animationTimerRef.current);
    animationTimerRef.current = setTimeout(() => setPreviewAnim('Idle'), 2200);
  };

  const unreadCount = (notifications || []).filter((n) => n.unread).length;
  const vaultBadgeCount = (unclaimedVaultRewards || []).length;

  const displayName = profile?.name && profile.name !== 'Player_One' ? profile.name : 'Ditendra';
  const displayLevel = level || 25;
  const rankLabel = hunterRank?.title || hunterRank?.rank || 'E-RANK';
  const xpPct = Math.min(100, Math.round(((xp || 0) / Math.max(1, currentThreshold || 200)) * 100));
  const displayedSteps = Math.max(0, dailySteps ?? 0);
  const displayedStepGoal = Math.max(1, stepGoal ?? 8000);
  const goalPct = Math.min(100, Math.round((displayedSteps / displayedStepGoal) * 100));
  const vaultCharacterInfo = VAULT_CHARACTERS.find(character => character.id === selectedVaultCharacter);

  return (
    <div
      ref={lobbyRootRef}
      className={`game-lobby-shell ${reduceMotion ? 'reduce-motion' : ''}`}
    >
      <main className="game" aria-label="Inner Awakening Cyber Lobby">
        {/* 1. FULL-BLEED 3D ARENA & AVATAR STAGE */}
        <div className="scene">
          {/* Avatar, pose, and camera controls for the 3D arena */}
          <div className="scene-controls" role="toolbar" aria-label="Athlete, pose, and camera controls">
            <button
              type="button"
              className={`scene-chip ${selectedModel === 'normal_man' ? 'active' : ''}`}
              onClick={() => {
                sound.playClick();
                setSelectedModel('normal_man');
                showToast('Avatar: Fitness Athlete');
              }}
            >
              Athlete
            </button>
            <button
              type="button"
              className={`scene-chip ${selectedModel === 'michelle' ? 'active' : ''}`}
              onClick={() => {
                sound.playClick();
                setSelectedModel('michelle');
                showToast('Avatar: Michelle Fit');
              }}
            >
              Michelle
            </button>
            <button
              type="button"
              className={`scene-chip ${selectedModel === selectedVaultCharacter ? 'active' : ''}`}
              onClick={() => {
                sound.playClick();
                setSelectedModel(selectedVaultCharacter || 'ch02');
                setPreviewAnim('Idle');
                showToast(`Vault character: ${vaultCharacterInfo?.name || 'Rift Runner'}`);
              }}
              title={`Show ${vaultCharacterInfo?.name || 'your active Vault character'}`}
            >
              Roster
            </button>
            <span className="scene-divider" />
            {POSE_OPTIONS.map((pose) => (
              <button
                key={pose.id}
                type="button"
                className={`scene-chip ${previewAnim === pose.id ? 'active' : ''}`}
                onClick={() => {
                  sound.playClick();
                  setPreviewAnim(pose.id);
                  showToast(`Animation: ${pose.label}`);
                }}
              >
                {pose.label}
              </button>
            ))}
            <button
              type="button"
              className={`scene-chip ${cinematicCamera ? 'active' : ''}`}
              onClick={() => {
                sound.playClick();
                setCinematicCamera((prev) => {
                  const next = !prev;
                  showToast(`Lobby scenery: ${next ? 'Orbiting' : 'Still'}`);
                  return next;
                });
              }}
            >
              Arena: {cinematicCamera ? 'Orbit On' : 'Orbit Off'}
            </button>
            <button
              type="button"
              className="scene-chip scene-reset-chip"
              onClick={() => {
                sound.playClick();
                setCinematicCamera(false);
                setCameraResetRequest((request) => request + 1);
                showToast('View reset · drag to rotate');
              }}
              aria-label="Reset athlete view"
              title="Reset athlete view"
            >
              Reset View
            </button>
          </div>

          <div className="scene-stage">
            <CharacterViewer3D
              className="w-full h-full"
              selectedModelProp={selectedModel}
              modelHeight={1.8}
              modelOffsetX={-0.28}
              equippedOverride={playerEquipment}
              previewAnimation={previewAnim}
              showTopBar={false}
              showBottomBar={false}
              compact={true}
              futuristicLobby={true}
              cinematicCamera={false}
              environmentOrbit={cinematicCamera}
              lockModelRotation={false}
              cameraResetRequest={cameraResetRequest}
              reduceMotion={reduceMotion}
              onCharacterTap={() => {
                showToast(`${displayName}: Combat warmup ready!`);
              }}
              lobbyTelemetry={{
                level: displayLevel,
                rank: rankLabel,
                energy: energy ?? 100,
                streak: streak ?? 0,
                fitCoins: fitCoins ?? 0,
                blueCrystals: blueCrystals ?? 0,
                rankScore: rankScore ?? 0
              }}
            />
            {activePet && (
              <div className={`scene-companion ${companionHovered || companionPressed || companionTapped ? 'scene-companion-name-visible' : ''}`}>
                <CharacterViewer3D
                  key={activePet.id}
                  className="scene-companion-viewer"
                  selectedModelProp={activePet.id}
                  previewAnimation={activePet.idleName}
                  showTopBar={false}
                  showBottomBar={false}
                  compact={true}
                  showGroundPedestal={false}
                  futuristicLobby={true}
                  showFuturisticEnvironment={false}
                  lockModelRotation={true}
                  modelOffsetX={0.5}
                  reduceMotion={reduceMotion}
                  modelHeight={activePet.lobbyHeight}
                  cameraDistance={4.6}
                  cameraHeight={0.08}
                />
                <button
                  type="button"
                  className="scene-companion-hotspot"
                  aria-label={`Show ${activePet.name}, your active companion`}
                  onPointerEnter={() => setCompanionHovered(true)}
                  onPointerLeave={() => { setCompanionHovered(false); setCompanionPressed(false); }}
                  onPointerDown={() => setCompanionPressed(true)}
                  onPointerUp={() => { setCompanionPressed(false); revealCompanionName(); }}
                  onPointerCancel={() => setCompanionPressed(false)}
                  onFocus={() => setCompanionHovered(true)}
                  onBlur={() => { setCompanionHovered(false); setCompanionPressed(false); }}
                  onClick={revealCompanionName}
                />
                <div className="scene-companion-tag">
                  <span>ACTIVE COMPANION</span>
                  <b>{activePet.name}</b>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* 2. TOP HUD BAR (Profile, Currencies, Utility Icons, Mode Tabs) */}
        <header className="hud-top-bar">
          <div className="hud-top-left">
            <button
              type="button"
              className="hud-profile-card"
              onClick={() => {
                sound.playClick();
                navigationManager.openPage('profile');
              }}
              title="Open Player Profile"
            >
              <div className="hud-avatar-frame">
                <SciFiIcon name="warrior-avatar" size={32} glowing={false} />
              </div>
              <div className="hud-profile-meta">
                <div className="hud-profile-name">{displayName}</div>
                <div className="hud-profile-lv">Lv. {displayLevel}</div>
                <div className="hud-xp-bar" title={`XP ${xp || 0} / ${currentThreshold || 200}`}>
                  <div className="hud-xp-fill" style={{ width: `${xpPct}%` }} />
                </div>
              </div>
            </button>

            <button
              type="button"
              className="hud-currency-pill"
              onClick={() => {
                sound.playClick();
                showToast(`FitCoins: ${(fitCoins ?? 0).toLocaleString()} • Crystals: ${(blueCrystals ?? 0).toLocaleString()}`);
              }}
            >
              <SciFiIcon name="coin" size={20} />
              <span className="hud-currency-val">{(fitCoins ?? 4850).toLocaleString()}</span>
              <span className="hud-currency-plus">+</span>
            </button>

            <button
              type="button"
              className="hud-currency-pill"
              onClick={() => {
                sound.playClick();
                showToast(`Energy Core: ${energy ?? 100}%`);
              }}
            >
              <SciFiIcon name="energy" size={18} />
              <span className="hud-currency-val">{energy ?? 100}%</span>
            </button>
          </div>

          <div className="hud-top-right">
            <div className="hud-utility-icons">
              <button
                type="button"
                className="hud-square-btn"
                aria-label="Settings"
                title="Settings"
                onClick={() => {
                  sound.playClick();
                  setSettingsOpen(true);
                }}
              >
                <SciFiIcon name="settings" size={17} glowing={false} />
              </button>
              <button
                type="button"
                className="hud-square-btn"
                aria-label="Rank Arena Stats"
                title="Rank Arena & Stats"
                onClick={() => {
                  sound.playClick();
                  navigationManager.openPage('arena');
                }}
              >
                <SciFiIcon name="stats" size={17} glowing={false} />
              </button>
              <button
                type="button"
                className="hud-square-btn"
                aria-label="Inbox"
                title="System Messages"
                onClick={() => {
                  sound.playClick();
                  navigationManager.openPage('notifications');
                }}
              >
                <SciFiIcon name="mail" size={17} glowing={false} />
              </button>
              <button
                type="button"
                className="hud-square-btn"
                aria-label="Notifications"
                title="Notifications"
                onClick={() => {
                  sound.playClick();
                  navigationManager.openPage('notifications');
                }}
              >
                <SciFiIcon name="bell" size={17} badge={unreadCount > 0 ? unreadCount : null} glowing={false} />
              </button>
            </div>

            <div className="hud-mode-tabs" role="tablist" aria-label="Right Panel Mode">
              <button
                type="button"
                role="tab"
                aria-selected={topTab === 'social'}
                className={`hud-mode-tab ${topTab === 'social' ? 'active' : ''}`}
                onClick={() => {
                  sound.playClick();
                  setTopTab('social');
                }}
              >
                SOCIAL
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={topTab === 'nutrition'}
                className={`hud-mode-tab ${topTab === 'nutrition' ? 'active' : ''}`}
                onClick={() => {
                  sound.playClick();
                  setTopTab('nutrition');
                }}
              >
                NUTRITION
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={topTab === 'activity'}
                className={`hud-mode-tab ${topTab === 'activity' ? 'active' : ''}`}
                onClick={() => {
                  sound.playClick();
                  setTopTab('activity');
                }}
              >
                ACTIVITY LOG
              </button>
            </div>
          </div>
        </header>

        {/* 3. LEFT CHAMFERED MENU PANEL (Inventory, Lucky Spins, Pass, Missions, Events) */}
        <nav className="hud-left-stack" aria-label="Main Menu">
          <div className="hud-left-frame">
            <button
              type="button"
              className={`hud-nav-btn ${activeNav === 'inventory' ? 'active' : ''}`}
              onClick={(e) => handleLeftNav('inventory', 'Inventory', 'inventory', e)}
            >
              <span className="hud-nav-icon">
                <SciFiIcon name="inventory" size={22} />
              </span>
              <span className="hud-nav-label">INVENTORY</span>
              {activeNav === 'inventory' && <span className="hud-nav-chevron">›</span>}
            </button>

            <button
              type="button"
              className={`hud-nav-btn ${activeNav === 'lucky-spins' ? 'active' : ''}`}
              onClick={(e) => handleLeftNav('lucky-spins', 'Lucky Spins', 'lucky-spins', e)}
            >
              <span className="hud-nav-icon">
                <SciFiIcon name="lucky-spins" size={22} />
              </span>
              <span className="hud-nav-label">LUCKY SPINS</span>
              {activeNav === 'lucky-spins' && <span className="hud-nav-chevron">›</span>}
            </button>

            <button
              type="button"
              className={`hud-nav-btn ${activeNav === 'pass' ? 'active' : ''}`}
              onClick={(e) => handleLeftNav('pass', 'Season Pass', 'pass', e)}
            >
              <span className="hud-nav-icon">
                <SciFiIcon name="pass" size={22} />
              </span>
              <span className="hud-nav-label">PASS</span>
              {activeNav === 'pass' && <span className="hud-nav-chevron">›</span>}
            </button>

            <button
              type="button"
              className={`hud-nav-btn ${activeNav === 'missions' ? 'active' : ''}`}
              onClick={(e) => handleLeftNav('missions', 'Missions', 'missions', e)}
            >
              <span className="hud-nav-icon">
                <SciFiIcon name="missions" size={22} />
              </span>
              <span className="hud-nav-label">MISSIONS</span>
              {activeNav === 'missions' && <span className="hud-nav-chevron">›</span>}
            </button>

            <button
              type="button"
              className={`hud-nav-btn ${activeNav === 'events' ? 'active' : ''}`}
              onClick={(e) => handleLeftNav('events', 'Events', 'events', e)}
            >
              <span className="hud-nav-icon">
                <SciFiIcon name="events" size={22} />
              </span>
              <span className="hud-nav-label">EVENTS</span>
              {activeNav === 'events' && <span className="hud-nav-chevron">›</span>}
            </button>
          </div>
        </nav>

        {/* 4. RIGHT PANEL STACK (Friends / Nutrition / Activity Log + Friends Leaderboard) */}
        <aside className="hud-right-stack" aria-label="Social and Leaderboard">
          <div className="hud-friends-card">
            {topTab === 'social' && (
              <>
                <div className="hud-card-header">
                  <div className="hud-card-title">
                    <SciFiIcon name="friends" size={18} />
                    <span>FRIENDS</span>
                  </div>
                  <span className="hud-online-count">
                    ONLINE: <b>4/20</b>
                  </span>
                </div>

                <div className="hud-friend-list">
                  {FRIENDS_LIST.map((friend) => (
                    <button
                      key={friend.id}
                      type="button"
                      className={`hud-friend-row ${selectedRowId === friend.id ? 'selected' : ''}`}
                      onClick={() => {
                        sound.playClick();
                        setSelectedRowId(friend.id);
                        showToast(friend.toast);
                      }}
                    >
                      <span className="hud-friend-avatar" style={{ background: friend.avatarBg }}>
                        {friend.avatarEmoji}
                      </span>
                      <span className="hud-friend-info">
                        <span className="hud-friend-name">{friend.displayName}</span>
                        <span className="hud-friend-status">
                          <i className="hud-green-dot" />
                          {friend.state}
                        </span>
                      </span>
                      <span className="hud-row-chevron">›</span>
                    </button>
                  ))}
                </div>
              </>
            )}

            {topTab === 'nutrition' && (
              <>
                <div className="hud-card-header">
                  <div className="hud-card-title">
                    <SciFiIcon name="research" size={17} />
                    <span>NUTRITION FUEL</span>
                  </div>
                  <span className="hud-online-count">
                    <b>BIO-SYNC</b>
                  </span>
                </div>
                <div className="hud-subtab-body">
                  <div className="hud-stat-box">
                    <span>Hydration</span>
                    <b>{hydrationMl} / 3,000 ml</b>
                  </div>
                  <div className="hud-stat-box">
                    <span>Protein Target</span>
                    <b>{proteinGrams} / 140 g</b>
                  </div>
                  <div className="hud-stat-actions">
                    <button
                      type="button"
                      className="hud-mini-gold-btn"
                      onClick={() => {
                        sound.playClick();
                        setHydrationMl((v) => Math.min(3000, v + 250));
                        showToast('+250ml Hydration logged!');
                      }}
                    >
                      +250ml Water
                    </button>
                    <button
                      type="button"
                      className="hud-mini-cyan-btn"
                      onClick={() => {
                        sound.playClick();
                        setProteinGrams((v) => Math.min(140, v + 25));
                        showToast('+25g Clean Protein logged!');
                      }}
                    >
                      +25g Protein
                    </button>
                  </div>
                </div>
              </>
            )}

            {topTab === 'activity' && (
              <>
                <div className="hud-card-header">
                  <div className="hud-card-title">
                    <SciFiIcon name="stats" size={16} />
                    <span>ACTIVITY LOG</span>
                  </div>
                  <span className="hud-online-count">
                    <b>TODAY</b>
                  </span>
                </div>
                <div className="hud-subtab-body">
                  <div className="hud-stat-box">
                    <span>Validated Steps</span>
                    <b>{(dailySteps || 0).toLocaleString()}</b>
                  </div>
                  <div className="hud-stat-box">
                    <span>Current Rank</span>
                    <b>{rankLabel} ({rankScore ?? 0} RP)</b>
                  </div>
                  <div className="hud-stat-box">
                    <span>Active Streak</span>
                    <b>{streak ?? 7} Days</b>
                  </div>
                </div>
              </>
            )}
          </div>

          <button
            type="button"
            className="hud-leaderboard-card"
            onClick={() => {
              sound.playClick();
              navigationManager.openPage('arena');
            }}
            title="Open Full Rank Arena & Friends Leaderboard"
          >
            <div className="hud-lb-header">
              <SciFiIcon name="trophy" size={16} />
              <span>FRIENDS LEADERBOARD</span>
            </div>
            <div className="hud-lb-row">
              <SciFiIcon name="laurel-rank" size={34} />
              <div className="hud-lb-meta">
                <div className="hud-lb-name">YOU • {displayName}</div>
                <div className="hud-lb-steps">{displayedSteps.toLocaleString()} Steps</div>
              </div>
              <div className="hud-lb-right">
                <SciFiIcon name="crown" size={18} />
                <span className="hud-lb-pos">#1</span>
              </div>
            </div>
          </button>
        </aside>

        {/* 5. CENTER STEP PROGRESS, STREAK & +1K STEPS BAR */}
        <div className="hud-step-bar">
          <SciFiIcon name="shoe" size={20} />
          <div className="hud-step-readout">
            <div className="hud-step-numbers" aria-label={`${displayedSteps.toLocaleString()} of ${displayedStepGoal.toLocaleString()} daily steps`}>
              <b>{displayedSteps.toLocaleString()}</b> / {displayedStepGoal.toLocaleString()} STEPS
            </div>
            <div className="hud-step-progress-track">
              <div className="hud-step-progress-fill" style={{ width: `${goalPct}%` }} />
            </div>
          </div>
          <span className="hud-step-pct">{goalPct}%</span>
          <span className="hud-step-sep" />
          <div className="hud-streak-badge">
            <SciFiIcon name="flame" size={18} />
            <span>
              <b>{streak ?? 7} DAY</b>
              <br />
              STREAK
            </span>
          </div>
          <button
            type="button"
            className="hud-plus-steps-btn"
            onClick={handleQuickStepLog}
            title="Log 1,000 validated steps"
          >
            <SciFiIcon name="gift" size={15} glowing={false} />
            <span>+1K STEPS</span>
          </button>
        </div>

        {/* 6. BOTTOM NAVIGATION BAR & START WORKOUT CTA */}
        <footer className="hud-bottom-bar">
          <nav className="hud-bottom-nav" aria-label="Equipment and Progression">
            <button
              type="button"
              className="hud-bottom-btn"
              onClick={() => {
                sound.playClick();
                navigationManager.openPage('vault');
              }}
            >
              <SciFiIcon name="vault" size={21} badge={vaultBadgeCount > 0 ? vaultBadgeCount : null} />
              <span>VAULT</span>
            </button>
            <button
              type="button"
              className="hud-bottom-btn"
              onClick={() => {
                sound.playClick();
                navigationManager.openPage('artifacts');
              }}
            >
              <SciFiIcon name="artifacts" size={21} />
              <span>ARTIFACT GEAR</span>
            </button>
            <button
              type="button"
              className="hud-bottom-btn"
              onClick={() => {
                sound.playClick();
                navigationManager.openPage('upgrade');
              }}
            >
              <SciFiIcon name="upgrade" size={21} />
              <span>UPGRADE CORES</span>
            </button>
            <button
              type="button"
              className="hud-bottom-btn"
              onClick={() => {
                sound.playClick();
                navigationManager.openPage('rank');
              }}
            >
              <SciFiIcon name="rank" size={21} />
              <span>RANK</span>
            </button>
            <button
              type="button"
              className="hud-bottom-btn"
              onClick={() => {
                sound.playClick();
                navigationManager.openPage('research');
              }}
            >
              <SciFiIcon name="research" size={21} />
              <span>RESEARCH</span>
            </button>
          </nav>

          <button
            type="button"
            className="hud-start-cta"
            onClick={() => {
              sound.playClick();
              navigationManager.openPage('workout-live');
            }}
          >
            <span className="hud-cta-runner">
              <SciFiIcon name="runner" size={28} glowing={false} />
            </span>
            <span className="hud-cta-text">
              START
              <br />
              WORKOUT
            </span>
            <span className="cta-chevrons" aria-hidden="true">
              ››
            </span>
          </button>
        </footer>

        {/* Toast Notification */}
        <div
          className={`toast ${toastVisible ? 'show' : ''}`}
          role="status"
          aria-live="polite"
        >
          {toastMessage}
        </div>
      </main>

      <SettingsModal isOpen={settingsOpen} onClose={() => setSettingsOpen(false)} />
    </div>
  );
};
