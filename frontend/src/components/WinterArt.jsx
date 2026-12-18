import { motion } from 'motion/react';

export function SnowflakeCrest({ size = 24, className = '' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <circle cx="24" cy="24" r="20" fill="rgba(224,242,254,0.22)" stroke="currentColor" strokeWidth="1.5" strokeOpacity="0.5" />
      <g stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
        <line x1="24" y1="6" x2="24" y2="42" />
        <line x1="8.4" y1="15" x2="39.6" y2="33" />
        <line x1="39.6" y1="15" x2="8.4" y2="33" />
        <path d="M19.5 11.5L24 15.5L28.5 11.5" />
        <path d="M19.5 36.5L24 32.5L28.5 36.5" />
        <path d="M10.5 21L16 19.5L14.5 14" />
        <path d="M33.5 34L32 28.5L37.5 27" />
        <path d="M37.5 21L32 19.5L33.5 14" />
        <path d="M14.5 34L16 28.5L10.5 27" />
      </g>
      <circle cx="24" cy="24" r="3.4" fill="currentColor" />
    </svg>
  );
}

export function HangingLantern({ className = '' }) {
  return (
    <motion.svg
      width="74"
      height="118"
      viewBox="0 0 74 118"
      fill="none"
      className={className}
      style={{ originX: '37px', originY: '0px' }}
      animate={{ rotate: [-3.2, 3.2, -3.2] }}
      transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut' }}
      aria-hidden="true"
    >
      {/* Cord */}
      <line x1="37" y1="0" x2="37" y2="30" stroke="#475569" strokeWidth="2" />
      {/* Tiny pine twig */}
      <path d="M18 6C26 9 32 11 37 11C42 11 48 9 56 6" stroke="#0f766e" strokeWidth="3" strokeLinecap="round" />
      <path d="M24 3L31 10M50 3L43 10M29 14L34 11M45 14L40 11" stroke="#115e59" strokeWidth="2" strokeLinecap="round" />
      {/* Ring */}
      <circle cx="37" cy="34" r="5" stroke="#334155" strokeWidth="2.2" />
      {/* Soft warm glow halo */}
      <motion.circle
        cx="37"
        cy="66"
        r="24"
        fill="url(#lanternGlow)"
        animate={{ opacity: [0.55, 0.9, 0.62, 0.85, 0.55] }}
        transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut' }}
      />
      {/* Roof cap */}
      <path d="M19 50L37 38L55 50H19Z" fill="#1e3a5f" stroke="#bae6fd" strokeWidth="1.2" />
      {/* Snow cap dusting */}
      <path d="M22 48.5C27 42 32 39.5 37 39.5C42 39.5 47 42 52 48.5C46 47.5 42 49.5 37 48.5C32 47.5 27 49.5 22 48.5Z" fill="#ffffff" opacity="0.92" />
      {/* Glass body */}
      <rect x="23" y="50" width="28" height="32" rx="4" fill="#fef3c7" stroke="#0369a1" strokeWidth="2" />
      <rect x="25" y="52" width="7" height="28" rx="2" fill="#ffffff" opacity="0.35" />
      {/* Inner candle flame */}
      <motion.path
        d="M37 59C41 64 41 69 37 73C33 69 33 64 37 59Z"
        fill="#f59e0b"
        animate={{ scaleY: [1, 1.12, 0.94, 1.08, 1] }}
        transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
        style={{ originX: '37px', originY: '73px' }}
      />
      <circle cx="37" cy="68.5" r="2.2" fill="#fffbeb" />
      {/* Mullion bars */}
      <line x1="37" y1="50" x2="37" y2="82" stroke="#1e3a5f" strokeWidth="1.5" opacity="0.55" />
      <line x1="23" y1="66" x2="51" y2="66" stroke="#1e3a5f" strokeWidth="1.5" opacity="0.4" />
      {/* Base */}
      <path d="M20 82H54L50 90H24L20 82Z" fill="#1e3a5f" stroke="#bae6fd" strokeWidth="1.1" />
      <path d="M31 90L37 97L43 90" stroke="#334155" strokeWidth="1.8" strokeLinejoin="round" />
      <defs>
        <radialGradient id="lanternGlow" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(37 66) rotate(90) scale(24)">
          <stop stopColor="#fde68a" stopOpacity="0.85" />
          <stop offset="0.6" stopColor="#fbbf24" stopOpacity="0.28" />
          <stop offset="1" stopColor="#fbbf24" stopOpacity="0" />
        </radialGradient>
      </defs>
    </motion.svg>
  );
}

