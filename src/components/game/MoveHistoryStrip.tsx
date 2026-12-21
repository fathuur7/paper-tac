interface MoveHistoryStripProps {
  readonly moveCount: number;
}

export function MoveHistoryStrip({ moveCount }: MoveHistoryStripProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-rule pt-4 text-sm text-muted">
      <p className="num">
        Move {moveCount} of 9
      </p>
      <p className="flex items-center gap-2">
        <span>Keys</span>
        <kbd className="kbd-chip">1-9</kbd>
        <span>place</span>
        <kbd className="kbd-chip">N</kbd>
        <span>new</span>
      </p>
    </div>
  );
}
