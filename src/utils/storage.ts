import { DEFAULT_WEDDING_CONFIG, STORAGE_KEYS } from '../data/defaultConfig';
import { RsvpSubmission, WeddingConfig } from '../types/wedding';

export function loadWeddingConfig(): WeddingConfig {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.CONFIG);
    if (!raw) return DEFAULT_WEDDING_CONFIG;
    const parsed = JSON.parse(raw) as Partial<WeddingConfig>;
    return {
      ...DEFAULT_WEDDING_CONFIG,
      ...parsed,
      audioStartSeconds:
        typeof parsed.audioStartSeconds === 'number' && !Number.isNaN(parsed.audioStartSeconds)
          ? Math.max(0, parsed.audioStartSeconds)
          : DEFAULT_WEDDING_CONFIG.audioStartSeconds,
      rsvpEnabled:
        typeof parsed.rsvpEnabled === 'boolean'
          ? parsed.rsvpEnabled
          : DEFAULT_WEDDING_CONFIG.rsvpEnabled,
      boldFields: parsed.boldFields ?? DEFAULT_WEDDING_CONFIG.boldFields ?? {},
      events: Array.isArray(parsed.events) && parsed.events.length > 0 ? parsed.events : DEFAULT_WEDDING_CONFIG.events,
      moments: Array.isArray(parsed.moments) && parsed.moments.length > 0 ? parsed.moments : DEFAULT_WEDDING_CONFIG.moments,
    };
  } catch {
    return DEFAULT_WEDDING_CONFIG;
  }
}

export function saveWeddingConfig(config: WeddingConfig): boolean {
  try {
    localStorage.setItem(STORAGE_KEYS.CONFIG, JSON.stringify(config));
    return true;
  } catch {
    return false;
  }
}

export function resetWeddingConfig(): WeddingConfig {
  try {
    localStorage.removeItem(STORAGE_KEYS.CONFIG);
  } catch {
    // ignore storage removal errors
  }
  return DEFAULT_WEDDING_CONFIG;
}

export function loadRsvpSubmissions(): RsvpSubmission[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.RSVPS);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveRsvpSubmissions(rsvps: RsvpSubmission[]): boolean {
  try {
    localStorage.setItem(STORAGE_KEYS.RSVPS, JSON.stringify(rsvps));
    return true;
  } catch {
    return false;
  }
}

export function getCoupleMonogram(groomName: string, brideName: string): string {
  const g = groomName.trim().charAt(0).toUpperCase() || 'S';
  const b = brideName.trim().charAt(0).toUpperCase() || 'A';
  return `${g} & ${b}`;
}
