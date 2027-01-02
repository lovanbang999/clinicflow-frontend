import { apiClient } from '@/lib/api/client';
import { dataOf } from '@/lib/api/data';

/** HEALTH, DANGER and UNAVAILABLE are fixed texts of the clinic, not words of a model. */
export type ReplyKind = 'ANSWER' | 'HEALTH' | 'DANGER' | 'UNAVAILABLE';

export interface OfferedTime {
  doctorId: string;
  doctorName: string;
  date: string;
  startTime: string;
}

export interface ChatMessage {
  id: string;
  role: 'USER' | 'MODEL';
  content: string;
  kind: ReplyKind | null;
  times: OfferedTime[] | null;
}

export interface ChatSession {
  id: string;
  startedAt: string;
  firstMessage: string | null;
}

export interface ChatAnswer {
  sessionId: string;
  reply: { kind: ReplyKind; text: string; times: OfferedTime[] };
}

export const aiApi = {
  /** The first question also says that the notice was read. */
  ask: (message: string, sessionId?: string) =>
    dataOf<ChatAnswer>(
      apiClient.post('/ai/chat', { message, ...(sessionId ? { sessionId } : { hasReadNotice: true }) }),
    ),
  sessions: () => dataOf<ChatSession[]>(apiClient.get('/ai/sessions')),
  session: (id: string) =>
    dataOf<{ id: string; startedAt: string; messages: ChatMessage[] }>(apiClient.get(`/ai/sessions/${id}`)),
  remove: (id: string) => apiClient.delete(`/ai/sessions/${id}`),
};
