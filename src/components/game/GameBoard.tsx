"use client";

import { BoardCell } from "./BoardCell";
import { WinningLine } from "./WinningLine";
import type { BoardState, Player, WinResult } from "@/types/game";
import type { MarkPackId } from "@/types/theme";

interface GameBoardProps {
  readonly board: BoardState;
  readonly currentPlayer: Player;
  readonly pack: MarkPackId;
  readonly result: WinResult;
  readonly isLocked: boolean;
  readonly onPlayCell: (index: number) => void;
}

export function GameBoard({
  board,
  currentPlayer,
  pack,
  result,
  isLocked,
  onPlayCell,
}: GameBoardProps) {
  const winningSet = new Set<number>(result.winningLine ?? []);
  const hasWinner = result.winner === "X" || result.winner === "O";

  return (
    <div className="board-tray" role="group" aria-label="Tic-Tac-Toe 3 by 3 board">
      <div className="board-grid">
        {board.map((cell, index) => {
          const isWinning = winningSet.has(index);
          const isDimmed = hasWinner && !isWinning;
          return (
            <BoardCell
              key={index}
              index={index}
              value={cell}
              nextPlayer={currentPlayer}
              pack={pack}
              isWinning={isWinning}
              isDimmed={isDimmed}
              isDisabled={isLocked || result.winner !== null}
              onSelect={onPlayCell}
            />
          );
        })}

        {result.lineIndex !== null && <WinningLine lineIndex={result.lineIndex} />}
      </div>
    </div>
  );
}
