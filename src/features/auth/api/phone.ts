import { apiClient } from '@/lib/api/client';
import { dataOf } from '@/lib/api/data';
import { markActivity } from '@/lib/auth/idle';
import { useAuthStore } from '@/lib/store/authStore';
import type { Gender, User } from '@/types/user';

export interface SentCode {
  /** The number, partly hidden. */
  sentTo: string;
  minutes: number;
  resendSeconds: number;
  /** No text message went out: the code is in the inbox for developers. */
  isSimulated: boolean;
  /** Only for the numbers everybody may try. */
  demoCode?: string;
}

export interface NewAccount {
  ticket: string;
  fullName: string;
  dateOfBirth: string;
  gender: Gender;
  agrees: boolean;
  allowsReminders: boolean;
}

interface Session {
  user: User;
  accessToken: string;
}

const enter = ({ user, accessToken }: Session) => {
  // Before the session appears, or an old mark would end it at once
  markActivity();
  useAuthStore.getState().login(user, accessToken);
};

export const phoneApi = {
  /** The answer is the same whether the number has an account or not. */
  sendCode: (phone: string) => dataOf<SentCode>(apiClient.post('/auth/phone/code', { phone })),

  /** Signs in, or gives a ticket to make an account with this number. */
  signIn: async (phone: string, code: string): Promise<{ ticket: string } | null> => {
    const answer = await dataOf<{ ticket: string } | Session>(apiClient.post('/auth/phone/login', { phone, code }));
    if ('ticket' in answer) return answer;
    enter(answer);
    return null;
  },

  register: async (account: NewAccount) =>
    enter(await dataOf<Session>(apiClient.post('/auth/phone/register', account))),

  /** Somebody who is signed in: this is the number they use from now on. */
  confirm: (phone: string, code: string) => dataOf<unknown>(apiClient.post('/auth/phone/confirm', { phone, code })),
};
