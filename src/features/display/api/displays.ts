import { apiClient } from '@/lib/api/client';
import { dataOf } from '@/lib/api/data';

export interface Screen {
  id: string;
  name: string;
  codeExpiresAt: string | null;
  openedAt: string | null;
  lastSeenAt: string | null;
}

export interface ScreenCode {
  code: string;
  minutes: number;
  screens: Screen[];
}

export interface Ticket {
  number: string;
  /** Partly hidden. */
  name: string;
}

export interface QueueRoom {
  id: string;
  name: string;
  current: Ticket[];
  next: Ticket[];
  waiting: number;
  missed: Ticket[];
}

export interface QueueScreen {
  screen: string;
  now: string;
  rooms: QueueRoom[];
}

export const displaysApi = {
  list: () => dataOf<Screen[]>(apiClient.get('/displays')),
  add: (name: string) => dataOf<ScreenCode>(apiClient.post('/displays', { name })),
  newCode: (id: string) => dataOf<ScreenCode>(apiClient.post(`/displays/${id}/code`)),
  remove: (id: string) => dataOf<Screen[]>(apiClient.delete(`/displays/${id}`)),

  /** On the television: the code from the front desk for a key of its own. */
  open: (code: string) => dataOf<{ key: string }>(apiClient.post('/displays/open', { code })),
  board: (key: string) => dataOf<QueueScreen>(apiClient.get('/displays/board', { headers: { 'x-display-key': key } })),
};
