import type { ParsedSheetMenu } from './orderLogic';

// The last menu the server sent us, kept so the page can paint the menu
// immediately on a slow connection instead of waiting for the Apps Script
// round trip. Only menu data is stored: the cart, orders and any delivery
// details stay in memory, never here.
const KEY = 'moods.menu.v1';
const MAX_AGE_MS = 24 * 60 * 60 * 1000;

interface CachedMenu {
  savedAt: number;
  parsed: ParsedSheetMenu;
}

export function readCachedMenu(): ParsedSheetMenu | null {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CachedMenu;
    if (!parsed || typeof parsed.savedAt !== 'number' || !parsed.parsed) return null;
    if (Date.now() - parsed.savedAt > MAX_AGE_MS) return null;
    if (!Array.isArray(parsed.parsed.menu) || parsed.parsed.menu.length === 0) return null;
    if (!Array.isArray(parsed.parsed.categories)) return null;
    return parsed.parsed;
  } catch {
    return null;
  }
}

export function writeCachedMenu(parsed: ParsedSheetMenu): void {
  try {
    if (!parsed || !Array.isArray(parsed.menu) || parsed.menu.length === 0) return;
    const payload: CachedMenu = { savedAt: Date.now(), parsed };
    window.localStorage.setItem(KEY, JSON.stringify(payload));
  } catch {
    // Private mode, quota, or storage disabled: the page still works from the server.
  }
}
