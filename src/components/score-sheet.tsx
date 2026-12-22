"use client";
import { decks } from "@/lib/themes";
import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  Archive,
  Ban,
  Check,
  Crown,
  History,
  Minus,
  PenLine,
  Plus,
  RotateCcw,
  Trophy,
  X,
} from "lucide-react";
import { changeGame, saveRound } from "@/lib/actions";
import { gameOutcome, parsePoints } from "@/lib/domain/scoring";
import { Busy, Feedback, useDirtyGuard } from "@/components/common";
import { date, messages, number } from "@/messages";
import type { Book, Game, Locale, Participant, Round } from "@/lib/types";

type Attempt = Parameters<typeof saveRound>[0];
function RoundForm({
  locale,
  game,
  participants,
  book,
  round,
  close,
}: {
  locale: Locale;
  game: Game;
  participants: Participant[];
  book: Book;
  round?: Round;
  close: () => void;
}) {
  const t = messages(locale);
  const router = useRouter();
  const form = useRef<HTMLFormElement>(null);
  const initial = Object.fromEntries(
    participants.map((p) => [
      p.player_id,
      round
        ? String(
            book.round_scores.find((s) => s.round_id === round.id && s.player_id === p.player_id)
              ?.points ?? "",
          )
        : "",
    ]),
  );
  const [values, setValues] = useState(initial);
  const [revision, setRevision] = useState(game.revision);
  const [attempt, setAttempt] = useState<Attempt>();
  const [pending, start] = useTransition();
  const [error, setError] = useState<string>();
  const [success, setSuccess] = useState(false);
  const [reviewed, setReviewed] = useState(false);
  const dirty = Object.keys(values).some((id) => values[id] !== initial[id]);
  useDirtyGuard(dirty, locale);
  const locked = Boolean(attempt) && error === "genericError";
  return (
    <section className="surface round-entry" id="round-entry">
      <div className="section-heading">
        <h2>{round ? `${t.editRound} ${round.number}` : t.addRound}</h2>
        {round ? (
          <button
            className="icon-button"
            type="button"
            aria-label={t.cancel}
            onClick={() => {
              if (!dirty || window.confirm(t.unsaved)) close();
            }}
          >
            <X size={19} />
          </button>
        ) : (
          <Plus size={19} className="muted" />
        )}
      </div>
      <p className="help-text">{t.roundHint}</p>
      <form
        ref={form}
        noValidate
        data-dirty={dirty}
        className="form-stack"
        onSubmit={(event) => {
          event.preventDefault();
          setError(undefined);
          setSuccess(false);
          let payload: Attempt;
          const invalid = participants.find((p) => {
            try {
              parsePoints(values[p.player_id]);
              return false;
            } catch {
              return true;
            }
          });
          if (invalid) {
            setError("invalid_scores");
            document.getElementById(`score-${invalid.player_id}`)?.focus();
            return;
          }
          try {
            Object.values(values).forEach(parsePoints);
            payload = attempt ?? {
              gameId: game.id,
              revision: reviewed ? game.revision : revision,
              requestId: crypto.randomUUID(),
              scores: { ...values },
              ...(round ? { roundId: round.id } : {}),
            };
          } catch {
            setError("invalid_scores");
            form.current?.querySelector<HTMLInputElement>("input")?.focus();
            return;
          }
          setAttempt(payload);
          start(async () => {
            try {
              const result = await saveRound(payload);
              if (!result.ok) {
                setError(result.error);
                if (result.error !== "genericError") setAttempt(undefined);
                return;
              }
              setAttempt(undefined);
              setValues(Object.fromEntries(participants.map((p) => [p.player_id, ""])));
              setSuccess(true);
              setRevision(game.revision + 1);
              setReviewed(false);
              router.refresh();
              if (round) close();
              else
                requestAnimationFrame(() =>
                  form.current?.querySelector<HTMLInputElement>("input")?.focus(),
                );
            } catch {
              setError("genericError");
            }
          });
        }}
      >
        <div className="score-inputs">
          {participants.map((p, index) => (
            <label key={p.player_id} htmlFor={`score-${p.player_id}`}>
              <span className="score-label">
                <span className={`seat-dot seat-${index}`} aria-hidden />
                {p.name_snapshot}
              </span>
              <div className="score-field">
                <button
                  type="button"
                  className={`minus-toggle ${values[p.player_id].startsWith("-") ? "negative" : ""}`}
                  aria-label={`${t.negativeToggle}: ${p.name_snapshot}`}
                  aria-pressed={values[p.player_id].startsWith("-")}
                  disabled={pending || locked}
                  onClick={() => {
                    setValues((v) => ({
                      ...v,
                      [p.player_id]: v[p.player_id].startsWith("-")
                        ? v[p.player_id].slice(1)
                        : `-${v[p.player_id]}`,
                    }));
                    setSuccess(false);
                  }}
                >
                  <Minus size={18} />
                </button>
                <input
                  id={`score-${p.player_id}`}
                  name={p.player_id}
                  inputMode="numeric"
                  type="text"
                  pattern="-?[0-9]+"
                  maxLength={11}
                  autoComplete="off"
                  placeholder="0"
                  required
                  disabled={pending || locked}
                  value={values[p.player_id]}
                  onChange={(event) => {
                    setValues((v) => ({ ...v, [p.player_id]: event.target.value }));
                    setSuccess(false);
                  }}
                  aria-invalid={error === "invalid_scores"}
                  aria-describedby={error ? "round-feedback" : undefined}
                />
              </div>
            </label>
          ))}
        </div>
        <div id="round-feedback">
          <Feedback error={error} success={success ? t.roundSaved : undefined} locale={locale} />
        </div>
        {error === "stale_revision" && (
          <button
            className="button secondary"
            type="button"
            onClick={() => {
              router.refresh();
              setReviewed(true);
              setError(undefined);
            }}
          >
            {t.refresh}
          </button>
        )}
        <button className="button primary wide" disabled={pending}>
          <Busy busy={pending} label={t.saving}>
            {locked ? t.tryAgain : round ? t.save : t.saveRound}
            <Check size={18} />
          </Busy>
        </button>
      </form>
    </section>
  );
}

