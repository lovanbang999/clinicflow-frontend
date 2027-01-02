# Core components

Every button, field, card and calendar on a page comes from this folder.

| Folder              | What is in it                                                           |
| ------------------- | ----------------------------------------------------------------------- |
| `components/ui`     | shadcn parts only, as its CLI writes them. Nothing of ours goes here.   |
| `components/core`   | Our components. They may be built on shadcn parts. Pages import these.  |
| `components/clinic` | Pieces that know the clinic: patient banner, queue board, status badge. |

## Change a look

- Colours, shadows and radii: the variables in `src/app/globals.css`.
- Buttons, fields, badges, cards, links, avatars, choice tiles: `styles.ts` in this folder.
- Anything else: the component with that name.

A `className` on a page is for its place there (width, margin, grid), not for a colour or a shape.
Add a variant to `styles.ts` when a page needs a new look.

## Which one

| Need                                     | Component                                                                                                                            |
| ---------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| A button, also while it is saving        | `Button` with `variant`, `size`, `isBusy`                                                                                            |
| Choose a file                            | `FileButton`                                                                                                                         |
| A picture or a row that can be pressed   | `PlainButton`                                                                                                                        |
| A link in text, back to a list           | `TextLink`, `TextButton`, `BackLink`                                                                                                 |
| A question with label, hint and error    | `TextField`, `SelectField`, `DateField`, `DateTimeField`, `PasswordField`, `ChoiceField`, `CheckField`, `MoneyField` in `fields.tsx` |
| A field in a toolbar, without a label    | `SelectBox`, `DateInput`, `SearchBox`, `Input`                                                                                       |
| One of a few views, filters with numbers | `SegmentedControl`, `CountTabs`                                                                                                      |
| A tile to choose, a time to book         | `ChoiceTile`, `TimeSlots`                                                                                                            |
| A date of birth, in three boxes          | `BirthDateInput`                                                                                                                     |
| Go by day, the day as a calendar         | `DayStepper`, `Stepper`, `DayCalendar`                                                                                               |
| A card, a card with a title              | `Surface`, `Panel`                                                                                                                   |
| A list with columns and pages            | `ListTable`, `Pagination`                                                                                                            |
| Loading, empty, failed                   | `DataState`, `EmptyState`, `InlineError`, `Notice`                                                                                   |

`/en/dev/ui` shows them all in development. ESLint stops a page from drawing its own button or field.
