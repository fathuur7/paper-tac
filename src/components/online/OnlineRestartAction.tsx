"use client";

import { CheckIcon, RefreshIcon } from "@/components/icons/UiIcons";

interface OnlineRestartActionProps {
  readonly isRoundFinished: boolean;
  readonly hasMoves: boolean;
  readonly opponentSeated: boolean;
  readonly canControlRoom: boolean;
  readonly myRematchRequested: boolean;
  readonly opponentRematchRequested: boolean;
  readonly errorMessage: string | null;
  readonly onStartNewGame: () => void;
}

export function OnlineRestartAction({
  isRoundFinished,
  hasMoves,
  opponentSeated,
  canControlRoom,
  myRematchRequested,
  opponentRematchRequested,
  errorMessage,
  onStartNewGame,
}: OnlineRestartActionProps) {
  const needsMutualRestart = !isRoundFinished && opponentSeated && hasMoves;
  const isWaitingRestart = needsMutualRestart && myRematchRequested;
  const isAcceptRestart = needsMutualRestart && opponentRematchRequested && !myRematchRequested;

  const buttonLabel = !needsMutualRestart
    ? "New Game"
    : isWaitingRestart
      ? "Restart requested"
      : isAcceptRestart
        ? "Accept restart"
        : "Request restart";

  const buttonClass =
    !needsMutualRestart || isAcceptRestart ? "stock-btn stock-btn--primary" : "stock-btn";

  const note = errorMessage
    ? { text: errorMessage, tone: "error" as const }
    : isWaitingRestart
      ? { text: "Waiting for opponent to confirm restart.", tone: undefined }
      : isAcceptRestart
        ? { text: "Opponent requested a fresh round.", tone: "live" as const }
        : null;

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={onStartNewGame}
          disabled={!canControlRoom || isWaitingRestart}
          className={buttonClass}
        >
          {isAcceptRestart ? <CheckIcon /> : <RefreshIcon />}
          <span>{buttonLabel}</span>
        </button>
      </div>
      <p role="status" aria-live="polite" className="online-helper" data-tone={note?.tone}>
        {note?.text ?? ""}
      </p>
    </div>
  );
}
