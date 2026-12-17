import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Eye, MapPin, RotateCcw } from 'lucide-react';
import { WeddingConfig } from '../types/wedding';
import { MughalDivider } from './MughalMotifs';
import { ScrollReveal } from './ScrollReveal';

export function ScratchRevealCard({ config }: { config: WeddingConfig }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const isDrawingRef = useRef(false);
  const strokeCountRef = useRef(0);
  const lastPointRef = useRef<{ x: number; y: number } | null>(null);

  const [isRevealed, setIsRevealed] = useState(false);
  const [scratchProgress, setScratchProgress] = useState(0);

  const drawFoilLayer = useCallback(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const rect = container.getBoundingClientRect();
    const width = Math.max(280, Math.round(rect.width));
    const height = Math.max(220, Math.round(rect.height));

    canvas.width = width;
    canvas.height = height;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.globalCompositeOperation = 'source-over';
    ctx.clearRect(0, 0, width, height);

    // Rich emerald-and-gold brushed foil gradient
    const grad = ctx.createLinearGradient(0, 0, width, height);
    grad.addColorStop(0, '#0f4f39');
    grad.addColorStop(0.45, '#19664b');
    grad.addColorStop(0.75, '#0c3e2d');
    grad.addColorStop(1, '#145840');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    // Subtle gold diagonal filigree sheen lines
    ctx.strokeStyle = 'rgba(217, 182, 113, 0.14)';
    ctx.lineWidth = 1;
    for (let i = -height; i < width + height; i += 16) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i + height * 0.6, height);
      ctx.stroke();
    }

    // Ornamental antique gold arch outline etched on foil
    ctx.strokeStyle = 'rgba(217, 182, 113, 0.65)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    const inset = 16;
    ctx.roundRect(inset, inset, width - inset * 2, height - inset * 2, [140, 140, 12, 12]);
    ctx.stroke();

    // Prompt copy etched in warm gold onto emerald foil
    ctx.fillStyle = '#ebd094';
    ctx.textAlign = 'center';
    ctx.font = '600 24px "Cormorant Garamond", Georgia, serif';
    ctx.fillText('Save the Date', width / 2, height / 2 - 8);

    ctx.font = '500 13px "Plus Jakarta Sans", sans-serif';
    ctx.fillStyle = 'rgba(245, 229, 190, 0.88)';
    ctx.fillText('Scratch gently with finger or cursor', width / 2, height / 2 + 20);
  }, []);

  useEffect(() => {
    if (!isRevealed) {
      drawFoilLayer();
    }
    const handleResize = () => {
      if (!isRevealed && scratchProgress === 0) {
        drawFoilLayer();
      }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [drawFoilLayer, isRevealed, scratchProgress]);

  const measureScratchedArea = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { width, height } = canvas;
    const data = ctx.getImageData(0, 0, width, height).data;
    let transparentPixels = 0;
    const step = 16;
    let totalSampled = 0;

    for (let i = 3; i < data.length; i += 4 * step) {
      totalSampled += 1;
      if (data[i] < 128) {
        transparentPixels += 1;
      }
    }

    const ratio = totalSampled > 0 ? transparentPixels / totalSampled : 0;
    setScratchProgress(Math.min(100, Math.round(ratio * 100)));
    if (ratio >= 0.42) {
      setIsRevealed(true);
    }
  }, []);

  const eraseAt = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas || isRevealed) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * canvas.width;
    const y = ((clientY - rect.top) / rect.height) * canvas.height;

    ctx.globalCompositeOperation = 'destination-out';
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 44;

    if (lastPointRef.current) {
      ctx.beginPath();
      ctx.moveTo(lastPointRef.current.x, lastPointRef.current.y);
      ctx.lineTo(x, y);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.arc(x, y, 22, 0, Math.PI * 2);
      ctx.fill();
    }

    lastPointRef.current = { x, y };
    strokeCountRef.current += 1;
    if (strokeCountRef.current % 8 === 0) {
      measureScratchedArea();
    }
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (isRevealed) return;
    isDrawingRef.current = true;
    lastPointRef.current = null;
    e.currentTarget.setPointerCapture(e.pointerId);
    eraseAt(e.clientX, e.clientY);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current || isRevealed) return;
    eraseAt(e.clientX, e.clientY);
  };

  const handlePointerUp = () => {
    if (!isDrawingRef.current) return;
    isDrawingRef.current = false;
    lastPointRef.current = null;
    measureScratchedArea();
  };

  const handleReset = () => {
    setIsRevealed(false);
    setScratchProgress(0);
    strokeCountRef.current = 0;
    window.requestAnimationFrame(() => drawFoilLayer());
  };

  return (
    <section
      id="save-the-date"
      className="py-12 sm:py-16 px-4 sm:px-8"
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
            className="relative mt-6 mx-auto w-full max-w-lg min-h-[270px] sm:min-h-[290px] overflow-hidden border flex items-center justify-center p-6 sm:p-8 select-none"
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
            <div className="relative z-0 text-center px-4 py-4">
              <p className="text-xs uppercase tracking-widest font-medium mb-2" style={{ color: 'var(--accent-gold)' }}>
                Nikah Mubarak
              </p>
              <h3
                className={`font-display text-3xl sm:text-4xl leading-tight ${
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
                className="w-16 h-px mx-auto my-4"
                style={{ backgroundColor: 'var(--border-hairline)' }}
                aria-hidden="true"
              />
              <p
                className={`font-display text-xl ${config.boldFields?.mainVenueName ? 'font-bold' : 'font-medium'}`}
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
              className={`absolute inset-0 z-10 w-full h-full cursor-crosshair transition-opacity duration-700 ${
                isRevealed ? 'opacity-0 pointer-events-none' : 'opacity-100'
              }`}
              style={{ touchAction: 'none' }}
              aria-label="Scratch canvas to reveal wedding date and venue"
            />
          </div>
        </ScrollReveal>

        {/* Accessible Controls Below Card */}
        <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
          {!isRevealed ? (
            <button
              type="button"
              onClick={() => setIsRevealed(true)}
              className="min-h-[44px] px-5 py-2.5 rounded-lg text-sm font-medium inline-flex items-center gap-2 transition-colors whitespace-nowrap cursor-pointer"
              style={{
                backgroundColor: 'var(--accent-primary)',
                color: 'var(--accent-primary-fg)',
              }}
            >
              <Eye className="w-4 h-4" />
              <span>Reveal Date</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={handleReset}
              className="min-h-[44px] px-5 py-2.5 rounded-lg text-sm font-medium border inline-flex items-center gap-2 transition-colors whitespace-nowrap cursor-pointer"
              style={{
                borderColor: 'var(--border-hairline)',
                backgroundColor: 'var(--bg-card)',
                color: 'var(--text-primary)',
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
