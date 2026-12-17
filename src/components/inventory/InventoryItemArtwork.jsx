import React from 'react';

const RARITY_TINTS = {
  MYTHIC: '#ff4ecb',
  LEGENDARY: '#ffc94f',
  EPIC: '#bf78ff',
  RARE: '#44eaff',
  UNCOMMON: '#61f2b2',
  COMMON: '#a9bac8'
};

const ItemSilhouette = ({ slot }) => {
  switch (slot) {
    case 'top':
      return <><path d="m39 23 9-6h8l9 6 13 9-8 13-8-5v31H37V40l-8 5-8-13 13-9Z" /><path d="M46 19c1 6 11 6 12 0M50 43v23" className="item-art-detail" /></>;
    case 'bottom':
      return <><path d="M34 23h32l-3 20-4 31H48l-2-23-3 23H29l3-31-2-20Z" /><path d="M34 31h31M49 43l-2 27" className="item-art-detail" /></>;
    case 'shoes':
      return <><path d="M27 48c8 0 14-3 18-12l7 3 6 12 15 8c4 2 5 8 1 10H27c-5 0-7-5-4-9l4-12Z" /><path d="m44 42 8 11h17M30 59h16m-13 5h41" className="item-art-detail" /></>;
    case 'hair':
      return <><path d="M31 43c-3-18 8-29 20-29 17 0 24 12 19 30l-4 8-4-9-2-13c-8 8-18 12-29 12l-1 11-5-10Z" /><path d="M37 48c4 4 8 5 13 5s10-2 15-6" className="item-art-detail" /></>;
    case 'face':
      return <><path d="M50 13c-14 0-23 10-21 24l3 14c2 12 9 21 18 21s16-9 18-21l3-14c2-14-7-24-21-24Z" /><path d="m31 39 19-5 19 5-4 12-15 4-15-4-4-12Z" className="item-art-detail" /><path d="M37 41h10m6 0h10M48 47h4" className="item-art-detail" /></>;
    case 'accessories':
      return <><path d="M35 25c2-5 8-6 11-2l4 7 4-7c3-4 9-3 11 2l7 17-5 27-12 6-5-17-6 17-12-6-5-27 8-17Z" /><path d="m39 40 7 5-4 12m19-17-7 5 4 12M33 64h12m10 0h12" className="item-art-detail" /></>;
    case 'aura':
      return <><circle cx="50" cy="48" r="23" /><circle cx="50" cy="48" r="14" className="item-art-detail" /><path d="m50 16 5 20 19-8-13 15 19 7-21 2 7 20-16-14-16 14 7-20-21-2 19-7-13-15 19 8 5-20Z" className="item-art-detail" /></>;
    case 'badge':
    case 'banner':
    case 'avatar':
    case 'title':
    case 'emote':
    default:
      return <><path d="m50 14 9 18 20 3-15 14 4 21-18-10-18 10 4-21-15-14 20-3 9-18Z" /><circle cx="50" cy="48" r="10" className="item-art-detail" /></>;
  }
};

export const InventoryItemArtwork = ({ item }) => {
  const colors = item.visual || {};
  const tint = RARITY_TINTS[item.rarity] || RARITY_TINTS.COMMON;
  const accent = colors.accentColor || tint;
  const fill = colors.color || '#173449';
  const id = `gear-${String(item.itemId).replace(/[^a-z0-9_-]/gi, '')}`;
  const stat = Object.entries(item.stats || {}).find(([, value]) => typeof value === 'number');

  return (
    <span className={`inventory-item-art inventory-item-art-${item.slot}`} aria-hidden="true">
      <svg viewBox="0 0 100 88" role="presentation" focusable="false">
        <defs>
          <linearGradient id={`${id}-bg`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor={accent} stopOpacity=".55" />
            <stop offset=".52" stopColor="#071521" stopOpacity=".94" />
            <stop offset="1" stopColor={fill} stopOpacity=".82" />
          </linearGradient>
          <linearGradient id={`${id}-metal`} x1="0" y1="0" x2="0.8" y2="1">
            <stop offset="0" stopColor="#f4ffff" stopOpacity=".92" />
            <stop offset=".28" stopColor={accent} />
            <stop offset="1" stopColor={fill} />
          </linearGradient>
          <radialGradient id={`${id}-shine`} cx=".5" cy=".45" r=".6">
            <stop stopColor={accent} stopOpacity=".35" />
            <stop offset="1" stopColor={accent} stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="100" height="88" fill={`url(#${id}-bg)`} />
        <rect width="100" height="88" fill={`url(#${id}-shine)`} />
        <path d="M0 72 35 37h30l35 35v16H0Z" fill="#020914" fillOpacity=".48" />
        <path d="M0 74h100M8 80h24m5 0h10m17 0h28" stroke={accent} strokeOpacity=".48" strokeWidth=".7" />
        <g transform="translate(0 1)" fill={`url(#${id}-metal)`} stroke={accent} strokeWidth="1.5" strokeLinejoin="round" filter={`drop-shadow(0 2px 4px ${accent}55)`}>
          <ItemSilhouette slot={item.slot} />
        </g>
        <path d="M7 11h11M7 11v9M93 11H82m11 0v9M7 77h11m-11 0v-9m86 9H82m11 0v-9" stroke={tint} strokeWidth="1.2" strokeOpacity=".85" />
      </svg>
      <span className="inventory-item-art-stat">{stat ? `${stat[1] > 0 ? '+' : ''}${stat[1]}` : '✦'}</span>
      <span className="inventory-item-art-glyph">{item.icon || '✧'}</span>
    </span>
  );
};
