import React, { useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { GalleryMoment } from '../types/wedding';
import { MughalCornerFiligree, MughalDivider, ResilientImage } from './MughalMotifs';
import { ScrollReveal } from './ScrollReveal';

export function MomentsGallery({ moments }: { moments: GalleryMoment[] }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const touchStartX = useRef<number | null>(null);

  if (!moments.length) return null;

  const safeIndex = activeIndex >= moments.length ? 0 : activeIndex;
  const current = moments[safeIndex];

  const handlePrev = () => {
    setActiveIndex((prev) => (prev - 1 + moments.length) % moments.length);
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % moments.length);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    const delta = endX - touchStartX.current;
    if (Math.abs(delta) > 40) {
      if (delta > 0) handlePrev();
      else handleNext();
    }
    touchStartX.current = null;
  };

  return (
    <section
      id="moments"
      className="py-14 sm:py-20 px-4 sm:px-8"
      style={{ backgroundColor: 'var(--bg-surface)' }}
    >
      <div className="max-w-4xl mx-auto">
        <ScrollReveal variant="fade-up" className="text-center mb-8 sm:mb-12">
          <p className="text-xs tracking-widest uppercase font-medium mb-2" style={{ color: 'var(--accent-gold)' }}>
            Cherished Frames
          </p>
          <h2
            className="font-display text-3xl sm:text-4xl font-semibold text-balance"
            style={{ color: 'var(--text-primary)' }}
          >
            Our Moments
          </h2>
          <MughalDivider className="my-4" />
        </ScrollReveal>

        {/* Main Carousel Frame */}
        <ScrollReveal variant="bloom" delayMs={100}>
          <div
            className="relative rounded-2xl border overflow-hidden"
            style={{
              backgroundColor: 'var(--bg-card)',
              borderColor: 'var(--border-hairline)',
            }}
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
          >
            <MughalCornerFiligree position="top-left" />
            <MughalCornerFiligree position="top-right" />
          <div className="relative aspect-[4/3] sm:aspect-[16/10] w-full overflow-hidden">
            <ResilientImage
              key={current.id}
              src={current.imageUrl}
              alt={current.caption}
              fallbackTitle={current.caption}
              className="w-full h-full object-cover transition-opacity duration-300"
            />
            {/* Measured Scrim for Caption Contrast */}
            <div
              className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/80 via-black/40 to-transparent pointer-events-none"
              aria-hidden="true"
            />

            {/* Caption Overlay */}
            <div className="absolute inset-x-0 bottom-0 p-5 sm:p-7 flex items-end justify-between gap-4 text-white">
              <div className="max-w-xl">
                <h3
                  className={`font-display text-2xl sm:text-3xl leading-tight ${
                    current.boldFields?.caption ? 'font-bold' : 'font-medium'
                  }`}
                >
                  {current.caption}
                </h3>
                {current.subcaption && (
                  <p
                    className={`text-xs sm:text-sm text-white/85 mt-1 leading-relaxed ${
                      current.boldFields?.subcaption ? 'font-bold' : ''
                    }`}
                  >
                    {current.subcaption}
                  </p>
                )}
              </div>
              <span className="text-xs font-medium tabular-nums text-white/80 shrink-0">
                {safeIndex + 1} / {moments.length}
              </span>
            </div>
          </div>

          {/* Controls Bar */}
          <div
            className="px-4 py-3 sm:px-6 flex items-center justify-between gap-4 border-t"
            style={{ borderColor: 'var(--border-hairline)' }}
          >
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous photo"
              className="min-h-[44px] min-w-[44px] px-3 py-2 rounded-lg border flex items-center justify-center gap-1.5 text-sm font-medium transition-colors cursor-pointer whitespace-nowrap"
              style={{
                borderColor: 'var(--border-hairline)',
                color: 'var(--text-primary)',
              }}
            >
              <ChevronLeft className="w-4 h-4" />
              <span className="hidden sm:inline">Previous</span>
            </button>

            {/* Slide Indicator Strip */}
            <div className="flex items-center gap-2 overflow-x-auto py-1" role="tablist" aria-label="Choose moment slide">
              {moments.map((item, idx) => {
                const isActive = idx === safeIndex;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    aria-label={`View moment ${idx + 1}: ${item.caption}`}
                    onClick={() => setActiveIndex(idx)}
                    className="h-2.5 rounded-full transition-all cursor-pointer"
                    style={{
                      width: isActive ? '28px' : '10px',
                      backgroundColor: isActive ? 'var(--accent-primary)' : 'var(--border-hairline)',
                    }}
                  />
                );
              })}
            </div>

            <button
              type="button"
              onClick={handleNext}
              aria-label="Next photo"
              className="min-h-[44px] min-w-[44px] px-3 py-2 rounded-lg border flex items-center justify-center gap-1.5 text-sm font-medium transition-colors cursor-pointer whitespace-nowrap"
              style={{
                borderColor: 'var(--border-hairline)',
                color: 'var(--text-primary)',
              }}
            >
              <span className="hidden sm:inline">Next</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
