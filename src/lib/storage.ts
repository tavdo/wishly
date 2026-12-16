const PREFIX = 'wishly:';

export function loadJSON<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(PREFIX + key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function saveJSON<T>(key: string, value: T): void {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(value));
  } catch {
    // Quota / private mode — keep app usable in-memory
  }
}

export function persistAppSnapshot(
  state: Record<string, unknown>,
  currentUserId: string | null,
): void {
  const { currentUserId: _ignored, ...rest } = state as {
    currentUserId?: string | null;
  } & Record<string, unknown>;
  void _ignored;
  saveJSON('app-state', rest);
  saveJSON('session', currentUserId);
}

export function removeKey(key: string): void {
  localStorage.removeItem(PREFIX + key);
}

export function uid(prefix = 'id'): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}
