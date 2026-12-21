"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BrandGridIcon, SoundOffIcon, SoundOnIcon } from "@/components/icons/UiIcons";
import { usePreferences } from "@/hooks/usePreferences";

const NAV_ITEMS = [
  { href: "/", label: "Play" },
  { href: "/online", label: "Online" },
  { href: "/customize", label: "Customize" },
  { href: "/rules", label: "Rules" },
] as const;

export function TopNav() {
  const pathname = usePathname();
  const { preferences, toggleSound } = usePreferences();

  return (
    <header className="top-nav">
      <div className="container top-nav-inner">
        <Link href="/" className="brand-mark" aria-label="Paper Tac home">
          <BrandGridIcon />
          <span className="brand-label">Paper Tac</span>
        </Link>

        <nav className="nav-links" aria-label="Primary navigation">
          {NAV_ITEMS.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className="nav-link"
                data-active={isActive ? "true" : "false"}
                aria-current={isActive ? "page" : undefined}
              >
                {item.label}
              </Link>
            );
          })}

          <button
            type="button"
            onClick={toggleSound}
            className="stock-pill stock-pill--icon"
            aria-label={preferences.soundEnabled ? "Mute sound effects" : "Enable sound effects"}
            aria-pressed={preferences.soundEnabled}
          >
            {preferences.soundEnabled ? <SoundOnIcon /> : <SoundOffIcon />}
            <span className="hidden sm:inline">
              {preferences.soundEnabled ? "Sound on" : "Muted"}
            </span>
          </button>
        </nav>
      </div>
    </header>
  );
}
