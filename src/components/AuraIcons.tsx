import React from 'react';

export function BrandPrismEmblem({ className = 'w-10 h-10' }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="brandRing" x1="8" y1="8" x2="56" y2="56" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#a855f7" />
          <stop offset="35%" stopColor="#ec4899" />
          <stop offset="68%" stopColor="#f59e0b" />
          <stop offset="100%" stopColor="#10b981" />
        </linearGradient>
        <radialGradient id="brandCore" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fef08a" />
          <stop offset="55%" stopColor="#f472b6" />
          <stop offset="100%" stopColor="#6366f1" />
        </radialGradient>
      </defs>
      <circle cx="32" cy="32" r="27" stroke="url(#brandRing)" strokeWidth="2.5" strokeDasharray="6 4" opacity="0.9" className="animate-orbit" style={{ transformOrigin: '32px 32px' }} />
      <circle cx="32" cy="32" r="20" stroke="url(#brandRing)" strokeWidth="2" opacity="0.75" />
      <path d="M10 32C16 21 24 17 32 17C40 17 48 21 54 32C48 43 40 47 32 47C24 47 16 43 10 32Z" stroke="#f8fafc" strokeWidth="2" fill="url(#brandRing)" fillOpacity="0.2" />
      <circle cx="32" cy="32" r="8" fill="url(#brandCore)" className="animate-aura-breathe" />
      <circle cx="32" cy="32" r="3" fill="#ffffff" />
    </svg>
  );
}

export function PersonColorIllustration({ className = 'w-12 h-12' }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      <defs>
        <radialGradient id="personAuraOuter" cx="50%" cy="48%" r="50%">
          <stop offset="0%" stopColor="#fbbf24" stopOpacity="0.6" />
          <stop offset="50%" stopColor="#ec4899" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#7c3aed" stopOpacity="0.08" />
        </radialGradient>
        <linearGradient id="personBodyGrad" x1="20" y1="16" x2="44" y2="56" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#38bdf8" />
          <stop offset="50%" stopColor="#8b5cf6" />
          <stop offset="100%" stopColor="#ec4899" />
        </linearGradient>
        <linearGradient id="personHeadGrad" x1="24" y1="12" x2="40" y2="28" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#fde047" />
          <stop offset="100%" stopColor="#fb7185" />
        </linearGradient>
      </defs>
      <circle cx="32" cy="32" r="28" fill="url(#personAuraOuter)" className="animate-aura-breathe" />
      <circle
        cx="32"
        cy="32"
        r="25"
        stroke="#c084fc"
        strokeWidth="1.6"
        strokeDasharray="5 4"
        strokeOpacity="0.8"
        className="animate-orbit"
        style={{ transformOrigin: '32px 32px' }}
      />
      <circle
        cx="32"
        cy="32"
        r="20.5"
        stroke="#34d399"
        strokeWidth="1.6"
        strokeOpacity="0.7"
        className="animate-aura-breathe"
      />
      <g className="animate-float">
        <circle cx="32" cy="21" r="7.5" fill="url(#personHeadGrad)" />
        <path
          d="M17 51C17 41.5 23.7 35 32 35C40.3 35 47 41.5 47 51V53H17V51Z"
          fill="url(#personBodyGrad)"
        />
        <circle cx="32" cy="40.5" r="2.8" fill="#6ee7b7" className="animate-chakra-glow" />
        <circle cx="32" cy="47.5" r="2.3" fill="#fde047" className="animate-chakra-glow" style={{ animationDelay: '0.8s' }} />
      </g>
    </svg>
  );
}

