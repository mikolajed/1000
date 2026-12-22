"use client";

import { useSyncExternalStore } from "react";
import { Layers } from "lucide-react";
import { messages } from "@/messages";
import type { Locale } from "@/lib/types";
import { decks, themeKey } from "@/lib/themes";

function current() {
  return document.documentElement.dataset.deck ?? decks[0];
}

function subscribe(update: () => void) {
  const observer = new MutationObserver(update);
  observer.observe(document.documentElement, { attributeFilter: ["data-deck"] });
  return () => observer.disconnect();
}

export function ThemePicker({ locale }: { locale: Locale }) {
  const deck = useSyncExternalStore(subscribe, current, () => decks[0]);
  return (
    <label className="theme-picker">
      <Layers size={18} aria-hidden />
      <span aria-hidden>{deck}</span>
      <select
        aria-label={messages(locale).theme}
        value={deck}
        onChange={(event) => {
          const value = event.currentTarget.value;
          document.documentElement.dataset.deck = value;
          try {
            localStorage.setItem(themeKey, value);
          } catch {
            // A storage restriction should not prevent switching the current page.
          }
        }}
      >
        {decks.map((name) => (
          <option key={name}>{name}</option>
        ))}
      </select>
    </label>
  );
}
