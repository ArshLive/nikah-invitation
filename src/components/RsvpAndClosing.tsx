import React, { useState } from 'react';
import { CheckCircle2, HeartHandshake, Send } from 'lucide-react';
import { RsvpSubmission, WeddingConfig } from '../types/wedding';
import { MughalCornerFiligree, MughalDivider } from './MughalMotifs';
import { ScrollReveal } from './ScrollReveal';

interface RsvpAndClosingProps {
  config: WeddingConfig;
  onSubmitRsvp: (submission: Omit<RsvpSubmission, 'id' | 'submittedAt'>) => RsvpSubmission;
}

export function RsvpAndClosing({ config, onSubmitRsvp }: RsvpAndClosingProps) {
  const [guestName, setGuestName] = useState('');
  const [phone, setPhone] = useState('');
  const [attending, setAttending] = useState<'accept' | 'decline'>('accept');
  const [guestCount, setGuestCount] = useState(2);
  const [wishes, setWishes] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [confirmed, setConfirmed] = useState<RsvpSubmission | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = guestName.trim();
    if (!trimmedName) {
      setErrorMsg('Please enter your name to send your RSVP.');
      return;
    }

    setErrorMsg('');
    const saved = onSubmitRsvp({
      guestName: trimmedName,
      phone: phone.trim(),
      attending,
      guestCount: attending === 'accept' ? guestCount : 0,
      wishes: wishes.trim(),
    });
    setConfirmed(saved);
  };

  const handleResetForm = () => {
    setConfirmed(null);
    setGuestName('');
    setPhone('');
    setAttending('accept');
    setGuestCount(2);
    setWishes('');
    setErrorMsg('');
  };

  return (
    <>
      {/* RSVP Section */}
      {config.rsvpEnabled && (
        <section id="rsvp" className="py-14 sm:py-20 px-4 sm:px-8">
        <div className="max-w-2xl mx-auto">
          <ScrollReveal variant="fade-up" className="text-center mb-8 sm:mb-10">
            <p className="text-xs tracking-widest uppercase font-medium mb-2" style={{ color: 'var(--accent-gold)' }}>
              Kindly Respond
            </p>
            <h2
              className="font-display text-3xl sm:text-4xl font-semibold text-balance"
              style={{ color: 'var(--text-primary)' }}
            >
              RSVP &amp; Warm Wishes
            </h2>
            <MughalDivider className="my-4" />
            <p className="text-sm sm:text-base" style={{ color: 'var(--text-muted)' }}>
              Please let us know if you will be able to grace us with your presence and duas.
            </p>
          </ScrollReveal>

          <ScrollReveal variant="bloom" delayMs={100}>
            <div
              className="relative rounded-2xl border p-6 sm:p-10"
              style={{
                backgroundColor: 'var(--bg-card)',
                borderColor: 'var(--border-hairline)',
              }}
            >
            <MughalCornerFiligree position="top-left" />
            <MughalCornerFiligree position="top-right" />

            {confirmed ? (
              <div className="text-center py-6">
                <div
                  className="w-14 h-14 rounded-full mx-auto mb-4 flex items-center justify-center"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    color: 'var(--accent-primary)',
                  }}
                >
                  <CheckCircle2 className="w-7 h-7" />
                </div>
                <h3
                  className="font-display text-3xl font-semibold mb-2"
                  style={{ color: 'var(--text-primary)' }}
                >
                  {confirmed.attending === 'accept' ? 'Thank You for Confirming' : 'Thank You for Letting Us Know'}
                </h3>
                <p className="text-sm leading-relaxed max-w-md mx-auto mb-5" style={{ color: 'var(--text-secondary)' }}>
                  {confirmed.attending === 'accept'
                    ? `We look forward to celebrating with you, ${confirmed.guestName} (${confirmed.guestCount} ${
                        confirmed.guestCount === 1 ? 'guest' : 'guests'
                      }).`
                    : `We will miss your presence, ${confirmed.guestName}, and appreciate your heartfelt wishes.`}
                </p>
                {confirmed.wishes && (
                  <p
                    className="text-sm italic max-w-md mx-auto py-3 px-4 rounded-xl border mb-6"
                    style={{
                      backgroundColor: 'var(--bg-surface)',
                      borderColor: 'var(--border-hairline)',
                      color: 'var(--text-secondary)',
                    }}
                  >
                    “{confirmed.wishes}”
                  </p>
                )}
                <button
                  type="button"
                  onClick={handleResetForm}
                  className="min-h-[44px] px-6 py-2.5 rounded-lg border text-sm font-medium transition-colors cursor-pointer"
                  style={{
                    borderColor: 'var(--border-hairline)',
                    color: 'var(--text-primary)',
                  }}
                >
                  Submit Another Response
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5" noValidate>
                {/* Guest Name */}
                <div>
                  <label
                    htmlFor="rsvp-name"
                    className="block text-sm font-medium mb-1.5"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    Guest Name <span style={{ color: 'var(--accent-gold)' }}>*</span>
                  </label>
                  <input
                    id="rsvp-name"
                    type="text"
                    required
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
                    placeholder="e.g., Dr. Farooq & Family"
                    className="w-full min-h-[48px] px-4 py-2.5 rounded-lg border text-sm focus:outline-none focus:ring-2"
                    style={{
                      backgroundColor: 'var(--bg-canvas)',
                      borderColor: 'var(--border-hairline)',
                      color: 'var(--text-primary)',
                    }}
                  />
                </div>

                {/* Phone Number */}
                <div>
                  <label
                    htmlFor="rsvp-phone"
                    className="block text-sm font-medium mb-1.5"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    Phone Number <span className="text-xs font-normal" style={{ color: 'var(--text-muted)' }}>(Optional)</span>
                  </label>
                  <input
                    id="rsvp-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="e.g., +91 98765 43210"
                    className="w-full min-h-[48px] px-4 py-2.5 rounded-lg border text-sm focus:outline-none focus:ring-2"
                    style={{
                      backgroundColor: 'var(--bg-canvas)',
                      borderColor: 'var(--border-hairline)',
                      color: 'var(--text-primary)',
                    }}
                  />
                </div>

                {/* Attendance Option */}
                <div>
                  <span className="block text-sm font-medium mb-2" style={{ color: 'var(--text-primary)' }}>
                    Will you attend?
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setAttending('accept')}
                      aria-pressed={attending === 'accept'}
                      className="min-h-[48px] px-4 py-2.5 rounded-lg border text-sm font-medium transition-colors cursor-pointer whitespace-nowrap"
                      style={{
                        borderColor: attending === 'accept' ? 'var(--accent-primary)' : 'var(--border-hairline)',
                        backgroundColor: attending === 'accept' ? 'var(--accent-primary)' : 'var(--bg-canvas)',
                        color: attending === 'accept' ? 'var(--accent-primary-fg)' : 'var(--text-primary)',
                      }}
                    >
                      Joyfully Accept
                    </button>
                    <button
                      type="button"
                      onClick={() => setAttending('decline')}
                      aria-pressed={attending === 'decline'}
                      className="min-h-[48px] px-4 py-2.5 rounded-lg border text-sm font-medium transition-colors cursor-pointer whitespace-nowrap"
                      style={{
                        borderColor: attending === 'decline' ? 'var(--accent-primary)' : 'var(--border-hairline)',
                        backgroundColor: attending === 'decline' ? 'var(--accent-primary)' : 'var(--bg-canvas)',
                        color: attending === 'decline' ? 'var(--accent-primary-fg)' : 'var(--text-primary)',
                      }}
                    >
                      Regretfully Decline
                    </button>
                  </div>
                </div>

                {/* Guest Count */}
                {attending === 'accept' && (
                  <div>
                    <label
                      htmlFor="rsvp-guests"
                      className="block text-sm font-medium mb-1.5"
                      style={{ color: 'var(--text-primary)' }}
                    >
                      Number of Guests
                    </label>
                    <select
                      id="rsvp-guests"
                      value={guestCount}
                      onChange={(e) => setGuestCount(Number(e.target.value))}
                      className="w-full min-h-[48px] px-4 py-2.5 rounded-lg border text-sm tabular-nums focus:outline-none focus:ring-2"
                      style={{
                        backgroundColor: 'var(--bg-canvas)',
                        borderColor: 'var(--border-hairline)',
                        color: 'var(--text-primary)',
                      }}
                    >
                      {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((num) => (
                        <option key={num} value={num}>
                          {num} {num === 1 ? 'Guest' : 'Guests'}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                {/* Wishes / Dua */}
                <div>
                  <label
                    htmlFor="rsvp-wishes"
                    className="block text-sm font-medium mb-1.5"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    Wishes &amp; Dua for the Couple
                  </label>
                  <textarea
                    id="rsvp-wishes"
                    rows={3}
                    value={wishes}
                    onChange={(e) => setWishes(e.target.value)}
                    placeholder={`Share a warm blessing or prayer for ${config.groomName} & ${config.brideName}...`}
                    className="w-full px-4 py-3 rounded-lg border text-sm leading-relaxed focus:outline-none focus:ring-2"
                    style={{
                      backgroundColor: 'var(--bg-canvas)',
                      borderColor: 'var(--border-hairline)',
                      color: 'var(--text-primary)',
                    }}
                  />
                </div>

                {errorMsg && (
                  <p className="text-sm font-medium" role="alert" style={{ color: '#b91c1c' }}>
                    {errorMsg}
                  </p>
                )}

                <button
                  type="submit"
                  className="w-full min-h-[48px] px-6 py-3 rounded-lg text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  style={{
                    backgroundColor: 'var(--accent-primary)',
                    color: 'var(--accent-primary-fg)',
                  }}
                >
                  <Send className="w-4 h-4" />
                  <span>Send RSVP</span>
                </button>
              </form>
            )}
            </div>
          </ScrollReveal>
        </div>
      </section>
      )}

      {/* Closing Blessing & Thank-You Note */}
      <section
        className="py-14 sm:py-18 px-4 sm:px-8 border-t"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-hairline)',
        }}
      >
        <ScrollReveal variant="fade-up" className="max-w-2xl mx-auto text-center">
          <div className="inline-flex items-center justify-center mb-4" style={{ color: 'var(--accent-gold)' }}>
            <HeartHandshake className="w-7 h-7" />
          </div>
          <h2
            className={`font-display text-3xl sm:text-4xl text-balance ${
              config.boldFields?.closingTitle ? 'font-bold' : 'font-medium'
            }`}
            style={{ color: 'var(--text-primary)' }}
          >
            {config.closingTitle}
          </h2>
          <MughalDivider className="my-4" />
          <p
            className={`text-sm sm:text-base leading-relaxed mb-5 ${
              config.boldFields?.closingBlessing ? 'font-bold' : ''
            }`}
            style={{ color: 'var(--text-secondary)' }}
          >
            {config.closingBlessing}
          </p>
          <p
            className={`font-display italic text-xl sm:text-2xl ${
              config.boldFields?.closingFamilySignoff ? 'font-bold' : ''
            }`}
            style={{ color: 'var(--accent-primary)' }}
          >
            {config.closingFamilySignoff}
          </p>
        </ScrollReveal>
      </section>
    </>
  );
}
