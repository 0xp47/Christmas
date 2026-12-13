export type ChristmasSongId = 'jingle-bells' | 'silent-night' | 'we-wish-you' | 'deck-the-halls';

export type ChristmasInstrumentId = 'ensemble' | 'music-box' | 'bells' | 'strings';

export interface NoteEvent {
  /** Beat offset from start of song (quarter note = 1.0) */
  beat: number;
  /** Pitch name (e.g. 'E5', 'G4') or null for rest */
  note: string;
  /** Duration in beats */
  duration: number;
  /** Velocity 0..1 */
  velocity?: number;
  /** Voice role */
  voice: 'melody' | 'harmony' | 'bass';
}

export interface ChristmasSong {
  id: ChristmasSongId;
  title: string;
  bpm: number;
  beatsPerBar: number;
  totalBeats: number;
  events: NoteEvent[];
}

export interface InstrumentPreset {
  id: ChristmasInstrumentId;
  label: string;
}

export const CHRISTMAS_INSTRUMENTS: readonly InstrumentPreset[] = [
  { id: 'ensemble', label: 'Christmas Ensemble' },
  { id: 'music-box', label: 'Music Box' },
  { id: 'bells', label: 'Church Bells' },
  { id: 'strings', label: 'Warm Strings' },
];

const SEMITONES: Record<string, number> = {
  C: 0,
  'C#': 1,
  Db: 1,
  D: 2,
  'D#': 3,
  Eb: 3,
  E: 4,
  F: 5,
  'F#': 6,
  Gb: 6,
  G: 7,
  'G#': 8,
  Ab: 8,
  A: 9,
  'A#': 10,
  Bb: 10,
  B: 11,
};

