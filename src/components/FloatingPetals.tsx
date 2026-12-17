import React from 'react';

const PARTICLES = [
  { id: 1, left: '6%', delay: '0s', duration: '17s', size: 10, type: 'petal' as const, reverse: false },
  { id: 2, left: '16%', delay: '3.5s', duration: '21s', size: 7, type: 'sparkle' as const, reverse: true },
  { id: 3, left: '29%', delay: '1.2s', duration: '19s', size: 11, type: 'petal' as const, reverse: true },
  { id: 4, left: '44%', delay: '6s', duration: '23s', size: 6, type: 'sparkle' as const, reverse: false },
  { id: 5, left: '58%', delay: '2.4s', duration: '18s', size: 10, type: 'petal' as const, reverse: false },
  { id: 6, left: '72%', delay: '5.1s', duration: '20s', size: 7, type: 'sparkle' as const, reverse: true },
  { id: 7, left: '84%', delay: '0.8s', duration: '22s', size: 11, type: 'petal' as const, reverse: true },
  { id: 8, left: '93%', delay: '4.2s', duration: '19s', size: 6, type: 'sparkle' as const, reverse: false },
];

export function FloatingPetals() {
  return (
    <div
      className="fixed inset-0 pointer-events-none overflow-hidden z-10"
      aria-hidden="true"
    >
      {PARTICLES.map((p) => (
        <div
          key={p.id}
          className={`absolute -top-8 ${p.reverse ? 'animate-petal-reverse' : 'animate-petal-slow'}`}
          style={{
            left: p.left,
            animationDelay: p.delay,
            animationDuration: p.duration,
            color: 'var(--accent-gold)',
          }}
        >
          {p.type === 'petal' ? (
            <svg width={p.size * 1.4} height={p.size * 1.4} viewBox="0 0 16 16" fill="none">
              <path
                d="M8 1C11.5 3.5 13.5 7 12 11.5C10.5 14 7.5 15 4.5 13C2.5 11.5 2 8 4 5C5.3 3 6.7 1.8 8 1Z"
                fill="currentColor"
                fillOpacity="0.22"
                stroke="currentColor"
                strokeOpacity="0.38"
                strokeWidth="0.7"
              />
            </svg>
          ) : (
            <svg width={p.size * 1.5} height={p.size * 1.5} viewBox="0 0 16 16" fill="none">
              <path
                d="M8 1L9.6 6.4L15 8L9.6 9.6L8 15L6.4 9.6L1 8L6.4 6.4L8 1Z"
                fill="currentColor"
                fillOpacity="0.35"
              />
            </svg>
          )}
        </div>
      ))}
    </div>
  );
}
