let currentUserId: number | null = null;
let currentToken: string | null = null;

export function setSession(userId: number, token: string): void {
  currentUserId = userId;
  currentToken = token;
}

export function clearSession(): void {
  currentUserId = null;
  currentToken = null;
}

export function getCurrentUserId(): number | null {
  return currentUserId;
}

export function getCurrentToken(): string | null {
  return currentToken;
}

export function isAuthenticated(): boolean {
  return currentUserId !== null;
}
