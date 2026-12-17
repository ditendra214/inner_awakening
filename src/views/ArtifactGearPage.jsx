import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Activity, ArrowLeft, Check, ChevronDown, Coins, Diamond, LockKeyhole, Search, Sparkles, Zap } from 'lucide-react';
import { useGame } from '../context/GameContext';
import { INITIAL_ARTIFACT_CORES } from '../data/artifactGearDatabase';
import { CharacterViewer3D } from '../components/CharacterViewer3D';
import { InventoryItemArtwork } from '../components/inventory/InventoryItemArtwork';
import { navigationManager } from '../services/navigationManager';
import './InventoryPage.css';

export { INITIAL_ARTIFACT_CORES } from '../data/artifactGearDatabase';

const ARTIFACT_FILTERS = [
  { id: 'all', label: 'ALL CORES' },
  { id: 'strength', label: 'STRENGTH' },
  { id: 'endurance', label: 'ENDURANCE' },
  { id: 'speed', label: 'SPEED' },
  { id: 'recovery', label: 'RECOVERY' },
  { id: 'focus', label: 'FOCUS' }
];

const COIN_FORMAT = (amount) => (amount ?? 0).toLocaleString();

export const ArtifactGearPage = () => {
  const {
    sound,
    fitCoins = 0,
    blueCrystals = 0,
    level = 1,
    attributes = {},
    purchasedArtifacts = [],
    buyArtifactGear,
    reduceMotion = false
  } = useGame();

  const [activeFilter, setActiveFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedArtifactId, setSelectedArtifactId] = useState(INITIAL_ARTIFACT_CORES[0]?.id ?? '');
  const [previewModel, setPreviewModel] = useState('michelle');
  const [toast, setToast] = useState('');
  const toastTimerRef = useRef(null);
  const ownedCount = purchasedArtifacts.length;

  useEffect(() => () => window.clearTimeout(toastTimerRef.current), []);

  const filteredArtifacts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return INITIAL_ARTIFACT_CORES.filter((artifact) => {
      const matchesSlot = activeFilter === 'all' || artifact.slot === activeFilter;
      const matchesQuery = !query || `${artifact.name} ${artifact.description} ${artifact.rarity} ${artifact.primaryStat}`.toLowerCase().includes(query);
      return matchesSlot && matchesQuery;
    });
  }, [activeFilter, searchQuery]);

  const selectedArtifact = INITIAL_ARTIFACT_CORES.find((artifact) => artifact.id === selectedArtifactId)
    || filteredArtifacts[0]
    || null;
  const isOwned = (artifact) => purchasedArtifacts.includes(artifact.id);

  const showNotice = (message) => {
    setToast(message);
    window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(''), 2600);
  };

  const chooseFilter = (filter) => {
    sound?.playClick?.();
    setActiveFilter(filter);
    const next = INITIAL_ARTIFACT_CORES.find((artifact) => filter === 'all' || artifact.slot === filter);
    if (next) setSelectedArtifactId(next.id);
  };

  const buySelected = () => {
    if (!selectedArtifact) return;
    const result = buyArtifactGear?.(selectedArtifact.id);
    showNotice(result?.success ? `${selectedArtifact.name} added to your collection` : result?.reason || 'Could not purchase this core.');
  };

  const openUpgradeWorkbench = () => {
    if (!selectedArtifact) return;
    sound?.playClick?.();
    navigationManager.openPage('upgrade', { artifactId: selectedArtifact.id });
  };

  const getArtworkItem = (artifact) => ({
    ...artifact,
    itemId: artifact.id,
    slot: 'artifact',
    visual: { color: artifact.color, accentColor: artifact.color }
  });

  return (
    <div className={`inventory-screen artifact-gear-screen ${reduceMotion ? 'inventory-reduced-motion' : ''}`}>
      <img className="inventory-city-bg artifact-city-bg" src="/assets/neon-inventory-city.svg" alt="" aria-hidden="true" />
      <div className="inventory-vignette artifact-vignette" aria-hidden="true" />

      <header className="inventory-topbar artifact-topbar">
        <div className="inventory-brand-group">
          <button type="button" className="inventory-back-button" onClick={() => { sound?.playClick?.(); navigationManager.goBack(); }} aria-label="Return to lobby" title="Return to lobby">
            <ArrowLeft size={19} />
          </button>
          <div className="inventory-brand-mark artifact-brand-mark" aria-hidden="true">IA</div>
          <div className="inventory-brand-copy">
            <span className="inventory-eyebrow">NEO-ARCADIA // CORE EXCHANGE</span>
            <h1>ARTIFACT GEAR</h1>
          </div>
        </div>
        <div className="inventory-topbar-meta artifact-topbar-meta">
          <span className="inventory-level-chip"><Sparkles size={14} /> LEVEL {level}</span>
          <span className="inventory-credits-chip"><Coins size={17} /> {COIN_FORMAT(fitCoins)} <small>FITCOINS</small></span>
          <span className="inventory-level-chip artifact-crystals-chip"><Diamond size={15} /> {COIN_FORMAT(blueCrystals)} <small>CRYSTALS</small></span>
          <label className="inventory-search">
            <Search size={17} aria-hidden="true" />
            <input value={searchQuery} onChange={(event) => setSearchQuery(event.target.value)} placeholder="Search core exchange..." aria-label="Search artifact gear" />
            {searchQuery && <button type="button" aria-label="Clear search" onClick={() => setSearchQuery('')}>×</button>}
          </label>
        </div>
      </header>

      <main className="inventory-layout artifact-layout">
        <aside className="inventory-player-column">
          <section className="inventory-glass-panel inventory-stats-panel">
            <div className="inventory-panel-heading">
              <span className="inventory-heading-icon artifact-heading-icon"><Activity size={16} /></span>
              <div><small>ATHLETE PROFILE</small><h2>FIELD STATUS</h2></div>
              <span className="inventory-live-dot">LIVE</span>
            </div>
            <div className="inventory-level-row"><span>LEVEL</span><b>{String(level).padStart(2, '0')}</b><i>ACTIVE</i></div>
            <div className="inventory-health-row"><span><Zap size={14} /> ENERGY</span><b>{attributes.energy ?? 100} / 100</b></div>
            <div className="inventory-health-track artifact-health-track"><i /></div>
            <div className="inventory-stat-grid">
              <div><small>STRENGTH</small><b>{attributes.strength ?? 10}</b></div>
              <div><small>STAMINA</small><b>{attributes.stamina ?? 10}</b></div>
              <div><small>ENERGY</small><b>{attributes.energy ?? 100}</b></div>
              <div><small>FLEXIBILITY</small><b>{attributes.flexibility ?? 10}</b></div>
            </div>
          </section>

          <section className="inventory-glass-panel inventory-slots-panel artifact-collection-panel">
            <div className="inventory-panel-heading">
              <span className="inventory-heading-icon artifact-heading-icon"><Diamond size={16} /></span>
              <div><small>RELIC CAPACITY</small><h2>CORE COLLECTION</h2></div>
              <b className="inventory-slot-count">{ownedCount}/{INITIAL_ARTIFACT_CORES.length}</b>
            </div>
            <div className="inventory-slot-list">
              {INITIAL_ARTIFACT_CORES.map((artifact) => {
                const owned = isOwned(artifact);
                return (
                  <button className={`inventory-slot ${owned ? 'filled' : ''}`} key={artifact.id} type="button" onClick={() => chooseFilter(artifact.slot)} title={`Browse ${artifact.name}`}>
                    <span className="inventory-slot-glyph artifact-slot-glyph" style={{ '--artifact-color': artifact.color }}>{artifact.icon}</span>
                    <span className="inventory-slot-copy"><small>{artifact.slot.toUpperCase()} CORE</small><b>{owned ? artifact.name : 'AVAILABLE IN EXCHANGE'}</b></span>
                    <span className="inventory-slot-status">{owned ? <Check size={13} /> : '＋'}</span>
                  </button>
                );
              })}
            </div>
            <div className="inventory-loadout-foot"><span>COLLECTION SYNC</span><b><i /> ONLINE</b></div>
          </section>
        </aside>

        <section className="inventory-vault-panel artifact-vault-panel">
          <div className="inventory-vault-header">
            <div>
              <span className="inventory-eyebrow">RELIC MARKET // {INITIAL_ARTIFACT_CORES.length} CORES</span>
              <h2>ARTIFACT EXCHANGE <span>— SELECT A CORE</span></h2>
            </div>
            <span className="artifact-shop-status"><i /> STORE OPEN</span>
          </div>
          <nav className="inventory-category-strip artifact-category-strip" aria-label="Artifact core categories">
            {ARTIFACT_FILTERS.map((filter) => (
              <button key={filter.id} type="button" className={activeFilter === filter.id ? 'active' : ''} onClick={() => chooseFilter(filter.id)}>
                {filter.label}
                {filter.id === 'all' && <span>{INITIAL_ARTIFACT_CORES.length}</span>}
              </button>
            ))}
          </nav>
          <div className="inventory-grid-scroll">
            {filteredArtifacts.length ? (
              <div className="inventory-item-grid artifact-item-grid">
                {filteredArtifacts.map((artifact, index) => {
                  const owned = isOwned(artifact);
                  const selected = selectedArtifact?.id === artifact.id;
                  return (
                    <button
                      key={artifact.id}
                      type="button"
                      className={`inventory-item-card artifact-item-card rarity-${artifact.rarity.toLowerCase()} ${selected ? 'selected' : ''} ${owned ? 'artifact-owned' : ''}`}
                      style={{ '--item-delay': `${index * 35}ms` }}
                      onClick={() => { sound?.playClick?.(); setSelectedArtifactId(artifact.id); }}
                      aria-pressed={selected}
                    >
                      <span className="inventory-item-quantity">{owned ? 'OWNED' : 'IN STORE'}</span>
                      <span className="artifact-level-tag">LV {artifact.level}/{artifact.maxLevel}</span>
                      <InventoryItemArtwork item={getArtworkItem(artifact)} />
                      <span className="inventory-item-name">{artifact.name}</span>
                      <span className="inventory-item-rarity">{artifact.rarity}</span>
                      <span className={`artifact-item-cost ${fitCoins < artifact.storePrice && !owned ? 'unaffordable' : ''}`}>
                        {owned ? <><Check size={12} /> IN COLLECTION</> : <><Coins size={12} /> {COIN_FORMAT(artifact.storePrice)} FITCOINS</>}
                      </span>
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="inventory-empty-state"><Search size={26} /><b>NO CORES FOUND</b><span>Try another core name or category.</span></div>
            )}
          </div>
          <footer className="inventory-vault-footer artifact-vault-footer">
            <span><i /> SECURE CORE STORAGE</span>
            <b>{filteredArtifacts.length} VISIBLE <span> / {INITIAL_ARTIFACT_CORES.length} TOTAL</span></b>
            <ChevronDown size={15} />
          </footer>
        </section>

        <aside className="inventory-inspector-column">
          <section className="inventory-glass-panel inventory-preview-panel artifact-preview-panel">
            <div className="inventory-preview-heading"><span><i /> CORE SYNC PREVIEW</span><b>3D</b></div>
            <div className="inventory-preview-model">
              <div className="inventory-preview-aura artifact-preview-aura" />
              <CharacterViewer3D
                className="inventory-character-viewer"
                selectedModelProp={previewModel}
                previewAnimation="Idle"
                showTopBar={false}
                showBottomBar={false}
                compact
                cinematicCamera={false}
                reduceMotion={reduceMotion}
              />
              <div className="inventory-preview-label">{previewModel === 'michelle' ? 'MICHELLE // FIT' : 'ATHLETE // FIT'}</div>
            </div>
            <div className="inventory-preview-switch artifact-preview-switch" aria-label="Preview athlete">
              <button type="button" className={previewModel === 'normal_man' ? 'active' : ''} onClick={() => setPreviewModel('normal_man')}>ATHLETE</button>
              <button type="button" className={previewModel === 'michelle' ? 'active' : ''} onClick={() => setPreviewModel('michelle')}>MICHELLE</button>
            </div>
          </section>

          {selectedArtifact ? (
            <section className="inventory-glass-panel inventory-item-inspector artifact-item-inspector">
              <div className="inventory-inspector-topline"><span>CORE INTEL</span><span className={`inventory-rarity-label rarity-text-${selectedArtifact.rarity.toLowerCase()}`}>{selectedArtifact.rarity}</span></div>
              <div className="inventory-selected-item-art artifact-selected-art"><span>{selectedArtifact.icon}</span><i /></div>
              <h2>{selectedArtifact.name}</h2>
              <p>{selectedArtifact.description}</p>
              <div className="artifact-core-spec">
                <span>{selectedArtifact.primaryStat}</span><b>+{selectedArtifact.statValue}</b>
                <small>{selectedArtifact.statBonus}</small>
              </div>
              <div className="artifact-price-panel">
                <span>{isOwned(selectedArtifact) ? 'OWNERSHIP' : 'STORE PRICE'}</span>
                <b>{isOwned(selectedArtifact) ? <><Check size={15} /> ACQUIRED</> : <><Coins size={15} /> {COIN_FORMAT(selectedArtifact.storePrice)} FITCOINS</>}</b>
                {!isOwned(selectedArtifact) && fitCoins < selectedArtifact.storePrice && <small>Earn {COIN_FORMAT(selectedArtifact.storePrice - fitCoins)} more FitCoins to buy this core.</small>}
              </div>
              {isOwned(selectedArtifact) ? (
                <button type="button" className="inventory-equip-button artifact-buy-button artifact-upgrade-button" onClick={openUpgradeWorkbench}>
                  <Zap size={16} /> OPEN UPGRADE WORKBENCH
                </button>
              ) : (
                <button type="button" className="inventory-equip-button artifact-buy-button" onClick={buySelected} disabled={fitCoins < selectedArtifact.storePrice}>
                  {fitCoins >= selectedArtifact.storePrice ? <><Diamond size={16} /> ACQUIRE CORE</> : <><LockKeyhole size={16} /> NOT ENOUGH FITCOINS</>}
                </button>
              )}
            </section>
          ) : (
            <section className="inventory-glass-panel inventory-item-inspector inventory-empty-inspector"><Sparkles size={24} /><span>Select a core to inspect it.</span></section>
          )}
        </aside>
      </main>

      {toast && <div className="inventory-toast artifact-toast" role="status">{toast}</div>}
    </div>
  );
};
