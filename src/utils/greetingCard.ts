export type CardOccasion = 'christmas' | 'new-year' | 'both';
export type CardLanguage = 'typescript' | 'python' | 'rust' | 'cpp';
export type CardThemeId = 'midnight-neon' | 'emerald-terminal' | 'gold-starlight';

export interface HolidayCardConfig {
  recipient: string;
  sender: string;
  occasion: CardOccasion;
  language: CardLanguage;
  theme: CardThemeId;
  message: string;
}

export interface CardThemePalette {
  id: CardThemeId;
  label: string;
  bgStart: string;
  bgEnd: string;
  border: string;
  accent: string;
  accentSecondary: string;
  garland: string;
  star: string;
  codeKeyword: string;
  codeString: string;
  codeComment: string;
}

export const CARD_THEMES: CardThemePalette[] = [
  {
    id: 'midnight-neon',
    label: 'Midnight Neon',
    bgStart: '#04060A',
    bgEnd: '#091018',
    border: 'rgba(255, 255, 255, 0.14)',
    accent: '#4BFF4E',
    accentSecondary: '#FFE945',
    garland: '#44B8A8',
    star: '#FFF066',
    codeKeyword: '#FF5B6E',
    codeString: '#FFE945',
    codeComment: '#6F8796',
  },
  {
    id: 'emerald-terminal',
    label: 'Emerald Terminal',
    bgStart: '#030A07',
    bgEnd: '#071B13',
    border: 'rgba(75, 255, 130, 0.22)',
    accent: '#34D399',
    accentSecondary: '#A7F3D0',
    garland: '#2DD4BF',
    star: '#FDE047',
    codeKeyword: '#38BDF8',
    codeString: '#6EE7B7',
    codeComment: '#5E8A78',
  },
  {
    id: 'gold-starlight',
    label: 'Gold Starlight',
    bgStart: '#0A0804',
    bgEnd: '#191207',
    border: 'rgba(255, 214, 102, 0.24)',
    accent: '#FBBF24',
    accentSecondary: '#F87171',
    garland: '#5EEAD4',
    star: '#FEF08A',
    codeKeyword: '#FB7185',
    codeString: '#FDE68A',
    codeComment: '#9A8767',
  },
];

export const CARD_LANGUAGES: { id: CardLanguage; label: string; ext: string }[] = [
  { id: 'typescript', label: 'TypeScript', ext: 'holiday.ts' },
  { id: 'python', label: 'Python', ext: 'holiday.py' },
  { id: 'rust', label: 'Rust', ext: 'holiday.rs' },
  { id: 'cpp', label: 'C++', ext: 'holiday.cpp' },
];

export const CARD_OCCASIONS: { id: CardOccasion; label: string; headline: string }[] = [
  { id: 'christmas', label: 'Merry Christmas', headline: 'Merry Christmas!' },
  { id: 'new-year', label: 'Happy New Year', headline: 'Happy New Year 2027!' },
  { id: 'both', label: 'Christmas & New Year', headline: 'Merry Christmas & Happy 2027!' },
];

export const MESSAGE_PRESETS: string[] = [
  'May your builds stay green and your bugs stay zero!',
  'Wishing you O(1) joy and zero merge conflicts.',
  'May every deploy be smooth and every coffee stay warm.',
  'Shipping peace, joy, and clean code into the new year!',
];

export const DEFAULT_CARD_CONFIG: HolidayCardConfig = {
  recipient: 'World',
  sender: 'Santa.dev',
  occasion: 'both',
  language: 'typescript',
  theme: 'midnight-neon',
  message: MESSAGE_PRESETS[0],
};

export function getCardTheme(id: CardThemeId): CardThemePalette {
  return CARD_THEMES.find((t) => t.id === id) ?? CARD_THEMES[0];
}

export function getOccasionHeadline(occasion: CardOccasion): string {
  return CARD_OCCASIONS.find((o) => o.id === occasion)?.headline ?? CARD_OCCASIONS[2].headline;
}

function sanitizeInline(text: string, fallback: string, maxLen: number): string {
  const cleaned = text.replace(/[\r\n]+/g, ' ').trim();
  if (!cleaned) return fallback;
  return cleaned.slice(0, maxLen);
}

