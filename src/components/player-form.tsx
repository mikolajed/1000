"use client";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { savePlayer } from "@/lib/actions";
import { Busy, Feedback, useDirtyGuard } from "@/components/common";
import { messages } from "@/messages";
import type { Locale, Player } from "@/lib/types";

export function PlayerForm({
  locale,
  players,
  player,
  onAdded,
}: {
  locale: Locale;
  players: Player[];
  player?: Player;
  onAdded?: (id: string) => void;
}) {
  const t = messages(locale);
  const router = useRouter();
  const [name, setName] = useState(player?.name ?? "");
  const [requestId, setRequestId] = useState(() => player?.id ?? crypto.randomUUID());
  const [pending, start] = useTransition();
  const [error, setError] = useState<string>();
  const [success, setSuccess] = useState<string>();
  const [allowDuplicate, setAllowDuplicate] = useState(false);
  const duplicate =
    !player && players.some((p) => p.name.toLocaleLowerCase() === name.trim().toLocaleLowerCase());
  useDirtyGuard(name !== (player?.name ?? ""), locale);
  return (
    <form
      className="form-stack"
      onSubmit={(event) => {
        event.preventDefault();
        if (duplicate && !allowDuplicate) return;
        setError(undefined);
        setSuccess(undefined);
        start(async () => {
          try {
            const result = await savePlayer({ id: requestId, name, create: !player });
            if (!result.ok) {
              setError(result.error);
              return;
            }
            if (!player) {
              setName("");
              setRequestId(crypto.randomUUID());
              setAllowDuplicate(false);
            }
            setSuccess(player ? t.saved : t.playerAdded);
            onAdded?.(requestId);
            router.refresh();
          } catch {
            setError("genericError");
          }
        });
      }}
    >
      <label>
        {t.playerName}
        <input
          value={name}
          onChange={(event) => {
            setName(event.target.value);
            setAllowDuplicate(false);
            setSuccess(undefined);
          }}
          required
          minLength={1}
          maxLength={40}
          placeholder={t.namePlaceholder}
          disabled={pending}
        />
      </label>
      {duplicate && (
        <div className="duplicate-warning">
          <p>{t.duplicateName}</p>
          <label className="checkbox-label">
            <input
              type="checkbox"
              checked={allowDuplicate}
              onChange={(e) => setAllowDuplicate(e.target.checked)}
            />
            {t.confirmDuplicate}
          </label>
        </div>
      )}
      <Feedback error={error} success={success} locale={locale} />
      <button
        className="button primary"
        disabled={pending || (duplicate && !allowDuplicate) || !name.trim()}
      >
        <Busy busy={pending} label={t.saving}>
          {!player && <Plus size={18} />}
          {player ? t.save : t.addPlayer}
        </Busy>
      </button>
    </form>
  );
}
export function ArchivePlayer({ locale, player }: { locale: Locale; player: Player }) {
  const t = messages(locale);
  const router = useRouter();
  const [pending, start] = useTransition();
  const [error, setError] = useState<string>();
  return (
    <div>
      <button
        className="text-button muted"
        disabled={pending}
        onClick={() => {
          if (!player.archived_at && !window.confirm(t.archivePlayerConfirm)) return;
          start(async () => {
            try {
              const result = await savePlayer({
                id: player.id,
                name: player.name,
                archived: !player.archived_at,
              });
              if (result.ok) router.refresh();
              else setError(result.error);
            } catch {
              setError("genericError");
            }
          });
        }}
      >
        {player.archived_at ? t.restorePlayer : t.archivePlayer}
      </button>
      <Feedback error={error} locale={locale} />
    </div>
  );
}
