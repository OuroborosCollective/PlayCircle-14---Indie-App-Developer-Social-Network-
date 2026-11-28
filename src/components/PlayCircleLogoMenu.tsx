import React, { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';
import {
  SUPPORTED_LANGUAGES,
  type LanguageOption,
  type SupportedLanguage,
} from '../i18n/types';
import { useI18n } from '../i18n/I18nContext';

function CountryFlagSvg({
  countryCode,
  className = '',
  preserveAspectRatio = 'xMidYMid slice',
}: {
  countryCode: LanguageOption['countryCode'];
  className?: string;
  preserveAspectRatio?: string;
}) {
  if (countryCode === 'DE') {
    return (
      <svg
        viewBox="0 0 60 36"
        aria-hidden="true"
        preserveAspectRatio={preserveAspectRatio}
        className={className}
      >
        <rect width="60" height="12" y="0" fill="#111111" />
        <rect width="60" height="12" y="12" fill="#DD0000" />
        <rect width="60" height="12" y="24" fill="#FFCE00" />
      </svg>
    );
  }

  if (countryCode === 'GB') {
    return (
      <svg
        viewBox="0 0 60 36"
        aria-hidden="true"
        preserveAspectRatio={preserveAspectRatio}
        className={className}
      >
        <rect width="60" height="36" fill="#012169" />
        <path d="M0 0L60 36M60 0L0 36" stroke="#FFFFFF" strokeWidth="7.2" />
        <path d="M0 0L60 36M60 0L0 36" stroke="#C8102E" strokeWidth="4" />
        <path d="M30 0V36M0 18H60" stroke="#FFFFFF" strokeWidth="10" />
        <path d="M30 0V36M0 18H60" stroke="#C8102E" strokeWidth="6" />
      </svg>
    );
  }

  if (countryCode === 'ES') {
    return (
      <svg
        viewBox="0 0 60 36"
        aria-hidden="true"
        preserveAspectRatio={preserveAspectRatio}
        className={className}
      >
        <rect width="60" height="9" y="0" fill="#AA151B" />
        <rect width="60" height="18" y="9" fill="#F1BF00" />
        <rect width="60" height="9" y="27" fill="#AA151B" />
        <rect x="13" y="13" width="6" height="10" rx="1.5" fill="#AA151B" opacity="0.9" />
        <rect x="14.5" y="15" width="3" height="6" fill="#F1BF00" />
      </svg>
    );
  }

  // FR
  return (
    <svg
      viewBox="0 0 60 36"
      aria-hidden="true"
      preserveAspectRatio={preserveAspectRatio}
      className={className}
    >
      <rect width="20" height="36" x="0" fill="#0055A4" />
      <rect width="20" height="36" x="20" fill="#FFFFFF" />
      <rect width="20" height="36" x="40" fill="#EF4135" />
    </svg>
  );
}

interface PlayCircleLogoMenuProps {
  size?: 'sm' | 'md';
  align?: 'left' | 'right';
}

export function PlayCircleLogoMenu({
  size = 'md',
  align = 'left',
}: PlayCircleLogoMenuProps) {
  const { lang, setLanguage, messages } = useI18n();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const activeOption =
    SUPPORTED_LANGUAGES.find((opt) => opt.code === lang) || SUPPORTED_LANGUAGES[0];

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  const handleSelect = (code: SupportedLanguage) => {
    setLanguage(code);
    setOpen(false);
  };

  return (
    <div ref={containerRef} className="relative inline-block">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`${messages.common.brand} — ${messages.common.languageMenuLabel} (${activeOption.nativeName})`}
        data-testid={`logo-lang-trigger-${size}`}
        className={`group relative overflow-hidden inline-flex items-center justify-between gap-2 rounded-lg border border-white/25 hover:border-emerald-400/70 transition-colors focus-visible:outline-2 focus-visible:outline-emerald-400 focus-visible:outline-offset-2 whitespace-nowrap shrink-0 ${
          size === 'sm' ? 'px-2.5 py-1.5 min-w-[132px]' : 'w-full px-3.5 py-2.5 min-w-[208px]'
        }`}
      >
        {/* Active language country flag visibly rendered in the logo background */}
        <CountryFlagSvg
          countryCode={activeOption.countryCode}
          className="absolute inset-0 w-full h-full pointer-events-none opacity-85"
        />

        {/* Directional dark scrim ensuring high WCAG contrast for PlayCircle 14 while keeping flag colors clear */}
        <span
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#0B0F14]/88 via-[#0B0F14]/65 to-[#0B0F14]/30 group-hover:from-[#0B0F14]/82 group-hover:via-[#0B0F14]/55 transition-colors pointer-events-none"
        />

        <span
          className={`relative z-10 font-bold tracking-tight text-white drop-shadow-[0_1px_3px_rgba(0,0,0,0.95)] whitespace-nowrap ${
            size === 'sm' ? 'text-sm' : 'text-lg'
          }`}
        >
          {messages.common.brand}
        </span>

        <span className="relative z-10 inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-[#0B0F14]/75 border border-white/20 text-[11px] font-mono font-semibold text-white whitespace-nowrap shrink-0">
          <span>{activeOption.shortLabel}</span>
          <ChevronDown
            className={`w-3.5 h-3.5 transition-transform duration-150 ${
              open ? 'rotate-180' : ''
            }`}
          />
        </span>
      </button>

      {open && (
        <div
          role="menu"
          aria-label={messages.common.selectLanguage}
          data-testid={`logo-lang-menu-${size}`}
          className={`absolute mt-2 z-50 w-56 bg-[#11161D] border border-[#2D3748] rounded-xl shadow-2xl p-1.5 space-y-1 ${
            align === 'right' ? 'right-0' : 'left-0'
          }`}
        >
          <div className="px-2.5 py-1 text-[11px] font-medium uppercase tracking-wider text-slate-400">
            {messages.common.selectLanguage}
          </div>
          {SUPPORTED_LANGUAGES.map((opt) => {
            const active = opt.code === lang;
            return (
              <button
                key={opt.code}
                type="button"
                role="menuitemradio"
                aria-checked={active}
                data-lang-option={opt.code}
                onClick={() => handleSelect(opt.code)}
                className={`w-full flex items-center justify-between gap-2.5 px-2.5 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/40'
                    : 'text-slate-200 hover:bg-[#161C24] border border-transparent'
                }`}
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <span className="w-6 h-4 rounded-[3px] overflow-hidden border border-white/20 shrink-0 block">
                    <CountryFlagSvg countryCode={opt.countryCode} className="w-full h-full block" />
                  </span>
                  <span className="truncate">{opt.nativeName}</span>
                </span>
                <span className="flex items-center gap-1.5 shrink-0 font-mono text-[11px] text-slate-400">
                  <span>{opt.shortLabel}</span>
                  {active && <Check className="w-3.5 h-3.5 text-emerald-400" />}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