export function AnimalColorIllustration({ className = 'w-12 h-12' }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      <defs>
        <radialGradient id="animalAuraOuter" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#34d399" stopOpacity="0.58" />
          <stop offset="58%" stopColor="#06b6d4" stopOpacity="0.3" />
          <stop offset="100%" stopColor="#8b5cf6" stopOpacity="0.08" />
        </radialGradient>
        <linearGradient id="catCoat" x1="18" y1="16" x2="48" y2="52" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#fcd34d" />
          <stop offset="50%" stopColor="#fb923c" />
          <stop offset="100%" stopColor="#ea580c" />
        </linearGradient>
      </defs>
      <circle cx="32" cy="32" r="28" fill="url(#animalAuraOuter)" className="animate-aura-breathe" />
      <circle
        cx="32"
        cy="32"
        r="24.5"
        stroke="#2dd4bf"
        strokeWidth="1.6"
        strokeDasharray="6 3"
        strokeOpacity="0.8"
        className="animate-orbit-reverse"
        style={{ transformOrigin: '32px 32px' }}
      />
      <g className="animate-float" style={{ animationDelay: '0.5s' }}>
        {/* Ears */}
        <path d="M18 28L16 14L27 21Z" fill="url(#catCoat)" />
        <path d="M46 28L48 14L37 21Z" fill="url(#catCoat)" />
        <path d="M19.5 25L18.5 17.5L25 22Z" fill="#fda4af" />
        <path d="M44.5 25L45.5 17.5L39 22Z" fill="#fda4af" />
        {/* Face */}
        <ellipse cx="32" cy="34" rx="15" ry="13.5" fill="url(#catCoat)" />
        <ellipse cx="32" cy="39" rx="7.5" ry="5.5" fill="#fef3c7" />
        {/* Animated Blinking Eyes */}
        <g className="animate-cat-blink">
          <ellipse cx="26" cy="32.5" rx="2.5" ry="3.1" fill="#064e3b" />
          <ellipse cx="38" cy="32.5" rx="2.5" ry="3.1" fill="#064e3b" />
          <circle cx="25.3" cy="31.5" r="0.95" fill="#a7f3d0" />
          <circle cx="37.3" cy="31.5" r="0.95" fill="#a7f3d0" />
        </g>
        {/* Nose & Whiskers */}
        <path d="M29.8 36.5H34.2L32 39Z" fill="#fb7185" />
        <path d="M14 36H22M14 40H22M42 36H50M42 40H50" stroke="#fde68a" strokeWidth="1.5" strokeLinecap="round" />
      </g>
    </svg>
  );
}

export function RelicColorIllustration({ className = 'w-12 h-12' }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      <defs>
        <radialGradient id="relicAuraOuter" cx="50%" cy="52%" r="50%">
          <stop offset="0%" stopColor="#fde047" stopOpacity="0.6" />
          <stop offset="55%" stopColor="#f59e0b" stopOpacity="0.32" />
          <stop offset="100%" stopColor="#9333ea" stopOpacity="0.08" />
        </radialGradient>
        <linearGradient id="goldLocket" x1="16" y1="16" x2="48" y2="54" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#fef08a" />
          <stop offset="45%" stopColor="#f59e0b" />
          <stop offset="100%" stopColor="#b45309" />
        </linearGradient>
        <linearGradient id="rubyGem" x1="26" y1="30" x2="38" y2="44" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#f472b6" />
          <stop offset="50%" stopColor="#e11d48" />
          <stop offset="100%" stopColor="#881337" />
        </linearGradient>
      </defs>
      <circle cx="32" cy="34" r="27" fill="url(#relicAuraOuter)" className="animate-aura-breathe" />
      <circle
        cx="32"
        cy="34"
        r="24"
        stroke="#fbbf24"
        strokeWidth="1.6"
        strokeDasharray="4 4"
        strokeOpacity="0.8"
        className="animate-orbit"
        style={{ transformOrigin: '32px 34px' }}
      />
      {/* Gentle Pendulum Locket Sway */}
      <g className="animate-locket-sway">
        <path d="M21 10C24 15 28 19 32 19C36 19 40 15 43 10" stroke="#fcd34d" strokeWidth="2" strokeLinecap="round" strokeDasharray="2.5 2.5" />
        <circle cx="32" cy="19.5" r="3" stroke="#f59e0b" strokeWidth="2" fill="#fef3c7" />
        <ellipse cx="32" cy="37" rx="14.5" ry="16" fill="url(#goldLocket)" stroke="#fef08a" strokeWidth="1.5" />
        <ellipse cx="32" cy="37" rx="10.5" ry="12" fill="#451a03" fillOpacity="0.28" stroke="#fde68a" strokeWidth="1" />
        <path
          d="M32 43.5C32 43.5 25.5 39 25.5 34.8C25.5 32.7 27.2 31.2 29.1 31.2C30.4 31.2 31.4 31.9 32 32.9C32.6 31.9 33.6 31.2 34.9 31.2C36.8 31.2 38.5 32.7 38.5 34.8C38.5 39 32 43.5 32 43.5Z"
          fill="url(#rubyGem)"
          stroke="#fbcfe8"
          strokeWidth="1"
          className="animate-chakra-glow"
        />
      </g>
    </svg>
  );
}

export function ScanWaveIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.8" strokeDasharray="4 2.5" />
      <circle cx="12" cy="12" r="5" stroke="currentColor" strokeWidth="1.8" />
      <circle cx="12" cy="12" r="1.8" fill="currentColor" />
    </svg>
  );
}
