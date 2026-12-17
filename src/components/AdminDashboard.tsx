import React, { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Check,
  Download,
  LogOut,
  Plus,
  RotateCcw,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { DEFAULT_WEDDING_CONFIG } from '../data/defaultConfig';
import {
  ColorTheme,
  EventIconType,
  GalleryMoment,
  RsvpSubmission,
  WeddingConfig,
  WeddingEvent,
} from '../types/wedding';
import { extractYouTubeStartSeconds } from '../utils/audioPlayer';
import { compressImageFile } from '../utils/imageUpload';
import { fetchRemoteWeddingConfig, mergeWeddingConfig } from '../utils/storage';

function BoldToggleButton({
  active,
  onToggle,
  label,
}: {
  active: boolean;
  onToggle: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={active}
      aria-label={`Toggle bold for ${label}`}
      title={active ? `Bold ON for ${label}` : `Make ${label} bold`}
      className="min-h-[40px] min-w-[40px] px-2.5 rounded-lg border text-sm font-bold transition-colors shrink-0 cursor-pointer flex items-center justify-center"
      style={{
        borderColor: active ? 'var(--accent-primary)' : 'var(--border-hairline)',
        backgroundColor: active ? 'var(--accent-primary)' : 'var(--bg-canvas)',
        color: active ? 'var(--accent-primary-fg)' : 'var(--text-primary)',
      }}
    >
      B
    </button>
  );
}

type AdminTab = 'couple' | 'venue' | 'events' | 'moments' | 'rsvps' | 'backup';

interface AdminDashboardProps {
  isOpen: boolean;
  config: WeddingConfig;
  rsvps: RsvpSubmission[];
  onUpdateConfig: (next: WeddingConfig) => void;
  onResetDefaults: () => void;
  onDeleteRsvp: (id: string) => void;
  onClose: () => void;
  onLogout: () => void;
}

const THEME_OPTIONS: { id: ColorTheme; label: string; swatches: [string, string, string] }[] = [
  { id: 'emerald-gold', label: 'Emerald & Gold', swatches: ['#fbf8f2', '#0e4d38', '#b08840'] },
  { id: 'ivory-rosegold', label: 'Ivory & Rose Gold', swatches: ['#fcf9f7', '#864246', '#b67d70'] },
  { id: 'midnight-gold', label: 'Royal Midnight & Gold', swatches: ['#0b141a', '#162631', '#d4af63'] },
];

const ICON_OPTIONS: { id: EventIconType; label: string }[] = [
  { id: 'mehndi', label: 'Mehndi Leaf' },
  { id: 'nikah', label: 'Nikah Arch' },
  { id: 'walima', label: 'Lantern' },
  { id: 'rings', label: 'Rings' },
  { id: 'calendar', label: 'Star Calendar' },
];

export function AdminDashboard({
  isOpen,
  config,
  rsvps,
  onUpdateConfig,
  onResetDefaults,
  onDeleteRsvp,
  onClose,
  onLogout,
}: AdminDashboardProps) {
  const [activeTab, setActiveTab] = useState<AdminTab>('couple');
  const [statusNote, setStatusNote] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);
  const [importText, setImportText] = useState('');
  const [importError, setImportError] = useState('');
  const [remoteStatus, setRemoteStatus] = useState<{ type: 'ok' | 'err'; msg: string } | null>(null);
  const [isFetchingRemote, setIsFetchingRemote] = useState(false);
  const [rsvpFilter, setRsvpFilter] = useState('');

  if (!isOpen) return null;

  const notifySaved = (msg = 'Changes saved to browser storage') => {
    setStatusNote(msg);
    window.setTimeout(() => setStatusNote(''), 2500);
  };

  const patchConfig = (partial: Partial<WeddingConfig>) => {
    onUpdateConfig({ ...config, ...partial });
    notifySaved();
  };

  const toggleConfigBold = (fieldKey: string) => {
    const current = config.boldFields ?? {};
    patchConfig({
      boldFields: {
        ...current,
        [fieldKey]: !current[fieldKey],
      },
    });
  };

  const toggleEventBold = (index: number, fieldKey: string) => {
    const evt = config.events[index];
    const current = evt.boldFields ?? {};
    updateEvent(index, {
      boldFields: {
        ...current,
        [fieldKey]: !current[fieldKey],
      },
    });
  };

  const toggleMomentBold = (index: number, fieldKey: string) => {
    const moment = config.moments[index];
    const current = moment.boldFields ?? {};
    updateMoment(index, {
      boldFields: {
        ...current,
        [fieldKey]: !current[fieldKey],
      },
    });
  };

  const handleHeroImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await compressImageFile(file);
      patchConfig({ heroImageUrl: dataUrl });
    } catch {
      notifySaved('Unable to read image file');
    }
  };

  const handleAudioFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 3.5 * 1024 * 1024) {
      const objectUrl = URL.createObjectURL(file);
      patchConfig({ audioUrl: objectUrl, audioTitle: file.name });
      notifySaved('Loaded large audio file for this session');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        patchConfig({ audioUrl: reader.result, audioTitle: file.name });
      }
    };
    reader.onerror = () => notifySaved('Unable to read audio file');
    reader.readAsDataURL(file);
  };

  // Event CRUD
  const updateEvent = (index: number, patch: Partial<WeddingEvent>) => {
    const next = [...config.events];
    next[index] = { ...next[index], ...patch };
    patchConfig({ events: next });
  };

  const moveEvent = (index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= config.events.length) return;
    const next = [...config.events];
    [next[index], next[target]] = [next[target], next[index]];
    patchConfig({ events: next });
  };

  const removeEvent = (index: number) => {
    const next = config.events.filter((_, i) => i !== index);
    patchConfig({ events: next });
  };

  const addEvent = () => {
    const nextEvent: WeddingEvent = {
      id: `evt-${Date.now()}`,
      title: 'New Gathering',
      date: config.mainDateDisplay,
      time: '7:00 PM Onwards',
      venue: config.mainVenueName,
      address: config.mainVenueLocation,
      mapUrl: config.mainVenueMapUrl,
      dressCode: 'Traditional Festive Attire',
      notes: '',
      icon: 'lantern',
    };
    patchConfig({ events: [...config.events, nextEvent] });
  };

  const handleEventImageUpload = async (index: number, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await compressImageFile(file, 600, 0.8);
      updateEvent(index, { customImageUrl: dataUrl });
    } catch {
      notifySaved('Unable to process event image');
    }
  };

  // Gallery Moments CRUD
  const updateMoment = (index: number, patch: Partial<GalleryMoment>) => {
    const next = [...config.moments];
    next[index] = { ...next[index], ...patch };
    patchConfig({ moments: next });
  };

  const moveMoment = (index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= config.moments.length) return;
    const next = [...config.moments];
    [next[index], next[target]] = [next[target], next[index]];
    patchConfig({ moments: next });
  };

  const removeMoment = (index: number) => {
    const next = config.moments.filter((_, i) => i !== index);
    patchConfig({ moments: next });
  };

  const addMomentFromUrl = () => {
    const nextMoment: GalleryMoment = {
      id: `mom-${Date.now()}`,
      imageUrl: DEFAULT_WEDDING_CONFIG.heroImageUrl,
      caption: 'Special Moment',
      subcaption: 'A cherished memory with family and friends.',
    };
    patchConfig({ moments: [...config.moments, nextMoment] });
  };

  const handleMomentUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await compressImageFile(file, 1200, 0.82);
      const nextMoment: GalleryMoment = {
        id: `mom-${Date.now()}`,
        imageUrl: dataUrl,
        caption: file.name.replace(/\.[^/.]+$/, '').replace(/[_-]+/g, ' '),
        subcaption: '',
      };
      patchConfig({ moments: [...config.moments, nextMoment] });
    } catch {
      notifySaved('Unable to upload image');
    }
  };

  // JSON Export / Import
  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(config, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `nikah-invitation-settings.json`;
    a.click();
    URL.revokeObjectURL(url);
    notifySaved('Settings exported as JSON');
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as Partial<WeddingConfig>;
        if (!parsed.groomName || !parsed.brideName) {
          setImportError('Invalid settings file: missing couple names.');
          return;
        }
        onUpdateConfig(mergeWeddingConfig(parsed));
        setImportError('');
        notifySaved('Settings imported successfully');
      } catch {
        setImportError('Could not parse JSON file.');
      }
    };
    reader.readAsText(file);
  };

  const handleImportPaste = () => {
    try {
      const parsed = JSON.parse(importText) as Partial<WeddingConfig>;
      if (!parsed.groomName || !parsed.brideName) {
        setImportError('JSON must include groomName and brideName.');
        return;
      }
      onUpdateConfig(mergeWeddingConfig(parsed));
      setImportError('');
      setImportText('');
      notifySaved('Settings imported successfully');
    } catch {
      setImportError('Invalid JSON format. Please check syntax.');
    }
  };

  const handleFetchRemoteNow = async () => {
    const targetUrl = config.remoteConfigUrl.trim();
    if (!targetUrl) {
      setRemoteStatus({ type: 'err', msg: 'Please enter a Remote Config JSON URL first.' });
      return;
    }

    setIsFetchingRemote(true);
    setRemoteStatus(null);
    try {
      const remoteData = await fetchRemoteWeddingConfig(targetUrl);
      onUpdateConfig(remoteData);
      setRemoteStatus({ type: 'ok', msg: 'Loaded latest configuration from remote URL.' });
      notifySaved('Remote config applied');
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unable to fetch remote JSON.';
      setRemoteStatus({ type: 'err', msg: `Fetch failed (${message}). Keeping current settings.` });
    } finally {
      setIsFetchingRemote(false);
    }
  };

  const handleExportRsvpsCsv = () => {
    const header = ['Guest Name', 'Phone', 'Attendance', 'Guest Count', 'Wishes', 'Submitted At'];
    const rows = rsvps.map((r) => [
      `"${r.guestName.replace(/"/g, '""')}"`,
      `"${r.phone.replace(/"/g, '""')}"`,
      r.attending === 'accept' ? 'Joyfully Accept' : 'Regretfully Decline',
      String(r.guestCount),
      `"${r.wishes.replace(/"/g, '""')}"`,
      `"${r.submittedAt}"`,
    ]);
    const csv = [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'wedding-rsvps.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const filteredRsvps = rsvps.filter((r) => {
    const q = rsvpFilter.trim().toLowerCase();
    if (!q) return true;
    return (
      r.guestName.toLowerCase().includes(q) ||
      r.wishes.toLowerCase().includes(q) ||
      r.phone.toLowerCase().includes(q)
    );
  });

  const totalAttendingGuests = rsvps
    .filter((r) => r.attending === 'accept')
    .reduce((acc, r) => acc + r.guestCount, 0);

  const inputStyle = {
    backgroundColor: 'var(--bg-canvas)',
    borderColor: 'var(--border-hairline)',
    color: 'var(--text-primary)',
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Wedding Website Admin Editor"
    >
      <div
        className="w-full max-w-4xl h-[92vh] sm:h-[86vh] rounded-t-2xl sm:rounded-2xl border flex flex-col overflow-hidden shadow-2xl"
        style={{
          backgroundColor: 'var(--bg-card)',
          borderColor: 'var(--border-hairline)',
          color: 'var(--text-primary)',
        }}
      >
        {/* Admin Header */}
        <div
          className="px-4 sm:px-6 py-3.5 border-b flex items-center justify-between gap-3 shrink-0"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-hairline)',
          }}
        >
          <div className="min-w-0">
            <h2 className="font-display text-xl sm:text-2xl font-semibold truncate">
              Invitation Admin Editor
            </h2>
            {statusNote && (
              <p className="text-xs flex items-center gap-1" style={{ color: 'var(--accent-primary)' }}>
                <Check className="w-3.5 h-3.5" />
                <span>{statusNote}</span>
              </p>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onLogout}
              className="min-h-[40px] px-3 py-1.5 rounded-lg border text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              style={{ borderColor: 'var(--border-hairline)', color: 'var(--text-primary)' }}
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Logout</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close Admin Editor"
              className="min-h-[40px] px-3 py-1.5 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              style={{
                backgroundColor: 'var(--accent-primary)',
                color: 'var(--accent-primary-fg)',
              }}
            >
              <X className="w-3.5 h-3.5" />
              <span>Preview Site</span>
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div
          className="px-4 sm:px-6 py-2 border-b flex items-center gap-1.5 overflow-x-auto shrink-0"
          style={{ borderColor: 'var(--border-hairline)' }}
          role="tablist"
        >
          {(
            [
              ['couple', 'Couple & Theme'],
              ['venue', 'Date, Venue & Audio'],
              ['events', `Events (${config.events.length})`],
              ['moments', `Moments (${config.moments.length})`],
              ['rsvps', `RSVPs (${rsvps.length})`],
              ['backup', 'Export / Remote'],
            ] as [AdminTab, string][]
          ).map(([id, label]) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(id)}
                className="min-h-[40px] px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                style={{
                  backgroundColor: active ? 'var(--accent-primary)' : 'transparent',
                  color: active ? 'var(--accent-primary-fg)' : 'var(--text-secondary)',
                }}
              >
                {label}
              </button>
            );
          })}
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
          {/* TAB 1: Couple & Theme */}
          {activeTab === 'couple' && (
            <div className="space-y-5">
              {/* RSVP Feature Toggle */}
              <div
                className="p-4 rounded-xl border flex items-center justify-between gap-4"
                style={{
                  borderColor: 'var(--border-hairline)',
                  backgroundColor: 'var(--bg-surface)',
                }}
              >
                <div>
                  <span className="block text-sm font-semibold">Enable RSVP Form</span>
                  <span className="block text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
                    {config.rsvpEnabled
                      ? 'RSVP & Warm Wishes section and header link are visible to guests.'
                      : 'RSVP section and header link are hidden from the live invitation.'}
                  </span>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={config.rsvpEnabled}
                  aria-label="Enable RSVP Form"
                  onClick={() => patchConfig({ rsvpEnabled: !config.rsvpEnabled })}
                  className="min-h-[42px] px-4 py-1.5 rounded-lg border text-xs font-semibold flex items-center gap-2.5 transition-colors shrink-0 cursor-pointer"
                  style={{
                    borderColor: config.rsvpEnabled ? 'var(--accent-primary)' : 'var(--border-hairline)',
                    backgroundColor: config.rsvpEnabled ? 'var(--accent-primary)' : 'var(--bg-card)',
                    color: config.rsvpEnabled ? 'var(--accent-primary-fg)' : 'var(--text-secondary)',
                  }}
                >
                  <span
                    className="w-8 h-4 rounded-full relative transition-colors inline-block"
                    style={{
                      backgroundColor: config.rsvpEnabled ? 'rgba(255,255,255,0.3)' : 'var(--border-hairline)',
                    }}
                    aria-hidden="true"
                  >
                    <span
                      className={`absolute top-0.5 w-3 h-3 rounded-full bg-white transition-transform ${
                        config.rsvpEnabled ? 'translate-x-4 left-0.5' : 'translate-x-0 left-0.5'
                      }`}
                    />
                  </span>
                  <span>{config.rsvpEnabled ? 'ON' : 'OFF'}</span>
                </button>
              </div>

              {/* Theme Picker */}
              <div>
                <label className="block text-sm font-medium mb-2">Color Theme</label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {THEME_OPTIONS.map((t) => {
                    const selected = config.theme === t.id;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => patchConfig({ theme: t.id })}
                        className="min-h-[48px] p-3 rounded-xl border flex items-center justify-between gap-2 text-left cursor-pointer"
                        style={{
                          borderColor: selected ? 'var(--accent-primary)' : 'var(--border-hairline)',
                          backgroundColor: selected ? 'var(--bg-surface)' : 'var(--bg-canvas)',
                        }}
                      >
                        <span className="text-sm font-medium">{t.label}</span>
                        <span className="flex items-center gap-1 shrink-0" aria-hidden="true">
                          {t.swatches.map((hex) => (
                            <span
                              key={hex}
                              className="w-4 h-4 rounded-full border border-black/15"
                              style={{ backgroundColor: hex }}
                            />
                          ))}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium mb-1">Groom Name</label>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={config.groomName}
                      onChange={(e) => patchConfig({ groomName: e.target.value })}
                      className={`flex-1 min-h-[44px] px-3 py-2 rounded-lg border text-sm ${
                        config.boldFields?.groomName ? 'font-bold' : ''
                      }`}
                      style={inputStyle}
                    />
                    <BoldToggleButton
                      active={!!config.boldFields?.groomName}
                      onToggle={() => toggleConfigBold('groomName')}
                      label="Groom Name"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Groom Parents</label>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={config.groomParents}
                      onChange={(e) => patchConfig({ groomParents: e.target.value })}
                      className={`flex-1 min-h-[44px] px-3 py-2 rounded-lg border text-sm ${
                        config.boldFields?.groomParents ? 'font-bold' : ''
                      }`}
                      style={inputStyle}
                    />
                    <BoldToggleButton
                      active={!!config.boldFields?.groomParents}
                      onToggle={() => toggleConfigBold('groomParents')}
                      label="Groom Parents"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Bride Name</label>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={config.brideName}
                      onChange={(e) => patchConfig({ brideName: e.target.value })}
                      className={`flex-1 min-h-[44px] px-3 py-2 rounded-lg border text-sm ${
                        config.boldFields?.brideName ? 'font-bold' : ''
                      }`}
                      style={inputStyle}
                    />
                    <BoldToggleButton
                      active={!!config.boldFields?.brideName}
                      onToggle={() => toggleConfigBold('brideName')}
                      label="Bride Name"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Bride Parents</label>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={config.brideParents}
                      onChange={(e) => patchConfig({ brideParents: e.target.value })}
                      className={`flex-1 min-h-[44px] px-3 py-2 rounded-lg border text-sm ${
                        config.boldFields?.brideParents ? 'font-bold' : ''
                      }`}
                      style={inputStyle}
                    />
                    <BoldToggleButton
                      active={!!config.boldFields?.brideParents}
                      onToggle={() => toggleConfigBold('brideParents')}
                      label="Bride Parents"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium mb-1">Bismillah Arabic</label>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      dir="rtl"
                      value={config.bismillahArabic}
                      onChange={(e) => patchConfig({ bismillahArabic: e.target.value })}
                      className={`flex-1 min-h-[44px] px-3 py-2 rounded-lg border text-sm ${
                        config.boldFields?.bismillahArabic ? 'font-bold' : ''
                      }`}
                      style={inputStyle}
                    />
                    <BoldToggleButton
                      active={!!config.boldFields?.bismillahArabic}
                      onToggle={() => toggleConfigBold('bismillahArabic')}
                      label="Bismillah Arabic"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Bismillah Translation</label>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={config.bismillahTranslation}
                      onChange={(e) => patchConfig({ bismillahTranslation: e.target.value })}
                      className={`flex-1 min-h-[44px] px-3 py-2 rounded-lg border text-sm ${
                        config.boldFields?.bismillahTranslation ? 'font-bold' : ''
                      }`}
                      style={inputStyle}
                    />
                    <BoldToggleButton
                      active={!!config.boldFields?.bismillahTranslation}
                      onToggle={() => toggleConfigBold('bismillahTranslation')}
                      label="Bismillah Translation"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Opening Cover Tagline</label>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={config.coverTagline}
                      onChange={(e) => patchConfig({ coverTagline: e.target.value })}
                      className={`flex-1 min-h-[44px] px-3 py-2 rounded-lg border text-sm ${
                        config.boldFields?.coverTagline ? 'font-bold' : ''
                      }`}
                      style={inputStyle}
                    />
                    <BoldToggleButton
                      active={!!config.boldFields?.coverTagline}
                      onToggle={() => toggleConfigBold('coverTagline')}
                      label="Opening Cover Tagline"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Family Announcement Header</label>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={config.togetherHeader}
                      onChange={(e) => patchConfig({ togetherHeader: e.target.value })}
                      className={`flex-1 min-h-[44px] px-3 py-2 rounded-lg border text-sm ${
                        config.boldFields?.togetherHeader ? 'font-bold' : ''
                      }`}
                      style={inputStyle}
                    />
                    <BoldToggleButton
                      active={!!config.boldFields?.togetherHeader}
                      onToggle={() => toggleConfigBold('togetherHeader')}
                      label="Family Announcement Header"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium mb-1">Opening Dua / Verse Message</label>
                <div className="flex items-start gap-2">
                  <textarea
                    rows={3}
                    value={config.openingDua}
                    onChange={(e) => patchConfig({ openingDua: e.target.value })}
                    className={`flex-1 px-3 py-2 rounded-lg border text-sm ${
                      config.boldFields?.openingDua ? 'font-bold' : ''
                    }`}
                    style={inputStyle}
                  />
                  <BoldToggleButton
                    active={!!config.boldFields?.openingDua}
                    onToggle={() => toggleConfigBold('openingDua')}
                    label="Opening Dua"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium mb-1">Closing Title</label>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={config.closingTitle}
                      onChange={(e) => patchConfig({ closingTitle: e.target.value })}
                      className={`flex-1 min-h-[44px] px-3 py-2 rounded-lg border text-sm ${
                        config.boldFields?.closingTitle ? 'font-bold' : ''
                      }`}
                      style={inputStyle}
                    />
                    <BoldToggleButton
                      active={!!config.boldFields?.closingTitle}
                      onToggle={() => toggleConfigBold('closingTitle')}
                      label="Closing Title"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Closing Family Sign-Off</label>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={config.closingFamilySignoff}
                      onChange={(e) => patchConfig({ closingFamilySignoff: e.target.value })}
                      className={`flex-1 min-h-[44px] px-3 py-2 rounded-lg border text-sm ${
                        config.boldFields?.closingFamilySignoff ? 'font-bold' : ''
                      }`}
                      style={inputStyle}
                    />
                    <BoldToggleButton
                      active={!!config.boldFields?.closingFamilySignoff}
                      onToggle={() => toggleConfigBold('closingFamilySignoff')}
                      label="Closing Family Sign-Off"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium mb-1">Closing Blessing &amp; Thank-You Note</label>
                <div className="flex items-start gap-2">
                  <textarea
                    rows={3}
                    value={config.closingBlessing}
                    onChange={(e) => patchConfig({ closingBlessing: e.target.value })}
                    className={`flex-1 px-3 py-2 rounded-lg border text-sm ${
                      config.boldFields?.closingBlessing ? 'font-bold' : ''
                    }`}
                    style={inputStyle}
                  />
                  <BoldToggleButton
                    active={!!config.boldFields?.closingBlessing}
                    onToggle={() => toggleConfigBold('closingBlessing')}
                    label="Closing Blessing"
                  />
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: Date, Venue & Audio */}
          {activeTab === 'venue' && (
            <div className="space-y-5">
              <div className="p-4 rounded-xl border space-y-3" style={{ borderColor: 'var(--border-hairline)', backgroundColor: 'var(--bg-surface)' }}>
                <label className="block text-sm font-medium">
                  Countdown Target Date &amp; Time
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <input
                      type="datetime-local"
                      value={config.targetDateTime}
                      onChange={(e) => {
                        const val = e.target.value;
                        const parsed = new Date(val);
                        const formatted = !Number.isNaN(parsed.getTime())
                          ? parsed.toLocaleDateString('en-GB', {
                              weekday: 'long',
                              day: 'numeric',
                              month: 'long',
                              year: 'numeric',
                            })
                          : config.mainDateDisplay;
                        patchConfig({
                          targetDateTime: val,
                          mainDateDisplay: formatted,
                        });
                      }}
                      className="w-full min-h-[44px] px-3 py-2 rounded-lg border text-sm tabular-nums"
                      style={inputStyle}
                    />
                    <p className="text-xs mt-1.5" style={{ color: 'var(--text-muted)' }}>
                      Drives both the Live Countdown Timer and Save the Date display.
                    </p>
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1">Display Date Text (Scratch Card &amp; Hero)</label>
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={config.mainDateDisplay}
                        onChange={(e) => patchConfig({ mainDateDisplay: e.target.value })}
                        className={`flex-1 min-h-[44px] px-3 py-2 rounded-lg border text-sm ${
                          config.boldFields?.mainDateDisplay ? 'font-bold' : ''
                        }`}
                        style={inputStyle}
                      />
                      <BoldToggleButton
                        active={!!config.boldFields?.mainDateDisplay}
                        onToggle={() => toggleConfigBold('mainDateDisplay')}
                        label="Display Date Text"
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium mb-1">Islamic / Hijri Date Subtitle</label>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={config.hijriDateDisplay}
                      onChange={(e) => patchConfig({ hijriDateDisplay: e.target.value })}
                      className={`flex-1 min-h-[44px] px-3 py-2 rounded-lg border text-sm ${
                        config.boldFields?.hijriDateDisplay ? 'font-bold' : ''
                      }`}
                      style={inputStyle}
                    />
                    <BoldToggleButton
                      active={!!config.boldFields?.hijriDateDisplay}
                      onToggle={() => toggleConfigBold('hijriDateDisplay')}
                      label="Hijri Date Subtitle"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Main Venue Name</label>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={config.mainVenueName}
                      onChange={(e) => patchConfig({ mainVenueName: e.target.value })}
                      className={`flex-1 min-h-[44px] px-3 py-2 rounded-lg border text-sm ${
                        config.boldFields?.mainVenueName ? 'font-bold' : ''
                      }`}
                      style={inputStyle}
                    />
                    <BoldToggleButton
                      active={!!config.boldFields?.mainVenueName}
                      onToggle={() => toggleConfigBold('mainVenueName')}
                      label="Main Venue Name"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Venue Address / City</label>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={config.mainVenueLocation}
                      onChange={(e) => patchConfig({ mainVenueLocation: e.target.value })}
                      className={`flex-1 min-h-[44px] px-3 py-2 rounded-lg border text-sm ${
                        config.boldFields?.mainVenueLocation ? 'font-bold' : ''
                      }`}
                      style={inputStyle}
                    />
                    <BoldToggleButton
                      active={!!config.boldFields?.mainVenueLocation}
                      onToggle={() => toggleConfigBold('mainVenueLocation')}
                      label="Venue Address"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium mb-1">Main Venue Google Maps Link</label>
                <input
                  type="url"
                  value={config.mainVenueMapUrl}
                  onChange={(e) => patchConfig({ mainVenueMapUrl: e.target.value })}
                  placeholder="https://maps.google.com/?q=..."
                  className="w-full min-h-[44px] px-3 py-2 rounded-lg border text-sm"
                  style={inputStyle}
                />
              </div>

              {/* Hero Arch Image */}
              <div className="p-4 rounded-xl border space-y-3" style={{ borderColor: 'var(--border-hairline)' }}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label className="block text-sm font-medium">Hero Arch Photo</label>
                  <button
                    type="button"
                    onClick={() => patchConfig({ heroImageUrl: DEFAULT_WEDDING_CONFIG.heroImageUrl })}
                    className="min-h-[34px] px-3 py-1 rounded-lg border text-xs font-medium cursor-pointer"
                    style={{ borderColor: 'var(--border-hairline)' }}
                  >
                    Reset Default Photo
                  </button>
                </div>
                <div className="flex flex-col sm:flex-row gap-3">
                  <input
                    type="text"
                    value={config.heroImageUrl}
                    onChange={(e) => patchConfig({ heroImageUrl: e.target.value })}
                    placeholder="Image URL or uploaded data URL"
                    className="flex-1 min-h-[44px] px-3 py-2 rounded-lg border text-sm"
                    style={inputStyle}
                  />
                  <label
                    className="min-h-[44px] px-4 py-2 rounded-lg border text-xs font-medium inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
                    style={{ borderColor: 'var(--border-hairline)' }}
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>Upload Photo</span>
                    <input type="file" accept="image/*" onChange={handleHeroImageUpload} className="hidden" />
                  </label>
                </div>
              </div>

              {/* Background Audio */}
              <div className="p-4 rounded-xl border space-y-3" style={{ borderColor: 'var(--border-hairline)' }}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label className="block text-sm font-medium">
                    Background Music / YouTube / Audio URL
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      patchConfig({
                        audioUrl: DEFAULT_WEDDING_CONFIG.audioUrl,
                        audioStartSeconds: 18,
                      })
                    }
                    className="min-h-[34px] px-3 py-1 rounded-lg border text-xs font-medium cursor-pointer"
                    style={{ borderColor: 'var(--border-hairline)' }}
                  >
                    Reset Default Song (0:18)
                  </button>
                </div>

                <div className="flex flex-col sm:flex-row gap-3">
                  <input
                    type="text"
                    value={config.audioUrl}
                    onChange={(e) => {
                      const nextUrl = e.target.value;
                      const parsedStart = extractYouTubeStartSeconds(nextUrl);
                      patchConfig({
                        audioUrl: nextUrl,
                        audioStartSeconds: parsedStart ?? config.audioStartSeconds ?? 18,
                      });
                    }}
                    placeholder="YouTube link (e.g. https://youtu.be/h1Fxjmg_KL4) or MP3 URL"
                    className="flex-1 min-h-[44px] px-3 py-2 rounded-lg border text-sm"
                    style={inputStyle}
                  />
                  <label
                    className="min-h-[44px] px-4 py-2 rounded-lg border text-xs font-medium inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
                    style={{ borderColor: 'var(--border-hairline)' }}
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>Upload Audio</span>
                    <input type="file" accept="audio/*" onChange={handleAudioFileUpload} className="hidden" />
                  </label>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-center">
                  <div>
                    <label className="block text-xs font-medium mb-1">Start Playback At (seconds)</label>
                    <input
                      type="number"
                      min={0}
                      max={3600}
                      value={config.audioStartSeconds}
                      onChange={(e) =>
                        patchConfig({ audioStartSeconds: Math.max(0, Number(e.target.value) || 0) })
                      }
                      className="w-full min-h-[42px] px-3 py-1.5 rounded-lg border text-sm tabular-nums"
                      style={inputStyle}
                    />
                  </div>
                  <p className="text-xs leading-relaxed" style={{ color: 'var(--text-muted)' }}>
                    Supports YouTube links (starting at {config.audioStartSeconds}s and looping cleanly), direct MP3/WAV links, or uploaded audio files.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: Events Timeline */}
          {activeTab === 'events' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-4">
                <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
                  Add, edit, reorder, or remove ceremony events.
                </p>
                <button
                  type="button"
                  onClick={addEvent}
                  className="min-h-[44px] px-4 py-2 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                  style={{
                    backgroundColor: 'var(--accent-primary)',
                    color: 'var(--accent-primary-fg)',
                  }}
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Event</span>
                </button>
              </div>

              {config.events.map((evt, idx) => (
                <div
                  key={evt.id}
                  className="p-4 rounded-xl border space-y-3"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    borderColor: 'var(--border-hairline)',
                  }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--accent-gold)' }}>
                      Event {idx + 1}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => moveEvent(idx, -1)}
                        disabled={idx === 0}
                        aria-label="Move event up"
                        className="min-h-[36px] min-w-[36px] rounded-lg border flex items-center justify-center disabled:opacity-35 cursor-pointer"
                        style={{ borderColor: 'var(--border-hairline)' }}
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveEvent(idx, 1)}
                        disabled={idx === config.events.length - 1}
                        aria-label="Move event down"
                        className="min-h-[36px] min-w-[36px] rounded-lg border flex items-center justify-center disabled:opacity-35 cursor-pointer"
                        style={{ borderColor: 'var(--border-hairline)' }}
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => removeEvent(idx)}
                        aria-label="Remove event"
                        className="min-h-[36px] min-w-[36px] rounded-lg border flex items-center justify-center cursor-pointer text-red-600"
                        style={{ borderColor: 'var(--border-hairline)' }}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium mb-1">Event Title</label>
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          value={evt.title}
                          onChange={(e) => updateEvent(idx, { title: e.target.value })}
                          className={`flex-1 min-h-[42px] px-3 py-1.5 rounded-lg border text-sm ${
                            evt.boldFields?.title ? 'font-bold' : ''
                          }`}
                          style={inputStyle}
                        />
                        <BoldToggleButton
                          active={!!evt.boldFields?.title}
                          onToggle={() => toggleEventBold(idx, 'title')}
                          label="Event Title"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-medium mb-1">Icon Style</label>
                      <select
                        value={evt.icon}
                        onChange={(e) => updateEvent(idx, { icon: e.target.value as EventIconType })}
                        className="w-full min-h-[42px] px-3 py-1.5 rounded-lg border text-sm"
                        style={inputStyle}
                      >
                        {ICON_OPTIONS.map((opt) => (
                          <option key={opt.id} value={opt.id}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-medium mb-1">Date</label>
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          value={evt.date}
                          onChange={(e) => updateEvent(idx, { date: e.target.value })}
                          className={`flex-1 min-h-[42px] px-3 py-1.5 rounded-lg border text-sm ${
                            evt.boldFields?.date ? 'font-bold' : ''
                          }`}
                          style={inputStyle}
                        />
                        <BoldToggleButton
                          active={!!evt.boldFields?.date}
                          onToggle={() => toggleEventBold(idx, 'date')}
                          label="Event Date"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-medium mb-1">Time</label>
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          value={evt.time}
                          onChange={(e) => updateEvent(idx, { time: e.target.value })}
                          className={`flex-1 min-h-[42px] px-3 py-1.5 rounded-lg border text-sm ${
                            evt.boldFields?.time ? 'font-bold' : ''
                          }`}
                          style={inputStyle}
                        />
                        <BoldToggleButton
                          active={!!evt.boldFields?.time}
                          onToggle={() => toggleEventBold(idx, 'time')}
                          label="Event Time"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-medium mb-1">Venue Name</label>
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          value={evt.venue}
                          onChange={(e) => updateEvent(idx, { venue: e.target.value })}
                          className={`flex-1 min-h-[42px] px-3 py-1.5 rounded-lg border text-sm ${
                            evt.boldFields?.venue ? 'font-bold' : ''
                          }`}
                          style={inputStyle}
                        />
                        <BoldToggleButton
                          active={!!evt.boldFields?.venue}
                          onToggle={() => toggleEventBold(idx, 'venue')}
                          label="Event Venue"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-medium mb-1">Address / Hall</label>
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          value={evt.address}
                          onChange={(e) => updateEvent(idx, { address: e.target.value })}
                          className={`flex-1 min-h-[42px] px-3 py-1.5 rounded-lg border text-sm ${
                            evt.boldFields?.address ? 'font-bold' : ''
                          }`}
                          style={inputStyle}
                        />
                        <BoldToggleButton
                          active={!!evt.boldFields?.address}
                          onToggle={() => toggleEventBold(idx, 'address')}
                          label="Event Address"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-medium mb-1">Google Maps Link</label>
                      <input
                        type="url"
                        value={evt.mapUrl}
                        onChange={(e) => updateEvent(idx, { mapUrl: e.target.value })}
                        className="w-full min-h-[42px] px-3 py-1.5 rounded-lg border text-sm"
                        style={inputStyle}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium mb-1">Dress Code</label>
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          value={evt.dressCode}
                          onChange={(e) => updateEvent(idx, { dressCode: e.target.value })}
                          className={`flex-1 min-h-[42px] px-3 py-1.5 rounded-lg border text-sm ${
                            evt.boldFields?.dressCode ? 'font-bold' : ''
                          }`}
                          style={inputStyle}
                        />
                        <BoldToggleButton
                          active={!!evt.boldFields?.dressCode}
                          onToggle={() => toggleEventBold(idx, 'dressCode')}
                          label="Dress Code"
                        />
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium mb-1">Guest Notes</label>
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={evt.notes}
                        onChange={(e) => updateEvent(idx, { notes: e.target.value })}
                        className={`flex-1 min-h-[42px] px-3 py-1.5 rounded-lg border text-sm ${
                          evt.boldFields?.notes ? 'font-bold' : ''
                        }`}
                        style={inputStyle}
                      />
                      <BoldToggleButton
                        active={!!evt.boldFields?.notes}
                        onToggle={() => toggleEventBold(idx, 'notes')}
                        label="Guest Notes"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium mb-1">Custom Event Image URL (Optional — overrides icon)</label>
                    <div className="flex flex-col sm:flex-row gap-2">
                      <input
                        type="text"
                        value={evt.customImageUrl || ''}
                        onChange={(e) => updateEvent(idx, { customImageUrl: e.target.value })}
                        placeholder="Optional image URL or upload"
                        className="flex-1 min-h-[42px] px-3 py-1.5 rounded-lg border text-sm"
                        style={inputStyle}
                      />
                      <label
                        className="min-h-[42px] px-3 py-1.5 rounded-lg border text-xs font-medium inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
                        style={{ borderColor: 'var(--border-hairline)' }}
                      >
                        <Upload className="w-3.5 h-3.5" />
                        <span>Upload</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => handleEventImageUpload(idx, e)}
                          className="hidden"
                        />
                      </label>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* TAB 4: Our Moments Gallery */}
          {activeTab === 'moments' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
                  Upload photos or paste image URLs for the gallery carousel.
                </p>
                <div className="flex items-center gap-2">
                  <label
                    className="min-h-[44px] px-4 py-2 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                    style={{
                      backgroundColor: 'var(--accent-primary)',
                      color: 'var(--accent-primary-fg)',
                    }}
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>Upload Photo</span>
                    <input type="file" accept="image/*" onChange={handleMomentUpload} className="hidden" />
                  </label>
                  <button
                    type="button"
                    onClick={addMomentFromUrl}
                    className="min-h-[44px] px-4 py-2 rounded-lg border text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                    style={{ borderColor: 'var(--border-hairline)' }}
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add URL Slide</span>
                  </button>
                </div>
              </div>

              {config.moments.map((moment, idx) => (
                <div
                  key={moment.id}
                  className="p-4 rounded-xl border flex flex-col sm:flex-row gap-4"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    borderColor: 'var(--border-hairline)',
                  }}
                >
                  <img
                    src={moment.imageUrl}
                    alt={moment.caption}
                    className="w-full sm:w-32 h-28 object-cover rounded-lg border shrink-0"
                    style={{ borderColor: 'var(--border-hairline)' }}
                  />
                  <div className="flex-1 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-medium" style={{ color: 'var(--accent-gold)' }}>
                        Slide {idx + 1}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => moveMoment(idx, -1)}
                          disabled={idx === 0}
                          aria-label="Move slide up"
                          className="min-h-[34px] min-w-[34px] rounded-lg border flex items-center justify-center disabled:opacity-35 cursor-pointer"
                          style={{ borderColor: 'var(--border-hairline)' }}
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveMoment(idx, 1)}
                          disabled={idx === config.moments.length - 1}
                          aria-label="Move slide down"
                          className="min-h-[34px] min-w-[34px] rounded-lg border flex items-center justify-center disabled:opacity-35 cursor-pointer"
                          style={{ borderColor: 'var(--border-hairline)' }}
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => removeMoment(idx)}
                          aria-label="Remove slide"
                          className="min-h-[34px] min-w-[34px] rounded-lg border flex items-center justify-center text-red-600 cursor-pointer"
                          style={{ borderColor: 'var(--border-hairline)' }}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <input
                      type="text"
                      value={moment.imageUrl}
                      onChange={(e) => updateMoment(idx, { imageUrl: e.target.value })}
                      placeholder="Image URL"
                      className="w-full min-h-[40px] px-3 py-1.5 rounded-lg border text-xs"
                      style={inputStyle}
                    />
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          value={moment.caption}
                          onChange={(e) => updateMoment(idx, { caption: e.target.value })}
                          placeholder="Title / Caption"
                          className={`flex-1 min-h-[40px] px-3 py-1.5 rounded-lg border text-sm ${
                            moment.boldFields?.caption ? 'font-bold' : ''
                          }`}
                          style={inputStyle}
                        />
                        <BoldToggleButton
                          active={!!moment.boldFields?.caption}
                          onToggle={() => toggleMomentBold(idx, 'caption')}
                          label="Slide Caption"
                        />
                      </div>
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          value={moment.subcaption}
                          onChange={(e) => updateMoment(idx, { subcaption: e.target.value })}
                          placeholder="Short description"
                          className={`flex-1 min-h-[40px] px-3 py-1.5 rounded-lg border text-sm ${
                            moment.boldFields?.subcaption ? 'font-bold' : ''
                          }`}
                          style={inputStyle}
                        />
                        <BoldToggleButton
                          active={!!moment.boldFields?.subcaption}
                          onToggle={() => toggleMomentBold(idx, 'subcaption')}
                          label="Slide Description"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* TAB 5: Guest RSVPs */}
          {activeTab === 'rsvps' && (
            <div className="space-y-4">
              <div
                className="p-3.5 rounded-xl border flex items-center justify-between gap-4"
                style={{
                  borderColor: 'var(--border-hairline)',
                  backgroundColor: 'var(--bg-surface)',
                }}
              >
                <div>
                  <span className="block text-sm font-semibold">Enable RSVP Form</span>
                  <span className="block text-xs" style={{ color: 'var(--text-muted)' }}>
                    {config.rsvpEnabled ? 'Guests can currently submit RSVPs' : 'RSVP section is currently hidden'}
                  </span>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={config.rsvpEnabled}
                  aria-label="Enable RSVP Form"
                  onClick={() => patchConfig({ rsvpEnabled: !config.rsvpEnabled })}
                  className="min-h-[40px] px-4 py-1.5 rounded-lg border text-xs font-semibold flex items-center gap-2 shrink-0 cursor-pointer"
                  style={{
                    borderColor: config.rsvpEnabled ? 'var(--accent-primary)' : 'var(--border-hairline)',
                    backgroundColor: config.rsvpEnabled ? 'var(--accent-primary)' : 'var(--bg-card)',
                    color: config.rsvpEnabled ? 'var(--accent-primary-fg)' : 'var(--text-secondary)',
                  }}
                >
                  <span>RSVP: {config.rsvpEnabled ? 'ON' : 'OFF'}</span>
                </button>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="p-3.5 rounded-xl border" style={{ borderColor: 'var(--border-hairline)', backgroundColor: 'var(--bg-surface)' }}>
                  <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Responses</p>
                  <p className="text-2xl font-semibold tabular-nums mt-0.5">{rsvps.length}</p>
                </div>
                <div className="p-3.5 rounded-xl border" style={{ borderColor: 'var(--border-hairline)', backgroundColor: 'var(--bg-surface)' }}>
                  <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Total Guests</p>
                  <p className="text-2xl font-semibold tabular-nums mt-0.5">{totalAttendingGuests}</p>
                </div>
                <div className="p-3.5 rounded-xl border" style={{ borderColor: 'var(--border-hairline)', backgroundColor: 'var(--bg-surface)' }}>
                  <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Declined</p>
                  <p className="text-2xl font-semibold tabular-nums mt-0.5">
                    {rsvps.filter((r) => r.attending === 'decline').length}
                  </p>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 justify-between">
                <input
                  type="search"
                  value={rsvpFilter}
                  onChange={(e) => setRsvpFilter(e.target.value)}
                  placeholder="Search guest name, phone, or wishes..."
                  className="flex-1 min-h-[44px] px-3.5 py-2 rounded-lg border text-sm"
                  style={inputStyle}
                />
                {rsvps.length > 0 && (
                  <button
                    type="button"
                    onClick={handleExportRsvpsCsv}
                    className="min-h-[44px] px-4 py-2 rounded-lg border text-xs font-medium inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
                    style={{ borderColor: 'var(--border-hairline)' }}
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Export CSV</span>
                  </button>
                )}
              </div>

              {filteredRsvps.length === 0 ? (
                <div
                  className="p-8 rounded-xl border text-center text-sm"
                  style={{ borderColor: 'var(--border-hairline)', color: 'var(--text-muted)' }}
                >
                  {rsvps.length === 0
                    ? 'No guest RSVPs submitted yet.'
                    : 'No RSVPs match your search filter.'}
                </div>
              ) : (
                <div className="space-y-3">
                  {filteredRsvps.map((rsvp) => (
                    <div
                      key={rsvp.id}
                      className="p-4 rounded-xl border flex items-start justify-between gap-4"
                      style={{
                        backgroundColor: 'var(--bg-surface)',
                        borderColor: 'var(--border-hairline)',
                      }}
                    >
                      <div className="space-y-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                          <span className="font-medium text-sm">{rsvp.guestName}</span>
                          <span aria-hidden="true" style={{ color: 'var(--text-muted)' }}>·</span>
                          <span
                            className="text-xs font-medium"
                            style={{ color: rsvp.attending === 'accept' ? 'var(--accent-primary)' : 'var(--text-muted)' }}
                          >
                            {rsvp.attending === 'accept'
                              ? `Attending (${rsvp.guestCount} ${rsvp.guestCount === 1 ? 'guest' : 'guests'})`
                              : 'Unable to attend'}
                          </span>
                          {rsvp.phone && (
                            <>
                              <span aria-hidden="true" style={{ color: 'var(--text-muted)' }}>·</span>
                              <span className="text-xs tabular-nums" style={{ color: 'var(--text-muted)' }}>
                                {rsvp.phone}
                              </span>
                            </>
                          )}
                        </div>
                        {rsvp.wishes && (
                          <p className="text-xs sm:text-sm italic leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                            “{rsvp.wishes}”
                          </p>
                        )}
                        <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                          Submitted {new Date(rsvp.submittedAt).toLocaleString()}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onDeleteRsvp(rsvp.id)}
                        aria-label={`Delete RSVP from ${rsvp.guestName}`}
                        className="min-h-[36px] min-w-[36px] rounded-lg border flex items-center justify-center text-red-600 shrink-0 cursor-pointer"
                        style={{ borderColor: 'var(--border-hairline)' }}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 6: Remote Config / Export / Import / Reset */}
          {activeTab === 'backup' && (
            <div className="space-y-5">
              {/* Remote Config JSON URL */}
              <div
                className="p-4 rounded-xl border space-y-3"
                style={{
                  borderColor: 'var(--border-hairline)',
                  backgroundColor: 'var(--bg-surface)',
                }}
              >
                <h3 className="text-sm font-semibold">Remote Config JSON URL</h3>
                <p className="text-xs leading-relaxed" style={{ color: 'var(--text-muted)' }}>
                  Host your exported JSON file online (e.g. GitHub Gist raw link, Netlify, or web server) and paste its URL here so every visitor automatically loads your latest wedding details, bold styles, audio, and RSVP toggle.
                </p>
                <div className="flex flex-col sm:flex-row gap-2.5">
                  <input
                    type="url"
                    value={config.remoteConfigUrl}
                    onChange={(e) => {
                      setRemoteStatus(null);
                      patchConfig({ remoteConfigUrl: e.target.value });
                    }}
                    placeholder="https://example.com/nikah-invitation-settings.json"
                    className="flex-1 min-h-[44px] px-3 py-2 rounded-lg border text-sm"
                    style={inputStyle}
                  />
                  <button
                    type="button"
                    onClick={handleFetchRemoteNow}
                    disabled={isFetchingRemote}
                    className="min-h-[44px] px-4 py-2 rounded-lg text-xs font-medium inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap disabled:opacity-50"
                    style={{
                      backgroundColor: 'var(--accent-primary)',
                      color: 'var(--accent-primary-fg)',
                    }}
                  >
                    <span>{isFetchingRemote ? 'Fetching...' : 'Test & Load Remote JSON'}</span>
                  </button>
                </div>
                {remoteStatus && (
                  <p
                    className="text-xs font-medium"
                    style={{ color: remoteStatus.type === 'ok' ? 'var(--accent-primary)' : '#dc2626' }}
                  >
                    {remoteStatus.msg}
                  </p>
                )}
              </div>

              <div className="p-4 rounded-xl border space-y-3" style={{ borderColor: 'var(--border-hairline)' }}>
                <h3 className="text-sm font-semibold">Export JSON</h3>
                <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                  Your edits save to your browser immediately as you type. Download this JSON file after finishing edits to upload to your Remote Config URL or keep as a backup.
                </p>
                <button
                  type="button"
                  onClick={handleExportJson}
                  className="min-h-[44px] px-4 py-2 rounded-lg text-xs font-medium inline-flex items-center gap-2 cursor-pointer"
                  style={{
                    backgroundColor: 'var(--accent-primary)',
                    color: 'var(--accent-primary-fg)',
                  }}
                >
                  <Download className="w-4 h-4" />
                  <span>Export JSON</span>
                </button>
              </div>

              <div className="p-4 rounded-xl border space-y-3" style={{ borderColor: 'var(--border-hairline)' }}>
                <h3 className="text-sm font-semibold">Import Settings from JSON</h3>
                <div className="flex flex-wrap items-center gap-3">
                  <label
                    className="min-h-[44px] px-4 py-2 rounded-lg border text-xs font-medium inline-flex items-center gap-2 cursor-pointer"
                    style={{ borderColor: 'var(--border-hairline)' }}
                  >
                    <Upload className="w-4 h-4" />
                    <span>Upload JSON File</span>
                    <input type="file" accept="application/json,.json" onChange={handleImportFile} className="hidden" />
                  </label>
                </div>
                <textarea
                  rows={4}
                  value={importText}
                  onChange={(e) => setImportText(e.target.value)}
                  placeholder="Or paste exported JSON settings here..."
                  className="w-full px-3 py-2 rounded-lg border text-xs font-mono"
                  style={inputStyle}
                />
                {importError && (
                  <p className="text-xs font-medium text-red-600">{importError}</p>
                )}
                <button
                  type="button"
                  onClick={handleImportPaste}
                  disabled={!importText.trim()}
                  className="min-h-[40px] px-4 py-2 rounded-lg border text-xs font-medium disabled:opacity-40 cursor-pointer"
                  style={{ borderColor: 'var(--border-hairline)' }}
                >
                  Apply Pasted JSON
                </button>
              </div>

              <div className="p-4 rounded-xl border space-y-3" style={{ borderColor: 'var(--border-hairline)' }}>
                <h3 className="text-sm font-semibold">Reset to Default Template</h3>
                <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                  Restore original names, theme, events, and default photos. Guest RSVPs will remain intact.
                </p>
                {!confirmReset ? (
                  <button
                    type="button"
                    onClick={() => setConfirmReset(true)}
                    className="min-h-[44px] px-4 py-2 rounded-lg border text-xs font-medium inline-flex items-center gap-2 text-red-600 cursor-pointer"
                    style={{ borderColor: 'var(--border-hairline)' }}
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>Reset Defaults</span>
                  </button>
                ) : (
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        onResetDefaults();
                        setConfirmReset(false);
                        notifySaved('Restored default invitation settings');
                      }}
                      className="min-h-[44px] px-4 py-2 rounded-lg bg-red-600 text-white text-xs font-medium cursor-pointer"
                    >
                      Confirm Reset
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmReset(false)}
                      className="min-h-[44px] px-4 py-2 rounded-lg border text-xs font-medium cursor-pointer"
                      style={{ borderColor: 'var(--border-hairline)' }}
                    >
                      Cancel
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
