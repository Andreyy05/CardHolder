import type { BarcodeFormat, Card } from '../db';
import { VALID_FORMAT_SET } from './barcode';

export const SHARE_CARD_PREFIX = 'KARTICKY1:';

export interface SharedCardData {
  name: string;
  number: string;
  format: BarcodeFormat;
  color: string;
  notes?: string;
  tags?: string[];
}

interface CompactSharedPayload {
  n: string;
  c: string;
  f: BarcodeFormat;
  col: string;
  nt?: string;
  t?: string[];
}

function utf8ToBase64Url(str: string): string {
  const bytes = new TextEncoder().encode(str);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function base64UrlToUtf8(b64url: string): string {
  const padded = b64url.replace(/-/g, '+').replace(/_/g, '/');
  const padLen = (4 - (padded.length % 4)) % 4;
  const binary = atob(padded + '='.repeat(padLen));
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

/**
 * Encodes a single card into a compact QR-safe string (omits photos so the QR stays crisp and scannable).
 */
export function encodeSharedCard(card: Pick<Card, 'name' | 'number' | 'format' | 'color' | 'notes' | 'tags'>): string {
  const payload: CompactSharedPayload = {
    n: card.name.trim(),
    c: card.number.trim(),
    f: card.format,
    col: card.color,
  };
  if (card.notes?.trim()) payload.nt = card.notes.trim();
  if (card.tags && card.tags.length > 0) payload.t = card.tags;

  return `${SHARE_CARD_PREFIX}${utf8ToBase64Url(JSON.stringify(payload))}`;
}

/**
 * Decodes a Kartičky shared QR payload back into card fields. Returns null if the QR is a normal barcode/URL.
 */
export function decodeSharedCard(raw: string): SharedCardData | null {
  if (!raw.startsWith(SHARE_CARD_PREFIX)) return null;
  try {
    const json = base64UrlToUtf8(raw.slice(SHARE_CARD_PREFIX.length));
    const parsed = JSON.parse(json) as Partial<CompactSharedPayload>;
    if (!parsed || typeof parsed !== 'object') return null;

    const name = typeof parsed.n === 'string' ? parsed.n.trim() : '';
    const number = typeof parsed.c === 'string' ? parsed.c.trim() : '';
    const format =
      typeof parsed.f === 'string' && VALID_FORMAT_SET.has(parsed.f as BarcodeFormat)
        ? (parsed.f as BarcodeFormat)
        : null;

    if (!name || !format) return null;
    if (format !== 'none' && !number) return null;

    const color =
      typeof parsed.col === 'string' && /^#[0-9a-fA-F]{6}$/.test(parsed.col)
        ? parsed.col
        : '#1d4ed8';

    const tags = Array.isArray(parsed.t)
      ? parsed.t.filter((x): x is string => typeof x === 'string' && x.trim().length > 0)
      : undefined;

    return {
      name,
      number,
      format,
      color,
      notes: typeof parsed.nt === 'string' && parsed.nt.trim() ? parsed.nt.trim() : undefined,
      tags: tags && tags.length > 0 ? tags : undefined,
    };
  } catch {
    return null;
  }
}

export function buildShareCardUrl(
  card: Pick<Card, 'name' | 'number' | 'format' | 'color' | 'notes' | 'tags'>,
  baseHref?: string
): string {
  const encoded = encodeSharedCard(card);
  const base =
    baseHref ??
    (typeof window !== 'undefined'
      ? `${window.location.origin}${window.location.pathname}`
      : 'https://karticky.app/');
  const url = new URL(base);
  url.searchParams.set('import', encoded);
  return url.toString();
}

export function extractSharedCardFromSearch(search: string): SharedCardData | null {
  if (!search) return null;
  const params = new URLSearchParams(search.startsWith('?') ? search : `?${search}`);
  const raw = params.get('import');
  if (!raw) return null;
  return decodeSharedCard(raw.trim());
}
