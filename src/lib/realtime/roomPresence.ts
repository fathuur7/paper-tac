import type { Player } from "@/types/game";
import type { RoomPresencePeer, RoomPresenceSummary, RoomRole } from "@/types/realtime";

function isPlayer(value: unknown): value is Player {
  return value === "X" || value === "O";
}

export function extractPresencePeers(
  presenceState: Readonly<Record<string, readonly unknown[]>>,
): RoomPresencePeer[] {
  const peers: RoomPresencePeer[] = [];
  for (const entries of Object.values(presenceState)) {
    for (const raw of entries) {
      if (!raw || typeof raw !== "object") continue;
      const entry = raw as Record<string, unknown>;
      if (typeof entry.clientId !== "string" || !entry.clientId) continue;
      if (typeof entry.joinedAt !== "number" || !Number.isFinite(entry.joinedAt)) continue;
      peers.push({
        clientId: entry.clientId,
        joinedAt: entry.joinedAt,
        preferredRole: isPlayer(entry.preferredRole) ? entry.preferredRole : undefined,
      });
    }
  }
  return peers;
}

export function resolveRoomPresence(
  peers: readonly RoomPresencePeer[],
  localClientId: string,
): RoomPresenceSummary {
  const deduped = new Map<string, RoomPresencePeer>();
  for (const peer of peers) {
    const existing = deduped.get(peer.clientId);
    if (!existing) {
      deduped.set(peer.clientId, peer);
    } else {
      deduped.set(peer.clientId, {
        clientId: peer.clientId,
        joinedAt: Math.min(existing.joinedAt, peer.joinedAt),
        preferredRole: peer.preferredRole ?? existing.preferredRole,
      });
    }
  }

  const sorted = [...deduped.values()].sort(
    (a, b) => a.joinedAt - b.joinedAt || a.clientId.localeCompare(b.clientId),
  );
  const playerX =
    sorted.find((peer) => peer.preferredRole === "X") ??
    sorted.find((peer) => peer.preferredRole !== "O") ??
    null;
  const remaining = sorted.filter((peer) => peer.clientId !== playerX?.clientId);
  const playerO =
    remaining.find((peer) => peer.preferredRole === "O") ?? remaining[0] ?? null;

  const playerXId = playerX?.clientId ?? null;
  const playerOId = playerO?.clientId ?? null;
  const role: RoomRole =
    localClientId === playerXId ? "X" : localClientId === playerOId ? "O" : "spectator";
  const seatedCount = (playerXId ? 1 : 0) + (playerOId ? 1 : 0);

  return {
    role,
    playerXId,
    playerOId,
    peerCount: sorted.length,
    spectatorCount: Math.max(0, sorted.length - seatedCount),
    opponentConnected:
      role === "X"
        ? playerOId !== null
        : role === "O"
          ? playerXId !== null
          : playerXId !== null && playerOId !== null,
  };
}
