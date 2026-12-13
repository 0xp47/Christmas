import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CHRISTMAS_INSTRUMENTS,
  CHRISTMAS_SONGS,
  getChristmasSong,
  noteToFreq,
} from './christmasSongs';

test('noteToFreq converts standard concert pitches accurately', () => {
  assert.ok(Math.abs(noteToFreq('A4') - 440) < 0.001);
  assert.ok(Math.abs(noteToFreq('C4') - 261.6256) < 0.01);
  assert.ok(Math.abs(noteToFreq('C5') - 523.2511) < 0.01);
  assert.ok(Math.abs(noteToFreq('F#4') - 369.9944) < 0.01);
  assert.throws(() => noteToFreq('invalid'));
});

test('all Christmas carols contain valid timed melody, harmony, and bass notes', () => {
  assert.equal(CHRISTMAS_SONGS.length, 4);
  assert.equal(CHRISTMAS_INSTRUMENTS.length, 4);

  for (const song of CHRISTMAS_SONGS) {
    assert.ok(song.bpm >= 70 && song.bpm <= 160);
    assert.ok(song.totalBeats > 0);

    const hasMelody = song.events.some((e) => e.voice === 'melody');
    const hasHarmony = song.events.some((e) => e.voice === 'harmony');
    const hasBass = song.events.some((e) => e.voice === 'bass');
    assert.ok(hasMelody && hasHarmony && hasBass, `Song ${song.id} missing voices`);

    for (const ev of song.events) {
      assert.ok(ev.beat >= 0 && ev.beat < song.totalBeats);
      assert.ok(ev.duration > 0);
      const freq = noteToFreq(ev.note);
      assert.ok(freq > 50 && freq < 4000);
    }
  }

  assert.equal(getChristmasSong('silent-night').title, 'Silent Night');
  assert.equal(getChristmasSong('deck-the-halls').title, 'Deck the Halls');
});
