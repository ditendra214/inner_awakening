import React, { useState } from 'react';
import { ArrowLeft, Check, Lock, RotateCcw, Sparkles } from 'lucide-react';
import { useGame } from '../context/GameContext';
import { navigationManager } from '../services/navigationManager';
import { sound } from '../services/soundEngine';
import { SciFiIcon } from '../components/icons/GameIcons';

const RESEARCH_NODES = [
  {
    id: 'res_core',
    branch: 'Core',
    title: 'Awakened Metabolism',
    cost: 0,
    prereq: null,
    effect: 'Baseline System Neural Link active (+0% base)',
    desc: 'Establishes the central bio-kinetic research nexus.'
  },
  {
    id: 'res_step_xp',
    branch: 'Endurance',
    title: 'Kinetic Step Multiplier',
    cost: 2,
    prereq: 'res_core',
    effect: '+10% Step XP on all validated step logs',
    desc: 'Amplifies aerobic step telemetry into additional Hunter XP.'
  },
  {
    id: 'res_endurance_plus',
    branch: 'Endurance',
    title: 'Endurance +1 Matrix',
    cost: 3,
    prereq: 'res_step_xp',
    effect: '+15% Stamina Recovery & Fatigue Buffer',
    desc: 'Optimizes mitochondrial pacing during high-volume cardio.'
  },
  {
    id: 'res_coin_flux',
    branch: 'Economy',
    title: 'FitCoin Conversion Flux',
    cost: 2,
    prereq: 'res_core',
    effect: '+12% FitCoins from Daily Missions',
    desc: 'Extracts extra kinetic credits from completed trials.'
  },
  {
    id: 'res_hiit_unlock',
    branch: 'Combat',
    title: 'Overdrive HIIT Protocol',
    cost: 3,
    prereq: 'res_coin_flux',
    effect: 'Unlocks Elite Boss Workout Multipliers',
    desc: 'Unlocks high-intensity interval conditioning bonuses.'
  }
];

