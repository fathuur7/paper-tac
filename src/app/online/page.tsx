import type { Metadata } from "next";
import { Suspense } from "react";
import { OnlineArena } from "@/components/online/OnlineArena";

export const metadata: Metadata = {
  title: "Online | Paper Tac",
  description:
    "Play live two-player Tic-Tac-Toe online over Supabase Realtime rooms with shareable room codes.",
};

function OnlineRoomFallback() {
  return (
    <div role="status" className="text-sm text-muted">
      Loading online room
    </div>
  );
}

export default function OnlinePage() {
  return (
    <Suspense fallback={<OnlineRoomFallback />}>
      <OnlineArena />
    </Suspense>
  );
}
