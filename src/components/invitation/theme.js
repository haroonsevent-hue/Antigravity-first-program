/**
 * Invitation Theme & Event Configuration
 * ───────────────────────────────────────
 * Central config for event types, color themes, fonts, default quotes,
 * and default timelines.
 */

export const FONTS_URL =
  'https://fonts.googleapis.com/css2?family=Great+Vibes&family=Playfair+Display:ital,wght@0,400;0,500;0,600;0,700;1,400&family=Cinzel:wght@400;500;600;700&family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;0,600;1,300;1,400&family=Amiri:ital@0;1&family=Noto+Serif+Malayalam:wght@400;700&display=swap';

export const THEMES = {
  'ivory-gold': {
    id: 'ivory-gold',
    name: 'Ivory & Champagne Gold',
    swatch: ['#FFFEF9', '#C5A059', '#3C3527'],
    isDark: false,
    vars: {
      '--inv-bg': '#FFFEF9',
      '--inv-bg-alt': '#F7F2E7',
      '--inv-card-bg': '#FFFFFF',
      '--inv-gold': '#C5A059',
      '--inv-gold-light': '#E5CA8E',
      '--inv-gold-dark': '#8A6B2F',
      '--inv-gold-glow': 'rgba(197, 160, 89, 0.32)',
      '--inv-text': '#3C3527',
      '--inv-text-light': '#7A6F5D',
      '--inv-text-muted': 'rgba(60, 53, 39, 0.55)',
      '--inv-border': 'rgba(197, 160, 89, 0.35)',
      '--inv-envelope-bg': '#F5EFE0',
      '--inv-envelope-flap': '#EDE5D3',
      '--inv-seal-bg': '#F6F3EC',
      '--inv-particle-1': '#C5A059',
      '--inv-particle-2': '#E8D5A8',
    },
  },
  'midnight-gold': {
    id: 'midnight-gold',
    name: 'Midnight Velvet & Gold',
    swatch: ['#121016', '#D4AF37', '#F7F1E3'],
    isDark: true,
    vars: {
      '--inv-bg': '#0E0D12',
      '--inv-bg-alt': '#17141E',
      '--inv-card-bg': '#191621',
      '--inv-gold': '#D4AF37',
      '--inv-gold-light': '#F3DC8B',
      '--inv-gold-dark': '#9E7D20',
      '--inv-gold-glow': 'rgba(212, 175, 55, 0.35)',
      '--inv-text': '#F6EFE0',
      '--inv-text-light': '#C7BCA8',
      '--inv-text-muted': 'rgba(246, 239, 224, 0.58)',
      '--inv-border': 'rgba(212, 175, 55, 0.32)',
      '--inv-envelope-bg': '#1C1824',
      '--inv-envelope-flap': '#252030',
      '--inv-seal-bg': '#D4AF37',
      '--inv-particle-1': '#D4AF37',
      '--inv-particle-2': '#FFF2B2',
    },
  },
  'emerald-pearl': {
    id: 'emerald-pearl',
    name: 'Royal Emerald & Pearl',
    swatch: ['#0D231C', '#D6B36A', '#F4F1EA'],
    isDark: true,
    vars: {
      '--inv-bg': '#0B1D17',
      '--inv-bg-alt': '#112921',
      '--inv-card-bg': '#132E25',
      '--inv-gold': '#D6B36A',
      '--inv-gold-light': '#F0D89C',
      '--inv-gold-dark': '#9B7C3B',
      '--inv-gold-glow': 'rgba(214, 179, 106, 0.32)',
      '--inv-text': '#F5F2EA',
      '--inv-text-light': '#C3CEC7',
      '--inv-text-muted': 'rgba(245, 242, 234, 0.58)',
      '--inv-border': 'rgba(214, 179, 106, 0.35)',
      '--inv-envelope-bg': '#132C24',
      '--inv-envelope-flap': '#19382E',
      '--inv-seal-bg': '#D6B36A',
      '--inv-particle-1': '#D6B36A',
      '--inv-particle-2': '#74C69D',
    },
  },
  'rose-blush': {
    id: 'rose-blush',
    name: 'Rose Gold & Blush',
    swatch: ['#FFF8F7', '#C97B84', '#4A2C30'],
    isDark: false,
    vars: {
      '--inv-bg': '#FFF9F8',
      '--inv-bg-alt': '#FDF0EE',
      '--inv-card-bg': '#FFFFFF',
      '--inv-gold': '#C67B83',
      '--inv-gold-light': '#E9B2B8',
      '--inv-gold-dark': '#965159',
      '--inv-gold-glow': 'rgba(198, 123, 131, 0.3)',
      '--inv-text': '#42282B',
      '--inv-text-light': '#856267',
      '--inv-text-muted': 'rgba(66, 40, 43, 0.55)',
      '--inv-border': 'rgba(198, 123, 131, 0.35)',
      '--inv-envelope-bg': '#FAECE9',
      '--inv-envelope-flap': '#F4DFDB',
      '--inv-seal-bg': '#E2A3AA',
      '--inv-particle-1': '#C67B83',
      '--inv-particle-2': '#F2C6CB',
    },
  },
  'festive-party': {
    id: 'festive-party',
    name: 'Festive Celebration',
    swatch: ['#15132B', '#FF9F43', '#FFEAA7'],
    isDark: true,
    vars: {
      '--inv-bg': '#121024',
      '--inv-bg-alt': '#1B1836',
      '--inv-card-bg': '#1F1B3D',
      '--inv-gold': '#FFB142',
      '--inv-gold-light': '#FFE082',
      '--inv-gold-dark': '#CC7A1A',
      '--inv-gold-glow': 'rgba(255, 177, 66, 0.35)',
      '--inv-text': '#FFF9F0',
      '--inv-text-light': '#C7C1E3',
      '--inv-text-muted': 'rgba(255, 249, 240, 0.58)',
      '--inv-border': 'rgba(255, 177, 66, 0.35)',
      '--inv-envelope-bg': '#1E1A3B',
      '--inv-envelope-flap': '#28234D',
      '--inv-seal-bg': '#FFB142',
      '--inv-particle-1': '#FFB142',
      '--inv-particle-2': '#FF6B9D',
    },
  },
};

