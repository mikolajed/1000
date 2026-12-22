"use client";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Check } from "lucide-react";
import { createGame } from "@/lib/actions";
import { Busy, Feedback, useDirtyGuard } from "@/components/common";
import { PlayerForm } from "@/components/player-form";
import { messages } from "@/messages";
import type { Locale, Player } from "@/lib/types";

export function NewGameForm({ locale, players }: { locale: Locale; players: Player[] }) {
  const t = messages(locale);
  const router = useRouter();
  const [selected, setSelected] = useState<string[]>(() =>
    players
      .filter((p) => !p.archived_at)
      .slice(0, 3)
      .map((p) => p.id),
  );
  const [name, setName] = useState("");
  const [target, setTarget] = useState("1000");
  const [requestId] = useState(() => crypto.randomUUID());
  const [pending, start] = useTransition();
  const [error, setError] = useState<string>();
  const [leaving, setLeaving] = useState(false);
  useDirtyGuard(!leaving && (selected.length > 0 || name.length > 0 || target !== "1000"), locale);
  const active = players.filter((p) => !p.archived_at);
  return (
    <div className="setup-grid">
      <form
        className="surface setup-form form-stack"
        onSubmit={(event) => {
          event.preventDefault();
          setError(undefined);
          start(async () => {
            try {
              const result = await createGame({
                requestId,
                players: selected,
                name,
                target: Number(target),
              });
              if (!result.ok) {
                setError(result.error);
                return;
              }
              setLeaving(true);
              router.push(`/${locale}/games/${result.id}`);
              router.refresh();
            } catch {
              setError("genericError");
            }
          });
        }}
      >
        <fieldset>
          <legend>
            {t.choosePlayers}
            <span className="selection-count">{selected.length}/4</span>
          </legend>
          <p className="help-text">{t.selectHint}</p>
          <div className="player-picker">
            {active.map((player) => {
              const seat = selected.indexOf(player.id);
              return (
                <button
                  type="button"
                  className={`player-choice ${seat >= 0 ? "chosen" : ""}`}
                  aria-pressed={seat >= 0}
                  key={player.id}
                  disabled={pending || (selected.length >= 4 && seat < 0)}
                  onClick={() =>
                    setSelected(
                      seat >= 0
                        ? selected.filter((id) => id !== player.id)
                        : [...selected, player.id],
                    )
                  }
                >
                  <span className="player-avatar">{player.name.charAt(0).toUpperCase()}</span>
                  <span>{player.name}</span>
                  <span className="seat-number">{seat >= 0 ? seat + 1 : <Check size={16} />}</span>
                </button>
              );
            })}
          </div>
          {!active.length && <p className="muted">{t.noPlayersHint}</p>}
        </fieldset>
        <div className="form-divider" />
        <label>
          {t.gameName}
          <input
            maxLength={80}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={t.gameNamePlaceholder}
            disabled={pending}
          />
        </label>
        <label className="target-field">
          {t.target}
          <input
            type="number"
            min="1"
            max="2147483647"
            step="1"
            required
            value={target}
            onChange={(e) => setTarget(e.target.value)}
            disabled={pending}
          />
        </label>
        <Feedback error={error} locale={locale} />
        <button className="button primary" disabled={pending || selected.length < 2}>
          <Busy busy={pending} label={t.saving}>
            {t.startGame}
            <ArrowRight size={18} />
          </Busy>
        </button>
      </form>
      <aside className="surface side-panel">
        <h2>{t.addPlayer}</h2>
        <PlayerForm
          locale={locale}
          players={players}
          onAdded={(id) =>
            setSelected((previous) => (previous.length < 4 ? [...previous, id] : previous))
          }
        />
      </aside>
    </div>
  );
}
