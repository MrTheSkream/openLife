# Working on openLife

- `shared/src/schema.ts`: every record kind (zod). New fields are optional or have a default, so old records keep working. New kinds go in `KINDS`; sync, export, MCP and storage then handle them by themselves.
- `shared/src/*.ts`: pure calculations, tested in `tests/`. The app, the server and the MCP share them.
- `server/src/`: Node 24 runs the TypeScript directly (erasable syntax only, imports end in `.ts`). `app.ts` routes, `store.ts` records, `auth.ts`, `oauth.ts`, `mcp.ts`, `fetch.ts` (the only way to fetch an address a person typed), `push.ts`.
- `web/src/lib/store.ts`: local-first records: `useList(kind)`, `useRec(kind, id)`, `put`, `add`, `remove`, `save([...])` (returns the undo). `lib/derive.ts`: profile, plan, exercises. `ui/kit.tsx`: Page, Item, Sheet, Btn, Field, Num, Seg, Chip, Switch, `useUi()` for toasts and questions. Pages are routed in `main.tsx`.
- Every text is `L('français', 'English')`, French first, tutoiement, short and plain, no em dash. `L` must run at render time, not at module level.
- `web/src/anim/`: our figure. A move is a few poses in `moves.ts`; `node scripts/sheet.ts out.html first count` draws a contact sheet to check by eye.
- Phone first (393 px), light and dark, tap targets of 44 px, no horizontal scroll, colours only from the CSS variables.
- Everything is our own work: never copy or translate code, texts, animations or logos of another app. Do not name other fitness or nutrition apps in the code or the documentation, except the services and file formats openLife really connects to or imports. Third-party data needs a free licence, noted in the README.

Checks before a commit: `npx tsc -p tsconfig.json --noEmit`, `npx vitest run`, `npm run build`, `e2e/run.sh <folder>` (`OL_E2E_PORT` picks the ports).