export const THEME_DEFAULT = {
  ...THEMES['ivory-gold'],
  fontsUrl: FONTS_URL,
};

export const EVENT_TYPES = [
  {
    value: 'wedding',
    label: 'Wedding',
    isCouple: true,
    defaultTheme: 'ivory-gold',
    heroKicker: 'Together with their families',
    heroSubtitle: 'Wedding Ceremony',
    heading: 'You are warmly invited to the Wedding ceremony of',
    dearTitle: 'Dear Friends & Family',
    dearBody:
      'Join us for a joyful celebration of love, laughter, blessings, and unforgettable memories as we begin our forever.',
    defaultQuote:
      '"Two souls with but a single thought, two hearts that beat as one."',
    defaultTimeline: [
      { time: '16:30', title: 'Guest Arrival & Welcome', icon: 'arrival' },
      { time: '17:30', title: 'Wedding Ceremony', icon: 'ceremony' },
      { time: '19:00', title: 'Photo Session', icon: 'photo' },
      { time: '20:00', title: 'Grand Dinner', icon: 'dinner' },
    ],
  },
  {
    value: 'nikkah',
    label: 'Nikkah',
    isCouple: true,
    defaultTheme: 'emerald-pearl',
    heroKicker: 'With the blessings of Allah (SWT)',
    heroSubtitle: 'Nikkah Ceremony',
    heading: 'You are cordially invited to the Sacred Nikkah of',
    dearTitle: 'Dear Family & Loved Ones',
    dearBody:
      'Your prayers and presence will add immense barakah and joy as we unite in faith, love, and lifelong companionship.',
    defaultQuote:
      '"And among His signs is that He created for you mates from among yourselves, that you may dwell in tranquility." — Quran 30:21',
    defaultTimeline: [
      { time: '11:00', title: 'Guest Arrival', icon: 'arrival' },
      { time: '11:30', title: 'Nikkah & Khutbah', icon: 'prayer' },
      { time: '12:30', title: 'Dua & Blessings', icon: 'ceremony' },
      { time: '13:30', title: 'Walima Feast', icon: 'dinner' },
    ],
  },
  {
    value: 'engagement',
    label: 'Engagement',
    isCouple: true,
    defaultTheme: 'rose-blush',
    heroKicker: 'A new chapter begins',
    heroSubtitle: 'Engagement Ceremony',
    heading: 'Celebrate with us at the Engagement of',
    dearTitle: 'Dear Friends & Family',
    dearBody:
      'We are thrilled to share this sparkling milestone with the people who mean the world to us.',
    defaultQuote:
      '"Every love story is beautiful, but ours is our favorite."',
    defaultTimeline: [
      { time: '17:00', title: 'Guest Arrival', icon: 'arrival' },
      { time: '18:00', title: 'Ring Exchange', icon: 'ring' },
      { time: '19:00', title: 'Cake & Toast', icon: 'cake' },
      { time: '20:00', title: 'Dinner & Music', icon: 'dinner' },
    ],
  },
  {
    value: 'reception',
    label: 'Reception',
    isCouple: true,
    defaultTheme: 'midnight-gold',
    heroKicker: 'An evening of elegance',
    heroSubtitle: 'Grand Reception',
    heading: 'Join us for the Grand Reception honoring',
    dearTitle: 'Honored Guests',
    dearBody:
      'Raise a glass with us for an unforgettable evening of music, fine dining, and celebration.',
    defaultQuote:
      '"Love is not just looking at each other, it is looking in the same direction."',
    defaultTimeline: [
      { time: '18:30', title: 'Red Carpet Welcome', icon: 'arrival' },
      { time: '19:30', title: 'Grand Couple Entrance', icon: 'entrance' },
      { time: '20:15', title: 'First Dance & Music', icon: 'dance' },
      { time: '21:00', title: 'Gala Dinner', icon: 'dinner' },
    ],
  },
  {
    value: 'birthday',
    label: 'Birthday Party',
    isCouple: false,
    defaultTheme: 'festive-party',
    heroKicker: 'Come celebrate with us',
    heroSubtitle: 'Birthday Bash',
    heading: 'You are invited to the Birthday Celebration of',
    dearTitle: 'Hey Everyone!',
    dearBody:
      'Bring your biggest smiles and party spirit! Join us for music, cake, laughter, and unforgettable birthday memories.',
    defaultQuote:
      '"Count your life by smiles, not tears. Count your age by friends, not years!"',
    defaultTimeline: [
      { time: '17:00', title: 'Doors Open & Welcome', icon: 'arrival' },
      { time: '18:00', title: 'Games & Fun', icon: 'games' },
      { time: '19:00', title: 'Cake Cutting', icon: 'cake' },
      { time: '20:00', title: 'Dinner & DJ Night', icon: 'music' },
    ],
  },
  {
    value: 'anniversary',
    label: 'Anniversary',
    isCouple: true,
    defaultTheme: 'ivory-gold',
    heroKicker: 'Celebrating timeless love',
    heroSubtitle: 'Anniversary Celebration',
    heading: 'Join us in celebrating the Anniversary of',
    dearTitle: 'Dear Friends & Family',
    dearBody:
      'Years of love, laughter, and cherished memories deserve a toast with our favorite people.',
    defaultQuote:
      '"Grow old along with me, the best is yet to be."',
    defaultTimeline: [
      { time: '18:00', title: 'Guest Arrival', icon: 'arrival' },
      { time: '19:00', title: 'Vow Renewal & Toast', icon: 'ring' },
      { time: '19:45', title: 'Anniversary Cake', icon: 'cake' },
      { time: '20:30', title: 'Celebration Dinner', icon: 'dinner' },
    ],
  },
];

