import React, { useState } from 'react';
import { ArrowLeft, PawPrint, UserRound } from 'lucide-react';
import { useGame } from '../context/GameContext';
import { navigationManager } from '../services/navigationManager';
import { sound } from '../services/soundEngine';
import { SciFiIcon } from '../components/icons/GameIcons';
import { VaultCharacterGallery } from '../components/vault/VaultCharacterGallery';
import { PetVaultGallery } from '../components/vault/PetVaultGallery';

const VAULT_SECTIONS = [
  { id: 'characters', label: 'CHARACTERS', icon: UserRound },
  { id: 'pets', label: 'PETS', icon: PawPrint }
];

export const VaultPage = () => {
  const { fitCoins, blueCrystals } = useGame();
  const [activeSection, setActiveSection] = useState('characters');

  return (
    <div className="flex h-full w-full flex-col overflow-hidden bg-[#050812] text-slate-100 select-none">
      <header className="flex h-16 shrink-0 items-center justify-between border-b border-cyan-500/20 bg-[#070b16]/95 px-4 sm:px-6 backdrop-blur-md">
        <div className="flex min-w-0 items-center gap-3 sm:gap-4">
          <button type="button" aria-label="Back to lobby" onClick={() => { sound.playClick(); navigationManager.goBack(); }} className="flex min-h-10 shrink-0 items-center gap-2 rounded-xl border border-slate-700/70 bg-slate-900/80 px-3 py-2 text-slate-300 transition-colors hover:border-cyan-400 hover:text-cyan-200">
            <ArrowLeft className="h-4 w-4" /><span className="font-cyber text-xs font-bold uppercase">BACK</span>
          </button>
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-cyan-400 to-blue-700 text-black shadow-[0_0_14px_rgba(34,211,238,0.42)]"><SciFiIcon name="vault" size={20} /></div>
            <div className="min-w-0"><h1 className="truncate font-cyber text-base font-black tracking-wider text-white gold-glow-text">MONARCH VAULT</h1><p className="truncate text-[9px] font-mono text-slate-400">Fighters and companions</p></div>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          <div className="rounded-xl border border-amber-500/30 bg-amber-950/40 px-3 py-1.5 font-mono text-xs font-bold text-amber-300">🪙 {(fitCoins ?? 0).toLocaleString()}</div>
          <div className="rounded-xl border border-cyan-500/30 bg-cyan-950/40 px-3 py-1.5 font-mono text-xs font-bold text-cyan-300">💎 {(blueCrystals ?? 0).toLocaleString()}</div>
        </div>
      </header>

      <nav className="flex shrink-0 items-center gap-2 border-b border-slate-800/80 bg-[#070d19] px-4 py-3 sm:gap-3 sm:px-6" aria-label="Vault collection type">
        {VAULT_SECTIONS.map(section => {
          const Icon = section.icon;
          const selected = activeSection === section.id;
          return <button key={section.id} type="button" aria-pressed={selected} onClick={() => { sound.playClick(); setActiveSection(section.id); }} className={`flex min-h-10 flex-1 items-center justify-center gap-2 rounded-xl px-3 py-2 font-cyber text-[10px] font-black tracking-wider transition-all sm:flex-none sm:px-5 sm:text-xs ${selected ? 'border border-cyan-300/80 bg-gradient-to-r from-cyan-500 to-sky-400 text-[#03111a] shadow-[0_0_18px_rgba(34,211,238,0.32)]' : 'border border-slate-800 bg-slate-900 text-slate-300 hover:border-cyan-500/60 hover:text-cyan-200'}`}><Icon size={15} />{section.label}</button>;
        })}
      </nav>

      <main className="min-h-0 flex-1 overflow-hidden p-2 sm:p-3">
        {activeSection === 'characters' ? <VaultCharacterGallery /> : <PetVaultGallery />}
      </main>
    </div>
  );
};
