/**
 * Changing the language draws the whole page again. What somebody had typed is
 * kept in memory meanwhile, never in storage, and passwords are left out.
 */
type Field = HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;

const FIELDS = 'input, textarea, select';
const SKIPPED_TYPES = ['password', 'file', 'hidden', 'submit', 'button', 'reset'];
const GIVE_UP_AFTER_MS = 5_000;
const LOOK_EVERY_MS = 100;

const isToggle = (field: Field): field is HTMLInputElement =>
  field instanceof HTMLInputElement && (field.type === 'checkbox' || field.type === 'radio');

const valueOf = (field: Field) => (isToggle(field) ? String(field.checked) : field.value);

/** Every field with a key that is the same in the new page. */
function listFields(): Map<string, Field> {
  const counts = new Map<string, number>();
  const fields = new Map<string, Field>();
  for (const field of document.querySelectorAll<Field>(FIELDS)) {
    if (SKIPPED_TYPES.includes(field.type)) continue;
    // Ids made by React change with every drawing
    const id = /^[a-z][\w-]*$/i.test(field.id) && !field.id.startsWith('radix-') ? field.id : '';
    const name = `${field.type}:${field.name || id}`;
    const count = counts.get(name) ?? 0;
    counts.set(name, count + 1);
    fields.set(`${name}:${count}`, field);
  }
  return fields;
}

function fill(field: Field, value: string) {
  if (isToggle(field)) {
    if (String(field.checked) !== value) field.click();
    return;
  }
  // React only notices a value that was set the way the browser sets it
  const setter = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(field), 'value')?.set;
  setter?.call(field, value);
  field.dispatchEvent(new Event(field instanceof HTMLSelectElement ? 'change' : 'input', { bubbles: true }));
}

/** Call before the page changes. It puts the text back once `locale` is on screen. */
export function keepTypedText(locale: string) {
  const before = listFields();
  // The language changes a moment before the fields do, so the old ones may still be there
  const oldFields = new Set(before.values());
  const typed = new Map(
    [...before]
      .map(([key, field]) => [key, valueOf(field)] as const)
      .filter(([, value]) => value !== '' && value !== 'false'),
  );
  if (typed.size === 0) return;

  const startedAt = Date.now();
  const timer = setInterval(() => {
    if (document.documentElement.lang === locale) {
      for (const [key, field] of listFields()) {
        const value = typed.get(key);
        if (value === undefined || oldFields.has(field)) continue;
        typed.delete(key);
        const isBeingTyped = field === document.activeElement && valueOf(field) !== '';
        if (valueOf(field) !== value && !isBeingTyped) fill(field, value);
      }
    }
    if (typed.size === 0 || Date.now() - startedAt > GIVE_UP_AFTER_MS) clearInterval(timer);
  }, LOOK_EVERY_MS);
}
