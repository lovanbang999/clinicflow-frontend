import type { AxiosResponse } from 'axios';

/** The answer without its envelope. */
export const dataOf = async <T>(request: Promise<AxiosResponse<{ data: T }>>): Promise<T> =>
  (await request).data.data;

/** Empty boxes of a form are left out: the backend reads them as "not given". */
export function filled<T extends object>(form: T): Partial<T> {
  return Object.fromEntries(
    Object.entries(form).filter(([, value]) => value !== '' && value !== undefined && value !== null),
  ) as Partial<T>;
}
