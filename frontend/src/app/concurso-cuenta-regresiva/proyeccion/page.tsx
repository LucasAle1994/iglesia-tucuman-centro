"use client";

import { useEffect, useRef, useState } from "react";

import { ApiError } from "@/lib/api/client";
import { getGameResults, getGameStatus } from "@/lib/api/game";
import type { GameRankingEntry, GameStatus } from "@/types/game";

import styles from "./page.module.css";

type ProjectionStatus = GameStatus | "NO_GAME" | "CONNECTING";

const POLL_INTERVAL_MS = 2000;
const PRESENTATION_STEP_MS = 6000;

const STATUS_COPY: Record<ProjectionStatus, { title: string; message: string }> = {
  READY: {
    title: "EL CONCURSO ESTÁ POR COMENZAR",
    message: "Esperando que el administrador inicie...",
  },
  RUNNING: {
    title: "EL JUEGO HA COMENZADO",
    message: "El concurso está en marcha.",
  },
  FINISHED: {
    title: "CONCURSO FINALIZADO",
    message: "Los resultados están listos. Esperando la revelación...",
  },
  NO_GAME: {
    title: "PRÓXIMO CONCURSO",
    message: "Todavía no hay un concurso preparado.",
  },
  CONNECTING: {
    title: "EN UN MOMENTO",
    message: "Preparando la pantalla del concurso...",
  },
};

function getValidPresentationTimestamp(
  finishedAt: string | null,
  presentationStartedAt: string | null,
): string | null {
  if (!finishedAt || !presentationStartedAt) {
    return null;
  }

  const finishedAtMs = new Date(finishedAt).getTime();
  const presentationStartedAtMs = new Date(presentationStartedAt).getTime();

  return Number.isFinite(finishedAtMs) &&
    Number.isFinite(presentationStartedAtMs) &&
    presentationStartedAtMs >= finishedAtMs
    ? presentationStartedAt
    : null;
}