function GameActions({ locale, game, book }: { locale: Locale; game: Game; book: Book }) {
  const t = messages(locale);
  const router = useRouter();
  const [pending, start] = useTransition();
  const [error, setError] = useState<string>();
  const requests = useRef<Record<string, string>>({});
  const hasRounds = book.rounds.some((r) => r.game_id === game.id && !r.voided_at);
  const outcome = gameOutcome(book, game);
  const run = (action: Parameters<typeof changeGame>[0]["action"], prompt?: string) => {
    if (prompt && !window.confirm(prompt)) return;
    requests.current[action] ??= crypto.randomUUID();
    setError(undefined);
    start(async () => {
      try {
        const result = await changeGame({
          gameId: game.id,
          revision: game.revision,
          requestId: requests.current[action],
          action,
        });
        if (result.ok) router.refresh();
        else setError(result.error);
      } catch {
        setError("genericError");
      }
    });
  };
  return (
    <div className="game-actions">
      {game.status === "in_progress" ? (
        <>
          <button
            className="button primary"
            disabled={pending || !hasRounds}
            title={!hasRounds ? t.emptyFinish : undefined}
            onClick={() =>
              run(
                "complete",
                outcome.max < game.target_score ? t.belowTargetConfirm : t.finishConfirm,
              )
            }
          >
            <Trophy size={17} />
            {t.finish}
          </button>
          <button
            className="button subtle"
            disabled={pending}
            onClick={() => run("archive", t.archiveGameConfirm)}
          >
            <Archive size={16} />
            {t.archiveGame}
          </button>
        </>
      ) : (
        <button
          className="button secondary"
          disabled={pending}
          onClick={() =>
            run(
              game.status === "completed" ? "reopen" : "restore",
              game.status === "completed" ? t.reopenConfirm : undefined,
            )
          }
        >
          <RotateCcw size={17} />
          {game.status === "completed" ? t.reopen : t.restoreGame}
        </button>
      )}
      <Feedback error={error} locale={locale} />
      {error === "stale_revision" && (
        <button
          className="text-button"
          onClick={() => {
            router.refresh();
            setError(undefined);
          }}
        >
          {t.refresh}
        </button>
      )}
    </div>
  );
}

