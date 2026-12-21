"use client";

import { AnimatePresence, motion } from "motion/react";
import { MarkIcon } from "@/components/icons/MarkIcon";
import { winBannerVariants } from "@/motion/variants";
import type { Player, WinResult } from "@/types/game";
import type { ConnectionStatus, RoomRole } from "@/types/realtime";
import type { MarkPackId } from "@/types/theme";

interface OnlineStatusBannerProps {
  readonly status: ConnectionStatus;
  readonly role: RoomRole | null;
  readonly opponentSeated: boolean;
  readonly opponentConnected: boolean;
  readonly currentPlayer: Player;
  readonly result: WinResult;
  readonly canControlRoom: boolean;
  readonly errorMessage: string | null;
  readonly pack: MarkPackId;
}

function getOnlineTurnStatus(
  status: ConnectionStatus,
  role: RoomRole | null,
  opponentSeated: boolean,
  opponentConnected: boolean,
  currentPlayer: Player,
  result: WinResult,
  canControlRoom: boolean,
  errorMessage: string | null,
): { title: string; detail: string; accentPlayer: Player | null } {
  if (result.winner === "X") {
    return {
      title: role === "X" ? "You win this round" : "Player 1 wins",
      detail: canControlRoom
        ? "Three marks connected. Start a new game to alternate first turn."
        : "Waiting for a seated player to start the next round.",
      accentPlayer: "X",
    };
  }
  if (result.winner === "O") {
    return {
      title: role === "O" ? "You win this round" : "Player 2 wins",
      detail: canControlRoom
        ? "Three marks connected. Start a new game to alternate first turn."
        : "Waiting for a seated player to start the next round.",
      accentPlayer: "O",
    };
  }
  if (result.winner === "draw") {
    return {
      title: "Round ended in a draw",
      detail: canControlRoom
        ? "All nine tiles are filled. Press New Game for a synced rematch."
        : "All nine tiles are filled. Waiting for a player to start a rematch.",
      accentPlayer: null,
    };
  }
  if (status !== "connected") {
    return {
      title: status === "error" ? "Connection interrupted" : "Syncing room state",
      detail: errorMessage ?? "Connecting to the room channel over Realtime.",
      accentPlayer: null,
    };
  }
  if (role === "spectator") {
    return {
      title: currentPlayer === "X" ? "Player 1 turn" : "Player 2 turn",
      detail: "Watching in read-only spectator mode. Moves update live.",
      accentPlayer: currentPlayer,
    };
  }
  if (currentPlayer === role) {
    const detail = !opponentSeated
      ? "Place an opening mark now, or share the invite link above."
      : opponentConnected
        ? "Pick any open tile on the board, or press keys 1 to 9."
        : "Opponent is offline with their seat held. You can still place your mark.";
    return { title: "Your turn", detail, accentPlayer: currentPlayer };
  }
  if (!opponentSeated) {
    return {
      title: "Waiting for Player 2",
      detail: "Share the room code or invite link above so your opponent can join.",
      accentPlayer: currentPlayer,
    };
  }
  if (!opponentConnected) {
    return {
      title: "Opponent offline",
      detail: "Their seat is held until they reconnect or leave the room.",
      accentPlayer: currentPlayer,
    };
  }
  return {
    title: "Opponent turn",
    detail: "Waiting for the other player to place a mark.",
    accentPlayer: currentPlayer,
  };
}

export function OnlineStatusBanner({
  status,
  role,
  opponentSeated,
  opponentConnected,
  currentPlayer,
  result,
  canControlRoom,
  errorMessage,
  pack,
}: OnlineStatusBannerProps) {
  const turn = getOnlineTurnStatus(
    status,
    role,
    opponentSeated,
    opponentConnected,
    currentPlayer,
    result,
    canControlRoom,
    errorMessage,
  );
  const isWin = result.winner === "X" || result.winner === "O";
  const badgeColorClass = isWin
    ? "text-win-ink"
    : turn.accentPlayer === "X"
      ? "text-p1-ink"
      : turn.accentPlayer === "O"
        ? "text-p2-ink"
        : "text-ink-2";
  const statusKey = `${result.winner ?? currentPlayer}-${status}-${role ?? "none"}-${opponentSeated ? "seated" : "open"}-${opponentConnected ? "online" : "offline"}`;

  return (
    <div role="status" aria-live="polite" className="min-h-16">
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={statusKey}
          variants={winBannerVariants}
          initial="initial"
          animate="animate"
          exit="exit"
          className="flex items-center gap-3"
        >
          {turn.accentPlayer !== null && (
            <span className={badgeColorClass}>
              <MarkIcon player={turn.accentPlayer} pack={pack} size={28} animate={false} />
            </span>
          )}
          <div className="min-w-0">
            <p className="text-lg font-semibold leading-tight text-ink">
              {isWin ? <span className="hum-highlight">{turn.title}</span> : turn.title}
            </p>
            <p className="mt-1 text-sm text-muted">{turn.detail}</p>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
