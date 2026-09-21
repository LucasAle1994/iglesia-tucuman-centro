import type { Participant } from "@/types/participant";
import { apiFetch } from "./client";

export function getParticipants(): Promise<Participant[]> {
  return apiFetch<Participant[]>("/participants");
}

export function deleteParticipant(id: string): Promise<void> {
  return apiFetch<void>(`/participants/${id}`, {
    method: "DELETE",
    parseJson: false,
  });
}
