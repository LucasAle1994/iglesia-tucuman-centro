export const REGISTRATION_DEADLINE = new Date(
  "2026-10-10T16:00:00.000Z",
);

export function isRegistrationClosed(): boolean {
  return Date.now() >= REGISTRATION_DEADLINE.getTime();
}