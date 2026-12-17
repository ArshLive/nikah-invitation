import React from 'react';
import { Pause, Play, ArrowDownCircle, StopCircle } from 'lucide-react';
import { WeddingConfig } from '../types/wedding';
import { getCoupleInitials } from '../utils/storage';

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
  const { groomInitial, brideInitial } = getCoupleInitials(config.groomName, config.brideName);

  const handleScrollToTop = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <header
      className="sticky top-0 z-30 h-14 px-4 sm:px-8 flex items-center justify-between gap-2 sm:gap-8 backdrop-blur-md border-b"
      style={{
        backgroundColor: 'color-mix(in srgb, var(--bg-canvas) 88%, transparent)',
        borderColor: 'var(--border-hairline)',
      }}
    >
      {/* Zone 1: Custom Luxury SVG Couple Monogram Crest */}
      <a
        href="#top"
        onClick={handleScrollToTop}
        aria-label={`${config.groomName} & ${config.brideName} — Scroll to top`}
        title={`${config.groomName} Weds ${config.brideName}`}
        className="group inline-flex items-center justify-center min-w-[44px] min-h-[44px] shrink-0 rounded-full transition-transform duration-300 hover:scale-105 focus-visible:outline-none focus-visible:ring-2"
        style={{ color: 'var(--text-primary)' }}
      >
        <svg
          width="44"
          height="44"
          viewBox="0 0 48 48"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
          className="block"
        >
          {/* Subtle card-tinted seal backdrop */}
          <circle
            cx="24"
            cy="24"
            r="21.5"
            fill="var(--bg-card)"
            stroke="var(--accent-gold)"
            strokeWidth="1.05"
            strokeOpacity="0.9"
          />

          {/* Fine inner Mughal halo ring */}
          <circle
            cx="24"
            cy="24"
            r="18.2"
            stroke="var(--accent-gold)"
            strokeWidth="0.6"
            strokeOpacity="0.45"
          />

          {/* Delicate top crescent & 4-point star accent */}
          <path
            d="M22.2 8.2C20.8 8.6 20 10.1 20.5 11.4C21 12.7 22.5 13.4 23.9 12.9C24.5 12.7 25 12.3 25.3 11.8C24.3 12.1 23.2 11.6 22.7 10.6C22.3 9.8 22.4 8.9 22.9 8.2C22.7 8.2 22.4 8.2 22.2 8.2Z"
            fill="var(--accent-gold)"
            opacity="0.88"
          />
          <path
            d="M26.2 8.4L26.6 9.4L27.6 9.8L26.6 10.2L26.2 11.2L25.8 10.2L24.8 9.8L25.8 9.4L26.2 8.4Z"
            fill="var(--accent-gold)"
            opacity="0.9"
          />

          {/* Groom initial (upper-left editorial serif) */}
          <text
            x="17"
            y="22"
            textAnchor="middle"
            dominantBaseline="central"
            fill="var(--text-primary)"
            fontSize="15.5"
            fontWeight="600"
            style={{ fontFamily: '"Cormorant Garamond", Georgia, serif' }}
          >
            {groomInitial}
          </text>

          {/* Fine gold connecting hairline */}
          <path
            d="M21.4 29.2L26.6 19.6"
            stroke="var(--accent-gold)"
            strokeWidth="0.95"
            strokeLinecap="round"
            opacity="0.85"
          />

          {/* Bride initial (lower-right editorial serif) */}
          <text
            x="30.6"
            y="27.8"
            textAnchor="middle"
            dominantBaseline="central"
            fill="var(--accent-primary)"
            fontSize="15.5"
            fontWeight="600"
            style={{ fontFamily: '"Cormorant Garamond", Georgia, serif' }}
          >
            {brideInitial}
          </text>

          {/* Subtle bottom diamond flourish */}
          <path
            d="M24 37.2L25.1 38.4L24 39.6L22.9 38.4L24 37.2Z"
            fill="var(--accent-gold)"
            opacity="0.85"
          />
        </svg>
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
