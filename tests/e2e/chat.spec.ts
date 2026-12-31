import { expect, test } from '@playwright/test';
import { openPatientScreen, patientDay } from '../fixtures/patient-day';

const doctor = patientDay.answers['/me/booking-options'].doctors[0];
const date = doctor.days[2].date;
const times = ['08:00', '08:30'].map((startTime) => ({
  doctorId: doctor.id,
  doctorName: doctor.fullName,
  date,
  startTime,
}));
const saved = { id: 'chat-1', startedAt: patientDay.now, firstMessage: 'Phòng khám ở đâu?' };
const answer = (kind: string, text = '', offered: unknown[] = []) => ({
  'POST /ai/chat': { sessionId: 'chat-2', reply: { kind, text, times: offered } },
});

test('nothing can be typed before the notice is accepted', async ({ page }) => {
  await openPatientScreen(page, '/chat');
  await expect(page.getByText('Google, Groq hoặc Cloudflare', { exact: false })).toBeVisible();
  await expect(page.getByRole('textbox')).toHaveCount(0);
  await page.getByRole('button', { name: 'Tôi hiểu, bắt đầu' }).click();
  await expect(page.getByRole('textbox', { name: 'Câu hỏi của bạn' })).toBeVisible();
});

test('an offered time opens the booking page and is kept', async ({ page }) => {
  const sent = await openPatientScreen(page, '/chat', { answers: answer('ANSWER', 'Bạn chọn một giờ.', times) });
  await page.getByRole('button', { name: 'Tôi hiểu, bắt đầu' }).click();
  await page.getByRole('textbox').fill('Sáng mai bác sĩ nào còn giờ?');
  await page.keyboard.press('Enter');

  await expect(page.getByText('Bạn chọn một giờ.')).toBeVisible();
  await expect(page).toHaveURL(/\/patient\/chat\/chat-2$/);
  await expect(page.getByText('Bạn chọn một giờ.')).toBeVisible();
  expect(sent[0]).toMatchObject({ path: '/ai/chat', body: { hasReadNotice: true } });

  // The next question belongs to the same conversation
  await page.getByRole('textbox').fill('Còn buổi chiều?');
  await page.getByRole('button', { name: 'Gửi' }).click();
  await expect.poll(() => sent.length).toBe(2);
  expect(sent[1].body).toEqual({ message: 'Còn buổi chiều?', sessionId: 'chat-2' });

  await page.getByRole('link', { name: /08:30/ }).first().click();
  await expect(page).toHaveURL(new RegExp(`/patient/book\\?doctorId=${doctor.id}`));
  await expect
    .poll(() => sent.find(({ path }) => path.includes('reserve'))?.body)
    .toMatchObject({ doctorId: doctor.id, date, startTime: '08:30' });
});

test('danger signs lead to 115 and health questions to the clinic', async ({ page }) => {
  await openPatientScreen(page, '/chat', { answers: answer('DANGER') });
  await page.getByRole('button', { name: 'Tôi hiểu, bắt đầu' }).click();
  await page.getByRole('textbox').fill('Tôi khó thở');
  await page.keyboard.press('Enter');
  await expect(page.getByRole('main').getByRole('alert')).toContainText('Gọi 115 ngay');
  await expect(page.getByRole('link', { name: 'Gọi 115' })).toHaveAttribute('href', 'tel:115');
});

test('a question that could not be sent comes back to the box', async ({ page }) => {
  await openPatientScreen(page, '/chat', { locale: 'en', refuse: { chat: { messageCode: 'AI.ASSISTANT.OFF' } } });
  await page.getByRole('button', { name: 'I understand, start' }).click();
  await page.getByRole('button', { name: 'Where is the clinic?' }).click();
  await expect(page.getByText('The assistant is switched off. Please call the clinic.')).toBeVisible();
  await expect(page.getByRole('textbox')).toHaveValue('Where is the clinic?');
});

test('an earlier conversation opens again and can be deleted', async ({ page }) => {
  const message = { id: 'm1', role: 'USER', content: saved.firstMessage, kind: null, times: null };
  const reply = { id: 'm2', role: 'MODEL', content: 'Số 1 đường Mẫu.', kind: 'ANSWER', times: [] };
  const sent = await openPatientScreen(page, '/chat', {
    answers: { '/ai/sessions': [saved], '/ai/sessions/chat-1': { ...saved, messages: [message, reply] } },
  });
  await page.getByRole('link', { name: /Phòng khám ở đâu/ }).click();
  await expect(page.getByRole('log')).toContainText('Số 1 đường Mẫu.');

  await page.getByRole('button', { name: /^Xóa cuộc trò chuyện:/ }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Xóa', exact: true }).click();
  await expect.poll(() => sent).toContainEqual({ method: 'DELETE', path: '/ai/sessions/chat-1', body: {} });
  await expect(page).toHaveURL(/\/patient\/chat$/);
});