function escapeQuoted(text: string): string {
  return text.replace(/\\/g, '\\\\').replace(/"/g, '\\"');
}

/**
 * Generates language-accurate holiday code lines for both visual card rendering
 * and plain-text clipboard sharing.
 */
export function generateHolidayCodeLines(config: HolidayCardConfig): string[] {
  const to = escapeQuoted(sanitizeInline(config.recipient, 'World', 40));
  const from = escapeQuoted(sanitizeInline(config.sender, 'Santa.dev', 40));
  const msg = escapeQuoted(sanitizeInline(config.message, MESSAGE_PRESETS[0], 140));
  const headline = escapeQuoted(getOccasionHeadline(config.occasion));

  if (config.language === 'python') {
    return [
      `# ${headline}`,
      `def send_holiday_wish(to: str = "${to}") -> dict:`,
      `    return {`,
      `        "greeting": "${headline}",`,
      `        "message": "${msg}",`,
      `        "bugs": 0,`,
      `        "from": "${from}",`,
      `    }`,
      ``,
      `print(send_holiday_wish("${to}"))`,
    ];
  }

  if (config.language === 'rust') {
    return [
      `// ${headline}`,
      `fn main() {`,
      `    let to = "${to}";`,
      `    let from = "${from}";`,
      `    let wish = "${msg}";`,
      `    println!("{} -> {}: {}", from, to, wish);`,
      `}`,
    ];
  }

  if (config.language === 'cpp') {
    return [
      `// ${headline}`,
      `#include <iostream>`,
      `int main() {`,
      `    const char* to = "${to}";`,
      `    const char* from = "${from}";`,
      `    std::cout << "${headline} " << to << "\\n"`,
      `              << "${msg} — " << from << "\\n";`,
      `    return 0;`,
      `}`,
    ];
  }

  // TypeScript default
  return [
    `// ${headline}`,
    `const holidayCard = {`,
    `  to: "${to}",`,
    `  greeting: "${headline}",`,
    `  wish: "${msg}",`,
    `  joy: Infinity,`,
    `  bugs: 0,`,
    `  from: "${from}",`,
    `} as const;`,
    ``,
    `export default holidayCard;`,
  ];
}

/**
 * Generates a copy-paste-ready monospace ASCII/Unicode code-art Christmas tree
 * combined with the personalized holiday code block.
 */
export function generateCodeArtText(config: HolidayCardConfig): string {
  const to = sanitizeInline(config.recipient, 'World', 40);
  const from = sanitizeInline(config.sender, 'Santa.dev', 40);
  const headline = getOccasionHeadline(config.occasion);
  const codeLines = generateHolidayCodeLines(config);

  const treeArt = [
    '                 ★',
    '               /fn()\\',
    '             /{ x = 0 }\\',
    '           /if (joy > 0)\\',
    '         /O(1)  =>  return\\',
    '       /for (i=0; i<25; i++)\\',
    '     /async { try {} catch } 01\\',
    '   /SELECT * FROM holiday_cheer;\\',
    '  /printf("Hello, Holiday World!");\\',
    '              ( 01 )',
    '            (return 0;)',
  ];

  const border = '═'.repeat(48);
  return [
    `╔${border}╗`,
    `  ${headline}`,
    `  To: ${to}  |  From: ${from}`,
    `╚${border}╝`,
    '',
    ...treeArt,
    '',
    ...codeLines,
  ].join('\n');
}

function bytesToBase64Url(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  const base64 =
    typeof btoa === 'function'
      ? btoa(binary)
      : Buffer.from(bytes).toString('base64');
  return base64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function base64UrlToBytes(input: string): Uint8Array {
  const normalized = input.replace(/-/g, '+').replace(/_/g, '/');
  const padded = normalized + '='.repeat((4 - (normalized.length % 4)) % 4);
  if (typeof atob === 'function') {
    const binary = atob(padded);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return bytes;
  }
  return new Uint8Array(Buffer.from(padded, 'base64'));
}

/**
 * Encodes a HolidayCardConfig into a compact, URL-safe query token for ?card=...
 */
export function encodeCardToQuery(config: HolidayCardConfig): string {
  const compact = {
    r: sanitizeInline(config.recipient, 'World', 40),
    s: sanitizeInline(config.sender, 'Santa.dev', 40),
    o: config.occasion,
    l: config.language,
    t: config.theme,
    m: sanitizeInline(config.message, MESSAGE_PRESETS[0], 140),
  };
  const json = JSON.stringify(compact);
  const bytes = new TextEncoder().encode(json);
  return bytesToBase64Url(bytes);
}

/**
 * Decodes a ?card=... token back into a validated HolidayCardConfig, or returns null if invalid.
 */
export function decodeCardFromQuery(token: string | null | undefined): HolidayCardConfig | null {
  if (!token || token.trim() === '') return null;
  try {
    const bytes = base64UrlToBytes(token.trim());
    const json = new TextDecoder().decode(bytes);
    const parsed = JSON.parse(json) as Partial<{
      r: string;
      s: string;
      o: string;
      l: string;
      t: string;
      m: string;
    }>;

    const validOccasions: CardOccasion[] = ['christmas', 'new-year', 'both'];
    const validLanguages: CardLanguage[] = ['typescript', 'python', 'rust', 'cpp'];
    const validThemes: CardThemeId[] = ['midnight-neon', 'emerald-terminal', 'gold-starlight'];

    const occasion = validOccasions.includes(parsed.o as CardOccasion)
      ? (parsed.o as CardOccasion)
      : DEFAULT_CARD_CONFIG.occasion;
    const language = validLanguages.includes(parsed.l as CardLanguage)
      ? (parsed.l as CardLanguage)
      : DEFAULT_CARD_CONFIG.language;
    const theme = validThemes.includes(parsed.t as CardThemeId)
      ? (parsed.t as CardThemeId)
      : DEFAULT_CARD_CONFIG.theme;

    return {
      recipient: sanitizeInline(typeof parsed.r === 'string' ? parsed.r : '', DEFAULT_CARD_CONFIG.recipient, 40),
      sender: sanitizeInline(typeof parsed.s === 'string' ? parsed.s : '', DEFAULT_CARD_CONFIG.sender, 40),
      occasion,
      language,
      theme,
      message: sanitizeInline(typeof parsed.m === 'string' ? parsed.m : '', DEFAULT_CARD_CONFIG.message, 140),
    };
  } catch {
    return null;
  }
}

export function buildShareableCardUrl(originAndPath: string, config: HolidayCardConfig): string {
  const url = new URL(originAndPath);
  url.searchParams.set('card', encodeCardToQuery(config));
  return url.toString();
}
