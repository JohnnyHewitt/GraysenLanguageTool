export const CEFR_LEVELS = ['A1', 'A2', 'B1', 'B2'] as const;
export type CefrLevel = (typeof CEFR_LEVELS)[number];

export interface Profile {
  id: number;
  name: string;
  level: CefrLevel | null;
  streakCount: number;
  lastSessionDate: string | null;
  createdAt: string;
}

export interface CreateProfileRequest {
  name: string;
}

export const PROFILE_NAME_MAX = 40;

/** Returns an error message, or null when the name is acceptable. */
export function validateProfileName(name: unknown): string | null {
  if (typeof name !== 'string' || name.trim().length === 0) return 'Name is required';
  if (name.trim().length > PROFILE_NAME_MAX) return `Name must be ${PROFILE_NAME_MAX} characters or fewer`;
  return null;
}
