import type { Page, Request } from '@playwright/test';

export interface Sent {
  method: string;
  path: string;
  body: Record<string, unknown>;
}

/** By the last part of the address: what the backend says instead of yes. */
export type Refusals = Record<string, { messageCode: string; params?: Record<string, string> }>;

/** A file that is sent has no JSON in it. */
const bodyOf = (request: Request) =>
  request.headers()['content-type']?.includes('json') ? request.postDataJSON() : {};

/** Plays the backend with recorded answers, and returns what the screen sent. */
export async function answerWith(page: Page, answers: Record<string, unknown>, refuse: Refusals = {}) {
  const sent: Sent[] = [];
  await page.route('**/api/**', async (route) => {
    const request = route.request();
    const url = new URL(request.url());
    const place = url.pathname.replace(/^.*?\/api/, '');
    const headers = {
      'access-control-allow-origin': request.headers().origin ?? '*',
      'access-control-allow-credentials': 'true',
      'access-control-allow-headers': 'authorization,content-type,accept-language',
      'access-control-allow-methods': 'GET,POST,PUT,PATCH,DELETE',
    };
    if (request.method() === 'GET') {
      return route.fulfill({ json: { data: answers[place] ?? [] }, headers });
    }
    if (request.method() === 'OPTIONS') return route.fulfill({ status: 204, headers });
    sent.push({ method: request.method(), path: place, body: bodyOf(request) });
    const refusal = refuse[place.split('/').pop() ?? ''];
    if (refusal) return route.fulfill({ status: 422, json: { statusCode: 422, ...refusal }, headers });
    const visit = /^\/visits\/[^/]+/.exec(place)?.[0] ?? '';
    return route.fulfill({ json: { data: answers[`${request.method()} ${place}`] ?? answers[visit] ?? {} }, headers });
  });
  return sent;
}
