import type { Pick, SlotKey } from './types';
import { ALL_SLOTS } from './types';

interface EncodedTeam {
  picks: Pick[];
}

// Encode picks to a base64 URL-safe string
export function encodeTeam(picks: Pick[]): string {
  const obj: EncodedTeam = { picks };
  const json = JSON.stringify(obj);
  // btoa works on ASCII; encode to handle unicode names if any
  const bytes = new TextEncoder().encode(json);
  let binary = '';
  bytes.forEach((b) => (binary += String.fromCharCode(b)));
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

// Decode base64 URL-safe string back to picks
export function decodeTeam(encoded: string): Pick[] | null {
  try {
    const b64 = encoded.replace(/-/g, '+').replace(/_/g, '/');
    const binary = atob(b64);
    const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
    const json = new TextDecoder().decode(bytes);
    const obj = JSON.parse(json) as EncodedTeam;
    if (!Array.isArray(obj.picks)) return null;
    // Validate each pick
    for (const pick of obj.picks) {
      if (typeof pick.playerId !== 'string') return null;
      if (!ALL_SLOTS.includes(pick.slot as SlotKey)) return null;
    }
    return obj.picks;
  } catch {
    return null;
  }
}
