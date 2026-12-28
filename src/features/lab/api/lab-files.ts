import { apiClient } from '@/lib/api/client';
import { downloadBlob } from '@/lib/utils/download';

/** Lab files are private: the API checks who is asking, so a plain link cannot open them. */
const PRIVATE_PREFIX = '/lab-files/';

/** Older results still hold public links that open directly. */
export const isPrivateLabFile = (url: string) => url.startsWith(PRIVATE_PREFIX);

export const isLabImage = (url: string) =>
  /\.(jpg|jpeg|png|gif|webp|bmp)$/i.test(url) || url.startsWith('data:image/');

/** `resultFileUrl` holds one or more files separated by commas. */
export const splitLabFileUrls = (value?: string | null): string[] =>
  value ? value.split(',').filter(Boolean) : [];

export async function fetchLabFile(url: string): Promise<Blob> {
  const response = await apiClient.get<Blob>(url, { responseType: 'blob' });
  return response.data;
}

/** Open a lab file in a new tab. Call it straight from a click, or the browser blocks the tab and the file is downloaded instead. */
export async function openLabFile(url: string): Promise<void> {
  if (!isPrivateLabFile(url)) {
    window.open(url, '_blank', 'noopener,noreferrer');
    return;
  }

  const tab = window.open('', '_blank');
  try {
    const file = await fetchLabFile(url);
    if (!tab) {
      downloadBlob(file, url.slice(PRIVATE_PREFIX.length));
      return;
    }
    const objectUrl = URL.createObjectURL(file);
    tab.location.href = objectUrl;
    // The tab needs time to load the file before the address is released.
    setTimeout(() => URL.revokeObjectURL(objectUrl), 60_000);
  } catch (error) {
    tab?.close();
    throw error;
  }
}
