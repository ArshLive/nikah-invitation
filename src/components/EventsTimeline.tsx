import React from 'react';
import { Calendar, Clock, MapPin, ExternalLink } from 'lucide-react';
import { WeddingEvent } from '../types/wedding';
import { EventOrnamentIcon, MughalDivider, ResilientImage } from './MughalMotifs';
import { ScrollReveal } from './ScrollReveal';

export function EventsTimeline({ events }: { events: WeddingEvent[] }) {
  return (
    <section id="events" className="py-14 sm:py-20 px-4 sm:px-8">
      <div className="max-w-5xl mx-auto">
        <ScrollReveal variant="fade-up" className="text-center mb-10 sm:mb-14">
          <p className="text-xs tracking-widest uppercase font-medium mb-2" style={{ color: 'var(--accent-gold)' }}>
            Celebrations Schedule
          </p>
          <h2
            className="font-display text-3xl sm:text-4xl font-semibold text-balance"
            style={{ color: 'var(--text-primary)' }}
          >
            Wedding &amp; Nikah Events
          </h2>
          <MughalDivider className="my-4" />
          <p className="text-sm sm:text-base max-w-xl mx-auto" style={{ color: 'var(--text-muted)' }}>
            We warmly look forward to welcoming you and sharing each blessed gathering together.
          </p>
        </ScrollReveal>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {events.map((event, idx) => (
            <ScrollReveal key={event.id} variant="fade-up" delayMs={idx * 120} className="flex">
              <article
                className="w-full flex flex-col justify-between rounded-2xl border p-6 transition-transform duration-200 hover:-translate-y-0.5"
                style={{
                  backgroundColor: 'var(--bg-card)',
                  borderColor: 'var(--border-hairline)',
                }}
              >
              <div>
                {/* Icon or Custom Event Image */}
                <div className="flex items-center justify-between gap-4 mb-5">
                  {event.customImageUrl ? (
                    <div
                      className="w-14 h-14 rounded-xl overflow-hidden border shrink-0"
                      style={{ borderColor: 'var(--border-hairline)' }}
                    >
                      <ResilientImage
                        src={event.customImageUrl}
                        alt={event.title}
                        fallbackTitle={event.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  ) : (
                    <div
                      className="w-12 h-12 rounded-xl border flex items-center justify-center shrink-0"
                      style={{
                        backgroundColor: 'var(--bg-surface)',
                        borderColor: 'var(--border-hairline)',
                      }}
                    >
                      <EventOrnamentIcon type={event.icon} />
                    </div>
                  )}

                  <span
                    className="text-xs font-medium tabular-nums tracking-wider"
                    style={{ color: 'var(--accent-gold)' }}
                  >
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                </div>

                {/* Title */}
                <h3
                  className={`font-display text-2xl leading-snug mb-3 ${
                    event.boldFields?.title ? 'font-bold' : 'font-medium'
                  }`}
                  style={{ color: 'var(--text-primary)' }}
                >
                  {event.title}
                </h3>

                {/* Date & Time */}
                <div className="space-y-2 text-sm mb-4" style={{ color: 'var(--text-secondary)' }}>
                  <div className="flex items-start gap-2.5">
                    <Calendar className="w-4 h-4 mt-0.5 shrink-0" style={{ color: 'var(--accent-gold)' }} />
                    <span className={event.boldFields?.date ? 'font-bold' : ''}>{event.date}</span>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <Clock className="w-4 h-4 mt-0.5 shrink-0" style={{ color: 'var(--accent-gold)' }} />
                    <span className={event.boldFields?.time ? 'font-bold' : ''}>{event.time}</span>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <MapPin className="w-4 h-4 mt-0.5 shrink-0" style={{ color: 'var(--accent-gold)' }} />
                    <div>
                      <p
                        className={event.boldFields?.venue ? 'font-bold' : 'font-medium'}
                        style={{ color: 'var(--text-primary)' }}
                      >
                        {event.venue}
                      </p>
                      {event.address && (
                        <p
                          className={`text-xs mt-0.5 ${event.boldFields?.address ? 'font-bold' : ''}`}
                          style={{ color: 'var(--text-muted)' }}
                        >
                          {event.address}
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                {/* Dress Code & Notes (unboxed hairline separation) */}
                {(event.dressCode || event.notes) && (
                  <div
                    className="pt-4 mt-4 border-t text-xs sm:text-sm space-y-1.5"
                    style={{ borderColor: 'var(--border-subtle)' }}
                  >
                    {event.dressCode && (
                      <p style={{ color: 'var(--text-secondary)' }}>
                        <span className="font-medium" style={{ color: 'var(--text-primary)' }}>
                          Attire:
                        </span>{' '}
                        <span className={event.boldFields?.dressCode ? 'font-bold' : ''}>{event.dressCode}</span>
                      </p>
                    )}
                    {event.notes && (
                      <p
                        className={`leading-relaxed ${event.boldFields?.notes ? 'font-bold' : ''}`}
                        style={{ color: 'var(--text-muted)' }}
                      >
                        {event.notes}
                      </p>
                    )}
                  </div>
                )}
              </div>

              {/* View on Map Button */}
              {event.mapUrl && (
                <div className="mt-6 pt-4 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
                  <a
                    href={event.mapUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[44px] w-full px-4 py-2.5 rounded-lg border text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
                    style={{
                      borderColor: 'var(--border-hairline)',
                      backgroundColor: 'var(--bg-surface)',
                      color: 'var(--text-primary)',
                    }}
                  >
                    <MapPin className="w-4 h-4 shrink-0" style={{ color: 'var(--accent-gold)' }} />
                    <span>View on Map</span>
                    <ExternalLink className="w-3.5 h-3.5 opacity-60 shrink-0" />
                  </a>
                </div>
              )}
              </article>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
}