function Corner({ reverse = false }: { reverse?: boolean }) {
  return (
    <svg
      className={reverse ? "score-corner reverse" : "score-corner"}
      viewBox="0 0 73 48"
      aria-hidden
    >
      {decks.map((deck) => (
        <use key={deck} className={`art-${deck}`} href={`#ed-${deck.toLowerCase()}-corner`} />
      ))}
    </svg>
  );
}

export function ScoreSheet({ locale, game, book }: { locale: Locale; game: Game; book: Book }) {
  const t = messages(locale);
  const router = useRouter();
  const participants = book.game_players
    .filter((p) => p.game_id === game.id)
    .sort((a, b) => a.seat - b.seat);
  const rounds = book.rounds
    .filter((r) => r.game_id === game.id)
    .sort((a, b) => b.number - a.number);
  const outcome = gameOutcome(book, game);
  const activeRounds = rounds.filter((r) => !r.voided_at);
  const latest = activeRounds[0];
  const lastScores = new Map(
    book.round_scores.filter((s) => s.round_id === latest?.id).map((s) => [s.player_id, s.points]),
  );
  const [editing, setEditing] = useState<Round>();
  const [pending, start] = useTransition();
  const [error, setError] = useState<string>();
  const [voidAttempt, setVoidAttempt] = useState<Attempt>();
  const changes = book.round_revisions
    .filter((h) => rounds.some((r) => r.id === h.round_id) && h.action !== "create")
    .sort((a, b) => b.created_at.localeCompare(a.created_at));
  const dirtyCheck = () =>
    !document.querySelector('form[data-dirty="true"]') || window.confirm(t.unsaved);
  const voidRound = (round: Round) => {
    if (!window.confirm(t.voidConfirm)) return;
    const attempt = voidAttempt ?? {
      gameId: game.id,
      revision: game.revision,
      requestId: crypto.randomUUID(),
      scores: {},
      roundId: round.id,
      void: true,
    };
    setVoidAttempt(attempt);
    setError(undefined);
    start(async () => {
      try {
        const result = await saveRound(attempt);
        if (result.ok) {
          setVoidAttempt(undefined);
          router.refresh();
        } else {
          setError(result.error);
          if (result.error !== "genericError") setVoidAttempt(undefined);
        }
      } catch {
        setError("genericError");
      }
    });
  };
  return (
    <>
      <div className="scoreboard" style={{ "--seats": participants.length } as React.CSSProperties}>
        {participants.map((p, index) => {
          const leading =
            latest && outcome.leaders.length === 1 && outcome.leaders[0] === p.player_id;
          const previous = lastScores.get(p.player_id);
          return (
            <div className={`scoreboard-player ${leading ? "is-leader" : ""}`} key={p.player_id}>
              <Corner />
              <Corner reverse />
              <div className="scoreboard-name">
                <span className={`seat-dot seat-${index}`} aria-hidden />
                <span>{p.name_snapshot}</span>
                {game.status === "completed" && outcome.winner === p.player_id && (
                  <Trophy size={17} />
                )}
              </div>
              <span
                className={`big-score ${outcome.totals[p.player_id] < 0 ? "negative-score" : ""}`}
              >
                {number(outcome.totals[p.player_id], locale)}
              </span>
              <span className="scoreboard-caption">
                {leading ? (
                  <>
                    <Crown size={15} aria-hidden />
                    {game.status === "completed" ? t.winner : t.leader}
                  </>
                ) : game.status === "completed" && outcome.leaders.includes(p.player_id) ? (
                  t.draw
                ) : previous === undefined ? (
                  t.points
                ) : (
                  <>
                    {t.lastRound} {previous > 0 ? "+" : ""}
                    {number(previous, locale)}
                  </>
                )}
              </span>
            </div>
          );
        })}
      </div>
      {game.status === "in_progress" && outcome.max >= game.target_score && (
        <p className="target-banner">
          <Trophy size={18} />
          {t.targetReached}
        </p>
      )}
      {game.status !== "in_progress" && (
        <p className="state-banner">
          {game.status === "completed" ? t.completedHint : t.archivedHint}
        </p>
      )}
      <div className={`sheet-layout ${game.status !== "in_progress" ? "read-only" : ""}`}>
        <section className="surface history-sheet">
          <div className="section-heading">
            <h2>{t.scoreHistory}</h2>
            <span className="muted">
              {activeRounds.length}{" "}
              {activeRounds.length === 1
                ? t.round.toLowerCase()
                : locale === "pl" &&
                    new Intl.PluralRules(locale).select(activeRounds.length) === "many"
                  ? t.roundsMany
                  : t.roundCount}
            </span>
          </div>
          {!rounds.length ? (
            <div className="empty-sheet">
              <span className="empty-suit" aria-hidden="true">
                ♣
              </span>
              <h3>{t.noRounds}</h3>
              <p>{t.noRoundsHint}</p>
            </div>
          ) : (
            <div className="table-scroll" tabIndex={0} role="region" aria-label={t.scoreHistory}>
              <table className="scores-table">
                <thead>
                  <tr>
                    <th scope="col">{t.round}</th>
                    {participants.map((p, index) => (
                      <th scope="col" key={p.player_id}>
                        <span className={`seat-dot seat-${index}`} aria-hidden />
                        {p.name_snapshot}
                      </th>
                    ))}
                    {game.status === "in_progress" && (
                      <th scope="col">
                        <span className="sr-only">{t.edit}</span>
                      </th>
                    )}
                  </tr>
                </thead>
                <tbody>
                  {rounds.map((round) => (
                    <tr key={round.id} className={round.voided_at ? "voided-row" : ""}>
                      <th scope="row">
                        <span>{round.number}</span>
                        {round.voided_at ? (
                          <small>{t.voided}</small>
                        ) : round.revision > 0 ? (
                          <small>{t.corrected}</small>
                        ) : null}
                      </th>
                      {participants.map((p) => {
                        const points =
                          book.round_scores.find(
                            (s) => s.round_id === round.id && s.player_id === p.player_id,
                          )?.points ?? 0;
                        return (
                          <td key={p.player_id} className={points < 0 ? "negative-score" : ""}>
                            {number(points, locale)}
                          </td>
                        );
                      })}
                      {game.status === "in_progress" && (
                        <td className="round-tools">
                          {!round.voided_at && (
                            <>
                              <button
                                className="icon-button"
                                aria-label={`${t.editRound} ${round.number}`}
                                title={t.editRound}
                                disabled={pending}
                                onClick={() => {
                                  if (!dirtyCheck()) return;
                                  setEditing(round);
                                  document
                                    .getElementById("round-entry")
                                    ?.scrollIntoView({ behavior: "instant", block: "center" });
                                }}
                              >
                                <PenLine size={16} />
                              </button>
                              <button
                                className="icon-button danger"
                                aria-label={`${t.voidRound} ${round.number}`}
                                title={t.voidRound}
                                disabled={pending}
                                onClick={() => voidRound(round)}
                              >
                                <Ban size={16} />
                              </button>
                            </>
                          )}
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr>
                    <th scope="row">{t.total}</th>
                    {participants.map((p) => (
                      <td key={p.player_id}>{number(outcome.totals[p.player_id], locale)}</td>
                    ))}
                    {game.status === "in_progress" && <td />}
                  </tr>
                </tfoot>
              </table>
            </div>
          )}
          <Feedback error={error} locale={locale} />
        </section>
        {game.status === "in_progress" && (
          <RoundForm
            key={editing?.id ?? "new"}
            locale={locale}
            game={game}
            participants={participants}
            book={book}
            round={editing}
            close={() => setEditing(undefined)}
          />
        )}
      </div>
      <GameActions key={game.revision} locale={locale} game={game} book={book} />
      <details className="revision-history">
        <summary>
          <History size={17} />
          {t.history}
          <span>{changes.length}</span>
        </summary>
        {!changes.length ? (
          <p className="help-text">{t.noHistory}</p>
        ) : (
          <ol>
            {changes.map((change) => (
              <li key={change.id}>
                <div>
                  <strong>
                    {t.round} {rounds.find((r) => r.id === change.round_id)?.number}
                  </strong>
                  <span>
                    {change.action === "void" ? t.voided : t.corrected} ·{" "}
                    {date(change.created_at, locale)}
                  </span>
                </div>
                <p>
                  {participants.map((p) => (
                    <span key={p.player_id}>
                      {p.name_snapshot}:{" "}
                      <span className="muted">{change.before_scores?.[p.player_id] ?? "—"}</span> →{" "}
                      {change.after_scores[p.player_id] ?? "—"}
                    </span>
                  ))}
                </p>
              </li>
            ))}
          </ol>
        )}
      </details>
    </>
  );
}
