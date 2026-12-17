import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity, ArrowLeft, Check, ChevronDown, Coins, Filter, Heart,
  LockKeyhole, Search, Shield, Sparkles, Zap
} from 'lucide-react';
import { useGame } from '../context/GameContext';
import { ITEM_DATABASE } from '../data/itemDatabase';
import { navigationManager } from '../services/navigationManager';
import { CharacterViewer3D } from '../components/CharacterViewer3D';
import { InventoryItemArtwork } from '../components/inventory/InventoryItemArtwork';
import './InventoryPage.css';

const INVENTORY_FILTERS = [
  { id: 'all', label: 'ALL GEAR' },
  { id: 'top', label: 'TORSO' },
  { id: 'bottom', label: 'LOWER BODY' },
  { id: 'shoes', label: 'FOOTWEAR' },
  { id: 'hair', label: 'HAIR' },
  { id: 'face', label: 'FACE' },
  { id: 'accessories', label: 'ACCESSORIES' },
  { id: 'aura', label: 'AURAS' }
];

const EQUIPMENT_SLOTS = [
  { slot: 'face', label: 'HEAD / FACE', icon: '◈' },
  { slot: 'top', label: 'TORSO', icon: '▣' },
  { slot: 'accessories', label: 'ARMS', icon: '⌁' },
  { slot: 'bottom', label: 'LOWER BODY', icon: '◇' },
  { slot: 'shoes', label: 'FOOTWEAR', icon: '⌑' },
  { slot: 'aura', label: 'AURA', icon: '✧' }
];

const formatStat = (value) => (typeof value === 'number' ? `+${value}` : value);

