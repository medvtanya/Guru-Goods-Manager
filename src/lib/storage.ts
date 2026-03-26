const TOKEN_LS = "guru-auth-token";
const TOKEN_SS = "guru-auth-token-session";

export function saveToken(token: string, remember: boolean): void {
  if (remember) {
    localStorage.setItem(TOKEN_LS, token);
    sessionStorage.removeItem(TOKEN_SS);
  } else {
    sessionStorage.setItem(TOKEN_SS, token);
    localStorage.removeItem(TOKEN_LS);
  }
}

function isValidStoredToken(raw: string | null): raw is string {
  return Boolean(raw && raw !== "undefined" && raw !== "null" && raw.length > 20);
}

export function getStoredToken(): string | null {
  const fromLs = localStorage.getItem(TOKEN_LS);
  if (fromLs) {
    if (!isValidStoredToken(fromLs)) {
      localStorage.removeItem(TOKEN_LS);
    } else {
      return fromLs;
    }
  }
  const fromSs = sessionStorage.getItem(TOKEN_SS);
  if (fromSs && !isValidStoredToken(fromSs)) {
    sessionStorage.removeItem(TOKEN_SS);
    return null;
  }
  return fromSs;
}

export function clearStoredToken(): void {
  localStorage.removeItem(TOKEN_LS);
  sessionStorage.removeItem(TOKEN_SS);
}
