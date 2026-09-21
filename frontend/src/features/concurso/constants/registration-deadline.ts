export const REGISTRATION_DEADLINE = new Date(
  "2026-10-01T02:59:59.999Z",
);

export function isRegistrationClosed(): boolean {
  return Date.now() >= REGISTRATION_DEADLINE.getTime();
}