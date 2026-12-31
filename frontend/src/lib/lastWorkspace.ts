const STORAGE_KEY = "bd-workspace";

export function storedWorkspace() {
  try {
    return localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

/** Remembers which workspace to open next time on this device; null forgets it. */
export function rememberWorkspace(id: string | null) {
  try {
    if (id) localStorage.setItem(STORAGE_KEY, id);
    else localStorage.removeItem(STORAGE_KEY);
  } catch {
    /* ignore */
  }
}
