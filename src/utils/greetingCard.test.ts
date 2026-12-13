import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildShareableCardUrl,
  decodeCardFromQuery,
  DEFAULT_CARD_CONFIG,
  encodeCardToQuery,
  generateCodeArtText,
  generateHolidayCodeLines,
  type HolidayCardConfig,
} from './greetingCard.ts';

test('generateCodeArtText builds ASCII code-art Christmas tree and includes recipient, sender, and message', () => {
  const card: HolidayCardConfig = {
    recipient: 'Ada Lovelace',
    sender: 'Grace',
    occasion: 'christmas',
    language: 'python',
    theme: 'emerald-terminal',
    message: 'May your algorithms converge in O(1)!',
  };

  const text = generateCodeArtText(card);
  assert.ok(text.includes('★'), 'includes star topper');
  assert.ok(text.includes('(return 0;)'), 'includes code trunk');
  assert.ok(text.includes('Ada Lovelace'), 'includes recipient');
  assert.ok(text.includes('Grace'), 'includes sender');
  assert.ok(text.includes('def send_holiday_wish'), 'uses selected Python template');
  assert.ok(text.includes('May your algorithms converge in O(1)!'), 'includes custom wish');
});

test('generateHolidayCodeLines supports all four programming languages', () => {
  const ts = generateHolidayCodeLines({ ...DEFAULT_CARD_CONFIG, language: 'typescript' }).join('\n');
  const py = generateHolidayCodeLines({ ...DEFAULT_CARD_CONFIG, language: 'python' }).join('\n');
  const rs = generateHolidayCodeLines({ ...DEFAULT_CARD_CONFIG, language: 'rust' }).join('\n');
  const cpp = generateHolidayCodeLines({ ...DEFAULT_CARD_CONFIG, language: 'cpp' }).join('\n');

  assert.ok(ts.includes('export default holidayCard;'));
  assert.ok(py.includes('def send_holiday_wish'));
  assert.ok(rs.includes('println!'));
  assert.ok(cpp.includes('#include <iostream>'));
});

test('encodeCardToQuery and decodeCardFromQuery round-trip unicode names and reject corrupted tokens', () => {
  const original: HolidayCardConfig = {
    recipient: 'José & 林',
    sender: 'Team ★',
    occasion: 'new-year',
    language: 'rust',
    theme: 'gold-starlight',
    message: 'Zero downtime in 2027!',
  };

  const token = encodeCardToQuery(original);
  assert.ok(/^[A-Za-z0-9_-]+$/.test(token), 'token is strictly URL-safe base64');

  const decoded = decodeCardFromQuery(token);
  assert.deepEqual(decoded, original);

  const shareUrl = buildShareableCardUrl('https://example.com/', original);
  const parsedParam = new URL(shareUrl).searchParams.get('card');
  assert.deepEqual(decodeCardFromQuery(parsedParam), original);

  assert.equal(decodeCardFromQuery('not-valid-json-token!!!'), null);
  assert.equal(decodeCardFromQuery(''), null);
});