export default function ConcursoProyeccionPage() {
  const [status, setStatus] = useState<ProjectionStatus>("CONNECTING");
  const [remainingTimeMs, setRemainingTimeMs] = useState(0);
  const [lastSyncedAt, setLastSyncedAt] = useState(0);
  const [clockNow, setClockNow] = useState(0);
  const [resultsRevealed, setResultsRevealed] = useState(false);
  const [ranking, setRanking] = useState<Array<Omit<GameRankingEntry, "usedTime">>>([]);
  const [gameId, setGameId] = useState<string | null>(null);
  const [presentationStartedAt, setPresentationStartedAt] = useState<string | null>(null);
  const [presentationNow, setPresentationNow] = useState(Date.now());
  const [presentationElapsedMs, setPresentationElapsedMs] = useState(0);
  const [presentationSyncedAt, setPresentationSyncedAt] = useState(Date.now());
  const loadedResultsGameId = useRef<string | null>(null);
  const requestInFlight = useRef(false);

  useEffect(() => {
    let isMounted = true;

    const refreshStatus = async () => {
      if (requestInFlight.current) {
        return;
      }

      requestInFlight.current = true;

      try {
        const response = await getGameStatus();
        if (isMounted) {
          setStatus(response.status);
          setRemainingTimeMs(response.remainingTimeMs);
          setLastSyncedAt(Date.now());
          setResultsRevealed(response.resultsRevealed);
          setGameId(response.id);
          setPresentationStartedAt(
            getValidPresentationTimestamp(
              response.finishedAt,
              response.winnerPresentationStartedAt,
            ),
          );
          setPresentationElapsedMs(response.winnerPresentationElapsedMs);
          setPresentationSyncedAt(Date.now());

          if (response.status !== "FINISHED" || !response.resultsRevealed) {
            loadedResultsGameId.current = null;
            setRanking([]);
          } else if (loadedResultsGameId.current !== response.id) {
            setRanking([]);
            const results = await getGameResults();
            if (isMounted && results.resultsRevealed) {
              loadedResultsGameId.current = results.gameId;
              setRanking(results.ranking ?? []);
            }
          }
        }
      } catch (error) {
        if (isMounted && error instanceof ApiError && error.status === 404) {
          setStatus("NO_GAME");
          setRemainingTimeMs(0);
          setLastSyncedAt(Date.now());
          setResultsRevealed(false);
          setGameId(null);
          setPresentationStartedAt(null);
          setPresentationElapsedMs(0);
          setPresentationSyncedAt(Date.now());
          loadedResultsGameId.current = null;
          setRanking([]);
        }
      } finally {
        requestInFlight.current = false;
      }
    };

    void refreshStatus();
    const intervalId = window.setInterval(() => {
      void refreshStatus();
    }, POLL_INTERVAL_MS);

    return () => {
      isMounted = false;
      window.clearInterval(intervalId);
    };
  }, []);

  useEffect(() => {
    if (status !== "FINISHED" || !resultsRevealed || !presentationStartedAt || ranking.length === 0) {
      return;
    }

    const intervalId = window.setInterval(() => setPresentationNow(Date.now()), 250);
    return () => window.clearInterval(intervalId);
  }, [presentationStartedAt, ranking.length, resultsRevealed, status]);

  useEffect(() => {
    if (status !== "RUNNING") {
      return;
    }

    setClockNow(Date.now());
    const intervalId = window.setInterval(() => setClockNow(Date.now()), 1000);
    return () => window.clearInterval(intervalId);
  }, [status]);

  const copy = STATUS_COPY[status];
  const signalClass = status === "RUNNING" ? styles.signalActive : "";
  const displayedRemainingMs = Math.max(
    0,
    remainingTimeMs - (clockNow - lastSyncedAt),
  );
  const remainingSeconds = Math.ceil(displayedRemainingMs / 1000);
  const remainingLabel = `${String(Math.floor(remainingSeconds / 60)).padStart(2, "0")}:${String(remainingSeconds % 60).padStart(2, "0")}`;
  const availableWinners = ranking.slice(0, 3);
  const elapsedPresentationMs = presentationStartedAt
    ? presentationElapsedMs + Math.max(0, presentationNow - presentationSyncedAt)
    : 0;
  const presentationIndex = Math.floor(elapsedPresentationMs / PRESENTATION_STEP_MS);
  const presentationOrder = [...availableWinners].reverse();
  const finalPodiumOrder = [...availableWinners].sort(
    (left, right) => left.position - right.position,
  );
  const presentationDurationMs = presentationOrder.length * PRESENTATION_STEP_MS;
  const presentationComplete = Boolean(
    presentationStartedAt &&
    presentationOrder.length > 0 &&
    elapsedPresentationMs >= presentationDurationMs,
  );
  const presentingWinner = presentationStartedAt && !presentationComplete
    ? presentationOrder[presentationIndex]
    : undefined;
  const projectionTitle =
    status === "FINISHED" && resultsRevealed
      ? presentationStartedAt
        ? "GANADORES"
        : "LOS RESULTADOS ESTÁN LISTOS"
      : copy.title;

  return (
    <main className={styles.page} aria-live="polite" aria-atomic="true">
      <div className={styles.atmosphere} aria-hidden="true" />
      <section className={`${styles.stage} ${presentingWinner ? styles.stageWithWinner : ""}`}>
        <div className={`${styles.trophyGroup} ${signalClass}`} aria-hidden="true">
          <svg className={`${styles.trophy} ${styles.trophySilver}`} viewBox="0 0 48 56" fill="none">
            <path d="M14 5h20v13c0 9-4 15-10 15s-10-6-10-15V5Z" fill="currentColor" />
            <path d="M14 10H6v5c0 8 5 12 12 12M34 10h8v5c0 8-5 12-12 12" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
            <path d="M21 33h6v8h-6zM15 42h18v5H15z" fill="currentColor" />
            <path d="M19 9h10" stroke="#fff" strokeOpacity=".55" strokeWidth="2" strokeLinecap="round" />
          </svg>
          <svg className={`${styles.trophy} ${styles.trophyGold}`} viewBox="0 0 48 56" fill="none">
            <path d="M14 5h20v13c0 9-4 15-10 15s-10-6-10-15V5Z" fill="currentColor" />
            <path d="M14 10H6v5c0 8 5 12 12 12M34 10h8v5c0 8-5 12-12 12" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
            <path d="M21 33h6v8h-6zM15 42h18v5H15z" fill="currentColor" />
            <path d="M19 9h10" stroke="#fff" strokeOpacity=".55" strokeWidth="2" strokeLinecap="round" />
          </svg>
          <svg className={`${styles.trophy} ${styles.trophyBronze}`} viewBox="0 0 48 56" fill="none">
            <path d="M14 5h20v13c0 9-4 15-10 15s-10-6-10-15V5Z" fill="currentColor" />
            <path d="M14 10H6v5c0 8 5 12 12 12M34 10h8v5c0 8-5 12-12 12" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
            <path d="M21 33h6v8h-6zM15 42h18v5H15z" fill="currentColor" />
            <path d="M19 9h10" stroke="#fff" strokeOpacity=".55" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </div>
        <p className={styles.brand}>CUENTA REGRESIVA</p>
        <div className={styles.divider} aria-hidden="true">
          <span />
        </div>
        <h1 className={styles.title}>{projectionTitle}</h1>
        {status === "RUNNING" && (
          <p className={styles.countdown} aria-label={`Tiempo restante ${remainingLabel}`}>
            {remainingLabel}
          </p>
        )}
        {status === "FINISHED" && resultsRevealed ? (
          <>
            {ranking.length === 0 ? (
              <p className={styles.emptyResults}>
                No hubo participantes en este concurso
              </p>
            ) : presentingWinner ? (
              <section
                className={`${styles.winnerPresentation} ${styles[`place${presentingWinner.position}`]}`}
                key={`${gameId}-${presentationStartedAt}-${presentingWinner.position}`}
                aria-live="polite"
              >
                <div className={styles.winnerPlace}>
                  <svg className={styles.winnerMedal} viewBox="0 0 36 44" aria-hidden="true">
                    <path d="M8 2h9l4 15-7 5L7 17z" fill="currentColor" opacity=".78" />
                    <path d="M19 2h9l-1 15-7 5-5-7z" fill="currentColor" opacity=".48" />
                    <circle cx="18" cy="27" r="11" fill="currentColor" />
                    <circle cx="18" cy="27" r="8" fill="none" stroke="#fff" strokeOpacity=".65" strokeWidth="1.2" />
                    <path d="m18 20 1.8 4 4.3.5-3.2 2.9.9 4.2-3.8-2.1-3.8 2.1.9-4.2-3.2-2.9 4.3-.5z" fill="#172033" />
                  </svg>
                  <span>
                    {presentingWinner.position === 3
                      ? "3er PUESTO"
                      : presentingWinner.position === 2
                        ? "2do PUESTO"
                        : "1er PUESTO"}
                  </span>
                </div>
                <h2 className={styles.winnerName}>{presentingWinner.publicName}</h2>
                <p className={styles.winnerScore}>
                  {presentingWinner.correctAnswers} aciertos
                </p>
              </section>
            ) : presentationComplete ? (
              <>
                <ol className={`${styles.podium} ${styles.podiumComplete}`}>
                  {finalPodiumOrder.map((entry) => (
                    <li
                      className={`${styles.podiumPlace} ${styles[`place${entry.position}`]}`}
                      key={`${gameId}-${entry.position}-${entry.publicName}`}
                    >
                      <span className={styles.podiumMedal} aria-hidden="true">
                        {entry.position}
                      </span>
                      <span className={styles.podiumIdentity}>
                        <span className={styles.podiumLabel}>
                          {entry.position === 3
                            ? "3er PUESTO"
                            : entry.position === 2
                              ? "2do PUESTO"
                              : "1er PUESTO"}
                        </span>
                        <strong className={styles.podiumName}>{entry.publicName}</strong>
                      </span>
                      <span className={styles.podiumScore}>{entry.correctAnswers} aciertos</span>
                    </li>
                  ))}
                </ol>
              </>
            ) : (
              <section className={styles.presentationWaiting}>
                <p>La presentación comenzará en breve.</p>
              </section>
            )}
          </>
        ) : (
          <p className={styles.message}>{copy.message}</p>
        )}
      </section>
      <span className={styles.edgeLight} aria-hidden="true" />
    </main>
  );
}