export const InventoryPage = () => {
  const {
    sound,
    level = 1,
    fitCoins = 0,
    attributes = {},
    playerEquipment = {},
    ownedItems = [],
    equipItem,
    unequipItem,
    reduceMotion = false
  } = useGame();

  const [activeFilter, setActiveFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showEquippedOnly, setShowEquippedOnly] = useState(false);
  const [selectedItemId, setSelectedItemId] = useState(ITEM_DATABASE[0]?.itemId ?? '');
  const [previewModel, setPreviewModel] = useState('michelle');
  const [toast, setToast] = useState('');
  const toastTimerRef = useRef(null);
  const previewEquipment = useMemo(() => ({ ...playerEquipment, aura: undefined }), [playerEquipment]);

  useEffect(() => () => window.clearTimeout(toastTimerRef.current), []);

  const isOwned = (item) => Boolean(item.isOwned || ownedItems.includes(item.itemId));
  const isEquipped = (item) => playerEquipment[item.slot] === item.itemId;

  const filteredItems = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return ITEM_DATABASE.filter((item) => {
      const inSlot = activeFilter === 'all' || item.slot === activeFilter;
      const matchesQuery = !query || `${item.name} ${item.description} ${item.rarity}`.toLowerCase().includes(query);
      const matchesEquipped = !showEquippedOnly || isEquipped(item);
      return inSlot && matchesQuery && matchesEquipped;
    });
  }, [activeFilter, searchQuery, showEquippedOnly, playerEquipment]);

  const selectedItem = ITEM_DATABASE.find((item) => item.itemId === selectedItemId)
    || filteredItems[0]
    || null;

  const equippedCount = Object.values(playerEquipment).filter(Boolean).length;
  const strength = attributes.strength ?? 10;
  const stamina = attributes.stamina ?? 10;
  const energy = attributes.energy ?? 100;
  const flexibility = attributes.flexibility ?? 10;

  const selectFilter = (filter) => {
    sound?.playClick?.();
    setActiveFilter(filter);
    setShowEquippedOnly(false);
    const nextItem = ITEM_DATABASE.find((item) => filter === 'all' || item.slot === filter);
    if (nextItem) setSelectedItemId(nextItem.itemId);
  };

  const showNotice = (message) => {
    setToast(message);
    window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(''), 2200);
  };

  const toggleEquip = () => {
    if (!selectedItem) return;
    if (!isOwned(selectedItem)) {
      sound?.playClick?.();
      showNotice(selectedItem.unlock?.label || 'This item is still locked.');
      return;
    }

    if (isEquipped(selectedItem)) {
      unequipItem?.(selectedItem.slot);
      showNotice(`${selectedItem.name} removed from loadout`);
      return;
    }

    const result = equipItem?.(selectedItem.itemId);
    if (result?.success) showNotice(`${selectedItem.name} equipped`);
    else showNotice(result?.reason || 'Could not equip this item.');
  };

  const equippedItemFor = (slot) => {
    const id = playerEquipment[slot];
    return ITEM_DATABASE.find((item) => item.itemId === id);
  };

  return (
    <div className={`inventory-screen ${reduceMotion ? 'inventory-reduced-motion' : ''}`}>
      <img className="inventory-city-bg" src="/assets/neon-inventory-city.svg" alt="" aria-hidden="true" />
      <div className="inventory-vignette" aria-hidden="true" />

      <header className="inventory-topbar">
        <div className="inventory-brand-group">
          <button
            type="button"
            className="inventory-back-button"
            onClick={() => {
              sound?.playClick?.();
              navigationManager.goBack();
            }}
            aria-label="Return to lobby"
            title="Return to lobby"
          >
            <ArrowLeft size={19} />
          </button>
          <div className="inventory-brand-mark" aria-hidden="true">IA</div>
          <div className="inventory-brand-copy">
            <span className="inventory-eyebrow">NEO-ARCADIA // PLAYER VAULT</span>
            <h1>INVENTORY</h1>
          </div>
        </div>

        <div className="inventory-topbar-meta">
          <span className="inventory-level-chip"><Sparkles size={14} /> LEVEL {level}</span>
          <span className="inventory-credits-chip"><Coins size={17} /> {fitCoins.toLocaleString()} <small>FITCOINS</small></span>
          <label className="inventory-search">
            <Search size={17} aria-hidden="true" />
            <input
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Search the vault..."
              aria-label="Search inventory"
            />
            {searchQuery && (
              <button type="button" aria-label="Clear search" onClick={() => setSearchQuery('')}>×</button>
            )}
          </label>
        </div>
      </header>

      <main className="inventory-layout">
        <aside className="inventory-player-column">
          <section className="inventory-glass-panel inventory-stats-panel">
            <div className="inventory-panel-heading">
              <span className="inventory-heading-icon"><Activity size={16} /></span>
              <div><small>ATHLETE PROFILE</small><h2>FIELD STATUS</h2></div>
              <span className="inventory-live-dot">LIVE</span>
            </div>
            <div className="inventory-level-row"><span>LEVEL</span><b>{String(level).padStart(2, '0')}</b><i>ACTIVE</i></div>
            <div className="inventory-health-row"><span><Heart size={14} /> VITALITY</span><b>100 / 100</b></div>
            <div className="inventory-health-track"><i /></div>
            <div className="inventory-stat-grid">
              <div><small>STRENGTH</small><b>{strength}</b></div>
              <div><small>STAMINA</small><b>{stamina}</b></div>
              <div><small>ENERGY</small><b>{energy}</b></div>
              <div><small>FLEXIBILITY</small><b>{flexibility}</b></div>
            </div>
          </section>

          <section className="inventory-glass-panel inventory-slots-panel">
            <div className="inventory-panel-heading">
              <span className="inventory-heading-icon magenta"><Shield size={16} /></span>
              <div><small>ACTIVE BUILD</small><h2>EQUIPPED GEAR</h2></div>
              <b className="inventory-slot-count">{equippedCount}/7</b>
            </div>
            <div className="inventory-slot-list">
              {EQUIPMENT_SLOTS.map((slot) => {
                const equipped = equippedItemFor(slot.slot);
                return (
                  <button
                    className={`inventory-slot ${equipped ? 'filled' : ''}`}
                    key={slot.slot}
                    type="button"
                    onClick={() => selectFilter(slot.slot)}
                    title={equipped?.name || `Browse ${slot.label.toLowerCase()}`}
                  >
                    <span className="inventory-slot-glyph">{equipped?.icon || slot.icon}</span>
                    <span className="inventory-slot-copy"><small>{slot.label}</small><b>{equipped?.name || 'EMPTY SLOT'}</b></span>
                    <span className="inventory-slot-status">{equipped ? <Check size={13} /> : '＋'}</span>
                  </button>
                );
              })}
            </div>
            <div className="inventory-loadout-foot"><span>LOADOUT SYNC</span><b><i /> ONLINE</b></div>
          </section>
        </aside>

        <section className="inventory-vault-panel">
          <div className="inventory-vault-header">
            <div>
              <span className="inventory-eyebrow">PERSONAL ARMORY // {ITEM_DATABASE.length} ITEMS</span>
              <h2>GEAR ARCHIVE <span>— SELECT AN ITEM</span></h2>
            </div>
            <button
              className={`inventory-equipped-toggle ${showEquippedOnly ? 'selected' : ''}`}
              type="button"
              onClick={() => {
                sound?.playClick?.();
                setShowEquippedOnly((value) => !value);
              }}
            >
              <Filter size={14} /> {showEquippedOnly ? 'SHOW ALL' : 'EQUIPPED'}
            </button>
          </div>

          <nav className="inventory-category-strip" aria-label="Inventory categories">
            {INVENTORY_FILTERS.map((filter) => (
              <button
                key={filter.id}
                type="button"
                className={activeFilter === filter.id ? 'active' : ''}
                onClick={() => selectFilter(filter.id)}
              >
                {filter.label}
                {filter.id === 'all' && <span>{ITEM_DATABASE.length}</span>}
              </button>
            ))}
          </nav>

          <div className="inventory-grid-scroll">
            {filteredItems.length ? (
              <div className="inventory-item-grid">
                {filteredItems.map((item, index) => {
                  const owned = isOwned(item);
                  const equipped = isEquipped(item);
                  const selected = selectedItem?.itemId === item.itemId;
                  return (
                    <button
                      type="button"
                      key={item.itemId}
                      className={`inventory-item-card rarity-${item.rarity?.toLowerCase() || 'common'} ${selected ? 'selected' : ''} ${!owned ? 'locked' : ''}`}
                      style={{ '--item-delay': `${Math.min(index * 22, 260)}ms` }}
                      onClick={() => {
                        sound?.playClick?.();
                        setSelectedItemId(item.itemId);
                      }}
                      aria-pressed={selected}
                    >
                      <span className="inventory-item-quantity">{owned ? 'OWNED' : 'LOCKED'}</span>
                      <InventoryItemArtwork item={item} />
                      <span className="inventory-item-name">{item.name}</span>
                      <span className="inventory-item-rarity">{item.rarity || 'COMMON'}</span>
                      {equipped && <span className="inventory-equipped-ribbon"><Check size={11} /> EQUIPPED</span>}
                      {!owned && <span className="inventory-lock-mark"><LockKeyhole size={13} /></span>}
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="inventory-empty-state"><Search size={26} /><b>NO GEAR FOUND</b><span>Try a different name or filter.</span></div>
            )}
          </div>

          <footer className="inventory-vault-footer">
            <span><i /> SECURE STORAGE</span>
            <b>{filteredItems.length} VISIBLE <span> / {ITEM_DATABASE.length} TOTAL</span></b>
            <ChevronDown size={15} />
          </footer>
        </section>

        <aside className="inventory-inspector-column">
          <section className="inventory-glass-panel inventory-preview-panel">
            <div className="inventory-preview-heading"><span><i /> LIVE FIT PREVIEW</span><b>3D</b></div>
            <div className="inventory-preview-model">
              <div className="inventory-preview-aura" />
              <CharacterViewer3D
                className="inventory-character-viewer"
                selectedModelProp={previewModel}
                equippedOverride={previewEquipment}
                previewAnimation="Idle"
                showTopBar={false}
                showBottomBar={false}
                compact
                cinematicCamera={false}
                reduceMotion={reduceMotion}
              />
              <div className="inventory-preview-label">{previewModel === 'michelle' ? 'MICHELLE // FIT' : 'ATHLETE // FIT'}</div>
            </div>
            <div className="inventory-preview-switch" aria-label="Preview athlete">
              <button type="button" className={previewModel === 'normal_man' ? 'active' : ''} onClick={() => setPreviewModel('normal_man')}>ATHLETE</button>
              <button type="button" className={previewModel === 'michelle' ? 'active' : ''} onClick={() => setPreviewModel('michelle')}>MICHELLE</button>
            </div>
          </section>

          {selectedItem ? (
            <section className="inventory-glass-panel inventory-item-inspector">
              <div className="inventory-inspector-topline"><span>ITEM INTEL</span><span className={`inventory-rarity-label rarity-text-${selectedItem.rarity?.toLowerCase()}`}>{selectedItem.rarity || 'COMMON'}</span></div>
              <div className="inventory-selected-item-art"><span>{selectedItem.icon || '✧'}</span><i /></div>
              <h2>{selectedItem.name}</h2>
              <p>{selectedItem.description}</p>
              {selectedItem.stats && (
                <div className="inventory-bonus-list">
                  {Object.entries(selectedItem.stats).slice(0, 3).map(([stat, amount]) => (
                    <span key={stat}><Zap size={12} /> {stat.toUpperCase()} <b>{formatStat(amount)}</b></span>
                  ))}
                </div>
              )}
              {!isOwned(selectedItem) && <div className="inventory-unlock-note"><LockKeyhole size={13} /> {selectedItem.unlock?.label || 'Unlock this gear to equip it'}</div>}
              <button type="button" className={`inventory-equip-button ${isEquipped(selectedItem) ? 'equipped' : ''} ${!isOwned(selectedItem) ? 'locked' : ''}`} onClick={toggleEquip}>
                {isEquipped(selectedItem) ? <><Check size={16} /> REMOVE FROM LOADOUT</> : isOwned(selectedItem) ? <><Shield size={16} /> EQUIP TO ATHLETE</> : <><LockKeyhole size={16} /> VIEW UNLOCK</>}
              </button>
            </section>
          ) : (
            <section className="inventory-glass-panel inventory-item-inspector inventory-empty-inspector">
              <Sparkles size={24} /><span>Select a piece of gear to inspect it.</span>
            </section>
          )}
        </aside>
      </main>

      {toast && <div className="inventory-toast" role="status">{toast}</div>}
    </div>
  );
};
