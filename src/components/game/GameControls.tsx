"use client";

import { RefreshIcon, UndoIcon } from "@/components/icons/UiIcons";
import { MARK_PACKS } from "@/constants/themes";
import type { GameMode } from "@/types/game";
import type { MarkPackId } from "@/types/theme";

interface GameControlsProps {
  readonly mode: GameMode;
  readonly markPack: MarkPackId;
  readonly canUndo: boolean;
  readonly onNewGame: () => void;
  readonly onUndo: () => void;
  readonly onModeChange: (mode: GameMode) => void;
  readonly onMarkPackChange: (pack: MarkPackId) => void;
}

export function GameControls({
  mode,
  markPack,
  canUndo,
  onNewGame,
  onUndo,
  onModeChange,
  onMarkPackChange,
}: GameControlsProps) {
  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center gap-3">
        <button type="button" onClick={onNewGame} className="stock-btn stock-btn--primary">
          <RefreshIcon />
          <span>New Game</span>
        </button>

        <button
          type="button"
          onClick={onUndo}
          disabled={!canUndo}
          className="stock-btn"
        >
          <UndoIcon />
          <span>Undo</span>
        </button>
      </div>

      <div className="flex flex-col gap-3 border-t border-rule pt-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-sm text-muted">Opponent</span>
          <div className="pill-group" role="group" aria-label="Game mode">
            <button
              type="button"
              className="stock-pill"
              data-active={mode === "pvp" ? "true" : "false"}
              aria-pressed={mode === "pvp"}
              onClick={() => onModeChange("pvp")}
            >
              2 Players
            </button>
            <button
              type="button"
              className="stock-pill"
              data-active={mode === "bot" ? "true" : "false"}
              aria-pressed={mode === "bot"}
              onClick={() => onModeChange("bot")}
            >
              vs Bot
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-sm text-muted">Mark set</span>
          <div className="pill-group" role="group" aria-label="Quick mark set">
            {MARK_PACKS.map((pack) => (
              <button
                key={pack.id}
                type="button"
                className="stock-pill"
                data-active={markPack === pack.id ? "true" : "false"}
                aria-pressed={markPack === pack.id}
                onClick={() => onMarkPackChange(pack.id)}
              >
                {pack.name}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
