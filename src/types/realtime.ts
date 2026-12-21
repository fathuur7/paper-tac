import type { GameState, MoveRecord, Player, ScoreBoard } from "@/types/game";

export type RoomRole = "X" | "O" | "spectator";

export type ConnectionStatus =
  | "idle"
  | "connecting"
  | "connected"
  | "reconnecting"
  | "error"
  | "unconfigured";

export type RoomCueKind = "placed" | "win" | "draw" | "reset" | "synced" | "ignored";

export interface OnlineRoomRow {
  readonly room_code: string;
  readonly host_id: string;
  readonly guest_id: string | null;
  readonly board: readonly (Player | null)[];
  readonly moves: readonly MoveRecord[];
  readonly current_player: Player;
  readonly starting_player: Player;
  readonly winner: Player | "draw" | null;
  readonly winning_line: readonly number[] | null;
  readonly line_index: number | null;
  readonly score_x: number;
  readonly score_o: number;
  readonly score_draws: number;
  readonly revision: number;
  readonly rematch_votes: readonly string[];
  readonly reset_score_votes: readonly string[];
  readonly created_at?: string;
  readonly updated_at: string;
}

export interface OnlineRoomSnapshot {
  readonly roomCode: string;
  readonly revision: number;
  readonly hostId: string;
  readonly guestId: string | null;
  readonly rematchVotes: readonly string[];
  readonly resetScoreVotes: readonly string[];
  readonly game: GameState;
  readonly scores: ScoreBoard;
  readonly updatedAt: number;
}

export interface RoomPresenceCounts {
  readonly hostOnline: boolean;
  readonly guestOnline: boolean;
  readonly opponentOnline: boolean;
  readonly peerCount: number;
  readonly spectatorCount: number;
}

export interface RoomVoteFlags {
  readonly opponentSeated: boolean;
  readonly myRematchRequested: boolean;
  readonly opponentRematchRequested: boolean;
  readonly myScoreResetRequested: boolean;
  readonly opponentScoreResetRequested: boolean;
}

export interface OnlineRoomState {
  readonly status: ConnectionStatus;
  readonly roomCode: string | null;
  readonly role: RoomRole | null;
  readonly userId: string;
  readonly hostId: string | null;
  readonly guestId: string | null;
  readonly snapshot: OnlineRoomSnapshot | null;
  readonly peerCount: number;
  readonly spectatorCount: number;
  readonly opponentSeated: boolean;
  readonly opponentConnected: boolean;
  readonly myRematchRequested: boolean;
  readonly opponentRematchRequested: boolean;
  readonly myScoreResetRequested: boolean;
  readonly opponentScoreResetRequested: boolean;
  readonly isPendingAction: boolean;
  readonly errorMessage: string | null;
}

export interface UseOnlineRoomReturn {
  readonly state: OnlineRoomState;
  readonly isConfigured: boolean;
  readonly isSpectator: boolean;
  readonly isMyTurn: boolean;
  readonly canPlay: boolean;
  readonly canControlRoom: boolean;
  readonly opponentSeated: boolean;
  readonly opponentConnected: boolean;
  readonly myRematchRequested: boolean;
  readonly opponentRematchRequested: boolean;
  readonly myScoreResetRequested: boolean;
  readonly opponentScoreResetRequested: boolean;
  readonly createRoom: () => Promise<string | null>;
  readonly joinRoom: (code: string) => Promise<string | null>;
  readonly leaveRoom: () => Promise<void>;
  readonly playOnlineCell: (index: number) => Promise<boolean>;
  readonly startOnlineNewGame: () => Promise<boolean>;
  readonly resetOnlineScores: () => Promise<boolean>;
}

export interface OnlineRoomController {
  readonly createRoom: () => Promise<string | null>;
  readonly joinRoom: (code: string) => Promise<string | null>;
  readonly leaveRoom: () => Promise<void>;
  readonly playOnlineCell: (index: number) => Promise<boolean>;
  readonly startOnlineNewGame: () => Promise<boolean>;
  readonly resetOnlineScores: () => Promise<boolean>;
  readonly dispose: () => void;
}
