interface TokenPayload {
  sub?: string;
  exp?: number;
}

function readPayload(token: string): TokenPayload {
  try {
    const part = token.split('.')[1].replaceAll('-', '+').replaceAll('_', '/');
    return JSON.parse(atob(part)) as TokenPayload;
  } catch {
    return {};
  }
}

export const tokenUserId = (token: string) => readPayload(token).sub;

/** Also true shortly before the end, so a request does not lose the race. */
export function isTokenExpired(token: string, now = Date.now()): boolean {
  const { exp } = readPayload(token);
  return exp !== undefined && exp * 1000 - 10_000 <= now;
}
