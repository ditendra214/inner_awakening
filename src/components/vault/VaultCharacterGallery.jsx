import React, { useEffect, useState } from 'react';
import { Check, Coins, Diamond, LockKeyhole, ShieldCheck, Sparkles, UserRound, Zap } from 'lucide-react';
import { CharacterViewer3D } from '../CharacterViewer3D';
import { useGame } from '../../context/GameContext';
import { sound } from '../../services/soundEngine';
import { navigationManager } from '../../services/navigationManager';
import { VAULT_CHARACTERS } from '../../data/vaultCharacters';
import './VaultCharacterGallery.css';

const formatAmount = (amount) => Number(amount || 0).toLocaleString();

export const VaultCharacterGallery = () => {
  const {
    level, fitCoins, blueCrystals, vaultOwnedCharacters = ['ch02'], selectedVaultCharacter = 'ch02',
    buyVaultCharacter, selectVaultCharacter
  } = useGame();
  const [previewId, setPreviewId] = useState(selectedVaultCharacter);
  const [notice, setNotice] = useState('');
  const selected = VAULT_CHARACTERS.find(character => character.id === previewId) || VAULT_CHARACTERS[0];
  const owned = vaultOwnedCharacters.includes(selected.id);
  const active = selectedVaultCharacter === selected.id;
  const enoughLevel = level >= selected.level;
  const enoughCoins = fitCoins >= selected.costCoins;
  const enoughCrystals = blueCrystals >= selected.costCrystals;
  const canAcquire = enoughLevel && enoughCoins && enoughCrystals;

  useEffect(() => { setPreviewId(selectedVaultCharacter); }, [selectedVaultCharacter]);

  const inspect = (character) => {
    sound.playClick();
    setPreviewId(character.id);
    setNotice('');
  };

  const activate = () => {
    if (owned) {
      const result = selectVaultCharacter(selected.id);
      setNotice(result.success ? `${selected.name} selected. Returning to the lobby…` : result.reason);
      if (result.success) window.setTimeout(() => navigationManager.goBack(), 460);
      return;
    }
    const result = buyVaultCharacter(selected);
    if (!result.success) {
      setNotice(result.reason);
      return;
    }
    setNotice(`${selected.name} acquired and set as your active character.`);
    window.setTimeout(() => navigationManager.goBack(), 650);
  };

  return (
    <section className="vault-character-gallery" aria-label="Character vault">
      <div className="vault-character-theater">
        <div className="vault-theater-backdrop" aria-hidden="true" />
        <div className="vault-theater-topline"><span><i /> CHARACTER ARCHIVE</span><b><Sparkles size={13} /> IDLE PREVIEW</b></div>
        <div className="vault-model-stage">
          <CharacterViewer3D
            key={selected.id}
            className="vault-character-viewer"
            selectedModelProp={selected.id}
            showTopBar={false}
            showBottomBar={false}
            compact
            cinematicCamera={false}
            reduceMotion={false}
          />
          <div className="vault-stage-scan" aria-hidden="true" />
          <div className="vault-stage-fullbody"><ShieldCheck size={13} /> FULL-BODY MODEL · DRAG TO ROTATE</div>
          <div className="vault-stage-nameplate"><span>{selected.rarity} // {selected.title}</span><h2>{selected.name}</h2><small><Zap size={12} /> Lv. {selected.level} REQUIRED</small></div>
        </div>
        <div className="vault-character-detail">
          <div className="vault-character-copy"><span>CHARACTER INTEL</span><h3>{selected.name}</h3><p>{selected.detail}</p></div>
          <div className="vault-character-costs" aria-label="Character level and price">
            <div className={enoughLevel ? 'requirement-met' : ''}><UserRound size={14} /><small>LEVEL</small><b>Lv. {selected.level}</b></div>
            <div className={enoughCoins ? 'requirement-met' : ''}><Coins size={14} /><small>FITCOINS</small><b>{selected.costCoins ? formatAmount(selected.costCoins) : 'FREE'}</b></div>
            <div className={enoughCrystals ? 'requirement-met' : ''}><Diamond size={14} /><small>CRYSTALS</small><b>{selected.costCrystals ? formatAmount(selected.costCrystals) : 'FREE'}</b></div>
          </div>
          <button type="button" className={`vault-character-primary ${active ? 'is-active' : ''}`} onClick={activate} disabled={active || (!owned && !canAcquire)}>
            {active ? <><Check size={16} /> ACTIVE CHARACTER</> : owned ? <><ShieldCheck size={16} /> SELECT &amp; USE</> : canAcquire ? <><Diamond size={15} /> BUY &amp; USE</> : <><LockKeyhole size={15} /> REQUIREMENTS NOT MET</>}
          </button>
        </div>
        {notice && <div className="vault-character-notice" role="status">{notice}</div>}
      </div>

      <aside className="vault-character-roster">
        <header><div><span>YOUR COLLECTION</span><h2>HUNTER ROSTER</h2></div><b>{vaultOwnedCharacters.length}<small> / 5</small></b></header>
        <div className="vault-character-roster-list" role="list" aria-label="Available characters">
          {VAULT_CHARACTERS.map((character, index) => {
            const isOwned = vaultOwnedCharacters.includes(character.id);
            const isActive = selectedVaultCharacter === character.id;
            return <button
              type="button" role="listitem" key={character.id}
              className={`vault-roster-card ${previewId === character.id ? 'is-previewed' : ''} ${isActive ? 'is-active' : ''} ${!isOwned ? 'is-locked' : ''}`}
              onClick={() => inspect(character)} aria-pressed={previewId === character.id}
              aria-label={`${character.name}, Lv. ${character.level}${isOwned ? ', owned' : ', locked'}`}
            >
              <span className="vault-roster-order">0{index + 1}</span>
              <span className="vault-roster-image"><img src={character.portrait} alt={`${character.name}, full-body character`} loading="lazy" />{isActive && <i><Check size={12} /></i>}</span>
              <span className="vault-roster-info"><b>{character.name}</b><small>{character.title}</small><span><em>Lv. {character.level}</em><i />{isOwned ? 'OWNED' : <>{formatAmount(character.costCoins)} <Coins size={10} />{character.costCrystals > 0 && <> · {character.costCrystals} <Diamond size={10} /></>}</>}</span></span>
              <span className={`vault-roster-state ${isOwned ? 'owned' : ''}`}>{isActive ? 'ACTIVE' : isOwned ? 'READY' : <LockKeyhole size={13} />}</span>
            </button>;
          })}
        </div>
        <footer><span><i /> PREVIEW IDLE ANIMATIONS</span><span>5 CHARACTER DATA FILES</span></footer>
      </aside>
    </section>
  );
};
