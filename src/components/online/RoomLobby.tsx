"use client";

import { motion } from "motion/react";
import { useSearchParams } from "next/navigation";
import { type ChangeEvent, type FormEvent, useState } from "react";
import { GlobeIcon } from "@/components/icons/UiIcons";
import { ROOM_CODE_LENGTH } from "@/constants/realtime";
import { isValidRoomCode, normalizeRoomCode } from "@/lib/realtime/roomCode";
import { entranceItemVariants, staggerContainerVariants } from "@/motion/variants";

interface RoomLobbyProps {
  readonly initialCode?: string;
  readonly isBusy: boolean;
  readonly errorMessage: string | null;
  readonly onCreateRoom: () => void;
  readonly onJoinRoom: (code: string) => void;
}

export function RoomLobby({
  initialCode,
  isBusy,
  errorMessage,
  onCreateRoom,
  onJoinRoom,
}: RoomLobbyProps) {
  const searchParams = useSearchParams();
  const [codeInput, setCodeInput] = useState<string>(() => {
    const seed = initialCode ?? searchParams.get("room") ?? "";
    return normalizeRoomCode(seed).slice(0, ROOM_CODE_LENGTH);
  });
  const [localError, setLocalError] = useState<string | null>(null);

  const handleCodeChange = (event: ChangeEvent<HTMLInputElement>) => {
    const normalized = normalizeRoomCode(event.target.value).slice(0, ROOM_CODE_LENGTH);
    setCodeInput(normalized);
    if (localError) setLocalError(null);
  };

  const handleJoinSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const normalized = normalizeRoomCode(codeInput);
    if (!isValidRoomCode(normalized)) {
      setLocalError("Enter a valid 6-character code without 0, O, 1, or I.");
      return;
    }
    setLocalError(null);
    onJoinRoom(normalized);
  };

  const activeError = localError ?? errorMessage;

  return (
    <motion.div
      variants={staggerContainerVariants}
      initial="initial"
      animate="animate"
      className="flex max-w-4xl flex-col gap-8"
    >
      <motion.div variants={entranceItemVariants}>
        <h1 className="text-display font-semibold text-ink">Online room</h1>
        <p className="mt-2 text-sm text-muted">
          Open a private room and share the invite link, or join an opponent with their 6-character
          code.
        </p>
      </motion.div>

      <div className="grid grid-cols-1 items-start gap-8 md:grid-cols-2 lg:gap-12">
        <motion.section
          variants={entranceItemVariants}
          aria-labelledby="heading-create-room"
          className="flex flex-col gap-4 border-t border-rule pt-6"
        >
          <h2 id="heading-create-room" className="text-section font-semibold text-ink">
            Host a new match
          </h2>
          <p className="text-sm text-ink-2">
            Creates a fresh 6-character room and seats you as Player 1. Your friend joins as Player
            2 from any browser.
          </p>
          <div className="pt-1">
            <button
              type="button"
              onClick={onCreateRoom}
              disabled={isBusy}
              className="stock-btn stock-btn--primary"
            >
              <GlobeIcon />
              <span>{isBusy ? "Opening room" : "Create room"}</span>
            </button>
          </div>
        </motion.section>

        <motion.section
          variants={entranceItemVariants}
          aria-labelledby="heading-join-room"
          className="hum-well flex flex-col gap-4"
        >
          <h2 id="heading-join-room" className="text-section font-semibold text-ink">
            Join with a code
          </h2>
          <form onSubmit={handleJoinSubmit} className="flex flex-col gap-3" noValidate>
            <label htmlFor="online-room-code" className="text-sm font-semibold text-ink">
              Room code
            </label>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <input
                id="online-room-code"
                name="roomCode"
                type="text"
                autoComplete="off"
                autoCapitalize="characters"
                spellCheck={false}
                maxLength={ROOM_CODE_LENGTH}
                value={codeInput}
                onChange={handleCodeChange}
                placeholder="K7M4P2"
                aria-invalid={activeError ? "true" : undefined}
                aria-describedby="online-room-code-helper"
                disabled={isBusy}
                className="stock-input stock-input--code sm:w-44"
              />
              <button
                type="submit"
                disabled={isBusy || codeInput.length === 0}
                className="stock-btn shrink-0"
              >
                {isBusy ? "Joining" : "Join room"}
              </button>
            </div>
            <p
              id="online-room-code-helper"
              className="online-helper"
              data-tone={activeError ? "error" : undefined}
              role={activeError ? "alert" : undefined}
            >
              {activeError ?? "Six characters, letters and numbers without 0, O, 1, or I."}
            </p>
          </form>
        </motion.section>
      </div>
    </motion.div>
  );
}
