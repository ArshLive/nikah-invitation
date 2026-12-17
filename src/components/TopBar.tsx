import React from 'react';
import { Pause, Play, ArrowDownCircle, StopCircle } from 'lucide-react';
import { WeddingConfig } from '../types/wedding';
import { getCoupleMonogram } from '../utils/storage';

interface TopBarProps {
  config: WeddingConfig;
  isAudioPlaying: boolean;
  onToggleAudio: () => void;
  isAutoScrolling: boolean;
  onToggleAutoScroll: () => void;
}

export function TopBar({
  config,
  isAudioPlaying,
  onToggleAudio,
  isAutoScrolling,
  onToggleAutoScroll,
}: TopBarProps) {
  const monogram = getCoupleMonogram(config.groomName, config.brideName);

  return (
    <header
      className="sticky top-0 z-30 h-14 px-4 sm:px-8 flex items-center justify-between gap-4 sm:gap-8 backdrop-blur-md border-b"
      style={{
        backgroundColor: 'color-mix(in srgb, var(--bg-canvas) 88%, transparent)',
        borderColor: 'var(--border-hairline)',
      }}
    >
      {/* Zone 1: Single-line Brand Wordmark */}
      <a
        href="#top"
        className="font-display text-xl sm:text-2xl font-semibold tracking-wide whitespace-nowrap shrink-0"
        style={{ color: 'var(--text-primary)' }}
      >
        {monogram}
      </a>

      {/* Zone 2: Concise single-line navigation links */}
      <nav
        aria-label="Invitation sections"
        className="hidden md:flex items-center gap-6 text-sm font-medium"
        style={{ color: 'var(--text-secondary)' }}
      >
        <a href="#couple" className="hover:underline underline-offset-4 whitespace-nowrap shrink-0">
          Couple
        </a>
        <a href="#save-the-date" className="hover:underline underline-offset-4 whitespace-nowrap shrink-0">
          Date
        </a>
        <a href="#countdown" className="hover:underline underline-offset-4 whitespace-nowrap shrink-0">
          Countdown
        </a>
        <a href="#events" className="hover:underline underline-offset-4 whitespace-nowrap shrink-0">
          Events
        </a>
        <a href="#moments" className="hover:underline underline-offset-4 whitespace-nowrap shrink-0">
          Moments
        </a>
        {config.rsvpEnabled && (
          <a href="#rsvp" className="hover:underline underline-offset-4 whitespace-nowrap shrink-0">
            RSVP
          </a>
        )}
      </nav>

      {/* Zone 3: Audio & Auto-Scroll Controls (compact single-line, >= 40px touch target) */}
      <div className="flex items-center gap-2 shrink-0">
        <button
          type="button"
          onClick={onToggleAudio}
          aria-pressed={isAudioPlaying}
          aria-label={isAudioPlaying ? 'Pause background audio' : 'Play background audio'}
          className="min-h-[40px] px-3 py-1.5 rounded-lg border text-xs font-medium flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          style={{
            borderColor: 'var(--border-hairline)',
            backgroundColor: isAudioPlaying ? 'var(--accent-primary)' : 'var(--bg-card)',
            color: isAudioPlaying ? 'var(--accent-primary-fg)' : 'var(--text-primary)',
          }}
        >
          {isAudioPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
          <span>{isAudioPlaying ? 'Pause' : 'Music'}</span>
        </button>

        <button
          type="button"
          onClick={onToggleAutoScroll}
          aria-pressed={isAutoScrolling}
          aria-label={isAutoScrolling ? 'Stop auto-scroll' : 'Start auto-scroll'}
          className="min-h-[40px] px-3 py-1.5 rounded-lg border text-xs font-medium flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          style={{
            borderColor: 'var(--border-hairline)',
            backgroundColor: isAutoScrolling ? 'var(--accent-primary)' : 'var(--bg-card)',
            color: isAutoScrolling ? 'var(--accent-primary-fg)' : 'var(--text-primary)',
          }}
        >
          {isAutoScrolling ? (
            <StopCircle className="w-3.5 h-3.5" />
          ) : (
            <ArrowDownCircle className="w-3.5 h-3.5" />
          )}
          <span>{isAutoScrolling ? 'Scrolling' : 'Auto-Scroll'}</span>
        </button>
      </div>
    </header>
  );
}