export const ResearchPage = () => {
  const {
    fitCoins,
    researchPoints,
    unlockedResearchNodes,
    unlockResearchNode,
    respecResearch
  } = useGame();

  const [selectedNode, setSelectedNode] = useState(RESEARCH_NODES[1]);
  const [feedback, setFeedback] = useState('');

  const isUnlocked = (id) => unlockedResearchNodes.includes(id);
  const canUnlock = (node) =>
    !isUnlocked(node.id) &&
    (!node.prereq || isUnlocked(node.prereq)) &&
    researchPoints >= node.cost;

  const totalSpentPoints = RESEARCH_NODES.reduce(
    (sum, n) => (n.id !== 'res_core' && isUnlocked(n.id) ? sum + n.cost : sum),
    0
  );

  const handleUnlock = () => {
    const res = unlockResearchNode(selectedNode.id, selectedNode.cost);
    setFeedback(res.message);
  };

  const handleRespec = () => {
    if (totalSpentPoints === 0) {
      setFeedback('No unlocked research nodes to reset.');
      return;
    }
    const res = respecResearch(totalSpentPoints);
    setFeedback(res.message);
  };

  return (
    <div className="w-full h-full flex flex-col bg-[#050812] text-slate-100 select-none overflow-hidden">
      {/* Header */}
      <header className="h-16 px-6 border-b border-cyan-500/20 bg-[#070b16]/90 flex items-center justify-between backdrop-blur-md">
        <div className="flex items-center space-x-4">
          <button
            onClick={() => {
              sound.playClick();
              navigationManager.goBack();
            }}
            className="flex items-center space-x-2 px-3 py-1.5 rounded-xl bg-slate-900/80 hover:bg-cyan-500/20 text-slate-300 hover:text-cyan-300 border border-slate-700/60 hover:border-cyan-400 transition-all"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="font-cyber text-xs font-bold uppercase">BACK</span>
          </button>

          <div className="flex items-center space-x-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-cyan-500 to-indigo-600 flex items-center justify-center text-white shadow-[0_0_14px_rgba(24,186,250,0.5)]">
              <SciFiIcon name="research" size={20} />
            </div>
            <div>
              <h1 className="font-cyber font-black text-base tracking-wider text-white uppercase gold-glow-text">
                BIO-TECH RESEARCH TREE
              </h1>
              <p className="text-[10px] text-slate-400 font-mono">
                Unlock Permanent Fitness &amp; Progression Nodes
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center space-x-3">
          <div className="px-3 py-1.5 rounded-xl bg-cyan-950/50 border border-cyan-400/50 text-cyan-200 font-mono text-xs font-bold">
            🔬 {researchPoints} RESEARCH PTS
          </div>
          <button
            type="button"
            onClick={handleRespec}
            className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-amber-500/20 border border-slate-700 hover:border-amber-400 text-xs font-cyber font-bold uppercase text-amber-300 flex items-center gap-1.5"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>RESPEC (200 🪙)</span>
          </button>
        </div>
      </header>

      {/* Body */}
      <div className="flex-1 grid grid-cols-12 gap-6 p-6 overflow-y-auto">
        {/* Tech Tree Nodes */}
        <div className="col-span-12 lg:col-span-8 bg-[#080e1d]/90 border border-cyan-500/30 rounded-3xl p-6 space-y-5 relative">
          <div className="text-[11px] font-mono text-cyan-300">
            Select a node to inspect prerequisites and spend Research Points.
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {RESEARCH_NODES.map((node) => {
              const unlocked = isUnlocked(node.id);
              const prereqMet = !node.prereq || isUnlocked(node.prereq);
              const isSelected = selectedNode.id === node.id;

              return (
                <button
                  key={node.id}
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    setSelectedNode(node);
                  }}
                  className={`p-4 rounded-2xl border text-left transition-all relative ${
                    isSelected ? 'ring-2 ring-amber-400' : ''
                  } ${
                    unlocked
                      ? 'bg-cyan-950/35 border-cyan-400 shadow-[0_0_18px_rgba(24,186,250,0.22)]'
                      : prereqMet
                        ? 'bg-slate-900/90 border-amber-500/50 hover:border-amber-400'
                        : 'bg-slate-950/70 border-slate-800 opacity-60'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[10px] font-mono uppercase tracking-wider text-cyan-300">
                      {node.branch}
                    </span>
                    {unlocked ? (
                      <span className="text-[10px] font-mono text-emerald-300 flex items-center gap-1">
                        <Check className="w-3.5 h-3.5" /> UNLOCKED
                      </span>
                    ) : (
                      <span className="text-[10px] font-mono text-amber-300 flex items-center gap-1">
                        <Lock className="w-3 h-3" /> {node.cost} PTS
                      </span>
                    )}
                  </div>
                  <div className="font-cyber text-sm font-black text-white">{node.title}</div>
                  <div className="text-xs text-slate-300 mt-1">{node.effect}</div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Detail Panel */}
        <div className="col-span-12 lg:col-span-4 bg-[#080e1d]/90 border border-slate-800 rounded-3xl p-6 flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-cyan-400 font-cyber text-xs uppercase">
              <Sparkles className="w-4 h-4" />
              <span>NODE SPECIFICATION</span>
            </div>
            <h2 className="font-cyber text-xl font-black text-white">{selectedNode.title}</h2>
            <p className="text-xs text-slate-300 leading-relaxed">{selectedNode.desc}</p>

            <div className="p-3 rounded-xl bg-slate-900/90 border border-slate-700/70 space-y-1.5 text-xs font-mono">
              <div className="flex justify-between">
                <span className="text-slate-400">Cost:</span>
                <span className="text-amber-300 font-bold">{selectedNode.cost} Research Pts</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Effect:</span>
                <span className="text-cyan-300 font-bold text-right">{selectedNode.effect}</span>
              </div>
              {selectedNode.prereq && (
                <div className="flex justify-between">
                  <span className="text-slate-400">Requires:</span>
                  <span className="text-slate-200">
                    {RESEARCH_NODES.find((n) => n.id === selectedNode.prereq)?.title}
                  </span>
                </div>
              )}
            </div>

            {feedback && (
              <div className="p-2.5 rounded-xl bg-cyan-500/15 border border-cyan-400/40 text-xs font-mono text-cyan-200">
                {feedback}
              </div>
            )}
          </div>

          <button
            type="button"
            disabled={!canUnlock(selectedNode)}
            onClick={handleUnlock}
            className={`w-full py-3 rounded-xl font-cyber text-xs font-black uppercase tracking-wider transition-all ${
              isUnlocked(selectedNode.id)
                ? 'bg-emerald-950/60 text-emerald-300 border border-emerald-500/40 cursor-default'
                : canUnlock(selectedNode)
                  ? 'bg-gradient-to-r from-cyan-400 to-blue-500 text-black shadow-[0_0_20px_rgba(24,186,250,0.4)] hover:brightness-110'
                  : 'bg-slate-800 text-slate-500 border border-slate-700 cursor-not-allowed'
            }`}
          >
            {isUnlocked(selectedNode.id)
              ? '✓ NODE UNLOCKED'
              : canUnlock(selectedNode)
                ? `UNLOCK NODE (${selectedNode.cost} PTS)`
                : 'PREREQUISITE / POINTS NEEDED'}
          </button>
        </div>
      </div>
    </div>
  );
};
