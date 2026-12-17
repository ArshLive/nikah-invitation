import { WeddingConfig } from '../types/wedding';

// Optional: Paste a public raw JSON URL here so every visitor loads your hosted config by default.
export const DEFAULT_REMOTE_CONFIG_URL = 'https://nikah-invitation-u77t.netlify.app/wedding-config.json';

export const DEFAULT_WEDDING_CONFIG: WeddingConfig = {
  theme: 'emerald-gold',
  bismillahArabic: 'بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيْمِ',
  bismillahTranslation: 'In the Name of Allah, the Most Gracious, the Most Merciful',
  coverTagline: 'Cordially invite you to celebrate the sacred bond of their Nikah',
  togetherHeader: 'Together with their families',
  groomName: 'Shadab Khan',
  groomParents: 'Son of Mr. Tariq Khan & Mrs. Farhana Begum',
  brideName: 'Amina Siddiqui',
  brideParents: 'Daughter of Mr. Imran Siddiqui & Mrs. Ayesha Siddiqui',
  openingDua:
    '“And among His signs is that He created for you mates from among yourselves, that you may dwell in tranquility with them, and He has put love and mercy between your hearts.” — Surah Ar-Rum (30:21)',
  targetDateTime: '2027-03-16T11:30',
  mainDateDisplay: 'Tuesday, 16 March 2027',
  hijriDateDisplay: '7 Shawwal 1448 AH',
  mainVenueName: 'Noor-e-Mahal Heritage Courtyard',
  mainVenueLocation: 'Royal Crescent Road, New Delhi',
  mainVenueMapUrl: 'https://maps.google.com/?q=New+Delhi+Heritage+Courtyard',
  heroImageUrl: '/src/assets/images/hero_couple_portrait.png',
  audioUrl: 'https://youtu.be/h1Fxjmg_KL4?si=P4JbPL-As_A1NWYl',
  audioStartSeconds: 18,
  audioTitle: 'Nikah Background Song',
  rsvpEnabled: true,
 remoteConfigUrl: 'https://nikah-invitation-u77t.netlify.app/wedding-config.json',
  boldFields: {},
  events: [
    {
      id: 'evt-mehndi',
      title: 'Mehndi & Dholki Evening',
      date: 'Monday, 15 March 2027',
      time: '6:30 PM Onwards',
      venue: 'Jasmine Lawn, Noor-e-Mahal',
      address: 'East Garden Pavilion, Royal Crescent Road',
      mapUrl: 'https://maps.google.com/?q=New+Delhi+Jasmine+Garden',
      dressCode: 'Emerald, Sage & Festive Pastels',
      notes: 'An evening of traditional henna artistry, warm kahwa, and joyful family gatherings.',
      icon: 'mehndi',
    },
    {
      id: 'evt-nikah',
      title: 'Nikah Ceremony & Dua-e-Khair',
      date: 'Tuesday, 16 March 2027',
      time: '11:30 AM — Sehra & Nikah',
      venue: 'Marble Arch Pavilion, Noor-e-Mahal',
      address: 'Central Courtyard, Royal Crescent Road',
      mapUrl: 'https://maps.google.com/?q=New+Delhi+Heritage+Courtyard',
      dressCode: 'Ivory, Cream & Soft Gold Traditional',
      notes: 'Followed by traditional Nikah lunch and warm blessings with both families.',
      icon: 'nikah',
    },
    {
      id: 'evt-walima',
      title: 'Dawat-e-Walima Reception',
      date: 'Wednesday, 17 March 2027',
      time: '7:30 PM — Dinner & Reception',
      venue: 'Grand Mughal Ballroom',
      address: '14 Heritage Avenue, Diplomatic Enclave',
      mapUrl: 'https://maps.google.com/?q=New+Delhi+Diplomatic+Enclave',
      dressCode: 'Formal Heritage / Deep Jewel Tones',
      notes: 'Candlelit banquet celebrating the newlyweds with heartfelt duas and hospitality.',
      icon: 'walima',
    },
  ],
  moments: [
    {
      id: 'mom-1',
      imageUrl: '/src/assets/images/hero_nikah_pavilion_1797494248073.jpg',
      caption: 'The Nikah Pavilion',
      subcaption: 'Carved marble arches draped in white jasmine and emerald silk.',
    },
    {
      id: 'mom-2',
      imageUrl: '/src/assets/images/moment_mehndi_hands_1797494247306.jpg',
      caption: 'Artistry of Henna',
      subcaption: 'Intricate bridal mehndi celebrating heritage and joyous beginnings.',
    },
    {
      id: 'mom-3',
      imageUrl: '/src/assets/images/moment_nikah_scroll_1797494250057.jpg',
      caption: 'A Covenant of Grace',
      subcaption: 'The ceremonial scroll, rosewater, and quiet morning light.',
    },
    {
      id: 'mom-4',
      imageUrl: '/src/assets/images/moment_walima_lanterns_1797494250647.jpg',
      caption: 'Walima Under Lanterns',
      subcaption: 'An enchanted twilight courtyard waiting to welcome our loved ones.',
    },
  ],
  closingTitle: 'JazakAllahu Khayran',
  closingBlessing:
    'Your presence, warm wishes, and sincere duas are the greatest gifts we could ask for as we begin this new chapter together. May Allah bless your homes with peace, joy, and barakah.',
  closingFamilySignoff: 'With warmest regards, The Khan & Siddiqui Families',
};

export const STORAGE_KEYS = {
  CONFIG: 'nikah_invite_config_v1',
  RSVPS: 'nikah_invite_rsvps_v1',
  ADMIN_SESSION: 'nikah_invite_admin_auth_v1',
};