export function getEventConfig(eventType) {
  return EVENT_TYPES.find((e) => e.value === eventType) || EVENT_TYPES[0];
}

export function getThemeConfig(themeId, eventType) {
  if (themeId && THEMES[themeId]) return THEMES[themeId];
  const ev = getEventConfig(eventType);
  return THEMES[ev.defaultTheme] || THEMES['ivory-gold'];
}

export const TIMELINE_ICONS = [
  { id: 'arrival', label: 'Guest Arrival' },
  { id: 'entrance', label: 'Grand Entrance' },
  { id: 'ceremony', label: 'Ceremony' },
  { id: 'prayer', label: 'Prayer / Dua' },
  { id: 'ring', label: 'Ring Exchange' },
  { id: 'cake', label: 'Cake Cutting' },
  { id: 'balloons', label: 'Party / Balloons' },
  { id: 'games', label: 'Games & Fun' },
  { id: 'dinner', label: 'Dinner / Feast' },
  { id: 'dance', label: 'First Dance' },
  { id: 'music', label: 'Music / DJ' },
  { id: 'photo', label: 'Photo Session' },
  { id: 'gift', label: 'Gift Opening' },
  { id: 'mehndi', label: 'Mehndi' },
  { id: 'sangeet', label: 'Sangeet' },
  { id: 'sendoff', label: 'Send Off' },
];

export const DEFAULT_QUOTE = EVENT_TYPES[0].defaultQuote;
