"use client";

import { useEffect, useRef, useState } from "react";

import { ApiError } from "@/lib/api/client";
import {
  answerQuestion,
  disqualifyParticipation,
  getCurrentQuestion,
  getParticipationSession,
  joinGame,
  startParticipation,
} from "@/lib/api/game";
import type {
  ParticipationSessionResponse,
  Question,
  QuestionOption,
} from "@/types/game";

import styles from "./GameEntry.module.css";

type ScreenState =
  | "recovering"
  | "entry"
  | "waiting"
  | "question"
  | "final"
  | "disqualified"
  | "game-finished"
  | "error";

type ErrorOrigin = "entry" | "recovery" | "game" | null;

interface StoredParticipationSession {
  participationId: string;
  gameId: string;
}

const DEFAULT_TIME_LIMIT = 30;
const PARTICIPATION_STORAGE_KEY = "cuenta-regresiva-participation";

function readStoredParticipation(): StoredParticipationSession | null {
  try {
    const storedValue = window.localStorage.getItem(PARTICIPATION_STORAGE_KEY);
    if (!storedValue) return null;

    const parsed = JSON.parse(storedValue) as Partial<StoredParticipationSession>;
    if (
      typeof parsed.participationId !== "string" ||
      typeof parsed.gameId !== "string"
    ) {
      window.localStorage.removeItem(PARTICIPATION_STORAGE_KEY);
      return null;
    }

    return {
      participationId: parsed.participationId,
      gameId: parsed.gameId,
    };
  } catch {
    return null;
  }
}

function storeParticipation(session: StoredParticipationSession): void {
  try {
    window.localStorage.setItem(
      PARTICIPATION_STORAGE_KEY,
      JSON.stringify(session),
    );
  } catch {
    // The current in-memory session can continue if browser storage is unavailable.
  }
}

function clearStoredParticipation(): void {
  try {
    window.localStorage.removeItem(PARTICIPATION_STORAGE_KEY);
  } catch {
    // Storage may be disabled by the browser.
  }
}

