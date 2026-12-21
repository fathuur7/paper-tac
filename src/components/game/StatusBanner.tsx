"use client";

import { AnimatePresence, motion } from "motion/react";
import { MarkIcon } from "@/components/icons/MarkIcon";
import { winBannerVariants } from "@/motion/variants";
import type { GameMode, Player, WinResult } from "@/types/game";
import type { MarkPackId } from "@/types/theme";

interface StatusBannerProps {
  readonly currentPlayer: Player;
  readonly mode: GameMode;
  readonly pack: MarkPackId;
  readonly result: WinResult;
  readonly isBotThinking: boolean;
}

function getStatusMessage(
  currentPlayer: Player,
  mode: GameMode,
  result: WinResult,
  isBotThinking: boolean,
): { title: string; detail: string; accentPlayer: Player | null } {
  if (result.winner === "X") {
    return {
      title: mode === "bot" ? "You win this round" : "Player 1 wins",
      detail: "Three marks connected in a line. Start a new game whenever you are ready.",
      accentPlayer: "X",
    };
  }
  if (result.winner === "O") {
    return {
      title: mode === "bot" ? "Bot wins this round" : "Player 2 wins",
      detail: "Three marks connected in a line. Try a different opening on the next round.",
      accentPlayer: "O",
    };
  }
  if (result.winner === "draw") {
    return {
      title: "Round ended in a draw",
      detail: "All nine tiles are filled with no winning line. Press New Game for a rematch.",
      accentPlayer: null,
    };
  }
  if (isBotThinking) {
    return {
      title: "Bot is choosing a square",
      detail: "Minimax is evaluating the remaining lines.",
      accentPlayer: "O",
    };
  }
  const actor =
    currentPlayer === "X"
      ? mode === "bot"
        ? "Your turn"
        : "Player 1 turn"
      : "Player 2 turn";

  return {
    title: actor,
    detail: "Pick any open tile on the board, or press keys 1 to 9.",
    accentPlayer: currentPlayer,
  };
}

export function StatusBanner({
  currentPlayer,
  mode,
  pack,
  result,
  isBotThinking,
}: StatusBannerProps) {
  const { title, detail, accentPlayer } = getStatusMessage(
    currentPlayer,
    mode,
    result,
    isBotThinking,
  );
  const statusKey = `${result.winner ?? currentPlayer}-${isBotThinking ? "bot" : "live"}`;
  const isWin = result.winner === "X" || result.winner === "O";
  const badgeColorClass = isWin
    ? "text-win-ink"
    : accentPlayer === "X"
      ? "text-p1-ink"
      : accentPlayer === "O"
        ? "text-p2-ink"
        : "text-ink-2";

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
          {accentPlayer !== null && (
            <span className={badgeColorClass}>
              <MarkIcon player={accentPlayer} pack={pack} size={28} animate={false} />
            </span>
          )}
          <div className="min-w-0">
            <p className="text-lg font-semibold leading-tight text-ink">
              {isWin ? <span className="hum-highlight">{title}</span> : title}
            </p>
            <p className="mt-1 text-sm text-muted">{detail}</p>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
