import type { GameState, Player, ScoreBoard } from "@/types/game";

export type RoomRole = "X" | "O" | "spectator";

export type ConnectionStatus =
  | "idle"
  | "connecting"
  | "connected"
  | "reconnecting"
  | "error"
  | "unconfigured";

export interface OnlineRoomSnapshot {
  readonly roomCode: string;
  readonly revision: number;
  readonly game: GameState;
  readonly scores: ScoreBoard;
  readonly updatedAt: number;
}

export interface RoomPresencePeer {
  readonly clientId: string;
  readonly joinedAt: number;
  readonly preferredRole?: Player;
}

export interface RoomPresenceSummary {
  readonly role: RoomRole;
  readonly playerXId: string | null;
  readonly playerOId: string | null;
  readonly peerCount: number;
  readonly spectatorCount: number;
  readonly opponentConnected: boolean;
}

export type RoomBroadcastEvent =
  | {
      readonly type: "move";
      readonly senderId: string;
      readonly revision: number;
      readonly index: number;
      readonly player: Player;
    }
  | {
      readonly type: "new_game";
      readonly senderId: string;
      readonly revision: number;
      readonly startingPlayer: Player;
      readonly actor?: RoomRole;
    }
  | {
      readonly type: "reset_scores";
      readonly senderId: string;
      readonly revision: number;
      readonly actor?: RoomRole;
    }
  | {
      readonly type: "sync_request";
      readonly senderId: string;
    }
  | {
      readonly type: "state_sync";
      readonly senderId: string;
      readonly snapshot: OnlineRoomSnapshot;
    };

export interface OnlineRoomState {
  readonly status: ConnectionStatus;
  readonly roomCode: string | null;
  readonly role: RoomRole | null;
  readonly clientId: string;
  readonly snapshot: OnlineRoomSnapshot | null;
  readonly peerCount: number;
  readonly spectatorCount: number;
  readonly opponentConnected: boolean;
  readonly errorMessage: string | null;
}

export interface UseOnlineRoomReturn {
  readonly state: OnlineRoomState;
  readonly isConfigured: boolean;
  readonly isSpectator: boolean;
  readonly isMyTurn: boolean;
  readonly canPlay: boolean;
  readonly canControlRoom: boolean;
  readonly createRoom: () => string | null;
  readonly joinRoom: (code: string) => string | null;
  readonly leaveRoom: () => void;
  readonly playOnlineCell: (index: number) => boolean;
  readonly startOnlineNewGame: () => boolean;
  readonly resetOnlineScores: () => boolean;
}
