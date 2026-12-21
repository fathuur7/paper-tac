import type { OnlineRoomSnapshot, RoomPresenceCounts } from "@/types/realtime";

/**
 * Extracts unique present user IDs from Supabase Realtime Presence state.
 * Presence is used strictly for online/spectator indicators, never for role assignment.
 */
export function extractPresentUserIds(
  presenceState: Readonly<Record<string, readonly unknown[]>>,
): Set<string> {
  const userIds = new Set<string>();
  for (const [key, entries] of Object.entries(presenceState)) {
    let addedEntry = false;
    for (const raw of entries) {
      if (raw && typeof raw === "object") {
        const candidate = (raw as Record<string, unknown>).userId;
        if (typeof candidate === "string" && candidate.length > 0) {
          userIds.add(candidate);
          addedEntry = true;
        }
      }
    }
    if (!addedEntry && key.length > 0) {
      userIds.add(key);
    }
  }
  return userIds;
}

export function computePresenceCounts(
  presentUserIds: ReadonlySet<string>,
  snapshot: OnlineRoomSnapshot,
  localUserId: string,
): RoomPresenceCounts {
  const hostOnline = presentUserIds.has(snapshot.hostId);
  const guestOnline = snapshot.guestId !== null && presentUserIds.has(snapshot.guestId);

  let spectatorCount = 0;
  for (const id of presentUserIds) {
    if (id !== snapshot.hostId && id !== snapshot.guestId) {
      spectatorCount += 1;
    }
  }

  const opponentOnline =
    localUserId === snapshot.hostId
      ? guestOnline
      : snapshot.guestId !== null && localUserId === snapshot.guestId
        ? hostOnline
        : hostOnline && guestOnline;

  return {
    hostOnline,
    guestOnline,
    opponentOnline,
    peerCount: presentUserIds.size,
    spectatorCount,
  };
}