export function WinterCabinScene({ className = '' }) {
  return (
    <svg
      viewBox="0 0 460 220"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="skyWash" x1="230" y1="0" x2="230" y2="180" gradientUnits="userSpaceOnUse">
          <stop stopColor="#0ea5e9" stopOpacity="0.18" />
          <stop offset="0.6" stopColor="#bae6fd" stopOpacity="0.24" />
          <stop offset="1" stopColor="#ffffff" stopOpacity="0.06" />
        </linearGradient>
        <linearGradient id="hillBack" x1="230" y1="120" x2="230" y2="215" gradientUnits="userSpaceOnUse">
          <stop stopColor="#e0f2fe" />
          <stop offset="1" stopColor="#bae6fd" />
        </linearGradient>
        <linearGradient id="hillFront" x1="230" y1="150" x2="230" y2="220" gradientUnits="userSpaceOnUse">
          <stop stopColor="#ffffff" />
          <stop offset="1" stopColor="#e0f2fe" />
        </linearGradient>
        <radialGradient id="winGlow" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(230 144) rotate(90) scale(48 64)">
          <stop stopColor="#fbbf24" stopOpacity="0.45" />
          <stop offset="1" stopColor="#fbbf24" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Sky wash */}
      <rect width="460" height="220" rx="16" fill="url(#skyWash)" />

      {/* Crescent moon & twinkling stars */}
      <path d="M388 30C377 32 371 42 374 52C377 61 386 67 396 65C388 72 375 73 367 66C358 58 358 43 367 35C373 29 381 28 388 30Z" fill="#fef3c7" opacity="0.92" />
      <motion.circle cx="96" cy="36" r="2.2" fill="#ffffff" animate={{ opacity: [0.35, 1, 0.35] }} transition={{ duration: 2.8, repeat: Infinity }} />
      <motion.circle cx="164" cy="24" r="1.8" fill="#fef3c7" animate={{ opacity: [0.4, 0.95, 0.4] }} transition={{ duration: 3.4, delay: 0.7, repeat: Infinity }} />
      <motion.circle cx="298" cy="30" r="2.4" fill="#ffffff" animate={{ opacity: [0.5, 1, 0.5] }} transition={{ duration: 2.4, delay: 0.3, repeat: Infinity }} />
      <motion.circle cx="332" cy="54" r="1.7" fill="#e0f2fe" animate={{ opacity: [0.3, 0.9, 0.3] }} transition={{ duration: 3.1, delay: 1.1, repeat: Infinity }} />
      <motion.circle cx="62" cy="64" r="1.6" fill="#ffffff" animate={{ opacity: [0.45, 1, 0.45] }} transition={{ duration: 2.9, delay: 0.9, repeat: Infinity }} />

      {/* Distant snow ridge */}
      <path d="M0 148C82 114 156 124 226 138C304 154 374 108 460 132V220H0V148Z" fill="url(#hillBack)" />

      {/* Pine forest silhouettes (back layer) */}
      {[
        { x: 42, y: 142, s: 1.05, c: '#0f766e' },
        { x: 78, y: 146, s: 0.85, c: '#115e59' },
        { x: 112, y: 148, s: 1.15, c: '#0e7490' },
        { x: 348, y: 145, s: 1.1, c: '#0e7490' },
        { x: 388, y: 142, s: 0.95, c: '#0f766e' },
        { x: 424, y: 146, s: 1.12, c: '#115e59' },
      ].map((t, idx) => (
        <g key={idx} transform={`translate(${t.x}, ${t.y}) scale(${t.s})`}>
          <rect x="-3" y="0" width="6" height="14" rx="1" fill="#5c4033" />
          <path d="M0 -56L-20 -26H20L0 -56Z" fill={t.c} />
          <path d="M0 -42L-24 -12H24L0 -42Z" fill={t.c} />
          <path d="M0 -28L-26 2H26L0 -28Z" fill={t.c} />
          {/* Snow caps */}
          <path d="M0 -56L-9 -42C-4 -40 4 -40 9 -42L0 -56Z" fill="#ffffff" opacity="0.9" />
          <path d="M-14 -26L-20 -17C-13 -16 -9 -19 0 -17C9 -19 13 -16 20 -17L14 -26H-14Z" fill="#e0f2fe" opacity="0.55" />
        </g>
      ))}

      {/* Cozy cabin ambient glow */}
      <ellipse cx="230" cy="148" rx="76" ry="44" fill="url(#winGlow)" />

      {/* Curling chimney smoke */}
      <motion.circle
        cx="260"
        cy="82"
        r="5.5"
        fill="#ffffff"
        opacity="0.65"
        animate={{ y: [0, -28], x: [0, 8], scale: [0.8, 1.5], opacity: [0.65, 0] }}
        transition={{ duration: 3.4, repeat: Infinity, ease: 'easeOut' }}
      />
      <motion.circle
        cx="262"
        cy="84"
        r="4.5"
        fill="#e0f2fe"
        opacity="0.55"
        animate={{ y: [0, -32], x: [0, -6], scale: [0.7, 1.4], opacity: [0.55, 0] }}
        transition={{ duration: 3.8, delay: 1.4, repeat: Infinity, ease: 'easeOut' }}
      />

      {/* Chimney */}
      <rect x="252" y="88" width="16" height="30" rx="2" fill="#64748b" />
      <rect x="250" y="86" width="20" height="5" rx="2" fill="#ffffff" />

      {/* Cabin body */}
      <rect x="178" y="122" width="104" height="52" rx="4" fill="#7c4a32" stroke="#5c3422" strokeWidth="1.5" />
      {/* Log plank lines */}
      <line x1="178" y1="136" x2="282" y2="136" stroke="#5c3422" strokeWidth="1" opacity="0.35" />
      <line x1="178" y1="150" x2="282" y2="150" stroke="#5c3422" strokeWidth="1" opacity="0.35" />
      <line x1="178" y1="162" x2="282" y2="162" stroke="#5c3422" strokeWidth="1" opacity="0.35" />

      {/* Roof & thick snow layer */}
      <path d="M164 126L230 82L296 126H164Z" fill="#1e3a5f" />
      <path
        d="M162 126L230 80L298 126C288 131 278 126 266 128C254 130 244 124 230 126C216 128 204 123 190 127C180 129 170 129 162 126Z"
        fill="#f8fafc"
        stroke="#bae6fd"
        strokeWidth="1.2"
      />

      {/* Door */}
      <rect x="220" y="142" width="20" height="32" rx="3" fill="#47281a" />
      <circle cx="235" cy="158" r="1.8" fill="#fbbf24" />
      {/* Tiny wreath on door */}
      <circle cx="230" cy="151" r="4" stroke="#15803d" strokeWidth="2.4" />
      <circle cx="230" cy="147.2" r="1.4" fill="#dc2626" />

      {/* Glowing amber windows */}
      <motion.g
        animate={{ opacity: [0.85, 1, 0.88, 0.98, 0.85] }}
        transition={{ duration: 3.6, repeat: Infinity, ease: 'easeInOut' }}
      >
        <rect x="190" y="138" width="20" height="20" rx="2.5" fill="#fde68a" stroke="#5c3422" strokeWidth="2" />
        <line x1="200" y1="138" x2="200" y2="158" stroke="#7c4a32" strokeWidth="1.5" />
        <line x1="190" y1="148" x2="210" y2="148" stroke="#7c4a32" strokeWidth="1.5" />

        <rect x="250" y="138" width="20" height="20" rx="2.5" fill="#fde68a" stroke="#5c3422" strokeWidth="2" />
        <line x1="260" y1="138" x2="260" y2="158" stroke="#7c4a32" strokeWidth="1.5" />
        <line x1="250" y1="148" x2="270" y2="148" stroke="#7c4a32" strokeWidth="1.5" />
      </motion.g>

      {/* Window snow sills */}
      <rect x="188" y="157" width="24" height="4" rx="2" fill="#ffffff" />
      <rect x="248" y="157" width="24" height="4" rx="2" fill="#ffffff" />

      {/* Front snowdrift */}
      <path d="M0 176C90 164 162 180 232 173C302 166 376 182 460 170V220H0V176Z" fill="url(#hillFront)" />
      {/* Warm footpath */}
      <path d="M222 174C224 190 212 204 206 220H246C242 202 238 188 238 174H222Z" fill="#e2e8f0" opacity="0.65" />
    </svg>
  );
}