export default function GameEntry() {
  const [screen, setScreen] = useState<ScreenState>("recovering");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [activeGameId, setActiveGameId] = useState<string | null>(null);
  const [participationId, setParticipationId] = useState<string | null>(null);
  const [question, setQuestion] = useState<Question | null>(null);
  const [timeLeft, setTimeLeft] = useState(DEFAULT_TIME_LIMIT);
  const [errorMessage, setErrorMessage] = useState("");
  const [errorOrigin, setErrorOrigin] = useState<ErrorOrigin>(null);
  const [showLeaveWarning, setShowLeaveWarning] = useState(false);
  const [isJoining, setIsJoining] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedOption, setSelectedOption] = useState<QuestionOption | null>(null);
  const answerLockRef = useRef(false);
  const joinLockRef = useRef(false);
  const recoveryRequestRef = useRef<{
    participationId: string;
    request: Promise<ParticipationSessionResponse>;
  } | null>(null);
  const sessionPollInFlightRef = useRef(false);
  const startParticipationLockRef = useRef(false);

  const loadQuestion = async (currentParticipationId: string) => {
    const nextQuestion = await getCurrentQuestion(currentParticipationId);
    answerLockRef.current = false;
    setIsSubmitting(false);
    setQuestion(nextQuestion);
    setScreen("question");
  };

  const requestParticipationSession = (currentParticipationId: string) => {
    if (
      recoveryRequestRef.current?.participationId === currentParticipationId
    ) {
      return recoveryRequestRef.current.request;
    }

    const request = getParticipationSession(currentParticipationId);
    const requestRecord = {
      participationId: currentParticipationId,
      request,
    };
    recoveryRequestRef.current = requestRecord;
    void request.then(
      () => {
        if (recoveryRequestRef.current === requestRecord) {
          recoveryRequestRef.current = null;
        }
      },
      () => {
        if (recoveryRequestRef.current === requestRecord) {
          recoveryRequestRef.current = null;
        }
      },
    );
    return request;
  };

  const resumeParticipation = async (
    currentParticipationId: string,
    isActive: () => boolean = () => true,
    allowOneRefresh = true,
    knownSession?: ParticipationSessionResponse,
  ): Promise<void> => {
    const session = knownSession ?? await requestParticipationSession(currentParticipationId);
    if (!isActive()) return;

    setParticipationId(session.participationId);
    setActiveGameId(session.gameId);
    storeParticipation({
      participationId: session.participationId,
      gameId: session.gameId,
    });

    if (session.participationStatus === "DISQUALIFIED") {
      answerLockRef.current = true;
      setQuestion(null);
      setScreen("disqualified");
      return;
    }

    if (session.participationStatus === "FINISHED") {
      answerLockRef.current = true;
      setQuestion(null);
      setScreen("final");
      return;
    }

    if (session.gameStatus === "FINISHED") {
      answerLockRef.current = true;
      setQuestion(null);
      setScreen("game-finished");
      return;
    }

    if (session.gameStatus === "READY") {
      answerLockRef.current = false;
      setScreen("waiting");
      return;
    }

    try {
      if (!session.startedAt) {
        if (startParticipationLockRef.current) return;

        startParticipationLockRef.current = true;
        try {
          await startParticipation(session.participationId);
        } finally {
          startParticipationLockRef.current = false;
        }
      }

      if (!isActive()) return;
      await loadQuestion(session.participationId);
    } catch (error) {
      if (
        allowOneRefresh &&
        error instanceof ApiError &&
        (error.status === 404 || error.status === 409)
      ) {
        recoveryRequestRef.current = null;
        await resumeParticipation(currentParticipationId, isActive, false);
        return;
      }
      throw error;
    }
  };

  useEffect(() => {
    let isActive = true;

    const recoverSavedSession = async () => {
      const savedSession = readStoredParticipation();
      if (!savedSession) {
        setScreen("entry");
        return;
      }

      setScreen("recovering");
      setParticipationId(savedSession.participationId);
      setActiveGameId(savedSession.gameId);

      try {
        const session = await requestParticipationSession(
          savedSession.participationId,
        );
        if (!isActive) return;

        if (session.gameId !== savedSession.gameId) {
          clearStoredParticipation();
          setParticipationId(null);
          setActiveGameId(null);
          setErrorMessage("La participación guardada no coincide con el concurso actual.");
          setErrorOrigin("entry");
          setScreen("entry");
          return;
        }

        await resumeParticipation(
          savedSession.participationId,
          () => isActive,
          true,
          session,
        );
      } catch (error) {
        if (!isActive) return;

        if (error instanceof ApiError && error.status === 404) {
          clearStoredParticipation();
          setParticipationId(null);
          setActiveGameId(null);
          setErrorMessage("No se pudo recuperar la participación guardada. Ingresá tus datos nuevamente.");
          setErrorOrigin("entry");
          setScreen("entry");
          return;
        }

        setErrorMessage("No se pudo recuperar tu participación. Podés volver a ingresar tus datos.");
        setErrorOrigin("recovery");
        setScreen("error");
      }
    };

    void recoverSavedSession();
    return () => {
      isActive = false;
    };
  }, []);

  const submitAnswer = async (selectedOption: QuestionOption | null) => {
    if (answerLockRef.current) {
      return;
    }

    if (!participationId || !question) {
      return;
    }

    answerLockRef.current = true;
    setSelectedOption(selectedOption);
    setIsSubmitting(true);

    try {
      const result = await answerQuestion(participationId, {
        questionId: question.questionId,
        selectedOption,
      });

      if (result.finished) {
        setQuestion(null);
        setIsSubmitting(false);
        setScreen("final");
        return;
      }

      if (!result.nextQuestion) {
        throw new Error("No se recibió la siguiente pregunta.");
      }

      answerLockRef.current = false;
      setSelectedOption(null);
      setIsSubmitting(false);
      setQuestion(result.nextQuestion);
      setScreen("question");
    } catch (error) {
      if (
        error instanceof ApiError &&
        error.status === 409 &&
        activeGameId &&
        participationId
      ) {
        try {
          const session = await getParticipationSession(participationId);
          if (session.participationStatus === "DISQUALIFIED") {
            answerLockRef.current = true;
            setQuestion(null);
            setIsSubmitting(false);
            setSelectedOption(null);
            setScreen("disqualified");
            return;
          }

          if (session.participationStatus === "FINISHED") {
            answerLockRef.current = true;
            setQuestion(null);
            setIsSubmitting(false);
            setSelectedOption(null);
            setScreen("final");
            return;
          }

          if (session.gameId !== activeGameId || session.gameStatus !== "RUNNING") {
            answerLockRef.current = true;
            setQuestion(null);
            setIsSubmitting(false);
            setSelectedOption(null);
            setScreen("game-finished");
            return;
          }
        } catch {
          // La resolución original conserva su mensaje si la consulta de estado también falla.
        }
      }

      answerLockRef.current = false;
      setSelectedOption(null);
      setIsSubmitting(false);
      const message =
        error instanceof Error ? error.message : "No se pudo registrar la respuesta.";
      setErrorMessage(message);
      setErrorOrigin("game");
      setScreen("error");
    }
  };

  const handleJoin = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (joinLockRef.current) {
      return;
    }

    const trimmedEmail = email.trim();

    if (!fullName.trim() || !trimmedEmail) {
      setErrorMessage("Completá nombre y apellido y correo para participar.");
      setErrorOrigin("entry");
      setScreen("error");
      return;
    }

    joinLockRef.current = true;
    setIsJoining(true);
    setErrorMessage("");
    setErrorOrigin(null);

    try {
      const response = await joinGame({ email: trimmedEmail });
      const session = {
        participationId: response.participationId,
        gameId: response.gameId,
      };
      storeParticipation(session);
      recoveryRequestRef.current = null;
      setScreen("recovering");
      await resumeParticipation(response.participationId);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "No se pudo ingresar al concurso.";
      setErrorMessage(message);
      setErrorOrigin("entry");
      setScreen("error");
    } finally {
      joinLockRef.current = false;
      setIsJoining(false);
    }
  };

  useEffect(() => {
    if (screen !== "waiting" || !participationId) {
      return;
    }

    const intervalId = window.setInterval(async () => {
      if (sessionPollInFlightRef.current) return;
      sessionPollInFlightRef.current = true;

      try {
        const session = await getParticipationSession(participationId);
        setActiveGameId(session.gameId);

        if (session.participationStatus === "DISQUALIFIED") {
          answerLockRef.current = true;
          setScreen("disqualified");
          window.clearInterval(intervalId);
          return;
        }

        if (session.participationStatus === "FINISHED") {
          answerLockRef.current = true;
          setScreen("final");
          window.clearInterval(intervalId);
          return;
        }

        if (session.gameStatus === "FINISHED") {
          answerLockRef.current = true;
          setScreen("game-finished");
          window.clearInterval(intervalId);
          return;
        }

        if (session.gameStatus === "RUNNING") {
          if (!session.startedAt) {
            if (startParticipationLockRef.current) return;
            startParticipationLockRef.current = true;
            await startParticipation(participationId);
          }

          await loadQuestion(participationId);
          window.clearInterval(intervalId);
        }
      } catch {
        setErrorMessage("No se pudo consultar el estado de tu participación.");
        setErrorOrigin("game");
        setScreen("error");
        window.clearInterval(intervalId);
      } finally {
        startParticipationLockRef.current = false;
        sessionPollInFlightRef.current = false;
      }
    }, 2000);

    return () => window.clearInterval(intervalId);
  }, [participationId, screen]);

  useEffect(() => {
    if (screen !== "question" || !activeGameId || !participationId) {
      return;
    }

    let isMounted = true;
    let requestInFlight = false;

    const checkGameStatus = async () => {
      if (requestInFlight || answerLockRef.current) {
        return;
      }

      requestInFlight = true;
      try {
        const session = await getParticipationSession(participationId);
        if (
          isMounted &&
          session.gameId === activeGameId &&
          session.participationStatus === "DISQUALIFIED"
        ) {
          answerLockRef.current = true;
          setQuestion(null);
          setIsSubmitting(false);
          setScreen("disqualified");
        } else if (
          isMounted &&
          session.gameId === activeGameId &&
          session.participationStatus === "FINISHED"
        ) {
          answerLockRef.current = true;
          setQuestion(null);
          setIsSubmitting(false);
          setScreen("final");
        } else if (
          isMounted &&
          (session.gameId !== activeGameId || session.gameStatus !== "RUNNING")
        ) {
          answerLockRef.current = true;
          setQuestion(null);
          setIsSubmitting(false);
          setScreen("game-finished");
        }
      } catch {
        // Una consulta transitoria fallida no interrumpe la pregunta; se reintenta en el siguiente ciclo.
      } finally {
        requestInFlight = false;
      }
    };

    void checkGameStatus();
    const intervalId = window.setInterval(() => {
      void checkGameStatus();
    }, 2000);

    return () => {
      isMounted = false;
      window.clearInterval(intervalId);
    };
  }, [activeGameId, participationId, screen]);

  useEffect(() => {
    if (screen !== "question" || !question) {
      return;
    }

    const updateClock = () => {
      if (answerLockRef.current) {
        return;
      }

      const start = new Date(question.questionStartedAt).getTime();
      const end = start + question.timeLimit * 1000;
      const remaining = Math.max(0, end - Date.now());
      const nextSeconds = Math.ceil(remaining / 1000);

      setTimeLeft(nextSeconds);

      if (remaining <= 0) {
        void submitAnswer(null);
      }
    };

    updateClock();
    const intervalId = window.setInterval(updateClock, 250);

    return () => window.clearInterval(intervalId);
  }, [question, screen, participationId]);

  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden && participationId && screen === "question") {
        setShowLeaveWarning(true);
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [participationId, screen]);

  const handleDisqualify = async () => {
    if (!participationId) {
      return;
    }

    try {
      await disqualifyParticipation(participationId);
      setQuestion(null);
      setShowLeaveWarning(false);
      setScreen("disqualified");
    } catch {
      setErrorMessage("No se pudo registrar la salida del concurso.");
      setErrorOrigin("game");
      setShowLeaveWarning(false);
      setScreen("error");
    }
  };

  const returnToEntry = () => {
    clearStoredParticipation();
    recoveryRequestRef.current = null;
    setParticipationId(null);
    setActiveGameId(null);
    setQuestion(null);
    setSelectedOption(null);
    setErrorMessage("");
    setErrorOrigin(null);
    setScreen("entry");
  };

  return (
    <main className={styles.page}>
      {screen === "recovering" && (
        <section className={styles.card}>
          <div className={styles.portalGlow} aria-hidden="true" />
          <p className={styles.kicker}>CUENTA REGRESIVA</p>
          <h1 className={styles.title}>Recuperando tu participación</h1>
          <div className={styles.loadingBox}>Consultando el estado del concurso…</div>
        </section>
      )}

      {screen === "entry" && (
        <section className={styles.card}>
          <div className={styles.portalGlow} aria-hidden="true" />
          <p className={styles.kicker}>CUENTA REGRESIVA</p>
          <h1 className={styles.title}>¿Listo para jugar?</h1>
          <p className={styles.subtitle}>
            Ingresá tus datos para participar del concurso.
          </p>

          <form className={styles.form} onSubmit={handleJoin}>
            {errorOrigin === "entry" && errorMessage && (
              <p className={styles.entryError} role="alert">
                {errorMessage}
              </p>
            )}
            <label className={styles.label}>
              <span>Nombre y apellido</span>
              <input
                type="text"
                value={fullName}
                onChange={(event) => setFullName(event.target.value)}
                placeholder="Nombre y apellido"
              />
            </label>

            <label className={styles.label}>
              <span>Tu correo electrónico</span>
              <input
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="Tu correo electrónico"
              />
            </label>

            <button
              type="submit"
              className={styles.primaryButton}
              disabled={isJoining}
            >
              {isJoining ? "INGRESANDO…" : "INGRESAR"}
            </button>
          </form>
        </section>
      )}

      {screen === "waiting" && (
        <section className={styles.card}>
          <div className={styles.portalGlow} aria-hidden="true" />
          <p className={styles.kicker}>SALA DE ESPERA</p>
          <h2 className={styles.title}>Estás registrado.</h2>
          <p className={styles.subtitle}>
            Esperá a que comience el concurso. La primera pregunta aparecerá en
            cuanto se dé el inicio.
          </p>
          <div className={styles.loadingBox}>Esperando al inicio…</div>
        </section>
      )}

      {screen === "question" && question && (
        <section className={styles.questionCard} key={question.questionId}>
          <div className={styles.questionHeader}>
            <div className={styles.progressBlock}>
              <span className={styles.progressLabel}>PREGUNTA</span>
              <span className={styles.progressNumbers}>
                <span className={styles.progressCurrent}>{question.order}</span>
                <span className={styles.progressTotal}>/ {question.totalQuestions}</span>
              </span>
            </div>
            <span className={styles.timer}>{timeLeft}s</span>
          </div>

          <div className={styles.questionBody}>
            <h2 className={styles.questionText}>{question.question}</h2>
          </div>

          <div className={styles.optionsGrid}>
            {[
              { key: "A", label: question.optionA },
              { key: "B", label: question.optionB },
              { key: "C", label: question.optionC },
              { key: "D", label: question.optionD },
            ].map((option) => (
              <button
                key={option.key}
                type="button"
                className={`${styles.optionButton} ${
                  isSubmitting && selectedOption === option.key
                    ? styles.optionSelected
                    : ""
                }`}
                disabled={isSubmitting}
                onClick={() => void submitAnswer(option.key as QuestionOption)}
              >
                <span className={styles.optionLetter}>{option.key}</span>
                <span>{option.label}</span>
              </button>
            ))}
          </div>
        </section>
      )}

      {screen === "final" && (
        <section className={`${styles.card} ${styles.finalCard}`}>
          <p className={styles.kicker}>FINAL</p>
          <h2 className={styles.title}>¡Terminaste el concurso!</h2>
          <p className={styles.subtitle}>
            Gracias por participar. Los resultados se publicarán en la próxima
            etapa.
          </p>
        </section>
      )}

      {screen === "disqualified" && (
        <section className={styles.card}>
          <p className={styles.kicker}>PARTICIPACIÓN DESCALIFICADA</p>
          <h2 className={styles.title}>No podés seguir jugando.</h2>
          <p className={styles.subtitle}>
            Saliste del concurso y tu participación quedó descalificada.
          </p>
        </section>
      )}

      {screen === "game-finished" && (
        <section className={styles.card}>
          <div className={styles.crowdGlow} aria-hidden="true" />
          <p className={styles.kicker}>CONCURSO FINALIZADO</p>
          <h2 className={styles.title}>El concurso ya terminó.</h2>
          <p className={styles.subtitle}>
            Gracias por participar. Este juego ya no está disponible.
          </p>
        </section>
      )}

      {screen === "error" && (
        <section className={styles.card}>
          <p className={styles.kicker}>ERROR</p>
          <h2 className={styles.title}>No se pudo continuar.</h2>
          <p className={styles.subtitle}>{errorMessage || "Ocurrió un error inesperado."}</p>
          {(errorOrigin === "entry" || errorOrigin === "recovery") && (
            <button
              type="button"
              className={styles.secondaryButton}
              onClick={returnToEntry}
            >
              VOLVER A INGRESAR MIS DATOS
            </button>
          )}
        </section>
      )}

      {showLeaveWarning && (
        <div className={styles.warningOverlay}>
          <div className={styles.warningCard}>
            <p className={styles.warningTitle}>⚠️ ¿Querés salir del concurso?</p>
            <p className={styles.warningText}>
              Si abandonás esta pantalla, perderás tu participación.
            </p>
            <div className={styles.warningActions}>
              <button
                type="button"
                className={styles.secondaryButton}
                onClick={() => setShowLeaveWarning(false)}
              >
                CONTINUAR JUGANDO
              </button>
              <button
                type="button"
                className={styles.dangerButton}
                onClick={() => void handleDisqualify()}
              >
                SALIR
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
