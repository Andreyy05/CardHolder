import { describe, expect, it } from 'vitest';
import type { Card } from '../db';
import {
  BACKUP_REMINDER_DAYS,
  evaluateBackupStatus,
  parseBackupJson,
  serializeBackup,
} from './backup';

const SAMPLE_CARDS: Card[] = [
  {
    id: 'card-1',
    name: 'Lidl Plus',
    number: '4006381333931',
    format: 'ean13',
    color: '#1d4ed8',
    notes: 'Rodinný účet',
    usageCount: 12,
    createdAt: 1700000000000,
    lastUsedAt: 1700001000000,
    favorite: true,
  },
  {
    id: 'card-2',
    name: 'IKEA Family',
    number: 'IKEA-998877',
    format: 'qrcode',
    color: '#d97706',
    createdAt: 1700002000000,
    lastUsedAt: 1700002000000,
    favorite: false,
  },
];

describe('backup serialize & parse round-trip', () => {
  it('exports and re-imports valid cards losslessly', () => {
    const json = serializeBackup(SAMPLE_CARDS, new Date('2026-12-23T12:00:00.000Z'));
    const parsed = parseBackupJson(json);

    expect(parsed.ok).toBe(true);
    if (parsed.ok) {
      expect(parsed.cards).toHaveLength(2);
      expect(parsed.cards[0]).toEqual(SAMPLE_CARDS[0]);
      expect(parsed.cards[1]).toEqual(SAMPLE_CARDS[1]);
      expect(parsed.exportedAt).toBe('2026-12-23T12:00:00.000Z');
      expect(parsed.skippedCount).toBe(0);
    }
  });

  it('handles malformed JSON and invalid structures gracefully', () => {
    expect(parseBackupJson('{ broken json')).toEqual({
      ok: false,
      errorCode: 'invalid_json',
    });
    expect(parseBackupJson('{"foo":"bar"}')).toEqual({
      ok: false,
      errorCode: 'invalid_structure',
    });
    expect(parseBackupJson('{"cards":[{"name":"","number":"123","format":"ean13"}]}')).toEqual({
      ok: false,
      errorCode: 'no_valid_cards',
    });
  });

  it('skips invalid entries while importing valid ones and applies safe defaults', () => {
    const raw = JSON.stringify({
      cards: [
        {
          name: 'Albert',
          number: '96385074',
          format: 'ean8',
          color: 'not-a-hex',
          tags: ['Potraviny', 'Potraviny', ''],
        },
        {
          name: 'Kavárna razítka',
          number: '',
          format: 'none',
          color: '#7c3aed',
          frontImageDataUrl: 'data:image/jpeg;base64,/9j/4AAQ',
        },
        { name: 'Bad Format', number: '123', format: 'unknown_format' },
      ],
    });
    const parsed = parseBackupJson(raw);
    expect(parsed.ok).toBe(true);
    if (parsed.ok) {
      expect(parsed.cards).toHaveLength(2);
      expect(parsed.skippedCount).toBe(1);
      expect(parsed.cards[0].color).toBe('#1d4ed8');
      expect(parsed.cards[0].tags).toEqual(['Potraviny']);
      expect(parsed.cards[0].favorite).toBe(false);
      expect(parsed.cards[1].format).toBe('none');
      expect(parsed.cards[1].frontImage).toBeInstanceOf(Blob);
    }
  });
});

describe('evaluateBackupStatus', () => {
  const DAY_MS = 24 * 60 * 60 * 1000;
  const now = 1798000000000;

  it('returns ok on fresh empty wallet', () => {
    expect(evaluateBackupStatus(0, null, false, now)).toEqual({
      kind: 'ok',
      daysSinceBackup: null,
    });
  });

  it('prompts quick restore when DB is empty but a backup existed before', () => {
    expect(evaluateBackupStatus(0, now - 5 * DAY_MS, true, now)).toEqual({
      kind: 'restore_prompt',
      daysSinceBackup: null,
    });
    expect(evaluateBackupStatus(0, null, true, now)).toEqual({
      kind: 'restore_prompt',
      daysSinceBackup: null,
    });
  });

  it('reminds to back up when cards exist and no backup has ever been made', () => {
    expect(evaluateBackupStatus(3, null, false, now)).toEqual({
      kind: 'never_backed_up',
      daysSinceBackup: null,
    });
  });

  it('returns ok when backup is fresher than 30 days and overdue at 30+ days', () => {
    expect(evaluateBackupStatus(3, now - 10 * DAY_MS, true, now)).toEqual({
      kind: 'ok',
      daysSinceBackup: 10,
    });
    expect(evaluateBackupStatus(3, now - BACKUP_REMINDER_DAYS * DAY_MS, true, now)).toEqual({
      kind: 'overdue',
      daysSinceBackup: BACKUP_REMINDER_DAYS,
    });
  });
});
