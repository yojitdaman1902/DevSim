// Only a hint for what to show while loading. The server decides who is logged in.
const KEY = 'devsim-logged-in';

export function hasLoggedInBefore(): boolean {
  try {
    return localStorage.getItem(KEY) === '1';
  } catch {
    return false;
  }
}

export function rememberLogin(loggedIn: boolean): void {
  try {
    if (loggedIn) localStorage.setItem(KEY, '1');
    else localStorage.removeItem(KEY);
  } catch {
    // Storage can be blocked; only the loading screen differs.
  }
}
