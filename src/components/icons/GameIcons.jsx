import React, { useId } from 'react';

const ICON_BASE = {
  viewBox: '0 0 24 24',
  fill: 'none',
  strokeLinecap: 'round',
  strokeLinejoin: 'round'
};

/**
 * Custom Inkscape/Penpot-inspired multi-layer glowing vector game icons,
 * badges, and HUD emblems for the Inner Awakening cyber-fitness lobby.
 */
export const SciFiIcon = ({ name, size = 18, className = '', badge = null, glowing = true }) => {
  const uid = useId().replace(/:/g, '');
  const goldGradId = `gold_${uid}`;
  const cyanGradId = `cyan_${uid}`;
  const purpleGradId = `purple_${uid}`;
  const fireGradId = `fire_${uid}`;

  const renderSvg = () => {
    switch (name) {
      case 'inventory':
        return (
          <svg width={size} height={size} {...ICON_BASE}>
            <defs>
              <linearGradient id={goldGradId} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#fff3b0" />
                <stop offset="45%" stopColor="#ffc21a" />
                <stop offset="100%" stopColor="#e67700" />
              </linearGradient>
            </defs>
            <path
              d="M8.5 7.5V5.8A3.5 3.5 0 0 1 12 2.5a3.5 3.5 0 0 1 3.5 3.3v1.7"
              stroke={`url(#${goldGradId})`}
              strokeWidth="2.1"
            />
            <rect
              x="5"
              y="7.5"
              width="14"
              height="13.5"
              rx="3"
              fill={`url(#${goldGradId})`}
              fillOpacity="0.22"
              stroke={`url(#${goldGradId})`}
              strokeWidth="1.9"
            />
            <path d="M5.5 12h13" stroke={`url(#${goldGradId})`} strokeWidth="1.7" />
            <rect x="9.5" y="10.8" width="5" height="2.6" rx="0.8" fill="#fff3b0" />
            <rect x="7.5" y="15" width="9" height="4" rx="1" stroke="#ffd13d" strokeWidth="1.3" fill="#ffb703" fillOpacity="0.28" />
          </svg>
        );

      case 'lucky-spins':
        return (
          <svg width={size} height={size} {...ICON_BASE}>
            <defs>
              <linearGradient id={purpleGradId} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#f0abfc" />
                <stop offset="50%" stopColor="#c026d3" />
                <stop offset="100%" stopColor="#7e22ce" />
              </linearGradient>
            </defs>
            <circle
              cx="12"
              cy="12.5"
              r="8.5"
              fill={`url(#${purpleGradId})`}
              fillOpacity="0.24"
              stroke={`url(#${purpleGradId})`}
              strokeWidth="2"
            />
            <path
              d="M12 4v17M3.5 12.5h17M6 6.5l12 12M18 6.5l-12 12"
              stroke="#e879f9"
              strokeWidth="1.3"
              strokeOpacity="0.85"
            />
            <circle cx="12" cy="12.5" r="2.7" fill="#fdf4ff" stroke="#a855f7" strokeWidth="1.5" />
            <path d="M12 1.8l2 2.9h-4l2-2.9Z" fill="#ffd13d" />
          </svg>
        );

      case 'pass':
        return (
          <svg width={size} height={size} {...ICON_BASE}>
            <defs>
              <linearGradient id={goldGradId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#fef08a" />
                <stop offset="50%" stopColor="#f59e0b" />
                <stop offset="100%" stopColor="#b45309" />
              </linearGradient>
            </defs>
            <path
              d="M12 2.6l7.5 3.2v5.8c0 4.9-3.1 8.4-7.5 9.8-4.4-1.4-7.5-4.9-7.5-9.8V5.8L12 2.6Z"
              fill={`url(#${goldGradId})`}
              fillOpacity="0.28"
              stroke={`url(#${goldGradId})`}
              strokeWidth="2"
            />
            <path
              d="M12 7.2l1.45 2.95 3.25.47-2.35 2.29.55 3.24L12 14.62l-2.9 1.53.55-3.24L7.3 10.62l3.25-.47L12 7.2Z"
              fill="#fef08a"
              stroke="#fbbf24"
              strokeWidth="0.9"
            />
          </svg>
        );

      case 'missions':
        return (
          <svg width={size} height={size} {...ICON_BASE}>
            <defs>
              <linearGradient id={fireGradId} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#fde047" />
                <stop offset="55%" stopColor="#fb923c" />
                <stop offset="100%" stopColor="#ea580c" />
              </linearGradient>
            </defs>
            <circle cx="12" cy="12" r="8.4" stroke={`url(#${fireGradId})`} strokeWidth="1.9" fill="#fb923c" fillOpacity="0.14" />
            <circle cx="12" cy="12" r="4.6" stroke="#fdba74" strokeWidth="1.7" />
            <circle cx="12" cy="12" r="1.7" fill="#fef08a" />
            <path d="M12 2v3M12 19v3M2 12h3M19 12h3" stroke="#fde047" strokeWidth="1.9" />
          </svg>
        );

      case 'events':
        return (
          <svg width={size} height={size} {...ICON_BASE}>
            <defs>
              <linearGradient id={cyanGradId} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#a5f3fc" />
                <stop offset="55%" stopColor="#22d3ee" />
                <stop offset="100%" stopColor="#0284c7" />
              </linearGradient>
            </defs>
            <rect
              x="3.2"
              y="4.8"
              width="17.6"
              height="15.8"
              rx="2.6"
              fill={`url(#${cyanGradId})`}
              fillOpacity="0.2"
              stroke={`url(#${cyanGradId})`}
              strokeWidth="1.9"
            />
            <path d="M8 2.8v3.6M16 2.8v3.6M3.5 9.5h17" stroke="#67e8f9" strokeWidth="1.9" />
            <rect x="6.5" y="12" width="3" height="2.4" rx="0.5" fill="#a5f3fc" />
            <rect x="10.5" y="12" width="3" height="2.4" rx="0.5" fill="#22d3ee" />
            <rect x="14.5" y="12" width="3" height="2.4" rx="0.5" fill="#22d3ee" />
            <rect x="6.5" y="15.7" width="3" height="2.4" rx="0.5" fill="#22d3ee" />
            <rect x="10.5" y="15.7" width="3" height="2.4" rx="0.5" fill="#a5f3fc" />
          </svg>
        );

      case 'vault':
        return (
          <svg width={size} height={size} {...ICON_BASE}>
            <defs>
              <linearGradient id={cyanGradId} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#bae6fd" />
                <stop offset="55%" stopColor="#38bdf8" />
                <stop offset="100%" stopColor="#0369a1" />
              </linearGradient>
            </defs>
            <rect
              x="3"
              y="4"
              width="18"
              height="16"
              rx="2.5"
              fill={`url(#${cyanGradId})`}
              fillOpacity="0.22"
              stroke={`url(#${cyanGradId})`}
              strokeWidth="1.9"
            />
            <rect x="5.6" y="6.5" width="12.8" height="11" rx="1.2" stroke="#7dd3fc" strokeWidth="1.1" strokeOpacity="0.7" />
            <circle cx="11.2" cy="12" r="3.4" fill="#0ea5e9" fillOpacity="0.3" stroke="#bae6fd" strokeWidth="1.7" />
            <path d="M11.2 8.6v6.8M7.8 12h6.8M18.2 9.2v5.6" stroke="#e0f2fe" strokeWidth="1.5" />
          </svg>
        );

      case 'artifacts':
        return (
          <svg width={size} height={size} {...ICON_BASE}>
            <defs>
              <linearGradient id={cyanGradId} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#f0f9ff" />
                <stop offset="50%" stopColor="#38bdf8" />
                <stop offset="100%" stopColor="#0284c7" />
              </linearGradient>
            </defs>
            <polygon
              points="12 2.4 19.6 6.8 19.6 17.2 12 21.6 4.4 17.2 4.4 6.8"
              fill={`url(#${cyanGradId})`}
              fillOpacity="0.22"
              stroke={`url(#${cyanGradId})`}
              strokeWidth="1.9"
            />
            <circle cx="12" cy="12" r="3.3" fill="#bae6fd" stroke="#0284c7" strokeWidth="1.2" />
            <path d="M12 2.5v3.2M12 18.3v3.2M4.5 7l2.8 1.6M16.7 15.4l2.8 1.6M19.5 7l-2.8 1.6M7.3 15.4L4.5 17" stroke="#e0f2fe" strokeWidth="1.6" />
          </svg>
        );

      case 'upgrade':
        return (
          <svg width={size} height={size} {...ICON_BASE}>
            <defs>
              <linearGradient id={cyanGradId} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#93c5fd" />
                <stop offset="50%" stopColor="#38bdf8" />
                <stop offset="100%" stopColor="#2563eb" />
              </linearGradient>
            </defs>
            <polygon
              points="12 2.2 20 6.8 20 17.2 12 21.8 4 17.2 4 6.8"
              fill={`url(#${cyanGradId})`}
              fillOpacity="0.25"
              stroke="#60a5fa"
              strokeWidth="1.8"
            />
            <path d="M12 2.2v9.8m0 0l8-5.2m-8 5.2L4 6.8M12 12v9.8" stroke="#bae6fd" strokeWidth="1.5" />
            <polygon points="12 8.2 15.3 10.1 15.3 13.9 12 15.8 8.7 13.9 8.7 10.1" fill="#38bdf8" fillOpacity="0.7" stroke="#e0f2fe" strokeWidth="1.1" />
          </svg>
        );

      case 'rank':
        return (
          <svg width={size} height={size} {...ICON_BASE}>
            <defs>
              <linearGradient id={goldGradId} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#fef9c3" />
                <stop offset="50%" stopColor="#ffc21a" />
                <stop offset="100%" stopColor="#d97706" />
              </linearGradient>
            </defs>
            <circle cx="12" cy="12" r="8.6" stroke={`url(#${goldGradId})`} strokeWidth="1.7" strokeDasharray="3.5 2" fill="#f59e0b" fillOpacity="0.14" />
            <path
              d="M12 5.4l1.95 3.96 4.37.63-3.16 3.08.75 4.35L12 15.37l-3.91 2.05.75-4.35-3.16-3.08 4.37-.63L12 5.4Z"
              fill={`url(#${goldGradId})`}
              stroke="#fef08a"
              strokeWidth="1"
            />
          </svg>
        );

      case 'research':
        return (
          <svg width={size} height={size} {...ICON_BASE}>
            <defs>
              <linearGradient id={cyanGradId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#a5f3fc" />
                <stop offset="55%" stopColor="#38bdf8" />
                <stop offset="100%" stopColor="#1d4ed8" />
              </linearGradient>
            </defs>
            <path d="M9.2 3.2h5.6M10.2 3.2v5.4L5.2 18.2A2 2 0 0 0 7 21h10a2 2 0 0 0 1.8-2.8l-5-9.6V3.2" stroke={`url(#${cyanGradId})`} strokeWidth="1.9" fill="#0284c7" fillOpacity="0.18" />
            <path d="M6.8 16.5h10.4l1.1 2.1a1.2 1.2 0 0 1-1.1 1.7H6.8a1.2 1.2 0 0 1-1.1-1.7l1.1-2.1Z" fill="#38bdf8" fillOpacity="0.72" />
            <circle cx="11" cy="14" r="0.9" fill="#e0f2fe" />
            <circle cx="13.8" cy="12.2" r="0.7" fill="#bae6fd" />
          </svg>
        );

      case 'coin':
        return (
          <svg width={size} height={size} {...ICON_BASE}>
            <defs>
              <radialGradient id={goldGradId} cx="35%" cy="30%" r="70%">
                <stop offset="0%" stopColor="#fef9c3" />
                <stop offset="55%" stopColor="#fbbf24" />
                <stop offset="100%" stopColor="#b45309" />
              </radialGradient>
            </defs>
            <circle cx="12" cy="12" r="9.5" fill={`url(#${goldGradId})`} stroke="#fef08a" strokeWidth="1.4" />
            <circle cx="12" cy="12" r="6.8" stroke="#92400e" strokeWidth="1.2" strokeOpacity="0.55" />
            <path d="M12 7.5v9M9.8 9.8h3.2a1.4 1.4 0 0 1 0 2.8h-2a1.4 1.4 0 0 0 0 2.8h3.4" stroke="#78350f" strokeWidth="1.6" />
          </svg>
        );

      case 'energy':
        return (
          <svg width={size} height={size} {...ICON_BASE}>
            <defs>
              <linearGradient id={cyanGradId} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#e0f2fe" />
                <stop offset="50%" stopColor="#22d3ee" />
                <stop offset="100%" stopColor="#0284c7" />
              </linearGradient>
            </defs>
            <path d="M13.5 2L5.5 13.5h5.8L10 22l8.5-11.5h-5.8L13.5 2Z" fill={`url(#${cyanGradId})`} stroke="#bae6fd" strokeWidth="1" />
          </svg>
        );

      case 'steps':
      case 'shoe':
        return (
          <svg width={size} height={size} {...ICON_BASE}>
            <defs>
              <linearGradient id={cyanGradId} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#e0f2fe" />
                <stop offset="55%" stopColor="#38bdf8" />
                <stop offset="100%" stopColor="#0284c7" />
              </linearGradient>
            </defs>
            <path
              d="M4 15.5c0-1.5.7-4.5 1.8-7.5 1.1 2 2.8 3.2 4.8 3.2 1.8 0 2.7-1.4 3.4-2.5l1.6 1.8c1.5 1.6 4.2 2.2 5.4 3.5.7.8.5 2.5-.8 3H4.8c-.5 0-.8-.7-.8-1.5Z"
              fill={`url(#${cyanGradId})`}
              stroke="#bae6fd"
              strokeWidth="1.3"
            />
            <path d="M4 18.5h16.5" stroke="#7dd3fc" strokeWidth="1.6" />
          </svg>
        );

      case 'flame':
        return (
          <svg width={size} height={size} {...ICON_BASE}>
            <defs>
              <linearGradient id={fireGradId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#fef08a" />
                <stop offset="50%" stopColor="#fb923c" />
                <stop offset="100%" stopColor="#dc2626" />
              </linearGradient>
            </defs>
            <path
              d="M12.5 2.5c.8 3.2-1.8 5-1.8 7.5 0 1.4 1 2.5 2.3 2.5 1.6 0 2.5-1.5 2.1-3.4 2.4 1.8 3.9 4.5 3.9 7.2A6.8 6.8 0 0 1 12 22a6.8 6.8 0 0 1-7-6.7c0-3.8 2.8-6.8 5.2-9.2.8-.8 1.7-2.2 2.3-3.6Z"
              fill={`url(#${fireGradId})`}
            />
            <path d="M12 20.2a2.8 2.8 0 0 0 2.8-2.8c0-1.5-1.2-2.7-2.4-3.7-.7 1.3-3.2 2-3.2 3.7A2.8 2.8 0 0 0 12 20.2Z" fill="#fef08a" />
          </svg>
        );

      case 'gift':
        return (
          <svg width={size} height={size} {...ICON_BASE}>
            <rect x="3.5" y="9" width="17" height="11" rx="1.8" fill="currentColor" fillOpacity="0.2" stroke="currentColor" strokeWidth="1.8" />
            <rect x="2.5" y="6" width="19" height="3.5" rx="1" stroke="currentColor" strokeWidth="1.8" />
            <path d="M12 6v14M12 6c-1.8-2.8-5-2.6-5-.6 0 1.5 2.6.6 5 .6Zm0 0c1.8-2.8 5-2.6 5-.6 0 1.5-2.6.6-5 .6Z" stroke="currentColor" strokeWidth="1.7" />
          </svg>
        );

      case 'runner':
        return (
          <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
            <circle cx="14.5" cy="4.2" r="2.2" />
            <path d="M13.6 7.3l-3.4.9-2.7 3.1a1 1 0 0 0 1.5 1.3l2-2.2 1.8-.4-1.5 4.2-3.9 2.4-2.8-.6a1.1 1.1 0 0 0-.5 2.1l3.5.8c.3.1.7 0 .9-.2l3.4-2.1 2.3 2-.9 3.6a1.1 1.1 0 0 0 2.1.5l1.2-4.6c.1-.4 0-.9-.4-1.2l-2.3-2 1.2-3.4 2.3 1.7c.3.2.6.3 1 .2l2.6-.7a1 1 0 0 0-.5-1.9l-2 .5-2.8-2.1a2 2 0 0 0-1.9-.3Z" />
          </svg>
        );

      case 'friends':
        return (
          <svg width={size} height={size} {...ICON_BASE}>
            <circle cx="9" cy="8" r="3" fill="#bae6fd" />
            <path d="M3.5 18.5c0-3 2.5-5 5.5-5s5.5 2 5.5 5" fill="#38bdf8" fillOpacity="0.45" stroke="#bae6fd" strokeWidth="1.6" />
            <circle cx="16.2" cy="8.8" r="2.3" fill="#7dd3fc" />
            <path d="M15.2 13.8c2.6.2 4.8 1.9 4.8 4.7" stroke="#7dd3fc" strokeWidth="1.6" />
          </svg>
        );

      case 'trophy':
        return (
          <svg width={size} height={size} {...ICON_BASE}>
            <defs>
              <linearGradient id={goldGradId} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#fef9c3" />
                <stop offset="50%" stopColor="#ffc21a" />
                <stop offset="100%" stopColor="#b45309" />
              </linearGradient>
            </defs>
            <path d="M6.5 4h11v4.8a5.5 5.5 0 0 1-11 0V4Z" fill={`url(#${goldGradId})`} stroke="#fef08a" strokeWidth="1.2" />
            <path d="M6.5 5.5H4a1.5 1.5 0 0 0 0 3h2.5M17.5 5.5H20a1.5 1.5 0 0 1 0 3h-2.5" stroke="#fbbf24" strokeWidth="1.6" />
            <path d="M12 14.3v4.2M8.5 19.5h7" stroke="#fde047" strokeWidth="1.9" />
          </svg>
        );

      case 'crown':
        return (
          <svg width={size} height={size} {...ICON_BASE}>
            <path
              d="M3.5 17.5L5.2 7.5l4.4 4L12 5.5l2.4 6 4.4-4 1.7 10H3.5Z"
              fill="#ffc21a"
              stroke="#fef08a"
              strokeWidth="1.3"
            />
            <rect x="4" y="18.2" width="16" height="2.2" rx="1" fill="#f59e0b" />
          </svg>
        );

      case 'settings':
        return (
          <svg width={size} height={size} {...ICON_BASE} stroke="currentColor" strokeWidth="1.8">
            <circle cx="12" cy="12" r="3.2" />
            <path d="M19.4 15a1.6 1.6 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.6 1.6 0 0 0-1.8-.3 1.6 1.6 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.2a1.6 1.6 0 0 0-1-1.5 1.6 1.6 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.6 1.6 0 0 0 .3-1.8 1.6 1.6 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.2a1.6 1.6 0 0 0 1.5-1 1.6 1.6 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.6 1.6 0 0 0 1.8.3h.1a1.6 1.6 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.2a1.6 1.6 0 0 0 1 1.5 1.6 1.6 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.6 1.6 0 0 0-.3 1.8v.1a1.6 1.6 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.2a1.6 1.6 0 0 0-1.4 1Z" />
          </svg>
        );

      case 'stats':
        return (
          <svg width={size} height={size} {...ICON_BASE} fill="currentColor">
            <rect x="4" y="11" width="3.8" height="9" rx="0.8" />
            <rect x="10.1" y="5" width="3.8" height="15" rx="0.8" />
            <rect x="16.2" y="8.5" width="3.8" height="11.5" rx="0.8" />
          </svg>
        );

      case 'mail':
        return (
          <svg width={size} height={size} {...ICON_BASE} stroke="currentColor" strokeWidth="1.8">
            <rect x="3" y="5.5" width="18" height="13" rx="2" />
            <path d="M4 6.5l8 6 8-6" />
          </svg>
        );

      case 'bell':
        return (
          <svg width={size} height={size} {...ICON_BASE} stroke="currentColor" strokeWidth="1.8">
            <path d="M6.5 15.5V10a5.5 5.5 0 0 1 11 0v5.5l1.7 2H4.8l1.7-2Z" fill="currentColor" fillOpacity="0.2" />
            <path d="M10 18.5a2 2 0 0 0 4 0" />
          </svg>
        );

      case 'warrior-avatar':
        return (
          <svg width={size} height={size} viewBox="0 0 36 36" fill="none">
            <defs>
              <linearGradient id={goldGradId} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#fde68a" />
                <stop offset="50%" stopColor="#d49b42" />
                <stop offset="100%" stopColor="#7c4a12" />
              </linearGradient>
            </defs>
            <rect width="36" height="36" rx="4" fill="#0b1324" />
            <path d="M6 35c1-6.5 5-9.5 12-9.5s11 3 12 9.5" fill={`url(#${goldGradId})`} />
            <path d="M11 13c0-5 3.1-8 7-8s7 3 7 8v6.5c0 3.2-2.6 5.5-7 5.5s-7-2.3-7-5.5V13Z" fill="#d9a86c" stroke="#1e293b" strokeWidth="1.3" />
            <path d="M13 13.5l5 2 5-2v4.5l-5 2-5-2v-4.5Z" fill="#0f172a" />
            <path d="M14 15l3.5 1.2M22 15l-3.5 1.2" stroke="#22d3ee" strokeWidth="1.6" strokeLinecap="round" />
            <path d="M17.2 5.2h1.6v5h-1.6z" fill="#ef4444" />
          </svg>
        );

      case 'laurel-rank':
        return (
          <svg width={size} height={size} viewBox="0 0 40 40" fill="none">
            <defs>
              <linearGradient id={goldGradId} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#fef08a" />
                <stop offset="50%" stopColor="#ffc21a" />
                <stop offset="100%" stopColor="#b45309" />
              </linearGradient>
            </defs>
            <path
              d="M12 31c-4.5-3.5-6.5-9-5-15 .5-2 1.8-4 3.5-5.5M28 31c4.5-3.5 6.5-9 5-15-.5-2-1.8-4-3.5-5.5"
              stroke={`url(#${goldGradId})`}
              strokeWidth="2.6"
              strokeLinecap="round"
            />
            <circle cx="8" cy="22" r="2" fill="#fde047" />
            <circle cx="7.5" cy="17" r="2" fill="#fbbf24" />
            <circle cx="9.5" cy="12.5" r="2" fill="#fde047" />
            <circle cx="32" cy="22" r="2" fill="#fde047" />
            <circle cx="32.5" cy="17" r="2" fill="#fbbf24" />
            <circle cx="30.5" cy="12.5" r="2" fill="#fde047" />
            <text
              x="20"
              y="26"
              textAnchor="middle"
              fill="#fef08a"
              fontWeight="900"
              fontSize="17"
              fontFamily="Orbitron, sans-serif"
            >
              1
            </text>
          </svg>
        );

      case 'refresh':
        return (
          <svg width={size} height={size} {...ICON_BASE} stroke="currentColor" strokeWidth="1.9">
            <path d="M21 12a9 9 0 1 1-2.64-6.36" />
            <path d="M21 3v6h-6" />
          </svg>
        );

      default:
        return (
          <svg width={size} height={size} {...ICON_BASE} stroke="currentColor" strokeWidth="1.8">
            <circle cx="12" cy="12" r="8" />
          </svg>
        );
    }
  };

  return (
    <span
      className={`relative inline-flex items-center justify-center ${
        glowing ? 'drop-shadow-[0_0_6px_rgba(34,211,238,0.45)]' : ''
      } ${className}`}
    >
      {renderSvg()}
      {badge !== null && badge !== undefined && badge !== false && (
        <span className="absolute -top-1.5 -right-1.5 min-w-[14px] h-[14px] px-1 rounded-full bg-red-500 text-white text-[9px] font-black leading-none flex items-center justify-center shadow-[0_0_8px_rgba(239,68,68,0.85)]">
          {badge}
        </span>
      )}
    </span>
  );
};