export function AuthAccentArt({ mode }) {
  if (mode === 'signup') {
    return (
      <svg width="64" height="64" viewBox="0 0 64 64" fill="none" aria-hidden="true">
        {/* Friendly frosted snowman */}
        <circle cx="32" cy="46" r="14" fill="#ffffff" stroke="#bae6fd" strokeWidth="2" />
        <circle cx="32" cy="27" r="10" fill="#ffffff" stroke="#bae6fd" strokeWidth="2" />
        {/* Scarf */}
        <path d="M23 34C27 36.5 37 36.5 41 34" stroke="#e11d48" strokeWidth="4.2" strokeLinecap="round" />
        <path d="M36 35.5L39 45" stroke="#be123c" strokeWidth="3.6" strokeLinecap="round" />
        {/* Top hat */}
        <rect x="23" y="16" width="18" height="3.2" rx="1.5" fill="#1e293b" />
        <rect x="26" y="7" width="12" height="10" rx="2" fill="#1e293b" />
        <rect x="26" y="13.5" width="12" height="2.6" fill="#0ea5e9" />
        {/* Face */}
        <circle cx="28.5" cy="25" r="1.4" fill="#1e293b" />
        <circle cx="35.5" cy="25" r="1.4" fill="#1e293b" />
        <path d="M32 27.5L40 29L32 30.5Z" fill="#f97316" />
        {/* Buttons */}
        <circle cx="32" cy="43" r="1.5" fill="#334155" />
        <circle cx="32" cy="49" r="1.5" fill="#334155" />
        {/* Waving twig arm */}
        <motion.path
          d="M42 38L52 28M49 31L54 31"
          stroke="#78350f"
          strokeWidth="2.2"
          strokeLinecap="round"
          animate={{ rotate: [0, 12, -4, 0] }}
          transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
          style={{ originX: '42px', originY: '38px' }}
        />
      </svg>
    );
  }

  return (
    <svg width="64" height="64" viewBox="0 0 64 64" fill="none" aria-hidden="true">
      {/* Cozy winter mittens */}
      <g transform="rotate(-14 24 34)">
        <rect x="14" y="16" width="18" height="26" rx="9" fill="#0284c7" stroke="#bae6fd" strokeWidth="1.8" />
        <ellipse cx="32" cy="29" rx="5.5" ry="7.5" transform="rotate(24 32 29)" fill="#0284c7" stroke="#bae6fd" strokeWidth="1.5" />
        <rect x="13" y="38" width="20" height="7" rx="3.5" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.2" />
        <path d="M23 22V28M20 25H26" stroke="#e0f2fe" strokeWidth="1.8" strokeLinecap="round" />
      </g>
      <g transform="rotate(14 40 34)">
        <rect x="32" y="18" width="18" height="26" rx="9" fill="#e11d48" stroke="#fecdd3" strokeWidth="1.8" />
        <ellipse cx="32" cy="31" rx="5.5" ry="7.5" transform="rotate(-24 32 31)" fill="#e11d48" stroke="#fecdd3" strokeWidth="1.5" />
        <rect x="31" y="40" width="20" height="7" rx="3.5" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.2" />
        <circle cx="41" cy="27" r="2.6" fill="#ffe4e6" />
      </g>
      {/* Twinkle */}
      <path d="M32 6L33.5 10.5L38 12L33.5 13.5L32 18L30.5 13.5L26 12L30.5 10.5L32 6Z" fill="#fbbf24" opacity="0.88" />
    </svg>
  );
}

export function RoleIcon({ role, size = 20 }) {
  if (role === 'donor') {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M20 12v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-8" />
        <rect x="2" y="7" width="20" height="5" rx="1" />
        <line x1="12" y1="22" x2="12" y2="7" />
        <path d="M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7z" />
        <path d="M12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z" />
      </svg>
    );
  }
  if (role === 'shelter') {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M3 10.5L12 3l9 7.5" />
        <path d="M5 9.5V20a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9.5" />
        <path d="M9.5 21v-6a2.5 2.5 0 0 1 5 0v6" />
      </svg>
    );
  }
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="5" r="3" />
      <path d="M12 8v5l3 3" />
      <path d="M5 20l4-6 3 2 3-2 4 6" />
    </svg>
  );
}
