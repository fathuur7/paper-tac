"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { MarkIcon } from "@/components/icons/MarkIcon";
import { CheckIcon, CopyIcon } from "@/components/icons/UiIcons";
import type { ConnectionStatus, RoomRole } from "@/types/realtime";
import type { MarkPackId } from "@/types/theme";

interface RoomHeaderProps {
  readonly roomCode: string;
  readonly role: RoomRole | null;
  readonly status: ConnectionStatus;
  readonly opponentSeated: boolean;
  readonly opponentConnected: boolean;
  readonly peerCount: number;
  readonly spectatorCount: number;
  readonly errorMessage: string | null;
  readonly pack: MarkPackId;
  readonly onLeaveRoom: () => void;
}

function getRoleLabel(role: RoomRole | null): string {
  if (role === "X") return "You are Player 1";
  if (role === "O") return "You are Player 2";
  if (role === "spectator") return "You are Spectator";
  return "Joining room";
}

function getPresenceStatus(
  status: ConnectionStatus,
  role: RoomRole | null,
  opponentSeated: boolean,
  opponentConnected: boolean,
  peerCount: number,
  spectatorCount: number,
  errorMessage: string | null,
): { text: string; tone: "neutral" | "live" | "error" } {
  if (status === "connecting") return { text: "Connecting to room", tone: "neutral" };
  if (status === "reconnecting") return { text: "Reconnecting to room", tone: "neutral" };
  if (status === "error") {
    return { text: errorMessage ?? "Connection interrupted", tone: "error" };
  }
  if (status !== "connected") return { text: "Room offline", tone: "neutral" };
  if (role === "spectator") {
    return {
      text: peerCount >= 2 ? "Connected, watching live match" : "Connected, waiting for players",
      tone: "live",
    };
  }
  if (!opponentSeated) return { text: "Waiting for Player 2", tone: "neutral" };
  if (opponentConnected) {
    const suffix = spectatorCount > 0 ? `, ${spectatorCount} watching` : "";
    return { text: `Connected, opponent joined${suffix}`, tone: "live" };
  }
  return { text: "Opponent offline, seat held", tone: "neutral" };
}

export function RoomHeader({
  roomCode,
  role,
  status,
  opponentSeated,
  opponentConnected,
  peerCount,
  spectatorCount,
  errorMessage,
  pack,
  onLeaveRoom,
}: RoomHeaderProps) {
  const [copied, setCopied] = useState(false);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    };
  }, []);

  const handleCopyInvite = useCallback(async () => {
    const inviteUrl = `${window.location.origin}/online?room=${roomCode}`;
    let didCopy = false;

    if (navigator.clipboard?.writeText) {
      try {
        await navigator.clipboard.writeText(inviteUrl);
        didCopy = true;
      } catch {
        didCopy = false;
      }
    }

    if (!didCopy) {
      const helper = document.createElement("textarea");
      helper.value = inviteUrl;
      helper.setAttribute("readonly", "");
      helper.style.position = "fixed";
      helper.style.opacity = "0";
      document.body.appendChild(helper);
      helper.select();
      try {
        didCopy = document.execCommand("copy");
      } catch {
        didCopy = false;
      }
      document.body.removeChild(helper);
    }

    if (!didCopy) return;
    setCopied(true);
    if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    copyTimerRef.current = window.setTimeout(() => {
      setCopied(false);
      copyTimerRef.current = null;
    }, 2000);
  }, [roomCode]);

  const roleLabel = getRoleLabel(role);
  const presence = getPresenceStatus(
    status,
    role,
    opponentSeated,
    opponentConnected,
    peerCount,
    spectatorCount,
    errorMessage,
  );

  return (
    <div className="room-header-bar">
      <h1 className="text-display font-semibold text-ink">Online match</h1>

      <div className="room-code-row">
        <div className="room-code-group">
          <span className="text-sm text-muted">Room</span>
          <code className="room-code-value">{roomCode}</code>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleCopyInvite}
            className="stock-btn stock-btn--sm"
            aria-label={copied ? "Invite link copied" : "Copy invite link"}
          >
            {copied ? <CheckIcon /> : <CopyIcon />}
            <span>{copied ? "Copied" : "Copy link"}</span>
          </button>

          <button type="button" onClick={onLeaveRoom} className="stock-btn stock-btn--sm">
            Leave room
          </button>
        </div>
      </div>

      <div className="room-meta-row">
        <span className="room-role-badge" data-role={role ?? undefined}>
          {(role === "X" || role === "O") && (
            <MarkIcon player={role} pack={pack} size={15} animate={false} />
          )}
          <span>{roleLabel}</span>
        </span>

        <p
          role="status"
          aria-live="polite"
          className="room-status-text"
          data-tone={presence.tone}
        >
          {presence.text}
        </p>
      </div>
    </div>
  );
}
