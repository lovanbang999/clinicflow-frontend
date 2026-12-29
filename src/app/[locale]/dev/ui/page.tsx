import { readFile } from 'node:fs/promises';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { loadMessages } from '@/i18n/request';
import { ComponentGallery } from './ComponentGallery';

export const metadata: Metadata = { title: 'UI', robots: { index: false } };

/** Every colour, component and state, light next to dark. Only while developing. */
export default async function ComponentGalleryPage() {
  if (process.env.NODE_ENV === 'production') notFound();

  const css = await readFile('src/app/globals.css', 'utf8');
  const light = css.slice(css.indexOf(':root'), css.indexOf('@media screen'));
  const colours = [...light.matchAll(/^ {2}--([\w-]+): (?:#|rgb|var|color-mix)/gm)].map(([, name]) => name);
  const [vi, en] = await Promise.all([loadMessages('vi'), loadMessages('en')]);

  return <ComponentGallery colours={colours} queueWords={[vi.domain.queue, en.domain.queue]} />;
}
