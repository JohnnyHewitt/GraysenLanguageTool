const KEY = 'glt.selectedProfileId';

export function parseProfileId(raw: string | null): number | null {
  if (!raw) return null;
  const id = Number(raw);
  return Number.isInteger(id) && id > 0 ? id : null;
}

// Storage can throw (private mode, blocked site data); selection is a convenience, so fail quietly.
export function loadSelectedProfileId(): number | null {
  try {
    return parseProfileId(localStorage.getItem(KEY));
  } catch {
    return null;
  }
}

export function saveSelectedProfileId(id: number | null): void {
  try {
    if (id === null) localStorage.removeItem(KEY);
    else localStorage.setItem(KEY, String(id));
  } catch {
    // ignore
  }
}
