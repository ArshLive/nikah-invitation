import React from 'react';
import { Calendar, MapPin } from 'lucide-react';
import { WeddingConfig } from '../types/wedding';
import { MughalCornerFiligree, MughalDivider, ResilientImage } from './MughalMotifs';
import { ScrollReveal } from './ScrollReveal';

export function HeroSection({ config }: { config: WeddingConfig }) {
  const bold = config.boldFields ?? {};

  return (
    <section id="couple" className="relative pt-8 pb-14 sm:pt-14 sm:pb-20 px-4 sm:px-8">
      <div className="max-w-6xl mx-auto">
        {/* Bismillah Banner */}
        <ScrollReveal variant="fade-in" className="text-center mb-8 sm:mb-12">
          <p
            className={`font-arabic text-2xl sm:text-3xl leading-relaxed ${bold.bismillahArabic ? 'font-bold' : ''}`}
            style={{ color: 'var(--accent-gold)' }}
            dir="rtl"
          >
            {config.bismillahArabic}
          </p>
          <p className={`text-xs sm:text-sm mt-1 ${bold.bismillahTranslation ? 'font-bold' : ''}`} style={{ color: 'var(--text-muted)' }}>
            {config.bismillahTranslation}
          </p>
        </ScrollReveal>

        {/* Balanced 2-Column Editorial Spread on Desktop, Stacked Mobile-First */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          {/* Left Column: Couple & Family Announcement */}
          <ScrollReveal variant="fade-up" delayMs={80} className="lg:col-span-7 flex">
            <div
              className="relative w-full flex flex-col justify-center text-center px-6 py-10 sm:px-10 sm:py-12 rounded-2xl border"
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
                className={`text-xs sm:text-sm tracking-widest uppercase mb-5 ${bold.togetherHeader ? 'font-bold' : 'font-medium'}`}
                style={{ color: 'var(--accent-gold)' }}
              >
                {config.togetherHeader}
              </p>

              {/* Groom */}
              <div className="mb-3">
                <h1
                  className={`font-display text-4xl sm:text-5xl lg:text-6xl tracking-tight leading-tight text-balance ${
                    bold.groomName ? 'font-bold' : 'font-medium'
                  }`}
                  style={{ color: 'var(--text-primary)' }}
                >
                  {config.groomName}
                </h1>
                <p className={`text-sm sm:text-base mt-1.5 ${bold.groomParents ? 'font-bold' : ''}`} style={{ color: 'var(--text-muted)' }}>
                  {config.groomParents}
                </p>
              </div>

              <MughalDivider className="my-3" />

              {/* Bride */}
              <div className="mt-2 mb-6">
                <h2
                  className={`font-display text-4xl sm:text-5xl lg:text-6xl tracking-tight leading-tight text-balance ${
                    bold.brideName ? 'font-bold' : 'font-medium'
                  }`}
                  style={{ color: 'var(--text-primary)' }}
                >
                  {config.brideName}
                </h2>
                <p className={`text-sm sm:text-base mt-1.5 ${bold.brideParents ? 'font-bold' : ''}`} style={{ color: 'var(--text-muted)' }}>
                  {config.brideParents}
                </p>
              </div>

              {/* Opening Dua / Blessing */}
              <blockquote
                className={`max-w-xl mx-auto text-sm sm:text-base italic leading-relaxed py-4 border-y ${
                  bold.openingDua ? 'font-bold' : ''
                }`}
                style={{
                  color: 'var(--text-secondary)',
                  borderColor: 'var(--border-hairline)',
                }}
              >
                {config.openingDua}
              </blockquote>

              {/* Key Date & Location Metadata (unboxed with typographic separators) */}
              <div
                className="mt-6 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-sm"
                style={{ color: 'var(--text-secondary)' }}
              >
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="w-4 h-4 shrink-0" style={{ color: 'var(--accent-gold)' }} />
                  <span className={bold.mainDateDisplay ? 'font-bold' : ''}>{config.mainDateDisplay}</span>
                </span>
                <span aria-hidden="true" style={{ color: 'var(--accent-gold)' }}>
                  ·
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 shrink-0" style={{ color: 'var(--accent-gold)' }} />
                  <span className={bold.mainVenueName ? 'font-bold' : ''}>{config.mainVenueName}</span>
                </span>
              </div>

              {/* Primary CTA */}
              <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
                {config.rsvpEnabled ? (
                  <a
                    href="#rsvp"
                    className="min-h-[48px] px-7 py-3 rounded-lg text-sm font-medium inline-flex items-center justify-center transition-colors whitespace-nowrap"
                    style={{
                      backgroundColor: 'var(--accent-primary)',
                      color: 'var(--accent-primary-fg)',
                    }}
                  >
                    RSVP With Blessings
                  </a>
                ) : (
                  <a
                    href="#events"
                    className="min-h-[48px] px-7 py-3 rounded-lg text-sm font-medium inline-flex items-center justify-center transition-colors whitespace-nowrap"
                    style={{
                      backgroundColor: 'var(--accent-primary)',
                      color: 'var(--accent-primary-fg)',
                    }}
                  >
                    View Events Schedule
                  </a>
                )}
                <a
                  href="#save-the-date"
                  className="min-h-[48px] px-6 py-3 rounded-lg text-sm font-medium border inline-flex items-center justify-center transition-colors whitespace-nowrap"
                  style={{
                    borderColor: 'var(--border-hairline)',
                    color: 'var(--text-primary)',
                  }}
                >
                  Reveal Save the Date
                </a>
              </div>
            </div>
          </ScrollReveal>

          {/* Right Column: Mughal Arched Visual Frame */}
          <ScrollReveal variant="bloom" delayMs={160} className="lg:col-span-5 flex">
            <div
              className="relative w-full p-3 sm:p-4 border flex flex-col"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-hairline)',
                borderTopLeftRadius: '260px',
                borderTopRightRadius: '260px',
                borderBottomLeftRadius: '16px',
                borderBottomRightRadius: '16px',
              }}
            >
              <div
                className="relative w-full flex-1 aspect-[3/4] sm:aspect-[4/5] lg:aspect-auto lg:min-h-[460px] overflow-hidden border"
                style={{
                  borderColor: 'var(--border-hairline)',
                  borderTopLeftRadius: '248px',
                  borderTopRightRadius: '248px',
                  borderBottomLeftRadius: '12px',
                  borderBottomRightRadius: '12px',
                }}
              >
                <ResilientImage
                  src={config.heroImageUrl || '/src/assets/images/hero_couple_portrait.png'}
                  alt={`${config.groomName} and ${config.brideName} couple portrait`}
                  fallbackTitle={`${config.groomName} & ${config.brideName}`}
                  className="w-full h-full object-cover object-top"
                />
              </div>
              <p
                className={`text-center font-display italic text-base sm:text-lg pt-3 pb-1 ${
                  bold.hijriDateDisplay ? 'font-bold' : ''
                }`}
                style={{ color: 'var(--text-secondary)' }}
              >
                {config.hijriDateDisplay}
              </p>
            </div>
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
}
