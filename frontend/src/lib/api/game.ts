import { apiFetch } from "./client";
import type {
  Answer,
  AnswerQuestionRequest,
  DisqualifyParticipationResponse,
  GameStatusResponse,
  GameResultsResponse,
  GameHistoryEntry,
  GameHistoryResultsResponse,
  JoinGameResponse,
  ParticipationSessionResponse,
  Question,
  StartParticipationResponse,
} from "@/types/game";

export function getGameStatus(): Promise<GameStatusResponse> {
  return apiFetch<GameStatusResponse>("/game/status");
}

export function getGameResults(): Promise<GameResultsResponse> {
  return apiFetch<GameResultsResponse>("/game/results");
}

export function revealGameResults(): Promise<GameStatusResponse> {
  return apiFetch<GameStatusResponse>("/game/reveal-results", {
    method: "POST",
  });
}

export function startWinnerPresentation(gameId: string): Promise<GameStatusResponse> {
  return apiFetch<GameStatusResponse>(`/game/${gameId}/present-winners`, {
    method: "POST",
  });
}

export function getGameHistory(): Promise<GameHistoryEntry[]> {
  return apiFetch<GameHistoryEntry[]>("/game/history");
}

export function getGameHistoryResults(
  gameId: string,
): Promise<GameHistoryResultsResponse> {
  return apiFetch<GameHistoryResultsResponse>(`/game/history/${gameId}/results`);
}

export function createGame(): Promise<GameStatusResponse> {
  return apiFetch<GameStatusResponse>("/game", {
    method: "POST",
  });
}

export function startGame(): Promise<GameStatusResponse> {
  return apiFetch<GameStatusResponse>("/game/start", {
    method: "POST",
  });
}

export function finishGame(): Promise<GameStatusResponse> {
  return apiFetch<GameStatusResponse>("/game/finish", {
    method: "POST",
  });
}

export function joinGame(payload: { email: string }): Promise<JoinGameResponse> {
  return apiFetch<JoinGameResponse>("/game/join", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function startParticipation(
  participationId: string,
): Promise<StartParticipationResponse> {
  return apiFetch<StartParticipationResponse>(
    `/game/participations/${participationId}/start`,
    {
      method: "POST",
    },
  );
}

export function getParticipationSession(
  participationId: string,
): Promise<ParticipationSessionResponse> {
  return apiFetch<ParticipationSessionResponse>(
    `/game/participations/${participationId}/session`,
  );
}

export function getCurrentQuestion(
  participationId: string,
): Promise<Question> {
  return apiFetch<Question>(`/game/participations/${participationId}/question`);
}

export function answerQuestion(
  participationId: string,
  payload: AnswerQuestionRequest,
): Promise<Answer> {
  return apiFetch<Answer>(`/game/participations/${participationId}/answer`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function disqualifyParticipation(
  participationId: string,
): Promise<DisqualifyParticipationResponse> {
  return apiFetch<DisqualifyParticipationResponse>(
    `/game/participations/${participationId}/disqualify`,
    {
      method: "POST",
    },
  );
}

export interface PlayButtonStatus {
  enabled: boolean;
}

export function getPlayButtonStatus(): Promise<PlayButtonStatus> {
  return apiFetch<PlayButtonStatus>("/game/play-button");
}

export function setPlayButtonStatus(
  enabled: boolean,
): Promise<PlayButtonStatus> {
  return apiFetch<PlayButtonStatus>("/game/play-button", {
    method: "PATCH",
    body: JSON.stringify({ enabled }),
  });
}