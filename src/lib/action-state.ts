export type ActionState = {
  ok?: boolean;
  success?: string;
  error?: string;
  fieldErrors?: Record<string, string>;
  values?: Record<string, string>;
} | null;

export type ToggleResult =
  | { ok: true; active: boolean; count?: number }
  | { ok: false; error: string };
