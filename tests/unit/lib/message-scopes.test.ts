import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { expect, it } from 'vitest';
import { MESSAGE_SCOPES, type MessageScope } from '@/i18n/scopes';

const PAGES = 'src/app/[locale]';
const STAFF = `${PAGES}/(dashboard)/(staff)`;

const FOLDERS: [MessageScope, string][] = [
  ['public', `${PAGES}/(public)`],
  ['auth', `${PAGES}/(auth)`],
  ['patient', `${PAGES}/(dashboard)/patient`],
  ['admin', `${STAFF}/admin`],
  ['doctor', `${STAFF}/doctor`],
  ['receptionist', `${STAFF}/receptionist`],
  ['technician', `${STAFF}/technician`],
  ['staff', `${STAFF}/staff`],
];

const isFile = (path: string) => existsSync(path) && statSync(path).isFile();

function locate(name: string, from: string): string | undefined {
  if (!/^[@.]\.?\//.test(name)) return undefined;
  const path = name.startsWith('@/') ? join('src', name.slice(2)) : join(dirname(from), name);
  return [path, `${path}.ts`, `${path}.tsx`, `${path}/index.ts`, `${path}/index.tsx`].find(isFile);
}

/** The message groups used by these files and by everything they import. */
function groupsUsedBy(files: string[]) {
  const groups = new Map<string, string>();
  const seen = new Set<string>();
  const waiting = [...files];
  for (let file = waiting.pop(); file; file = waiting.pop()) {
    if (seen.has(file)) continue;
    seen.add(file);
    const source = readFileSync(file, 'utf8');
    for (const [, group] of source.matchAll(/useTranslations(?:<[^>]*>)?\(\s*['"](\w+)/g)) {
      groups.set(group, file);
    }
    for (const [, name] of source.matchAll(/(?:from|import)\s*\(?\s*['"]([^'"]+)['"]/g)) {
      const found = locate(name, file);
      if (found) waiting.push(found);
    }
  }
  return groups;
}

it.each(FOLDERS)('sends the %s pages every text they use', (scope, folder) => {
  const files = readdirSync(folder, { recursive: true, encoding: 'utf8' })
    .filter((file) => file.endsWith('.tsx'))
    .map((file) => join(folder, file));
  const sent: string[] = MESSAGE_SCOPES[scope];
  const missing = [...groupsUsedBy(files)].filter(([group]) => !sent.includes(group));

  expect(files.length).toBeGreaterThan(0);
  expect(missing).toEqual([]);
});
