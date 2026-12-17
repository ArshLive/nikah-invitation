import { DEFAULT_REMOTE_CONFIG_URL, DEFAULT_WEDDING_CONFIG, STORAGE_KEYS } from '../data/defaultConfig';
import { RsvpSubmission, WeddingConfig } from '../types/wedding';

export function mergeWeddingConfig(
  parsed: Partial<WeddingConfig>,
  fallbackRemoteUrl?: string
): WeddingConfig {
  const resolvedRemoteUrl =
    typeof parsed.remoteConfigUrl === 'string' && parsed.remoteConfigUrl.trim()
      ? parsed.remoteConfigUrl.trim()
      : fallbackRemoteUrl?.trim() || DEFAULT_REMOTE_CONFIG_URL;

  const legacyDefaultHero = '/src/assets/images/hero_nikah_pavilion_1797494248073.jpg';
  const resolvedHeroImageUrl =
    !parsed.heroImageUrl || parsed.heroImageUrl === legacyDefaultHero
      ? DEFAULT_WEDDING_CONFIG.heroImageUrl
      : parsed.heroImageUrl;

  const resolvedGroomName =
    !parsed.groomName || parsed.groomName === 'Shadab Khan'
      ? DEFAULT_WEDDING_CONFIG.groomName
      : parsed.groomName;

  const resolvedBrideName =
    !parsed.brideName ||
    parsed.brideName === 'Amina Siddiqui' ||
    parsed.brideName === 'Amina'
      ? DEFAULT_WEDDING_CONFIG.brideName
      : parsed.brideName;

  const resolvedClosingFamilySignoff =
    !parsed.closingFamilySignoff ||
    parsed.closingFamilySignoff === 'With warmest regards, The Khan & Siddiqui Families'
      ? DEFAULT_WEDDING_CONFIG.closingFamilySignoff
      : parsed.closingFamilySignoff;

  return {
    ...DEFAULT_WEDDING_CONFIG,
    ...parsed,
    groomName: resolvedGroomName,
    brideName: resolvedBrideName,
    closingFamilySignoff: resolvedClosingFamilySignoff,
    heroImageUrl: resolvedHeroImageUrl,
    audioStartSeconds:
      typeof parsed.audioStartSeconds === 'number' && !Number.isNaN(parsed.audioStartSeconds)
        ? Math.max(0, parsed.audioStartSeconds)
        : DEFAULT_WEDDING_CONFIG.audioStartSeconds,
    rsvpEnabled:
      typeof parsed.rsvpEnabled === 'boolean'
        ? parsed.rsvpEnabled
        : DEFAULT_WEDDING_CONFIG.rsvpEnabled,
    remoteConfigUrl: resolvedRemoteUrl,
    boldFields: parsed.boldFields ?? DEFAULT_WEDDING_CONFIG.boldFields ?? {},
    events:
      Array.isArray(parsed.events) && parsed.events.length > 0
        ? parsed.events
        : DEFAULT_WEDDING_CONFIG.events,
    moments:
      Array.isArray(parsed.moments) && parsed.moments.length > 0
        ? parsed.moments
        : DEFAULT_WEDDING_CONFIG.moments,
  };
}

export function loadWeddingConfig(): WeddingConfig {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.CONFIG);
    if (!raw) return DEFAULT_WEDDING_CONFIG;
    const parsed = JSON.parse(raw) as Partial<WeddingConfig>;
    return mergeWeddingConfig(parsed);
  } catch {
    return DEFAULT_WEDDING_CONFIG;
  }
}

export async function fetchRemoteWeddingConfig(remoteUrl: string): Promise<WeddingConfig> {
  const trimmed = remoteUrl.trim();
  if (!trimmed) {
    throw new Error('Remote Config JSON URL is empty.');
  }

  const separator = trimmed.includes('?') ? '&' : '?';
  const cacheBustedUrl = `${trimmed}${separator}t=${Date.now()}`;

  const response = await fetch(cacheBustedUrl, {
    method: 'GET',
    cache: 'no-store',
  });

  if (!response.ok) {
    throw new Error(`HTTP ${response.status} while fetching remote config.`);
  }

  const text = await response.text();
  if (!text.trim()) {
    throw new Error('Remote config response was empty.');
  }

  const parsed = JSON.parse(text) as Partial<WeddingConfig>;
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new Error('Remote config must be a JSON object.');
  }

  if (!parsed.groomName && !parsed.brideName && !Array.isArray(parsed.events)) {
    throw new Error('Remote JSON is missing expected wedding fields.');
  }

  return mergeWeddingConfig(parsed, trimmed);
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

export function getCoupleInitials(
  groomName: string,
  brideName: string
): { groomInitial: string; brideInitial: string } {
  const groomInitial = groomName.trim().charAt(0).toUpperCase() || 'S';
  const brideInitial = brideName.trim().charAt(0).toUpperCase() || 'M';
  return { groomInitial, brideInitial };
}

export function getCoupleMonogram(groomName: string, brideName: string): string {
  const { groomInitial, brideInitial } = getCoupleInitials(groomName, brideName);
  return `${groomInitial} & ${brideInitial}`;
}
