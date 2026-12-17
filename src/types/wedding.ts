export type ColorTheme = 'emerald-gold' | 'ivory-rosegold' | 'midnight-gold';

export type EventIconType = 'mehndi' | 'nikah' | 'walima' | 'lantern' | 'rings' | 'calendar';

export interface WeddingEvent {
  id: string;
  title: string;
  date: string;
  time: string;
  venue: string;
  address: string;
  mapUrl: string;
  dressCode: string;
  notes: string;
  icon: EventIconType;
  customImageUrl?: string;
  boldFields?: Record<string, boolean>;
}

export interface GalleryMoment {
  id: string;
  imageUrl: string;
  caption: string;
  subcaption: string;
  boldFields?: Record<string, boolean>;
}

export interface WeddingConfig {
  theme: ColorTheme;
  bismillahArabic: string;
  bismillahTranslation: string;
  coverTagline: string;
  togetherHeader: string;
  groomName: string;
  groomParents: string;
  brideName: string;
  brideParents: string;
  openingDua: string;
  targetDateTime: string;
  mainDateDisplay: string;
  hijriDateDisplay: string;
  mainVenueName: string;
  mainVenueLocation: string;
  mainVenueMapUrl: string;
  heroImageUrl: string;
  audioUrl: string;
  audioStartSeconds: number;
  audioTitle: string;
  events: WeddingEvent[];
  moments: GalleryMoment[];
  closingTitle: string;
  closingBlessing: string;
  closingFamilySignoff: string;
  rsvpEnabled: boolean;
  remoteConfigUrl: string;
  boldFields?: Record<string, boolean>;
}

export interface RsvpSubmission {
  id: string;
  guestName: string;
  phone: string;
  attending: 'accept' | 'decline';
  guestCount: number;
  wishes: string;
  submittedAt: string;
}
