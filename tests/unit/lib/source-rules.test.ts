import { readdirSync, readFileSync } from 'node:fs';
import { expect, it } from 'vitest';

const sources = readdirSync('src', { recursive: true, encoding: 'utf8' })
  .filter((file) => /\.(tsx?|css)$/.test(file))
  .map((file) => `src/${file}`);

const isComment = (line: string) => /^\s*(\/\/|\/?\*|\{\/\*)/.test(line);

/** Every line of code that breaks a rule, as `file:line text`. */
const breaking = (rule: RegExp, except: string[] = []) =>
  sources
    .filter((file) => !except.includes(file))
    .flatMap((file) =>
      readFileSync(file, 'utf8')
        .split('\n')
        .map((line, index) => ({ line, place: `${file}:${index + 1}` }))
        .filter(({ line }) => !isComment(line) && rule.test(line.replace(/(^|\s)\/\/ .*$/, '')))
        .map(({ line, place }) => `${place} ${line.trim()}`),
    );

it('finds the source files', () => expect(sources.length).toBeGreaterThan(300));

it('has no gradients', () => expect(breaking(/gradient/i)).toEqual([]));

it('takes colours from the theme', () =>
  expect(
    breaking(
      /-\[#[0-9a-f]{3,8}\]|\b(bg|text|border|ring|fill|stroke|divide|from|to)-(slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)-\d{2,3}\b/i,
    ),
  ).toEqual([]));

it('uses one set of icons', () => expect(breaking(/lucide|react-icons|heroicons/)).toEqual([]));

it('has no text smaller than 13px on screen', () =>
  expect(breaking(/text-\[(\d|1[0-2])(\.\d+)?px\]|text-\[0?\.\d+rem\]/)).toEqual([]));

it('keeps Vietnamese in the translation files', () =>
  expect(
    breaking(/[ăâđêôơưàảãáạằẳẵắặầẩẫấậèẻẽéẹềểễếệìỉĩíịòỏõóọồổỗốộờởỡớợùủũúụừửữứựỳỷỹýỵ]/i, [
      // Words of the medical record, which is in Vietnamese in every language
      'src/features/lab/recorded-texts.ts',
      'src/i18n/pseudo.ts',
      // The sign of the currency
      'src/lib/format.ts',
      // Reads names that already have a title, and takes accents away
      'src/lib/utils/helpers.ts',
    ]),
  ).toEqual([]));

it('draws cards with Surface or Panel', () =>
  expect(
    breaking(/^(?=.*\brounded-[23]xl\b)(?=.*\bbg-card\b(?!\/))(?=.*\bshadow-card\b)/).filter(
      (place) => !/^src\/components\/(ui|core)\//.test(place),
    ),
  ).toEqual([]));
