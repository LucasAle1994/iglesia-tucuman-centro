"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

import { ApiError } from "@/lib/api/client";
import { getGameHistory, getGameHistoryResults } from "@/lib/api/game";
import type { GameHistoryEntry, GameRankingEntry } from "@/types/game";

import styles from "./page.module.css";

function formatTime(milliseconds: number): string {
  const totalSeconds = Math.ceil(Math.max(0, milliseconds) / 1000);
  return `${String(Math.floor(totalSeconds / 60)).padStart(2, "0")}:${String(totalSeconds % 60).padStart(2, "0")}`;
}

export default function ContestHistoryPage() {
  const router = useRouter();
  const [games, setGames] = useState<GameHistoryEntry[]>([]);
  const [selectedGameId, setSelectedGameId] = useState<string | null>(null);
  const [ranking, setRanking] = useState<GameRankingEntry[] | null>(null);
  const [loadingGames, setLoadingGames] = useState(true);
  const [loadingRanking, setLoadingRanking] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const selectionRequestId = useRef(0);

  useEffect(() => {
    let active = true;

    const load = async () => {
      try {
        const history = await getGameHistory();
        if (active) {
          setGames(history);
          setErrorMessage("");
        }
      } catch (error) {
        if (!active) return;
        if (error instanceof ApiError && error.status === 401) {
          router.replace("/admin/login");
          return;
        }
        setErrorMessage(
          error instanceof ApiError
            ? error.message
            : "No se pudo consultar el historial de concursos.",
        );
      } finally {
        if (active) setLoadingGames(false);
      }
    };

    void load();
    return () => {
      active = false;
    };
  }, [router]);

  const selectGame = async (game: GameHistoryEntry) => {
    const requestId = ++selectionRequestId.current;
    setSelectedGameId(game.id);
    setRanking(null);
    setErrorMessage("");
    if (game.status !== "FINISHED") return;

    setLoadingRanking(true);
    try {
      const results = await getGameHistoryResults(game.id);
      if (
        requestId === selectionRequestId.current &&
        results.gameId === game.id
      ) {
        setRanking(results.ranking);
      }
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        router.replace("/admin/login");
        return;
      }
      if (requestId === selectionRequestId.current) {
        setErrorMessage(
          error instanceof ApiError
            ? error.message
            : "No se pudo consultar el ranking del concurso seleccionado.",
        );
      }
    } finally {
      if (requestId === selectionRequestId.current) {
        setLoadingRanking(false);
      }
    }
  };

  const selectedGame = games.find((game) => game.id === selectedGameId);

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div>
          <p className={styles.kicker}>CUENTA REGRESIVA</p>
          <h1 className={styles.title}>Historial de concursos</h1>
        </div>
        <button type="button" className={styles.backButton} onClick={() => router.push("/admin/concurso")}>
          Volver al concurso actual
        </button>
      </header>

      {errorMessage && <p className={styles.error}>{errorMessage}</p>}
      {loadingGames ? (
        <p className={styles.status}>Cargando historial…</p>
      ) : games.length === 0 ? (
        <p className={styles.status}>Todavía no hay concursos en el historial.</p>
      ) : (
        <div className={styles.layout}>
          <section className={styles.gameList} aria-label="Concursos anteriores">
            {games.map((game) => (
              <button
                type="button"
                key={game.id}
                className={`${styles.gameRow} ${selectedGameId === game.id ? styles.gameRowActive : ""}`}
                onClick={() => void selectGame(game)}
              >
                <span className={styles.gameDate}>
                  {new Date(game.createdAt).toLocaleString("es-AR")}
                </span>
                <span className={styles.gameStatus}>{game.status}</span>
                <span className={styles.revealState}>
                  {game.resultsRevealed ? "Resultados revelados" : "Resultados no revelados"}
                </span>
              </button>
            ))}
          </section>

          <section className={styles.rankingPanel} aria-live="polite">
            {!selectedGame ? (
              <p className={styles.status}>Seleccioná un concurso para consultar su ranking.</p>
            ) : (
              <>
                <div className={styles.rankingHeader}>
                  <div>
                    <p className={styles.kicker}>CONCURSO SELECCIONADO</p>
                    <h2 className={styles.rankingTitle}>
                      {new Date(selectedGame.createdAt).toLocaleString("es-AR")}
                    </h2>
                  </div>
                  <span className={styles.revealBadge}>
                    {selectedGame.resultsRevealed ? "Revelados" : "No revelados"}
                  </span>
                </div>

                {selectedGame.status !== "FINISHED" ? (
                  <p className={styles.status}>El concurso todavía no finalizó.</p>
                ) : loadingRanking ? (
                  <p className={styles.status}>Cargando ranking histórico…</p>
                ) : ranking?.length === 0 ? (
                  <p className={styles.status}>No hubo participantes en este concurso.</p>
                ) : ranking ? (
                  <ol className={styles.rankingList}>
                    {ranking.map((entry) => (
                      <li className={styles.rankingRow} key={`${selectedGame.id}-${entry.position}`}>
                        <span className={styles.position}>{entry.position}</span>
                        <span className={styles.name}>{entry.publicName}</span>
                        <span className={styles.correct}>{entry.correctAnswers} aciertos</span>
                        <span className={styles.time}>{formatTime(entry.usedTime)}</span>
                      </li>
                    ))}
                  </ol>
                ) : (
                  <p className={styles.status}>Seleccioná nuevamente para cargar el ranking.</p>
                )}
              </>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
