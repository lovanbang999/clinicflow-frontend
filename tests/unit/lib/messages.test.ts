import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { createTranslator } from 'next-intl';
import { expect, it } from 'vitest';
import { pseudoMessages } from '@/i18n/pseudo';

const files = (dir: string) =>
  readdirSync(dir, { recursive: true, encoding: 'utf8' }).filter((name) => name.endsWith('.json')).sort();

const keysOf = (value: unknown, path = ''): string[] =>
  value && typeof value === 'object'
    ? Object.entries(value).flatMap(([key, child]) => keysOf(child, `${path}.${key}`))
    : [path];

it('has the same keys in Vietnamese and English', () => {
  expect(files('messages/en')).toEqual(files('messages/vi'));
  const read = (locale: string, name: string) =>
    keysOf(JSON.parse(readFileSync(join('messages', locale, name), 'utf8'))).sort();
  const different = files('messages/vi').flatMap((name) => {
    const [vi, en] = [read('vi', name), read('en', name)];
    return [
      ...vi.filter((key) => !en.includes(key)).map((key) => `${name} en${key}`),
      ...en.filter((key) => !vi.includes(key)).map((key) => `${name} vi${key}`),
    ];
  });
  expect(different).toEqual([]);
});

const textsOf = (value: unknown, path = ''): [string, string][] =>
  value && typeof value === 'object'
    ? Object.entries(value).flatMap(([key, child]) => textsOf(child, `${path}.${key}`))
    : [[path, String(value)]];

const read = (locale: string, name: string) =>
  JSON.parse(readFileSync(join('messages', locale, name), 'utf8'));

/** Names of variables and tags, without the words of a plural. */
const variables = (text: string) =>
  [...new Set([...text.matchAll(/\{\s*([a-z]\w*)\s*[,}]|<(\w+)>/g)].map(([, name, tag]) => name ?? tag))].sort();

it('uses the same variables in Vietnamese and English', () => {
  const different = files('messages/vi').flatMap((name) => {
    const english = new Map(textsOf(read('en', name)));
    return textsOf(read('vi', name))
      .filter(([key, text]) => `${variables(text)}` !== `${variables(english.get(key) ?? '')}`)
      .map(([key, text]) => `${name} ${key}: "${text}" / "${english.get(key)}"`);
  });
  expect(different).toEqual([]);
});

it.each(['vi', 'en', 'en-XA'])('has no broken text in %s', (locale) => {
  const broken: string[] = [];
  for (const name of files('messages/vi')) {
    const own = read(locale === 'vi' ? 'vi' : 'en', name);
    const messages = locale === 'en-XA' ? pseudoMessages(own) : own;
    const t = createTranslator({
      locale: locale as 'vi',
      messages,
      // A missing variable is fine here, a text that cannot be read is not
      onError: (error) => error.code === 'INVALID_MESSAGE' && broken.push(`${name} ${error.message}`),
      getMessageFallback: () => '',
    });
    for (const [path] of textsOf(messages)) t(path.slice(1) as never);
  }
  expect(broken).toEqual([]);
});

it('has no empty text', () => {
  const empty = ['vi', 'en'].flatMap((locale) =>
    files(`messages/${locale}`).flatMap((name) =>
      textsOf(read(locale, name))
        .filter(([, text]) => text.trim() === '')
        .map(([key]) => `${locale} ${name} ${key}`),
    ),
  );
  expect(empty).toEqual([]);
});
