import React, { useEffect, useRef, useState } from 'react';
import { EventIconType } from '../types/wedding';

export function MughalDivider({ className = '' }: { className?: string }) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [drawn, setDrawn] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setDrawn(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setDrawn(true);
          observer.disconnect();
        }
      },
      { threshold: 0.2 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} className={`flex items-center justify-center gap-4 my-2 ${className}`} aria-hidden="true">
      <div
        className={`h-px flex-1 max-w-[110px] origin-right transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          drawn ? 'scale-x-100' : 'scale-x-0'
        }`}
        style={{ backgroundColor: 'var(--border-hairline)' }}
      />
      <svg
        width="28"
        height="28"
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`transition-all duration-700 ${drawn ? 'opacity-100 scale-100 rotate-0' : 'opacity-0 scale-75 -rotate-45'}`}
        style={{ color: 'var(--accent-gold)' }}
      >
        <path
          d="M16 2L19.8 12.2L30 16L19.8 19.8L16 30L12.2 19.8L2 16L12.2 12.2L16 2Z"
          stroke="currentColor"
          strokeWidth="1.15"
        />
        <rect
          x="10.5"
          y="10.5"
          width="11"
          height="11"
          transform="rotate(45 16 10.5)"
          stroke="currentColor"
          strokeWidth="1"
        />
        <circle cx="16" cy="16" r="2.2" fill="currentColor" />
      </svg>
      <div
        className={`h-px flex-1 max-w-[110px] origin-left transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          drawn ? 'scale-x-100' : 'scale-x-0'
        }`}
        style={{ backgroundColor: 'var(--border-hairline)' }}
      />
    </div>
  );
}

export function MughalCornerFiligree({
  position,
}: {
  position: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
}) {
  const ref = useRef<SVGSVGElement | null>(null);
  const [bloomed, setBloomed] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setBloomed(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setBloomed(true);
          observer.disconnect();
        }
      },
      { threshold: 0.1 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const transforms: Record<typeof position, string> = {
    'top-left': '',
    'top-right': 'scale-x-[-1]',
    'bottom-left': 'scale-y-[-1]',
    'bottom-right': 'scale-[-1]',
  };

  const posClasses: Record<typeof position, string> = {
    'top-left': 'top-3 left-3',
    'top-right': 'top-3 right-3',
    'bottom-left': 'bottom-3 left-3',
    'bottom-right': 'bottom-3 right-3',
  };

  return (
    <svg
      ref={ref}
      aria-hidden="true"
      width="44"
      height="44"
      viewBox="0 0 48 48"
      fill="none"
      className={`pointer-events-none absolute ${posClasses[position]} ${transforms[position]} transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${
        bloomed ? 'opacity-65 scale-100' : 'opacity-0 scale-50'
      }`}
      style={{ color: 'var(--accent-gold)' }}
    >
      <path d="M2 2H26C14 2 10 8 10 18C10 10 4 10 2 24V2Z" stroke="currentColor" strokeWidth="1" />
      <path d="M6 6C12 6 16 9 18 14" stroke="currentColor" strokeWidth="0.9" strokeLinecap="round" />
      <circle cx="8" cy="8" r="1.5" fill="currentColor" />
    </svg>
  );
}

export function EventOrnamentIcon({ type }: { type: EventIconType }) {
  const colorStyle = { color: 'var(--accent-gold)' };

  switch (type) {
    case 'mehndi':
      return (
        <svg width="26" height="26" viewBox="0 0 28 28" fill="none" style={colorStyle} aria-hidden="true">
          <path
            d="M14 3C16.5 7.5 19.5 9.5 23 11.5C19.5 13.5 16.5 15.5 14 20C11.5 15.5 8.5 13.5 5 11.5C8.5 9.5 11.5 7.5 14 3Z"
            stroke="currentColor"
            strokeWidth="1.4"
          />
          <path d="M14 20V25M10 23.5C11.5 22.5 16.5 22.5 18 23.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
          <circle cx="14" cy="11.5" r="2" stroke="currentColor" strokeWidth="1.2" />
        </svg>
      );
    case 'nikah':
      return (
        <svg width="26" height="26" viewBox="0 0 28 28" fill="none" style={colorStyle} aria-hidden="true">
          <path
            d="M6 23V12.5C6 8.8 10 6 14 3.5C18 6 22 8.8 22 12.5V23H6Z"
            stroke="currentColor"
            strokeWidth="1.4"
          />
          <path d="M10 23V14.5C10 12.2 12 10.5 14 9C16 10.5 18 12.2 18 14.5V23" stroke="currentColor" strokeWidth="1.2" />
          <circle cx="14" cy="14" r="1.4" fill="currentColor" />
        </svg>
      );
    case 'walima':
    case 'lantern':
      return (
        <svg width="26" height="26" viewBox="0 0 28 28" fill="none" style={colorStyle} aria-hidden="true">
          <path d="M14 2V5M10 8L14 5L18 8V19L14 22L10 19V8Z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
          <path d="M10 11H18M10 16H18M14 22V25" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
          <circle cx="14" cy="13.5" r="1.3" fill="currentColor" />
        </svg>
      );
    case 'rings':
      return (
        <svg width="26" height="26" viewBox="0 0 28 28" fill="none" style={colorStyle} aria-hidden="true">
          <circle cx="11" cy="15.5" r="5.5" stroke="currentColor" strokeWidth="1.4" />
          <circle cx="17" cy="15.5" r="5.5" stroke="currentColor" strokeWidth="1.4" />
          <path d="M14 6L15.5 8.5L14 10.5L12.5 8.5L14 6Z" stroke="currentColor" strokeWidth="1.2" />
        </svg>
      );
    case 'calendar':
    default:
      return (
        <svg width="26" height="26" viewBox="0 0 28 28" fill="none" style={colorStyle} aria-hidden="true">
          <rect x="4.5" y="6.5" width="19" height="17" rx="2.5" stroke="currentColor" strokeWidth="1.4" />
          <path d="M9 4V8M19 4V8M4.5 11.5H23.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
          <path d="M14 14.5L15.2 17L17.8 17.3L15.8 19L16.4 21.5L14 20.1L11.6 21.5L12.2 19L10.2 17.3L12.8 17L14 14.5Z" stroke="currentColor" strokeWidth="1.1" />
        </svg>
      );
  }
}

export function ResilientImage({
  src,
  alt,
  className = '',
  fallbackTitle,
}: {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
}) {
  const [hasError, setHasError] = useState(false);

  if (!src || hasError) {
    return (
      <div
        className={`flex flex-col items-center justify-center p-6 text-center ${className}`}
        style={{
          background: 'linear-gradient(145deg, var(--bg-surface), var(--bg-canvas))',
          border: '1px solid var(--border-hairline)',
        }}
      >
        <svg
          width="36"
          height="36"
          viewBox="0 0 32 32"
          fill="none"
          style={{ color: 'var(--accent-gold)' }}
          className="mb-2 opacity-80"
          aria-hidden="true"
        >
          <path
            d="M16 3L19.5 12.5L29 16L19.5 19.5L16 29L12.5 19.5L3 16L12.5 12.5L16 3Z"
            stroke="currentColor"
            strokeWidth="1.2"
          />
        </svg>
        <p className="font-display text-lg font-medium" style={{ color: 'var(--text-primary)' }}>
          {fallbackTitle || alt}
        </p>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
    />
  );
}
