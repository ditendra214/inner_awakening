import React, { useMemo, useState } from 'react';
import {
  ArrowLeft, Atom, Brain, Droplets, Dna, Activity,
  ShieldCheck, Lock, Check, Zap, Search, FlaskConical,
  BookOpen, Sparkles, Target, Award, Microscope, X, RotateCcw
} from 'lucide-react';

import { useGame } from '../context/GameContext';
import { navigationManager } from '../services/navigationManager';
import { sound } from '../services/soundEngine';

const NODES = [
  {
    id: 'res_core',
    title: 'Human Performance Core',
    category: 'FOUNDATION',
    cost: 0,
    icon: Atom,
    rarity: 'STARTER',
    color: 'cyan',
    description: 'The foundation of human performance research. Explore physical activity, nutrition and wellness.',
    details: [
      'Fundamentals of human performance',
      'Introduction to fitness science',
      'Understanding the body and its energy needs'
    ],
    effect: 'FOUNDATION NODE',
    prerequisite: null
  },
  {
    id: 'res_step_xp',
    title: 'Movement Intelligence',
    category: 'PERFORMANCE',
    cost: 2,
    icon: Activity,
    rarity: 'RARE',
    color: 'blue',
    description: 'Explore how consistent movement contributes to physical performance and activity progression.',
    details: [
      'Understand daily movement patterns',
      'Improve activity consistency',
      'Increase step-based XP rewards'
    ],
    effect: '+10% STEP XP',
    prerequisite: 'res_core'
  },
  {
    id: 'res_hydration',
    title: 'Hydration Science',
    category: 'NUTRITION',
    cost: 2,
    icon: Droplets,
    rarity: 'RARE',
    color: 'cyan',
    description: 'Explore hydration, fluid balance and the importance of water during everyday activities.',
    details: [
      'Understand hydration fundamentals',
      'Explore fluid balance',
      'Study hydration during exercise'
    ],
    effect: 'HYDRATION KNOWLEDGE',
    prerequisite: 'res_core'
  },
  {
    id: 'res_protein',
    title: 'Protein Research',
    category: 'NUTRITION',
    cost: 3,
    icon: Dna,
    rarity: 'EPIC',
    color: 'purple',
    description: 'Discover how dietary protein supports muscle maintenance, repair and strength development.',
    details: [
      'Understand protein functions',
      'Explore dietary protein sources',
      'Study muscle repair and recovery'
    ],
    effect: 'PROTEIN KNOWLEDGE',
    prerequisite: 'res_hydration'
  },
  {
    id: 'res_recovery',
    title: 'Recovery Intelligence',
    category: 'WELLNESS',
    cost: 3,
    icon: ShieldCheck,
    rarity: 'LEGENDARY',
    color: 'amber',
    description: 'Explore recovery principles and understand how rest supports long-term training consistency.',
    details: [
      'Understand recovery fundamentals',
      'Explore sleep and recovery',
      'Study training and rest balance'
    ],
    effect: 'RECOVERY KNOWLEDGE',
    prerequisite: 'res_protein'
  }
];

const COLORS = {
  cyan: {
    text: 'text-cyan-300',
    border: 'border-cyan-400/40',
    bg: 'bg-cyan-400/10',
    glow: 'shadow-cyan-500/20'
  },
  blue: {
    text: 'text-blue-300',
    border: 'border-blue-400/40',
    bg: 'bg-blue-400/10',
    glow: 'shadow-blue-500/20'
  },
  purple: {
    text: 'text-purple-300',
    border: 'border-purple-400/40',
    bg: 'bg-purple-400/10',
    glow: 'shadow-purple-500/20'
  },
  amber: {
    text: 'text-amber-300',
    border: 'border-amber-400/40',
    bg: 'bg-amber-400/10',
    glow: 'shadow-amber-500/20'
  }
};

