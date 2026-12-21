"use client";

import { MarkIcon } from "@/components/icons/MarkIcon";
import type { MarkPackId } from "@/types/theme";

interface LiveMiniPreviewProps {
  readonly markPack: MarkPackId;
}

export function LiveMiniPreview({ markPack }: LiveMiniPreviewProps) {
  return (
    <div className="board-tray" aria-label="Live tile preview">
      <div className="board-grid">
        <div className="board-cell" data-mark="X" aria-label="Player 1 tile preview">
          <MarkIcon player="X" pack={markPack} size={44} animate={false} />
        </div>
        <div className="board-cell" data-mark="O" aria-label="Player 2 tile preview">
          <MarkIcon player="O" pack={markPack} size={44} animate={false} />
        </div>
        <div className="board-cell" data-winning="true" aria-label="Winning tile preview">
          <MarkIcon player="X" pack={markPack} size={44} animate={false} />
        </div>
      </div>
    </div>
  );
}
