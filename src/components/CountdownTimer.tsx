import React, { useEffect, useState } from 'react';
import { WeddingConfig } from '../types/wedding';
import { MughalCornerFiligree, MughalDivider } from './MughalMotifs';
import { ScrollReveal } from './ScrollReveal';

interface CountdownBreakdown {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isComplete: boolean;
}

function computeCountdown(targetDateTime: string): CountdownBreakdown {
  const parsed = new Date(targetDateTime).getTime();
  if (Number.isNaN(parsed)) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, isComplete: false };
  }

  const diff = parsed - Date.now();
  if (diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, isComplete: true };
  }

  const totalSeconds = Math.floor(diff / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return { days, hours, minutes, seconds, isComplete: false };
}

export function CountdownTimer({ config }: { config: WeddingConfig }) {
  const [timeLeft, setTimeLeft] = useState<CountdownBreakdown>(() =>
    computeCountdown(config.targetDateTime)
  );

  useEffect(() => {
    setTimeLeft(computeCountdown(config.targetDateTime));
    const timer = window.setInterval(() => {
      setTimeLeft(computeCountdown(config.targetDateTime));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [config.targetDateTime]);

  const units = [
    { label: 'Days', value: String(timeLeft.days).padStart(2, '0'), isSeconds: false },
    { label: 'Hours', value: String(timeLeft.hours).padStart(2, '0'), isSeconds: false },
    { label: 'Minutes', value: String(timeLeft.minutes).padStart(2, '0'), isSeconds: false },
    { label: 'Seconds', value: String(timeLeft.seconds).padStart(2, '0'), isSeconds: true },
  ];

  return (
    <section id="countdown" className="py-12 sm:py-16 px-4 sm:px-8">
      <div className="max-w-3xl mx-auto">
        <ScrollReveal variant="bloom">
          <div
            className="relative rounded-2xl border px-5 py-9 sm:px-10 sm:py-12 text-center"
            style={{
              backgroundColor: 'var(--bg-card)',
              borderColor: 'var(--border-hairline)',
            }}
          >
            <MughalCornerFiligree position="top-left" />
            <MughalCornerFiligree position="top-right" />
            <MughalCornerFiligree position="bottom-left" />
            <MughalCornerFiligree position="bottom-right" />

            <p
              className="text-xs tracking-widest uppercase font-medium mb-2"
              style={{ color: 'var(--accent-gold)' }}
            >
              Counting Every Moment
            </p>
            <h2
              className="font-display text-3xl sm:text-4xl font-semibold text-balance"
              style={{ color: 'var(--text-primary)' }}
            >
              Nikah Countdown
            </h2>
            <MughalDivider className="my-4" />

            {timeLeft.isComplete ? (
              <div className="py-4">
                <p
                  className="font-display text-3xl sm:text-4xl font-semibold mb-2"
                  style={{ color: 'var(--accent-primary)' }}
                >
                  Nikah Mubarak — The blessed day is here!
                </p>
                <p className="text-sm sm:text-base" style={{ color: 'var(--text-secondary)' }}>
                  May Allah shower His endless barakah upon {config.groomName} &amp; {config.brideName}.
                </p>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-4 gap-2.5 sm:gap-5 mt-6 max-w-xl mx-auto">
                  {units.map((unit) => (
                    <div
                      key={unit.label}
                      className="rounded-t-full rounded-b-xl border py-4 sm:py-6 px-2 flex flex-col items-center justify-center"
                      style={{
                        backgroundColor: 'var(--bg-surface)',
                        borderColor: 'var(--border-hairline)',
                      }}
                    >
                      <span
                        key={unit.isSeconds ? `sec-${unit.value}` : unit.label}
                        className={`font-display text-3xl sm:text-5xl font-semibold tabular-nums leading-none ${
                          unit.isSeconds ? 'animate-seconds-tick' : ''
                        }`}
                        style={{
                          color: unit.isSeconds ? 'var(--accent-primary)' : 'var(--text-primary)',
                        }}
                      >
                        {unit.value}
                      </span>
                      <span
                        className="text-[11px] sm:text-xs tracking-wider uppercase font-medium mt-2"
                        style={{ color: 'var(--text-muted)' }}
                      >
                        {unit.label}
                      </span>
                    </div>
                  ))}
                </div>

                <p className="text-xs sm:text-sm mt-6" style={{ color: 'var(--text-muted)' }}>
                  <span className={config.boldFields?.mainDateDisplay ? 'font-bold' : ''}>
                    {config.mainDateDisplay}
                  </span>{' '}
                  ·{' '}
                  <span className={config.boldFields?.mainVenueName ? 'font-bold' : ''}>
                    {config.mainVenueName}
                  </span>
                </p>
              </>
            )}
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
