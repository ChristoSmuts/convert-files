## Development

When starting the dev server, use background mode:

```
astro dev --background
```

Manage the background server with `astro dev stop`, `astro dev status`, and `astro dev logs`.

## Documentation

Full documentation: https://docs.astro.build

Consult these guides before working on related tasks:

- [Adding pages, dynamic routes, or middleware](https://docs.astro.build/en/guides/routing/)
- [Working with Astro components](https://docs.astro.build/en/basics/astro-components/)
- [Using React, Vue, Svelte, or other framework components](https://docs.astro.build/en/guides/framework-components/)
- [Adding or managing content](https://docs.astro.build/en/guides/content-collections/)
- [Adding styles or using Tailwind](https://docs.astro.build/en/guides/styling/)
- [Supporting multiple languages](https://docs.astro.build/en/guides/internationalization/)

## Learned User Preferences

- Prefers generous spacing in the left panel; controls must not clip or feel cramped.
- Wants conversion options in a header popout, not an inline expander that pushes the header open.
- Wants theme selection in the header toolbar, outside the conversion options popout.
- Wants the file remove control beside the document title at the top-right of each card.
- Does not want a "Stays on your device" privacy badge in the UI.
- Expects dependent settings to reflect parent toggles (e.g. chunk size disabled when Split for AI is off).
- Wants UI polished using the project's UI/UX skills in `.agents/skills/` when refining the interface.

## Learned Workspace Facts

- Astro + Bun local-first browser app that converts uploads to AI-readable text (Markdown, CSV, plain text, JSON).
- All conversion is client-side; files never leave the browser.
- PDF conversion runs on the main thread; other formats use `convert.worker.ts`.
- UI/UX design skills live in `.agents/skills/` (design-taste-frontend, ui-ux-pro-max, frontend-design).
- Tesseract OCR progress logging belongs in `createWorker({ logger })` on the main thread only; do not pass a logger to `recognize()` (v7 third arg is output formats).
- E2E coverage uses Playwright (`bun run test:e2e`).
- Large-file output chunking ("Split for AI") uses semantic splits for model context limits; auto-splits outputs ≥25 MB when enabled.
