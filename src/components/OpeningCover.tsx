import React, { useState } from 'react';
import { WeddingConfig } from '../types/wedding';
import { getCoupleMonogram } from '../utils/storage';
import { MughalCornerFiligree } from './MughalMotifs';

interface OpeningCoverProps {
  config: WeddingConfig;
  onOpen: (startAudio: boolean) => void;
}

export function OpeningCover({ config, onOpen }: OpeningCoverProps) {
  const [isOpening, setIsOpening] = useState(false);
  const [isDismissed, setIsDismissed] = useState(false);

  if (isDismissed) return null;

  const monogram = getCoupleMonogram(config.groomName, config.brideName);
  const bold = config.boldFields ?? {};

  const handleTapOpen = () => {
    if (isOpening) return;
    setIsOpening(true);
    onOpen(true);
    window.setTimeout(() => {
      setIsDismissed(true);
    }, 950);
  };

  const handleSkip = () => {
    setIsDismissed(true);
    onOpen(true);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden"
      role="dialog"
      aria-modal="true"
      aria-label="Wedding Invitation Cover"
    >
      {/* Left Animated Door Curtain */}
      <div
        className={`absolute inset-y-0 left-0 w-1/2 transition-transform duration-1000 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          isOpening ? '-translate-x-full' : 'translate-x-0'
        }`}
        style={{
          backgroundColor: 'var(--cover-bg)',
          borderRight: '1px solid var(--cover-gold)',
        }}
      >
        <div
          className="absolute inset-4 sm:inset-8 border pointer-events-none opacity-30"
          style={{ borderColor: 'var(--cover-gold)' }}
        />
      </div>

      {/* Right Animated Door Curtain */}
      <div
        className={`absolute inset-y-0 right-0 w-1/2 transition-transform duration-1000 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          isOpening ? 'translate-x-full' : 'translate-x-0'
        }`}
        style={{
          backgroundColor: 'var(--cover-bg)',
          borderLeft: '1px solid var(--cover-gold)',
        }}
      >
        <div
          className="absolute inset-4 sm:inset-8 border pointer-events-none opacity-30"
          style={{ borderColor: 'var(--cover-gold)' }}
        />
      </div>

      {/* Center Ornamental Arched Invitation Crest */}
      <div
        className={`relative z-10 w-[calc(100%-2rem)] max-w-md mx-auto px-6 py-10 sm:px-10 sm:py-12 text-center transition-all duration-700 ${
          isOpening ? 'opacity-0 scale-95' : 'opacity-100 scale-100'
        }`}
        style={{
          backgroundColor: 'var(--cover-bg)',
          color: 'var(--cover-fg)',
          border: '1px solid var(--cover-gold)',
          borderTopLeftRadius: '180px',
          borderTopRightRadius: '180px',
          borderBottomLeftRadius: '16px',
          borderBottomRightRadius: '16px',
          boxShadow: '0 24px 64px rgba(0, 0, 0, 0.45)',
        }}
      >
        <MughalCornerFiligree position="bottom-left" />
        <MughalCornerFiligree position="bottom-right" />

        {/* Subtle Top Arch Emblem */}
        <div className="flex justify-center mb-3" aria-hidden="true">
          <svg width="40" height="24" viewBox="0 0 40 24" fill="none" style={{ color: 'var(--cover-gold)' }}>
            <path d="M20 2C24 8 30 10 37 12C30 14 24 16 20 22C16 16 10 14 3 12C10 10 16 8 20 2Z" stroke="currentColor" strokeWidth="1" />
            <circle cx="20" cy="12" r="2" fill="currentColor" />
          </svg>
        </div>

        {/* Bismillah Header */}
        <p
          className={`font-arabic text-2xl sm:text-3xl leading-relaxed mb-1 ${bold.bismillahArabic ? 'font-bold' : ''}`}
          style={{ color: 'var(--cover-gold)' }}
          dir="rtl"
        >
          {config.bismillahArabic}
        </p>
        <p className={`text-xs tracking-wide opacity-80 mb-7 max-w-xs mx-auto ${bold.bismillahTranslation ? 'font-bold' : ''}`}>
          {config.bismillahTranslation}
        </p>

        {/* Monogram Crest */}
        <div
          className="mx-auto w-24 h-24 rounded-full flex items-center justify-center mb-5"
          style={{
            border: '1px solid var(--cover-gold)',
            background: 'radial-gradient(circle, rgba(217,182,113,0.14) 0%, transparent 72%)',
          }}
        >
          <span className="font-display text-3xl font-semibold tracking-wider" style={{ color: 'var(--cover-gold)' }}>
            {monogram}
          </span>
        </div>

        {/* Couple Names */}
        <h1 className="font-display text-3xl sm:text-4xl font-medium tracking-tight leading-tight text-balance mb-3">
          <span className={bold.groomName ? 'font-bold' : 'font-semibold'}>{config.groomName}</span>
          <span className="block font-display italic text-xl my-1" style={{ color: 'var(--cover-gold)' }}>
            &amp;
          </span>
          <span className={bold.brideName ? 'font-bold' : 'font-semibold'}>{config.brideName}</span>
        </h1>

        <p className={`text-sm opacity-85 leading-relaxed mb-8 max-w-xs mx-auto ${bold.coverTagline ? 'font-bold' : ''}`}>
          {config.coverTagline}
        </p>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <button
            type="button"
            onClick={handleTapOpen}
            className="w-full sm:w-auto min-h-[48px] px-7 py-3 rounded-lg font-medium text-sm tracking-wide transition-transform active:scale-[0.98] whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2"
            style={{
              backgroundColor: 'var(--cover-gold)',
              color: '#141414',
            }}
          >
            Tap to Open
          </button>

          <button
            type="button"
            onClick={handleSkip}
            className="w-full sm:w-auto min-h-[48px] px-5 py-3 rounded-lg text-sm font-medium border transition-colors hover:bg-white/10 whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2"
            style={{
              borderColor: 'rgba(217, 182, 113, 0.45)',
              color: 'var(--cover-fg)',
            }}
          >
            Skip Intro
          </button>
        </div>
      </div>
    </div>
  );
}
