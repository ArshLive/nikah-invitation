import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Eye, MapPin, RotateCcw } from 'lucide-react';
import { WeddingConfig } from '../types/wedding';
import { MughalDivider } from './MughalMotifs';
import { ScrollReveal } from './ScrollReveal';

export function ScratchRevealCard({ config }: { config: WeddingConfig }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const isDrawingRef = useRef(false);
  const hasScratchedRef = useRef(false);
  const isRevealedRef = useRef(false);
  const strokeCountRef = useRef(0);
  const lastPointRef = useRef<{ x: number; y: number } | null>(null);

  const [isRevealed, setIsRevealed] = useState(false);

  useEffect(() => {
    isRevealedRef.current = isRevealed;
  }, [isRevealed]);

  const drawFoilLayer = useCallback(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const logicalW = Math.max(260, Math.round(container.clientWidth));
    const logicalH = Math.max(280, Math.round(container.clientHeight));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    canvas.width = Math.round(logicalW * dpr);
    canvas.height = Math.round(logicalH * dpr);

    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;

    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalCompositeOperation = 'source-over';
    ctx.clearRect(0, 0, logicalW, logicalH);

    // Rich emerald-and-gold brushed foil gradient
    const grad = ctx.createLinearGradient(0, 0, logicalW, logicalH);
    grad.addColorStop(0, '#0f4f39');
    grad.addColorStop(0.45, '#19664b');
    grad.addColorStop(0.75, '#0c3e2d');
    grad.addColorStop(1, '#145840');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, logicalW, logicalH);

    // Subtle gold diagonal filigree sheen lines
    ctx.strokeStyle = 'rgba(217, 182, 113, 0.14)';
    ctx.lineWidth = 1;
    for (let i = -logicalH; i < logicalW + logicalH; i += 16) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i + logicalH * 0.6, logicalH);
      ctx.stroke();
    }

    // Ornamental antique gold arch outline matched symmetrically to container arch
    const outerArchR = Math.min(180, logicalW / 2);
    const inset = 14;
    const innerArchR = Math.max(24, outerArchR - inset);
    ctx.strokeStyle = 'rgba(217, 182, 113, 0.68)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(inset, inset, logicalW - inset * 2, logicalH - inset * 2, [
      innerArchR,
      innerArchR,
      12,
      12,
    ]);
    ctx.stroke();

    // Prompt copy etched in warm gold onto emerald foil
    ctx.fillStyle = '#ebd094';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '600 25px "Cormorant Garamond", Georgia, serif';
    ctx.fillText('Save the Date', logicalW / 2, logicalH / 2 - 10);

    ctx.font = '500 13px "Plus Jakarta Sans", sans-serif';
    ctx.fillStyle = 'rgba(245, 229, 190, 0.9)';
    ctx.fillText('Scratch gently with finger or cursor', logicalW / 2, logicalH / 2 + 18);
    ctx.restore();
  }, []);

  useEffect(() => {
    drawFoilLayer();

    const container = containerRef.current;
    let observer: ResizeObserver | null = null;
    if (container && typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(() => {
        if (!hasScratchedRef.current && !isRevealedRef.current) {
          drawFoilLayer();
        }
      });
      observer.observe(container);
    }

    let cancelled = false;
    if (typeof document !== 'undefined' && document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (!cancelled && !hasScratchedRef.current && !isRevealedRef.current) {
          drawFoilLayer();
        }
      });
    }

    return () => {
      cancelled = true;
      observer?.disconnect();
    };
  }, [drawFoilLayer]);

  const measureScratchedArea = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || isRevealedRef.current) return;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;

    try {
      const { width, height } = canvas;
      const data = ctx.getImageData(0, 0, width, height).data;
      let transparentPixels = 0;
      let totalSampled = 0;
      const step = 16;

      for (let i = 3; i < data.length; i += 4 * step) {
        totalSampled += 1;
        if (data[i] < 128) {
          transparentPixels += 1;
        }
      }

      const ratio = totalSampled > 0 ? transparentPixels / totalSampled : 0;
      if (ratio >= 0.45) {
        isRevealedRef.current = true;
        setIsRevealed(true);
      }
    } catch {
      // Ignore readback failures
    }
  }, []);

  const eraseAt = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas || isRevealedRef.current) return;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const x = (clientX - rect.left) * scaleX;
    const y = (clientY - rect.top) * scaleY;

    const brushRadius = 24 * ((scaleX + scaleY) * 0.5);

    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalCompositeOperation = 'destination-out';
    ctx.fillStyle = 'rgba(0, 0, 0, 1)';
    ctx.strokeStyle = 'rgba(0, 0, 0, 1)';
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = brushRadius * 2;

    if (lastPointRef.current) {
      ctx.beginPath();
      ctx.moveTo(lastPointRef.current.x, lastPointRef.current.y);
      ctx.lineTo(x, y);
      ctx.stroke();
    }

    ctx.beginPath();
    ctx.arc(x, y, brushRadius, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    hasScratchedRef.current = true;
    lastPointRef.current = { x, y };
    strokeCountRef.current += 1;

    if (strokeCountRef.current % 6 === 0) {
      measureScratchedArea();
    }
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (isRevealedRef.current) return;
    e.preventDefault();
    isDrawingRef.current = true;
    lastPointRef.current = null;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore if pointer capture is unavailable
    }
    eraseAt(e.clientX, e.clientY);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current || isRevealedRef.current) return;
    e.preventDefault();
    eraseAt(e.clientX, e.clientY);
  };

  const handlePointerUp = () => {
    if (!isDrawingRef.current) return;
    isDrawingRef.current = false;
    lastPointRef.current = null;
    measureScratchedArea();
  };

  const handleReset = () => {
    isRevealedRef.current = false;
    hasScratchedRef.current = false;
    strokeCountRef.current = 0;
    lastPointRef.current = null;
    setIsRevealed(false);
    window.requestAnimationFrame(() => drawFoilLayer());
  };

  return (
    <section
      id="save-the-date"
      className="py-12 sm:py-16 px-4 sm:px-8 pb-16 sm:pb-20"
      style={{ backgroundColor: 'var(--bg-surface)' }}
    >
      <div className="max-w-2xl mx-auto text-center">
        <ScrollReveal variant="fade-up">
          <p className="text-xs tracking-widest uppercase font-medium mb-2" style={{ color: 'var(--accent-gold)' }}>
            Interactive Keepsake
          </p>
          <h2
            className="font-display text-3xl sm:text-4xl font-semibold text-balance"
            style={{ color: 'var(--text-primary)' }}
          >
            Scratch to Reveal the Date
          </h2>
          <MughalDivider className="my-4" />
        </ScrollReveal>

        {/* Arched Scratch Card Container */}
        <ScrollReveal variant="bloom" delayMs={100}>
          <div
            ref={containerRef}
            className="relative mt-6 mx-auto w-full max-w-lg min-h-[300px] sm:min-h-[320px] overflow-hidden border flex items-center justify-center pt-10 pb-6 px-6 sm:pt-12 sm:pb-8 sm:px-8 select-none"
            style={{
              backgroundColor: 'var(--bg-card)',
              borderColor: 'var(--border-hairline)',
              borderTopLeftRadius: '180px',
              borderTopRightRadius: '180px',
              borderBottomLeftRadius: '16px',
              borderBottomRightRadius: '16px',
              boxShadow: '0 12px 32px rgba(0, 0, 0, 0.06)',
            }}
          >
            {/* Revealed Content Underneath Foil */}
            <div className="relative z-0 text-center px-3 py-2 max-w-full">
              <p className="text-xs uppercase tracking-widest font-medium mb-2" style={{ color: 'var(--accent-gold)' }}>
                Nikah Mubarak
              </p>
              <h3
                className={`font-display text-2xl sm:text-4xl leading-tight text-balance ${
                  config.boldFields?.mainDateDisplay ? 'font-bold' : 'font-medium'
                }`}
                style={{ color: 'var(--text-primary)' }}
              >
                {config.mainDateDisplay}
              </h3>
              <p
                className={`text-sm mt-1 ${config.boldFields?.hijriDateDisplay ? 'font-bold' : 'font-medium'}`}
                style={{ color: 'var(--accent-primary)' }}
              >
                {config.hijriDateDisplay}
              </p>
              <div
                className="w-16 h-px mx-auto my-3.5"
                style={{ backgroundColor: 'var(--border-hairline)' }}
                aria-hidden="true"
              />
              <p
                className={`font-display text-xl text-balance ${
                  config.boldFields?.mainVenueName ? 'font-bold' : 'font-medium'
                }`}
                style={{ color: 'var(--text-primary)' }}
              >
                {config.mainVenueName}
              </p>
              <p
                className={`text-sm mt-0.5 mb-4 ${config.boldFields?.mainVenueLocation ? 'font-bold' : ''}`}
                style={{ color: 'var(--text-muted)' }}
              >
                {config.mainVenueLocation}
              </p>
              <a
                href={config.mainVenueMapUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-medium underline underline-offset-4"
                style={{ color: 'var(--accent-primary)' }}
              >
                <MapPin className="w-3.5 h-3.5" />
                <span>View Venue on Map</span>
              </a>
            </div>

            {/* HTML5 Scratch Canvas */}
            <canvas
              ref={canvasRef}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              onLostPointerCapture={handlePointerUp}
              className={`absolute inset-0 z-10 w-full h-full block cursor-crosshair transition-opacity duration-700 ${
                isRevealed ? 'opacity-0 pointer-events-none' : 'opacity-100'
              }`}
              style={{
                touchAction: 'none',
                WebkitUserSelect: 'none',
                userSelect: 'none',
                borderTopLeftRadius: '180px',
                borderTopRightRadius: '180px',
                borderBottomLeftRadius: '16px',
                borderBottomRightRadius: '16px',
              }}
              aria-label="Scratch canvas to reveal wedding date and venue"
            />
          </div>
        </ScrollReveal>

        {/* Accessible Controls Below Card */}
        <div className="relative z-20 mt-6 mb-2 flex flex-wrap items-center justify-center gap-3">
          {!isRevealed ? (
            <button
              type="button"
              onClick={() => {
                isRevealedRef.current = true;
                setIsRevealed(true);
              }}
              className="min-h-[44px] px-6 py-2.5 rounded-lg text-sm font-medium inline-flex items-center gap-2 transition-colors whitespace-nowrap shadow-sm cursor-pointer"
              style={{
                backgroundColor: 'var(--accent-primary)',
                color: 'var(--accent-primary-fg)',
                touchAction: 'manipulation',
              }}
            >
              <Eye className="w-4 h-4" />
              <span>Reveal Date</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={handleReset}
              className="min-h-[44px] px-6 py-2.5 rounded-lg text-sm font-medium border inline-flex items-center gap-2 transition-colors whitespace-nowrap shadow-sm cursor-pointer"
              style={{
                borderColor: 'var(--border-hairline)',
                backgroundColor: 'var(--bg-card)',
                color: 'var(--text-primary)',
                touchAction: 'manipulation',
              }}
            >
              <RotateCcw className="w-4 h-4" />
              <span>Scratch Again</span>
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