/** Converts scientific pitch notation (e.g. "A4", "C#5") to frequency in Hz */
export function noteToFreq(note: string): number {
  const match = /^([A-G][#b]?)(-?\d)$/.exec(note.trim());
  if (!match) {
    throw new Error(`Invalid note pitch: "${note}"`);
  }
  const semi = SEMITONES[match[1]];
  const octave = Number(match[2]);
  const midi = (octave + 1) * 12 + semi;
  return 440 * Math.pow(2, (midi - 69) / 12);
}

/** Helper to turn concise [note, duration] tuples into timed NoteEvents */
function seq(
  tuples: readonly [string | null, number][],
  voice: NoteEvent['voice'],
  velocity = 0.85,
  startBeat = 0
): NoteEvent[] {
  const out: NoteEvent[] = [];
  let beat = startBeat;
  for (const [note, duration] of tuples) {
    if (note !== null) {
      out.push({ beat, note, duration, velocity, voice });
    }
    beat += duration;
  }
  return out;
}

/** Helper to expand chord pads [notes[], duration] into harmony & bass NoteEvents */
function chords(
  bars: readonly [readonly string[], number][],
  velocity = 0.45
): NoteEvent[] {
  const out: NoteEvent[] = [];
  let beat = 0;
  for (const [notes, duration] of bars) {
    notes.forEach((n, idx) => {
      out.push({
        beat,
        note: n,
        duration,
        velocity: idx === 0 ? velocity * 1.05 : velocity * 0.8,
        voice: idx === 0 ? 'bass' : 'harmony',
      });
    });
    beat += duration;
  }
  return out;
}

/** 1. Jingle Bells (Chorus, Key of C Major, 32 beats) */
const JINGLE_BELLS: ChristmasSong = {
  id: 'jingle-bells',
  title: 'Jingle Bells',
  bpm: 132,
  beatsPerBar: 4,
  totalBeats: 32,
  events: [
    ...seq(
      [
        // Bar 1-2: Jin-gle bells, jin-gle bells
        ['E5', 1], ['E5', 1], ['E5', 2],
        ['E5', 1], ['E5', 1], ['E5', 2],
        // Bar 3-4: Jin-gle all the way
        ['E5', 1], ['G5', 1], ['C5', 1.5], ['D5', 0.5],
        ['E5', 3.5], [null, 0.5],
        // Bar 5-6: Oh what fun it is to ride
        ['F5', 1], ['F5', 1], ['F5', 1.5], ['F5', 0.5],
        ['F5', 1], ['E5', 1], ['E5', 1], ['E5', 0.5], ['E5', 0.5],
        // Bar 7-8: In a one-horse open sleigh
        ['E5', 1], ['D5', 1], ['D5', 1], ['E5', 1],
        ['D5', 2], ['G5', 2],
      ],
      'melody',
      0.92
    ),
    ...chords(
      [
        [['C3', 'G3', 'E4'], 4],
        [['C3', 'G3', 'E4'], 4],
        [['C3', 'G3', 'E4'], 4],
        [['C3', 'G3', 'E4'], 4],
        [['F3', 'C4', 'A4'], 4],
        [['C3', 'G3', 'E4'], 4],
        [['D3', 'A3', 'F#4'], 4],
        [['G3', 'B3', 'D4'], 4],
      ],
      0.42
    ),
  ],
};

/** 2. Silent Night (Key of C Major, 6/8 feel = 36 eighth-beats, gentle lullaby) */
const SILENT_NIGHT: ChristmasSong = {
  id: 'silent-night',
  title: 'Silent Night',
  bpm: 84,
  beatsPerBar: 3,
  totalBeats: 36,
  events: [
    ...seq(
      [
        // Silent night, holy night
        ['G4', 1.5], ['A4', 0.5], ['G4', 1],
        ['E4', 3],
        ['G4', 1.5], ['A4', 0.5], ['G4', 1],
        ['E4', 3],
        // All is calm, all is bright
        ['D5', 2], ['D5', 1],
        ['B4', 3],
        ['C5', 2], ['C5', 1],
        ['G4', 3],
        // Round yon virgin, mother and child
        ['A4', 2], ['A4', 1],
        ['C5', 1.5], ['B4', 0.5], ['A4', 1],
        ['G4', 1.5], ['A4', 0.5], ['G4', 1],
        ['E4', 3],
      ],
      'melody',
      0.86
    ),
    ...chords(
      [
        [['C3', 'G3', 'E4'], 6],
        [['C3', 'G3', 'E4'], 6],
        [['G3', 'B3', 'D4'], 6],
        [['C3', 'G3', 'E4'], 6],
        [['F3', 'A3', 'C4'], 6],
        [['C3', 'G3', 'E4'], 6],
      ],
      0.4
    ),
  ],
};

/** 3. We Wish You a Merry Christmas (Key of G Major, 3/4 waltz, 24 beats) */
const WE_WISH_YOU: ChristmasSong = {
  id: 'we-wish-you',
  title: 'We Wish You a Merry Christmas',
  bpm: 138,
  beatsPerBar: 3,
  totalBeats: 24,
  events: [
    ...seq(
      [
        // Pickup + We wish you a Merry Christmas (1)
        ['D4', 1],
        ['G4', 1], ['G4', 0.5], ['A4', 0.5], ['G4', 0.5], ['F#4', 0.5],
        ['E4', 1], ['E4', 1], ['E4', 1],
        // We wish you a Merry Christmas (2)
        ['A4', 1], ['A4', 0.5], ['B4', 0.5], ['A4', 0.5], ['G4', 0.5],
        ['F#4', 1], ['D4', 1], ['D4', 1],
        // We wish you a Merry Christmas (3)
        ['B4', 1], ['B4', 0.5], ['C5', 0.5], ['B4', 0.5], ['A4', 0.5],
        ['G4', 1], ['E4', 1], ['D4', 0.5], ['D4', 0.5],
        // And a Happy New Year!
        ['E4', 1], ['A4', 1], ['F#4', 1],
        ['G4', 2],
      ],
      'melody',
      0.9
    ),
    ...chords(
      [
        [['D3', 'A3', 'D4'], 1],
        [['G3', 'B3', 'D4'], 3],
        [['C3', 'G3', 'E4'], 3],
        [['A3', 'C#4', 'E4'], 3],
        [['D3', 'A3', 'F#4'], 3],
        [['B2', 'F#3', 'D4'], 3],
        [['E3', 'G3', 'B3'], 3],
        [['C3', 'A3', 'D4'], 3],
        [['G3', 'B3', 'D4'], 2],
      ],
      0.42
    ),
  ],
};

/** 4. Deck the Halls (Key of C Major, 4/4, 32 beats) */
const DECK_THE_HALLS: ChristmasSong = {
  id: 'deck-the-halls',
  title: 'Deck the Halls',
  bpm: 136,
  beatsPerBar: 4,
  totalBeats: 32,
  events: [
    ...seq(
      [
        // Deck the halls with boughs of holly
        ['G5', 1.5], ['F5', 0.5], ['E5', 1], ['D5', 1],
        ['C5', 1], ['D5', 1], ['E5', 1], ['C5', 1],
        // Fa la la la la, la la la la
        ['D5', 0.5], ['E5', 0.5], ['F5', 0.5], ['D5', 0.5], ['E5', 1.5], ['D5', 0.5],
        ['C5', 1], ['B4', 1], ['C5', 2],
        // 'Tis the season to be jolly
        ['G5', 1.5], ['F5', 0.5], ['E5', 1], ['D5', 1],
        ['C5', 1], ['D5', 1], ['E5', 1], ['C5', 1],
        // Fa la la la la, la la la la
        ['D5', 0.5], ['E5', 0.5], ['F5', 0.5], ['D5', 0.5], ['E5', 1.5], ['D5', 0.5],
        ['C5', 1], ['B4', 1], ['C5', 2],
      ],
      'melody',
      0.9
    ),
    ...chords(
      [
        [['C3', 'G3', 'E4'], 4],
        [['C3', 'G3', 'E4'], 4],
        [['G3', 'B3', 'D4'], 4],
        [['C3', 'G3', 'E4'], 4],
        [['C3', 'G3', 'E4'], 4],
        [['F3', 'A3', 'C4'], 4],
        [['G3', 'B3', 'D4'], 4],
        [['C3', 'G3', 'E4'], 4],
      ],
      0.42
    ),
  ],
};

export const CHRISTMAS_SONGS: readonly ChristmasSong[] = [
  JINGLE_BELLS,
  WE_WISH_YOU,
  SILENT_NIGHT,
  DECK_THE_HALLS,
];

export function getChristmasSong(id: ChristmasSongId): ChristmasSong {
  return CHRISTMAS_SONGS.find((s) => s.id === id) ?? JINGLE_BELLS;
}
