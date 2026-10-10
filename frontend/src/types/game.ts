export type GameStatus = "READY" | "RUNNING" | "FINISHED";
export type ParticipationStatus = "ACTIVE" | "FINISHED" | "DISQUALIFIED";
export type QuestionOption = "A" | "B" | "C" | "D";

export interface Game {
  id: string;
  status: GameStatus;
  startedAt: string | null;
  finishedAt: string | null;
  remainingTimeMs: number;
  resultsRevealed: boolean;
  winnerPresentationStartedAt: string | null;
  winnerPresentationElapsedMs: number;
}

export interface GameRankingEntry {
  position: number;
  publicName: string;
  correctAnswers: number;
  usedTime: number;
}

export type GamePublicRankingEntry = Omit<GameRankingEntry, "usedTime">;

export interface GameHistoryEntry {
  id: string;
  status: GameStatus;
  createdAt: string;
  startedAt: string | null;
  finishedAt: string | null;
  resultsRevealed: boolean;
}

export interface GameHistoryResultsResponse {
  gameId: string;
  resultsRevealed: boolean;
  ranking: GameRankingEntry[];
}

export interface GameResultsResponse {
  gameId: string;
  resultsRevealed: boolean;
  ranking?: GamePublicRankingEntry[];
}

export interface Participation {
  id: string;
  gameId: string;
  participantId: string;
  status: ParticipationStatus;
  startedAt: string | null;
  finishedAt: string | null;
  correctAnswers: number;
  answeredQuestions: number;
  usedTime: number;
}

export interface Question {
  participationId: string;
  questionId: string;
  question: string;
  optionA: string;
  optionB: string;
  optionC: string;
  optionD: string;
  order: number;
  totalQuestions: number;
  questionStartedAt: string;
  timeLimit: number;
}

export interface Answer {
  participationId: string;
  questionId: string;
  isCorrect: boolean;
  responseTime: number;
  answeredQuestions: number;
  correctAnswers: number;
  usedTime: number;
  finished: boolean;
  nextQuestion: Question | null;
}

export interface GameStatusResponse extends Game {}

export interface JoinGameResponse {
  participationId: string;
  gameId: string;
  participantId: string;
  gameStatus: GameStatus;
}

export interface ParticipationSessionResponse {
  participationId: string;
  gameId: string;
  gameStatus: GameStatus;
  participationStatus: ParticipationStatus;
  startedAt: string | null;
}

export interface StartParticipationResponse {
  participationId: string;
  gameId: string;
  participantId: string;
  startedAt: string;
  gameStatus: GameStatus;
}

export interface DisqualifyParticipationResponse {
  participationId: string;
  status: ParticipationStatus;
  finishedAt: string | null;
}

export interface AnswerQuestionRequest {
  questionId: string;
  selectedOption: QuestionOption | null;
}
