import React, { useEffect, useState } from 'react';
import { Check, Coins, Diamond, LockKeyhole, PawPrint, Play, ShieldCheck, Sparkles, UserRound, Zap } from 'lucide-react';
import { CharacterViewer3D } from '../CharacterViewer3D';
import { useGame } from '../../context/GameContext';
import { sound } from '../../services/soundEngine';
import { navigationManager } from '../../services/navigationManager';
import { PET_COMPANIONS } from '../../data/petCompanions';
import './PetVaultGallery.css';

const formatAmount = amount => Number(amount || 0).toLocaleString();

export const PetVaultGallery = () => {
  const {
    level, fitCoins, blueCrystals, petOwnedCompanions = ['pet_labrador'],
    selectedPetCompanion = 'pet_labrador', buyPetCompanion, selectPetCompanion, reduceMotion
  } = useGame();
  const [previewId, setPreviewId] = useState(selectedPetCompanion);
  const [notice, setNotice] = useState('');
  const selected = PET_COMPANIONS.find(pet => pet.id === previewId) || PET_COMPANIONS[0];
  const owned = petOwnedCompanions.includes(selected.id);
  const active = selectedPetCompanion === selected.id;
  const canAcquire = level >= selected.level && fitCoins >= selected.costCoins && blueCrystals >= selected.costCrystals;
  useEffect(() => {
    setPreviewId(selectedPetCompanion);
  }, [selectedPetCompanion]);

  useEffect(() => {
    setNotice('');
  }, [previewId]);

  const inspect = pet => {
    sound.playClick();
    setPreviewId(pet.id);
  };

  const activate = () => {
    const result = owned ? selectPetCompanion(selected.id) : buyPetCompanion(selected);
    if (!result.success) {
      setNotice(result.reason);
      return;
    }
    setNotice(`${selected.name} is now your active companion. Returning to the lobby…`);
    window.setTimeout(() => navigationManager.goBack(), owned ? 450 : 650);
  };

  return (
    <section className="pet-vault-gallery" aria-label="Pet companion vault">
      <div className="pet-vault-theater">
        <div className="pet-vault-stage">
          <div className="pet-vault-stage-lines" aria-hidden="true" />
          <div className="pet-vault-stage-top"><span><PawPrint size={13} /> COMPANION POD</span><b><Sparkles size={13} /> LIVE IDLE PREVIEW</b></div>
          <CharacterViewer3D
            key={selected.id}
            className="pet-vault-model"
            selectedModelProp={selected.id}
            previewAnimation={selected.idleName}
            showTopBar={false}
            showBottomBar={false}
            compact
            modelHeight={selected.previewHeight}
            cameraLookAtY={selected.cameraLookAtY}
            cameraDistance={selected.cameraDistance}
            cameraHeight={selected.cameraHeight}
            reduceMotion={reduceMotion}
          />
          <div className="pet-vault-portrait"><img src={selected.portrait} alt={`${selected.breed} companion portrait`} /></div>
          <div className="pet-vault-nameplate"><span>{selected.rarity} // {selected.title}</span><h2>{selected.name}</h2><small><Zap size={12} /> {selected.breed}</small></div>
          {notice && <div className="pet-vault-notice" role="status">{notice}</div>}
        </div>

        <div className="pet-vault-detail">
          <div className="pet-vault-copy"><span>PET COMPANION</span><h3>{selected.name}</h3><p>{selected.detail}</p></div>
          <div className="pet-vault-animation" aria-label="Pet animation preview"><span><Play size={12} /> SPECIES-MATCHED MOTION</span><small>LOOPING PREVIEW · DRAG TO ROTATE</small></div>
          <div className="pet-vault-costs" aria-label="Pet level and price">
            <div className={level >= selected.level ? 'met' : ''}><UserRound size={14} /><small>LEVEL</small><b>Lv. {selected.level}</b></div>
            <div className={fitCoins >= selected.costCoins ? 'met' : ''}><Coins size={14} /><small>FITCOINS</small><b>{selected.costCoins ? formatAmount(selected.costCoins) : 'FREE'}</b></div>
            <div className={blueCrystals >= selected.costCrystals ? 'met' : ''}><Diamond size={14} /><small>CRYSTALS</small><b>{selected.costCrystals ? formatAmount(selected.costCrystals) : 'FREE'}</b></div>
          </div>
          <button type="button" className={`pet-vault-primary ${active ? 'active' : ''}`} onClick={activate} disabled={active || (!owned && !canAcquire)}>
            {active ? <><Check size={16} /> ACTIVE PET</> : owned ? <><ShieldCheck size={16} /> SELECT &amp; USE</> : canAcquire ? <><PawPrint size={15} /> ADOPT &amp; USE</> : <><LockKeyhole size={15} /> REQUIREMENTS NOT MET</>}
          </button>
        </div>
      </div>

      <aside className="pet-vault-roster">
        <header><div><span>COMPANION ARCHIVE</span><h2>YOUR PETS</h2></div><b>{petOwnedCompanions.length}<small> / {PET_COMPANIONS.length}</small></b></header>
        <div className="pet-vault-list" role="list" aria-label="Available pets">
          {PET_COMPANIONS.map((pet, index) => {
            const isOwned = petOwnedCompanions.includes(pet.id);
            const isActive = selectedPetCompanion === pet.id;
            return <button type="button" role="listitem" key={pet.id} className={`pet-vault-card ${previewId === pet.id ? 'previewed' : ''} ${isActive ? 'equipped' : ''}`} onClick={() => inspect(pet)} aria-pressed={previewId === pet.id} aria-label={`${pet.name}, ${pet.breed}, level ${pet.level}${isOwned ? ', owned' : ', locked'}`}>
              <span className="pet-vault-index">0{index + 1}</span>
              <span className="pet-vault-thumb"><img src={pet.portrait} alt="" loading="lazy" />{isActive && <i><Check size={12} /></i>}</span>
              <span className="pet-vault-info"><b>{pet.name}</b><small>{pet.breed}</small><span><em>Lv. {pet.level}</em><i />{isOwned ? 'OWNED' : <>{formatAmount(pet.costCoins)} <Coins size={10} />{pet.costCrystals > 0 && <> · {pet.costCrystals} <Diamond size={10} /></>}</>}</span></span>
              <span className={`pet-vault-state ${isOwned ? 'owned' : ''}`}>{isActive ? 'ACTIVE' : isOwned ? 'READY' : <LockKeyhole size={13} />}</span>
            </button>;
          })}
        </div>
        <footer><span><i /> ANIMATED COMPANIONS</span><span>CC0 ASSETS</span></footer>
      </aside>
    </section>
  );
};
