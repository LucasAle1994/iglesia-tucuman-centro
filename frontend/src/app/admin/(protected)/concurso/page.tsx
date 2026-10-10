
"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { FiMonitor } from "react-icons/fi";

import { ApiError } from "@/lib/api/client";
import {
  createGame,
  finishGame,
  getGameHistoryResults,
  getGameStatus,
  getPlayButtonStatus,
  revealGameResults,
  setPlayButtonStatus,
  startWinnerPresentation,
  startGame,
} from "@/lib/api/game";
import type { GameRankingEntry, GameStatus } from "@/types/game";

import styles from "./page.module.css";

function formatRemainingTime(remainingTimeMs: number): string {
  const totalSeconds = Math.ceil(Math.max(0, remainingTimeMs) / 1000);
  return `${String(Math.floor(totalSeconds / 60)).padStart(2, "0")}:${String(totalSeconds % 60).padStart(2, "0")}`;
}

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

export default function AdminGamePage() {
  const router = useRouter();

  const [gameStatus, setGameStatus] = useState<GameStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [remainingTimeMs, setRemainingTimeMs] = useState(0);
  const [resultsRevealed, setResultsRevealed] = useState(false);
  const [ranking, setRanking] = useState<GameRankingEntry[]>([]);
  const [currentGameId, setCurrentGameId] = useState<string | null>(null);
  const [presentationStartedAt, setPresentationStartedAt] =
    useState<string | null>(null);
  const [presentationElapsedMs, setPresentationElapsedMs] = useState(0);
  const [presentationSyncedAt, setPresentationSyncedAt] = useState(Date.now());
  const [clockNow, setClockNow] = useState(Date.now());

  const [playButtonEnabled, setPlayButtonEnabled] = useState(false);
  const [playButtonLoading, setPlayButtonLoading] = useState(false);

  const statusRequestInFlight = useRef(false);
  const rankingLoadedForGameId = useRef<string | null>(null);

  const loadGameStatus = async () => {
    if (statusRequestInFlight.current) {
      return;
    }

    statusRequestInFlight.current = true;

    try {
      // Consultar independientemente la visibilidad del botón JUGAR.
      try {
        const playButtonStatus = await getPlayButtonStatus();
        setPlayButtonEnabled(playButtonStatus.enabled);
      } catch {
        // Un error en esta consulta no debe interrumpir el estado del concurso.
      }

      const status = await getGameStatus();

      setCurrentGameId(status.id);
      setGameStatus(status.status);
      setRemainingTimeMs(status.remainingTimeMs);
      setResultsRevealed(status.resultsRevealed);

      setPresentationStartedAt(
        getValidPresentationTimestamp(
          status.finishedAt,
          status.winnerPresentationStartedAt,
        ),
      );

      setPresentationElapsedMs(status.winnerPresentationElapsedMs);
      setPresentationSyncedAt(Date.now());
      setErrorMessage("");

      if (
        status.status === "FINISHED" &&
        status.resultsRevealed &&
        rankingLoadedForGameId.current !== status.id
      ) {
        const results = await getGameHistoryResults(status.id);
        setRanking(results.ranking ?? []);
        rankingLoadedForGameId.current = status.id;
      } else if (
        status.status !== "FINISHED" ||
        !status.resultsRevealed
      ) {
        setRanking([]);
        rankingLoadedForGameId.current = null;
      }
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        router.replace("/admin/login");
        return;
      }

      if (error instanceof ApiError && error.status === 404) {
        setGameStatus(null);
        setCurrentGameId(null);
        setRemainingTimeMs(0);
        setResultsRevealed(false);
        setPresentationStartedAt(null);
        setPresentationElapsedMs(0);
        setPresentationSyncedAt(Date.now());
        setRanking([]);
        rankingLoadedForGameId.current = null;
        setErrorMessage("");
        return;
      }

      setErrorMessage(
        error instanceof ApiError
          ? error.message
          : "No se pudo consultar el estado del concurso.",
      );
    } finally {
      statusRequestInFlight.current = false;
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadGameStatus();

    const intervalId = window.setInterval(() => {
      if (!actionLoading && !playButtonLoading) {
        void loadGameStatus();
      }
    }, 2000);

    return () => window.clearInterval(intervalId);
  }, [router, gameStatus, actionLoading, playButtonLoading]);

  useEffect(() => {
    if (gameStatus !== "RUNNING" && !presentationStartedAt) {
      return;
    }

    const intervalId = window.setInterval(
      () => setClockNow(Date.now()),
      1000,
    );

    return () => window.clearInterval(intervalId);
  }, [gameStatus, presentationStartedAt]);

  useEffect(() => {
    if (gameStatus !== "RUNNING") {
      setRemainingTimeMs(0);
      return;
    }

    const intervalId = window.setInterval(() => {
      setRemainingTimeMs((remaining) => Math.max(0, remaining - 1000));
    }, 1000);

    return () => window.clearInterval(intervalId);
  }, [gameStatus]);

  const handleTogglePlayButton = async () => {
    if (!gameStatus || playButtonLoading) {
      return;
    }

    setPlayButtonLoading(true);
    setErrorMessage("");

    try {
      const updated = await setPlayButtonStatus(!playButtonEnabled);
      setPlayButtonEnabled(updated.enabled);
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        router.replace("/admin/login");
        return;
      }

      setErrorMessage(
        error instanceof ApiError
          ? error.message
          : "No se pudo actualizar la visibilidad del botón JUGAR.",
      );
    } finally {
      setPlayButtonLoading(false);
    }
  };

  const handlePrimaryAction = async () => {
    setActionLoading(true);

    try {
      if (!gameStatus) {
        const createdGame = await createGame();

        setGameStatus(createdGame.status);
        setCurrentGameId(createdGame.id);
        setRemainingTimeMs(createdGame.remainingTimeMs);
        setResultsRevealed(createdGame.resultsRevealed);

        setPresentationStartedAt(
          getValidPresentationTimestamp(
            createdGame.finishedAt,
            createdGame.winnerPresentationStartedAt,
          ),
        );

        setRanking([]);
        rankingLoadedForGameId.current = null;
        return;
      }

      if (gameStatus === "READY") {
        const startedGame = await startGame();

        setCurrentGameId(startedGame.id);
        setGameStatus(startedGame.status);
        setRemainingTimeMs(startedGame.remainingTimeMs);
        setResultsRevealed(startedGame.resultsRevealed);

        setPresentationStartedAt(
          getValidPresentationTimestamp(
            startedGame.finishedAt,
            startedGame.winnerPresentationStartedAt,
          ),
        );

        return;
      }

      if (gameStatus === "RUNNING") {
        const confirmed = window.confirm(
          "¿Finalizar el concurso en curso? Esta acción no se puede deshacer.",
        );

        if (!confirmed) {
          return;
        }

        const finishedGame = await finishGame();

        setGameStatus(finishedGame.status);
        setRemainingTimeMs(finishedGame.remainingTimeMs);
        setResultsRevealed(finishedGame.resultsRevealed);

        setPresentationStartedAt(
          getValidPresentationTimestamp(
            finishedGame.finishedAt,
            finishedGame.winnerPresentationStartedAt,
          ),
        );

        return;
      }

      if (gameStatus === "FINISHED" && !resultsRevealed) {
        const revealedGame = await revealGameResults();

        setResultsRevealed(revealedGame.resultsRevealed);

        setPresentationStartedAt(
          getValidPresentationTimestamp(
            revealedGame.finishedAt,
            revealedGame.winnerPresentationStartedAt,
          ),
        );

        const results = await getGameHistoryResults(revealedGame.id);

        setRanking(results.ranking ?? []);
        rankingLoadedForGameId.current = revealedGame.id;
      }
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        router.replace("/admin/login");
        return;
      }

      setErrorMessage(
        error instanceof ApiError
          ? error.message
          : "No se pudo ejecutar la acción del concurso.",
      );
    } finally {
      setActionLoading(false);
    }
  };

  const primaryLabel =
    !gameStatus
      ? "PREPARAR CONCURSO"
      : gameStatus === "READY"
        ? "INICIAR"
        : gameStatus === "RUNNING"
          ? "FINALIZAR"
          : resultsRevealed
            ? ""
            : "REVELAR RESULTADOS";

  const presentationDurationMs = Math.min(ranking.length, 3) * 6000;

  const elapsedPresentationMs = presentationStartedAt
    ? presentationElapsedMs +
      Math.max(0, clockNow - presentationSyncedAt)
    : 0;

  const presentationInProgress = Boolean(
    presentationStartedAt &&
      ranking.length > 0 &&
      elapsedPresentationMs < presentationDurationMs,
  );

  const presentationComplete = Boolean(
    presentationStartedAt &&
      ranking.length > 0 &&
      elapsedPresentationMs >= presentationDurationMs,
  );

  const handleCreateGame = async () => {
    setActionLoading(true);

    try {
      const createdGame = await createGame();

      setGameStatus(createdGame.status);
      setCurrentGameId(createdGame.id);
      setRemainingTimeMs(createdGame.remainingTimeMs);
      setResultsRevealed(createdGame.resultsRevealed);

      setPresentationStartedAt(
        getValidPresentationTimestamp(
          createdGame.finishedAt,
          createdGame.winnerPresentationStartedAt,
        ),
      );

      setPresentationElapsedMs(createdGame.winnerPresentationElapsedMs);
      setPresentationSyncedAt(Date.now());
      setRanking([]);
      rankingLoadedForGameId.current = null;
      setErrorMessage("");
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        router.replace("/admin/login");
        return;
      }

      setErrorMessage(
        error instanceof ApiError
          ? error.message
          : "No se pudo preparar un nuevo concurso.",
      );
    } finally {
      setActionLoading(false);
    }
  };

  const handlePresentWinners = async () => {
    if (!currentGameId || ranking.length === 0) {
      return;
    }

    setActionLoading(true);

    try {
      const updated = await startWinnerPresentation(currentGameId);

      setErrorMessage("");
      setCurrentGameId(updated.id);

      setPresentationStartedAt(
        getValidPresentationTimestamp(
          updated.finishedAt,
          updated.winnerPresentationStartedAt,
        ),
      );

      setPresentationElapsedMs(updated.winnerPresentationElapsedMs);
      setPresentationSyncedAt(Date.now());
    } catch (error) {
      setErrorMessage(
        error instanceof ApiError
          ? error.message
          : "No se pudo iniciar la presentación de ganadores.",
      );
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className={styles.page}>
      <div className={styles.card}>
        <div className={styles.projectionAccessRow}>
          <button
            type="button"
            className={`${styles.secondaryButton} ${styles.projectionButton}`}
            onClick={() =>
              window.open(
                "/concurso-cuenta-regresiva/proyeccion",
                "_blank",
                "noopener,noreferrer",
              )
            }
          >
            <FiMonitor aria-hidden="true" />
            <span>ABRIR PROYECCIÓN</span>
          </button>
        </div>

        <p className={styles.kicker}>CUENTA REGRESIVA</p>
        <h1 className={styles.title}>Concurso</h1>

        <section className={styles.stateBox}>
          <span className={styles.stateLabel}>Acceso de participantes</span>

          <strong className={styles.stateValue}>
            Botón JUGAR: {playButtonEnabled ? "ACTIVADO" : "DESACTIVADO"}
          </strong>

          <button
            type="button"
            className={
              playButtonEnabled
                ? styles.secondaryButton
                : styles.primaryButton
            }
            onClick={() => void handleTogglePlayButton()}
            disabled={loading || !gameStatus || playButtonLoading}
          >
            {playButtonLoading
              ? "Actualizando…"
              : playButtonEnabled
                ? "DESACTIVAR JUGAR"
                : "ACTIVAR JUGAR"}
          </button>

          {!gameStatus && !loading && (
            <p className={styles.status}>
              Primero prepará el concurso para habilitar este control.
            </p>
          )}
        </section>

        {loading && <p className={styles.status}>Cargando estado…</p>}

        {!loading && errorMessage && (
          <p className={styles.statusError}>{errorMessage}</p>
        )}

        {!loading && !errorMessage && (
          <div className={styles.stateBox}>
            <span className={styles.stateLabel}>Estado actual</span>
            <strong className={styles.stateValue}>
              {gameStatus ?? "SIN GAME"}
            </strong>

            {gameStatus === "RUNNING" && (
              <div className={styles.timerRow}>
                <span>Tiempo restante</span>
                <strong>{formatRemainingTime(remainingTimeMs)}</strong>
              </div>
            )}
          </div>
        )}

        {!loading && gameStatus === "FINISHED" && resultsRevealed && (
          <section className={styles.resultsSection}>
            <h2 className={styles.resultsTitle}>Resultados revelados</h2>

            {ranking.length === 0 ? (
              <p className={styles.status}>
                No hubo participantes en este concurso
              </p>
            ) : (
              <ol className={styles.resultsList}>
                {ranking.map((entry) => (
                  <li key={`${entry.position}-${entry.publicName}`}>
                    <span>
                      {entry.position}. {entry.publicName}
                    </span>
                    <strong>
                      {entry.correctAnswers} aciertos ·{" "}
                      {formatRemainingTime(entry.usedTime)}
                    </strong>
                  </li>
                ))}
              </ol>
            )}
          </section>
        )}

        {!loading && primaryLabel && (
          <button
            type="button"
            className={styles.primaryButton}
            onClick={() => void handlePrimaryAction()}
            disabled={actionLoading}
          >
            {actionLoading ? "Procesando…" : primaryLabel}
          </button>
        )}

        {!loading &&
          gameStatus === "FINISHED" &&
          resultsRevealed &&
          !presentationStartedAt &&
          ranking.length > 0 && (
            <button
              type="button"
              className={styles.secondaryButton}
              onClick={() => void handlePresentWinners()}
              disabled={actionLoading}
            >
              PRESENTAR GANADORES
            </button>
          )}

        {!loading &&
          gameStatus === "FINISHED" &&
          resultsRevealed &&
          presentationInProgress && (
            <p className={styles.presentationStatus} role="status">
              Presentación en curso
            </p>
          )}

        {!loading &&
          gameStatus === "FINISHED" &&
          resultsRevealed &&
          presentationComplete && (
            <p className={styles.presentationStatus} role="status">
              PRESENTACIÓN FINALIZADA
            </p>
          )}

        {!loading &&
          gameStatus === "FINISHED" &&
          resultsRevealed &&
          ranking.length === 0 && (
            <p className={styles.status}>
              No hubo participantes en este concurso
            </p>
          )}

        {!loading && gameStatus === "FINISHED" && resultsRevealed && (
          <button
            type="button"
            className={styles.createGameButton}
            onClick={() => void handleCreateGame()}
            disabled={actionLoading}
            hidden={presentationInProgress}
          >
            CREAR NUEVO CONCURSO
          </button>
        )}
      </div>
    </div>
  );
}
