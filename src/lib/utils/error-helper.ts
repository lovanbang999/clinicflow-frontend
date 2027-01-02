import { ApiError } from '@/lib/api/client';

export interface ErrorText {
  /** Path under `errors`, the same as the code of the backend: `AUTH.LOGIN.LOCKED`. */
  key: string;
  params?: Record<string, string | number>;
}

const CODES_FROM_AXIOS: Record<string, string> = {
  ERR_NETWORK: 'NETWORK.ERROR',
  ECONNABORTED: 'NETWORK.TIMEOUT',
  ETIMEDOUT: 'NETWORK.TIMEOUT',
};

/** Texts to try for an error, the most exact first. The last one always exists. */
export function errorTexts(error: unknown): ErrorText[] {
  const generic = { key: 'GENERIC' };
  if (error instanceof ApiError) {
    const { messageCode, statusCode, params } = error;
    return [
      ...(messageCode ? [{ key: messageCode, params }] : []),
      ...(statusCode ? [{ key: `HTTP.${statusCode}` }] : []),
      generic,
    ];
  }
  const code = CODES_FROM_AXIOS[(error as { code?: string } | null)?.code ?? ''];
  return code ? [{ key: code }, generic] : [generic];
}

export interface FieldProblem {
  field: string;
  text: ErrorText;
}

/** What is wrong with every single field, when the backend refused a form. */
export function fieldProblems(error: unknown): FieldProblem[] {
  if (!(error instanceof ApiError)) return [];
  return (error.errors ?? []).map(({ field, code, params }) => ({
    field,
    text: { key: code, params },
  }));
}
