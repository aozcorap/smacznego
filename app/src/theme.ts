// Gestaltung: Himbeerrot als Leitfarbe (Liebe), Basilikumgrün und Safrangelb als Begleiter,
// Auberginen-Ton für Text. Überschriften in Bricolage Grotesque, Fließtext in Figtree.
export const colors = {
  bg: '#FFF7F4',
  card: '#FFFFFF',
  ink: '#2A1A2E',
  muted: '#7C6E80',
  line: '#F1E2E2',
  primary: '#E5384F',
  primaryDark: '#C42A40',
  primarySoft: '#FFE7EB',
  basil: '#2F9E6B',
  saffron: '#FFB321',
  danger: '#C42A40',
};

export const fonts = {
  display: "'Bricolage Grotesque', system-ui, -apple-system, sans-serif",
  body: "'Figtree', system-ui, -apple-system, sans-serif",
};

export const gradient = 'linear-gradient(135deg, #E5384F 0%, #FF6B4A 55%, #FFA630 100%)';

export const radius = { sm: 10, md: 14, lg: 20, xl: 28, pill: 999 };

export const shadow = { boxShadow: '0 6px 24px rgba(42,26,46,0.08)' } as const;
export const shadowSm = { boxShadow: '0 2px 10px rgba(42,26,46,0.10)' } as const;

export const inputBase = {
  fontFamily: fonts.body,
  fontSize: 16,
  color: colors.ink,
} as const;
