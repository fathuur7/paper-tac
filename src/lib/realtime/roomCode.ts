import {
  CHANNEL_PREFIX,
  ROOM_CODE_ALPHABET,
  ROOM_CODE_LENGTH,
} from "@/constants/realtime";

const ALLOWED_CHARS = new Set(ROOM_CODE_ALPHABET.split(""));

export function normalizeRoomCode(raw: string): string {
  return raw
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "");
}

export function isValidRoomCode(code: string): boolean {
  if (code.length !== ROOM_CODE_LENGTH) return false;
  for (let i = 0; i < code.length; i += 1) {
    if (!ALLOWED_CHARS.has(code[i])) return false;
  }
  return true;
}

export function generateRoomCode(length: number = ROOM_CODE_LENGTH): string {
  const alphabetLen = ROOM_CODE_ALPHABET.length;
  const safeLength = Math.max(1, Math.floor(length));
  const chars: string[] = [];

  if (typeof globalThis.crypto?.getRandomValues === "function") {
    const bytes = new Uint8Array(safeLength);
    globalThis.crypto.getRandomValues(bytes);
    for (let i = 0; i < safeLength; i += 1) {
      chars.push(ROOM_CODE_ALPHABET[bytes[i] % alphabetLen]);
    }
    return chars.join("");
  }

  for (let i = 0; i < safeLength; i += 1) {
    const idx = Math.floor(Math.random() * alphabetLen);
    chars.push(ROOM_CODE_ALPHABET[idx]);
  }
  return chars.join("");
}

export function getRoomChannelName(roomCode: string): string {
  return `${CHANNEL_PREFIX}${normalizeRoomCode(roomCode)}`;
}
