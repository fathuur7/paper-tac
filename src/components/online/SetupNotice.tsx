"use client";

import { motion } from "motion/react";
import Link from "next/link";
import { entranceItemVariants, staggerContainerVariants } from "@/motion/variants";

const REQUIRED_ENV_VARS = [
  {
    name: "NEXT_PUBLIC_SUPABASE_URL",
    detail: "Your Supabase project URL from Project Settings.",
  },
  {
    name: "NEXT_PUBLIC_SUPABASE_ANON_KEY",
    detail: "Your public anon key for browser Realtime channels.",
  },
] as const;

export function SetupNotice() {
  return (
    <motion.div
      variants={staggerContainerVariants}
      initial="initial"
      animate="animate"
      className="flex max-w-3xl flex-col gap-8"
    >
      <motion.div variants={entranceItemVariants}>
        <h1 className="text-display font-semibold text-ink">Online rooms</h1>
        <p className="mt-2 text-sm text-muted">
          Live two-player matches run over Supabase Realtime channels. Add your project keys locally
          to open or join rooms.
        </p>
      </motion.div>

      <motion.section
        variants={entranceItemVariants}
        aria-labelledby="heading-supabase-env"
        className="hum-well flex flex-col gap-4"
      >
        <h2 id="heading-supabase-env" className="text-section font-semibold text-ink">
          Required environment variables
        </h2>
        <p className="text-sm text-ink-2">
          Copy <code className="env-code">.env.example</code> to{" "}
          <code className="env-code">.env.local</code>, fill in both keys below, and restart the
          server.
        </p>

        <dl className="divide-y divide-rule">
          {REQUIRED_ENV_VARS.map((item) => (
            <div key={item.name} className="flex flex-col gap-1.5 py-3">
              <dt>
                <code className="env-code">{item.name}</code>
              </dt>
              <dd className="text-sm text-ink-2">{item.detail}</dd>
            </div>
          ))}
        </dl>

        <p className="text-sm text-muted">
          Apply <code className="env-code">supabase/migrations/001_authoritative_rooms.sql</code>{" "}
          and enable Anonymous Sign-Ins in Supabase Auth so turns validate server-side.
        </p>
      </motion.section>

      <motion.div variants={entranceItemVariants}>
        <Link href="/" className="stock-btn stock-btn--primary w-fit">
          Back to local play
        </Link>
      </motion.div>
    </motion.div>
  );
}