export default function ResearchPage() {
  const {
    fitCoins = 0,
    researchPoints = 0,
    unlockedResearchNodes = ['res_core'],
    unlockResearchNode,
    respecResearch
  } = useGame();

  const [selectedId, setSelectedId] = useState('res_core');
  const [search, setSearch] = useState('');
  const [notice, setNotice] = useState(null);

  const unlocked = useMemo(
    () => new Set(unlockedResearchNodes || ['res_core']),
    [unlockedResearchNodes]
  );

  const selectedNode =
    NODES.find(node => node.id === selectedId) || NODES[0];

  const completed = NODES.filter(node => unlocked.has(node.id)).length;
  const progress = Math.round((completed / NODES.length) * 100);
  const totalSpentPoints = NODES.reduce(
    (total, node) => total + (node.cost && unlocked.has(node.id) ? node.cost : 0),
    0
  );

  const isUnlocked = node => unlocked.has(node.id);

  const canUnlock = node => {
    if (isUnlocked(node)) return false;

    return (
      Number(researchPoints) >= node.cost &&
      (!node.prerequisite || unlocked.has(node.prerequisite))
    );
  };

  const filteredNodes = NODES.filter(node =>
    `${node.title} ${node.category}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const selectNode = node => {
    sound.playClick();
    setSelectedId(node.id);
    setNotice(null);
  };

  const handleUnlock = () => {
    if (isUnlocked(selectedNode)) return;

    if (!canUnlock(selectedNode)) {
      sound.playClick();
      setNotice({
        type: 'error',
        message:
          Number(researchPoints) < selectedNode.cost
            ? `You need ${selectedNode.cost} Research Points.`
            : 'Unlock the prerequisite research first.'
      });
      return;
    }

    if (typeof unlockResearchNode !== 'function') {
      setNotice({
        type: 'error',
        message: 'Research system is unavailable.'
      });
      return;
    }

    const result = unlockResearchNode(
      selectedNode.id,
      selectedNode.cost
    );

    if (result?.success) {
      setNotice({
        type: 'success',
        message: `${selectedNode.title} successfully unlocked!`
      });
    } else {
      setNotice({
        type: 'error',
        message: result?.message || 'Unable to unlock research.'
      });
    }
  };

  const handleRespec = () => {
    if (totalSpentPoints === 0) {
      setNotice({ type: 'error', message: 'No unlocked research nodes to reset.' });
      return;
    }
    if (typeof respecResearch !== 'function') {
      setNotice({ type: 'error', message: 'Research reset is unavailable.' });
      return;
    }
    const result = respecResearch(totalSpentPoints);
    setNotice({
      type: result?.success ? 'success' : 'error',
      message: result?.message || 'Unable to reset research.'
    });
    if (result?.success) setSelectedId('res_core');
  };

  const handleBack = () => {
    sound.playClick();
    navigationManager.goBack();
  };

  /* RESEARCH NODE CARD */
  const NodeCard = ({ node, number }) => {
    const Icon = node.icon;
    const style = COLORS[node.color];
    const active = selectedId === node.id;
    const done = isUnlocked(node);
    const available = canUnlock(node);

    return (
      <button
        type="button"
        onClick={() => selectNode(node)}
        className={`relative flex min-h-[190px] w-full flex-col rounded-xl border p-3 text-left transition-all duration-200 hover:-translate-y-1 ${
          active
            ? 'border-cyan-300/70 bg-cyan-400/[0.10] shadow-lg shadow-cyan-500/10'
            : 'border-white/10 bg-[#0b1424] hover:border-cyan-400/30'
        }`}
      >
        <div className="mb-3 flex items-center justify-between">
          <span className="text-[9px] font-black tracking-widest text-slate-500">
            NODE {String(number).padStart(2, '0')}
          </span>

          {done ? (
            <span className="rounded-full bg-emerald-400/10 p-1.5 text-emerald-300">
              <Check size={12} />
            </span>
          ) : available ? (
            <span className="rounded-full bg-cyan-400/10 p-1.5 text-cyan-300">
              <Zap size={12} />
            </span>
          ) : (
            <span className="rounded-full bg-slate-700/40 p-1.5 text-slate-500">
              <Lock size={12} />
            </span>
          )}
        </div>

        <div className={`mb-3 flex h-12 w-12 items-center justify-center rounded-xl border ${style.border} ${style.bg} ${style.text} ${active ? `shadow-lg ${style.glow}` : ''}`}>
          <Icon size={24} strokeWidth={1.8} />
        </div>

        <span className={`mb-1 text-[9px] font-black tracking-widest ${style.text}`}>
          {node.category}
        </span>

        <h3 className="text-sm font-bold leading-5 text-white">
          {node.title}
        </h3>

        <div className="mt-auto flex items-center justify-between border-t border-white/[0.08] pt-3">
          <span className="text-[9px] font-bold text-slate-500">
            {node.rarity}
          </span>

          <span className="text-[10px] font-black text-cyan-300">
            {done ? 'ACQUIRED' : `${node.cost} RP`}
          </span>
        </div>

        {active && (
          <div className="mt-2 rounded-md bg-cyan-400/10 py-1 text-center text-[9px] font-black tracking-widest text-cyan-300">
            SELECTED
          </div>
        )}
      </button>
    );
  };

  return (
    <main className="relative w-full min-h-full overflow-x-hidden bg-[#050914] text-white">

      {/* BACKGROUND */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -left-40 top-20 h-96 w-96 rounded-full bg-cyan-500/[0.06] blur-[120px]" />
        <div className="absolute -right-40 top-80 h-96 w-96 rounded-full bg-blue-600/[0.06] blur-[120px]" />
        <div
          className="absolute inset-0 opacity-[0.025]"
          style={{
            backgroundImage:
              'linear-gradient(rgba(34,211,238,.5) 1px, transparent 1px), linear-gradient(90deg, rgba(34,211,238,.5) 1px, transparent 1px)',
            backgroundSize: '40px 40px'
          }}
        />
      </div>

      <div className="relative z-10 mx-auto w-full max-w-[1500px] px-4 py-5 sm:px-6 lg:px-8">

        {/* HEADER */}
        <header className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-cyan-500/20 pb-5">
          <div className="flex items-center gap-3">
            <button
              onClick={handleBack}
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-cyan-400/25 bg-[#0b1424] text-cyan-300 hover:bg-cyan-400/10"
            >
              <ArrowLeft size={19} />
            </button>

            <div>
              <div className="mb-1 flex items-center gap-2 text-[9px] font-black tracking-[0.25em] text-cyan-400">
                <Sparkles size={12} />
                INNER AWAKENING SYSTEM
              </div>

              <h1 className="text-2xl font-black tracking-widest sm:text-3xl">
                RESEARCH <span className="text-cyan-400">TREE</span>
              </h1>

              <p className="mt-1 text-[9px] tracking-widest text-slate-500">
                EVOLVE YOUR KNOWLEDGE. UPGRADE YOUR POTENTIAL.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-3">
            <div className="flex items-center gap-3 rounded-xl border border-cyan-400/30 bg-cyan-400/[0.07] px-4 py-3">
              <FlaskConical size={23} className="text-cyan-300" />
              <div>
                <p className="text-[9px] font-black tracking-widest text-slate-400">RESEARCH POINTS</p>
                <p className="text-xl font-black text-cyan-300">{researchPoints} <span className="text-[10px] text-slate-500">RP</span></p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleRespec}
              disabled={totalSpentPoints === 0 || fitCoins < 200}
              title="Reset unlocked nodes for 200 FitCoins and refund their research points"
              className="flex min-h-10 items-center gap-2 rounded-xl border border-amber-400/30 bg-amber-400/[0.07] px-3 py-2 text-[9px] font-black tracking-wider text-amber-200 transition hover:border-amber-300 hover:bg-amber-400/15 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <RotateCcw size={14} /> RESET TREE · 200 FITCOINS
            </button>
          </div>
        </header>

        {/* SUMMARY */}
        <section className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-white/10 bg-[#0b1424] p-4">
            <div className="mb-2 flex justify-between text-[9px] font-black tracking-widest text-slate-500">
              TOTAL RESEARCH
              <Microscope size={15} className="text-cyan-300" />
            </div>
            <p className="text-2xl font-black">
              {NODES.length} <span className="text-xs text-slate-500">NODES</span>
            </p>
          </div>

          <div className="rounded-xl border border-white/10 bg-[#0b1424] p-4">
            <div className="mb-2 flex justify-between text-[9px] font-black tracking-widest text-slate-500">
              UNLOCKED
              <Award size={15} className="text-emerald-300" />
            </div>
            <p className="text-2xl font-black text-emerald-300">
              {completed} <span className="text-xs text-slate-500">/ {NODES.length}</span>
            </p>
          </div>

          <div className="rounded-xl border border-white/10 bg-[#0b1424] p-4">
            <div className="mb-2 flex justify-between text-[9px] font-black tracking-widest text-slate-500">
              COMPLETION
              <Target size={15} className="text-amber-300" />
            </div>
            <p className="text-2xl font-black text-amber-300">
              {progress}%
            </p>
          </div>
        </section>

        {/* PROGRESS */}
        <section className="mb-6 rounded-xl border border-cyan-400/20 bg-[#0b1424] p-4">
          <div className="mb-3 flex items-center justify-between gap-3">
            <div>
              <p className="text-[9px] font-black tracking-widest text-cyan-400">
                SYSTEM PROGRESSION
              </p>
              <h2 className="mt-1 text-sm font-bold">Research development</h2>
            </div>
            <span className="text-[10px] font-black text-cyan-300">
              {completed}/{NODES.length} COMPLETE
            </span>
          </div>

          <div className="h-2 overflow-hidden rounded-full bg-slate-800">
            <div
              className="h-full rounded-full bg-gradient-to-r from-cyan-500 to-purple-400 transition-all duration-700"
              style={{ width: `${progress}%` }}
            />
          </div>
        </section>

        {/* ALERT */}
        {notice && (
          <div className={`mb-5 flex items-center gap-3 rounded-xl border p-3 text-xs ${
            notice.type === 'success'
              ? 'border-emerald-400/30 bg-emerald-400/10 text-emerald-300'
              : 'border-red-400/30 bg-red-400/10 text-red-300'
          }`}>
            {notice.type === 'success' ? <Check size={16} /> : <Lock size={16} />}
            <span className="flex-1">{notice.message}</span>
            <button onClick={() => setNotice(null)} aria-label="Dismiss">
              <X size={15} />
            </button>
          </div>
        )}

        {/* CONTENT */}
        <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-[minmax(0,1.35fr)_minmax(320px,0.65fr)]">

          {/* RESEARCH NETWORK */}
          <section className="min-w-0 rounded-2xl border border-white/10 bg-[#081120]/95 p-4 sm:p-5">

            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <Brain size={17} className="text-cyan-300" />
                  <h2 className="text-base font-black tracking-wider">
                    RESEARCH NETWORK
                  </h2>
                </div>
                <p className="mt-1 text-[10px] text-slate-500">
                  Select a node to inspect its specifications.
                </p>
              </div>

              <div className="relative w-full sm:w-48">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                <input
                  value={search}
                  onChange={event => setSearch(event.target.value)}
                  placeholder="Search research..."
                  className="w-full rounded-lg border border-white/10 bg-[#050914] py-2 pl-9 pr-3 text-xs text-white outline-none focus:border-cyan-400/50"
                />
              </div>
            </div>

            {search.trim() ? (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {filteredNodes.map(node => (
                  <NodeCard
                    key={node.id}
                    node={node}
                    number={NODES.indexOf(node) + 1}
                  />
                ))}
                {filteredNodes.length === 0 && (
                  <p className="col-span-full py-8 text-center text-xs text-slate-500">
                    No research nodes found.
                  </p>
                )}
              </div>
            ) : (
              <div className="space-y-5">

                {/* ROOT */}
                <div className="mx-auto max-w-[210px]">
                  <NodeCard node={NODES[0]} number={1} />
                </div>

                {/* BRANCH CONNECTOR */}
                <div className="flex justify-center">
                  <div className="h-7 w-px bg-gradient-to-b from-cyan-400/70 to-slate-700" />
                </div>

                {/* BRANCHES */}
                <div className="grid grid-cols-2 gap-3 sm:gap-5">
                  <div>
                    <div className="mx-auto mb-2 h-1 w-1 rounded-full bg-blue-400" />
                    <NodeCard node={NODES[1]} number={2} />
                  </div>
                  <div>
                    <div className="mx-auto mb-2 h-1 w-1 rounded-full bg-cyan-400" />
                    <NodeCard node={NODES[2]} number={3} />
                  </div>
                </div>

                {/* PROTEIN PATH */}
                <div className="flex justify-center">
                  <div className="h-7 w-px border-l border-dashed border-purple-400/60" />
                </div>

                <div className="mx-auto max-w-[210px]">
                  <NodeCard node={NODES[3]} number={4} />
                </div>

                {/* RECOVERY PATH */}
                <div className="flex justify-center">
                  <div className="h-7 w-px border-l border-dashed border-amber-400/60" />
                </div>

                <div className="mx-auto max-w-[210px]">
                  <NodeCard node={NODES[4]} number={5} />
                </div>
              </div>
            )}

            <div className="mt-5 flex flex-wrap gap-4 border-t border-white/10 pt-4 text-[9px] font-bold tracking-wider text-slate-500">
              <span className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-emerald-400" />
                UNLOCKED
              </span>
              <span className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-cyan-400" />
                AVAILABLE
              </span>
              <span className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-slate-600" />
                LOCKED
              </span>
            </div>
          </section>

          {/* SPECIFICATIONS */}
          <aside className="h-fit min-w-0 overflow-hidden rounded-2xl border border-cyan-400/20 bg-[#0b1424]/95 xl:sticky xl:top-5">

            <div className="border-b border-cyan-400/15 bg-cyan-400/[0.04] p-5">
              <div className="mb-4 flex items-center justify-between">
                <span className="text-[9px] font-black tracking-[0.25em] text-cyan-400">
                  RESEARCH SPECIFICATIONS
                </span>
                <BookOpen size={17} className="text-cyan-400" />
              </div>

              {(() => {
                const Icon = selectedNode.icon;
                const style = COLORS[selectedNode.color];

                return (
                  <>
                    <div className={`mb-4 flex h-14 w-14 items-center justify-center rounded-xl border ${style.border} ${style.bg} ${style.text}`}>
                      <Icon size={28} />
                    </div>
                    <p className={`mb-2 text-[9px] font-black tracking-widest ${style.text}`}>
                      {selectedNode.category} / {selectedNode.rarity}
                    </p>
                    <h2 className="text-xl font-black leading-tight">
                      {selectedNode.title}
                    </h2>
                    <p className="mt-2 text-[9px] tracking-widest text-slate-500">
                      RESEARCH ID: {selectedNode.id.toUpperCase()}
                    </p>
                  </>
                );
              })()}
            </div>

            <div className="space-y-5 p-5">
              <div>
                <h3 className="mb-2 text-[9px] font-black tracking-widest text-slate-500">
                  OVERVIEW
                </h3>
                <p className="text-xs leading-6 text-slate-300">
                  {selectedNode.description}
                </p>
              </div>

              <div>
                <h3 className="mb-3 text-[9px] font-black tracking-widest text-slate-500">
                  RESEARCH OBJECTIVES
                </h3>
                <div className="space-y-3">
                  {selectedNode.details.map((detail, index) => (
                    <div key={index} className="flex items-start gap-2 text-xs leading-5 text-slate-300">
                      <Check size={13} className="mt-1 shrink-0 text-cyan-300" />
                      {detail}
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-xl border border-cyan-400/20 bg-cyan-400/[0.05] p-4">
                <div className="mb-2 flex items-center gap-2 text-[9px] font-black tracking-widest text-cyan-300">
                  <Zap size={13} />
                  RESEARCH EFFECT
                </div>
                <p className="text-sm font-black text-white">
                  {selectedNode.effect}
                </p>
                {selectedNode.id !== 'res_core' && selectedNode.id !== 'res_step_xp' && (
                  <p className="mt-2 text-[9px] leading-5 text-slate-500">
                    Knowledge unlock only. Additional gameplay effects are not configured.
                  </p>
                )}
              </div>

              <div className="rounded-xl border border-white/10 bg-black/20 p-4">
                <div className="mb-3 flex justify-between text-xs">
                  <span className="text-slate-500">Research cost</span>
                  <b className="text-cyan-300">{selectedNode.cost} RP</b>
                </div>
                <div className="mb-3 flex justify-between text-xs">
                  <span className="text-slate-500">Available points</span>
                  <b>{researchPoints} RP</b>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-slate-500">Node status</span>
                  <b className={isUnlocked(selectedNode) ? 'text-emerald-300' : 'text-amber-300'}>
                    {isUnlocked(selectedNode) ? 'UNLOCKED' : 'LOCKED'}
                  </b>
                </div>
              </div>

              <button
                type="button"
                onClick={handleUnlock}
                disabled={isUnlocked(selectedNode) || !canUnlock(selectedNode)}
                className={`flex w-full items-center justify-center gap-2 rounded-xl px-4 py-4 text-[10px] font-black tracking-widest transition-all ${
                  isUnlocked(selectedNode)
                    ? 'cursor-default border border-emerald-400/20 bg-emerald-400/10 text-emerald-300'
                    : canUnlock(selectedNode)
                      ? 'bg-gradient-to-r from-cyan-500 to-blue-500 text-[#03101b] shadow-lg shadow-cyan-500/20 hover:brightness-110'
                      : 'cursor-not-allowed border border-white/10 bg-slate-800 text-slate-500'
                }`}
              >
                {isUnlocked(selectedNode) ? (
                  <><Check size={16} /> RESEARCH UNLOCKED</>
                ) : canUnlock(selectedNode) ? (
                  <><Zap size={15} /> UNLOCK RESEARCH</>
                ) : (
                  <><Lock size={15} /> {researchPoints < selectedNode.cost ? 'INSUFFICIENT POINTS' : 'PREREQUISITE REQUIRED'}</>
                )}
              </button>

              <p className="text-center text-[9px] leading-5 text-slate-600">
                Powered by the Inner Awakening Research System.
              </p>
            </div>
          </aside>
        </div>

        <footer className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 py-5">
          <div className="flex items-center gap-2 text-[9px] font-bold tracking-widest text-slate-500">
            <FlaskConical size={14} className="text-cyan-400" />
            INNER AWAKENING • RESEARCH DIVISION
          </div>
          <span className="text-[9px] tracking-widest text-slate-600">
            KNOWLEDGE IS POWER
          </span>
        </footer>
      </div>
    </main>
  );
}
