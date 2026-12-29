import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, expect, it, vi } from 'vitest';
import { openLabFile } from '@/features/lab/api/lab-files';
import { LabResultContent } from '@/features/lab/components/results/LabResultContent';

vi.mock('next-intl', () => ({
  useTranslations: () => Object.assign((key: string) => key, { has: () => false }),
}));

const get = vi.hoisted(() => vi.fn());
vi.mock('@/lib/api/client', () => ({ apiClient: { get } }));

const toastError = vi.hoisted(() => vi.fn());
vi.mock('sonner', () => ({ toast: { error: toastError } }));

const tab = { location: { href: '' }, close: vi.fn() };

beforeEach(() => {
  vi.clearAllMocks();
  tab.location.href = '';
  get.mockResolvedValue({ data: new Blob(['x']) });
  URL.createObjectURL = vi.fn(() => 'blob:lab');
  URL.revokeObjectURL = vi.fn();
  window.open = vi.fn(() => tab as unknown as Window);
});

it('fetches a private file through the API before opening it', async () => {
  await openLabFile('/lab-files/a.pdf');

  expect(get).toHaveBeenCalledWith('/lab-files/a.pdf', { responseType: 'blob' });
  expect(tab.location.href).toBe('blob:lab');
});

it('downloads the file when the browser blocks the new tab', async () => {
  window.open = vi.fn(() => null);
  const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});

  await openLabFile('/lab-files/a.pdf');

  expect(click).toHaveBeenCalledTimes(1);
  expect((click.mock.contexts[0] as HTMLAnchorElement).download).toBe('a.pdf');
});

it('still opens an older public link directly', async () => {
  await openLabFile('https://res.cloudinary.com/x/old.pdf');

  expect(get).not.toHaveBeenCalled();
  expect(window.open).toHaveBeenCalledWith(
    'https://res.cloudinary.com/x/old.pdf',
    '_blank',
    'noopener,noreferrer'
  );
});

it('shows images and documents of one result separately, without a direct link', async () => {
  const { container, unmount } = render(
    <LabResultContent text="Normal" fileUrls="/lab-files/a.png,/lab-files/b.pdf" />
  );

  const image = await screen.findByAltText('resultsTab.imageAlt');
  expect(image.getAttribute('src')).toBe('blob:lab');
  expect(get).toHaveBeenCalledTimes(1);
  expect(container.innerHTML).not.toContain('/lab-files/');

  unmount();
  expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:lab');
});

it('tells the user when the file may not be opened', async () => {
  get.mockRejectedValue(new Error('403'));
  render(<LabResultContent text="" fileUrls="/lab-files/b.pdf" />);

  await act(async () => {
    fireEvent.click(screen.getByRole('button'));
  });

  await waitFor(() => expect(toastError).toHaveBeenCalledWith('openFileError'));
  expect(tab.close).toHaveBeenCalled();
});
