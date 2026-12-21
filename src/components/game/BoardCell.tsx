"use client";

import { MarkIcon } from "@/components/icons/MarkIcon";
import { CELL_LABELS } from "@/constants/board";
import type { CellValue, Player } from "@/types/game";
import type { MarkPackId } from "@/types/theme";

interface BoardCellProps {
  readonly index: number;
  readonly value: CellValue;
  readonly nextPlayer: Player;
  readonly pack: MarkPackId;
  readonly isWinning: boolean;
  readonly isDimmed: boolean;
  readonly isDisabled: boolean;
  readonly onSelect: (index: number) => void;
}

export function BoardCell({
  index,
  value,
  nextPlayer,
  pack,
  isWinning,
  isDimmed,
  isDisabled,
  onSelect,
}: BoardCellProps) {
  const occupiedLabel = value ? `, marked ${value}` : ", empty";
  const isInteractive = !isDisabled && value === null;

  return (
    <button
      type="button"
      className="board-cell"
      data-mark={value ?? undefined}
      data-winning={isWinning ? "true" : undefined}
      data-dimmed={isDimmed ? "true" : undefined}
      data-interactive={isInteractive ? "true" : undefined}
      disabled={!isInteractive}
      onClick={() => onSelect(index)}
      aria-label={`${CELL_LABELS[index]}${occupiedLabel}`}
    >
      {value === null && (
        <span className="cell-key-hint" aria-hidden="true">
          {index + 1}
        </span>
      )}

      {value !== null ? (
        <MarkIcon player={value} pack={pack} size={52} animate />
      ) : (
        isInteractive && (
          <span className="cell-ghost" aria-hidden="true">
            <MarkIcon player={nextPlayer} pack={pack} size={46} animate={false} />
          </span>
        )
      )}
    </button>
  );
}
