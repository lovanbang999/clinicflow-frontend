import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, it } from 'vitest';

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
