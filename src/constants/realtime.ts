export const ROOM_CODE_LENGTH = 6;

/**
 * 32-character unambiguous alphabet (omits 0, O, 1, and I).
 * Power-of-two length avoids modulo bias when sampling random bytes.
 */
export const ROOM_CODE_ALPHABET = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";

export const CHANNEL_PREFIX = "paper-tac:room:";

export const ROOM_BROADCAST_EVENT = "room_event";
