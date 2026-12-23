# Project instructions

## Purpose

Maintain Note by Note, a Traditional Chinese React PWA for matching Italian, French, and German music terms to English definitions.

## Stack and commands

- Use React 19 and Vite. Keep the app dependency-light and usable offline after the first visit.
- Run `npm run dev` for local development and `npm run build` for a production build.
- `npm run check` is the pre-commit build check. Enable the tracked hook with `./scripts/setup-git-hooks.sh`.
- Keep `base: './'` in Vite and use relative public asset paths so production builds work under a subpath.

## Product behavior

- Keep the responsive quiz layout: term card on the left and four answer choices on the right on desktop; stack these on narrow screens.
- Preserve the 178-card vocabulary set in `src/vocabulary.js`. When changing content, keep it consistent with the Markdown glossary files in `docs/` and keep the original PDFs there as references.
- Each question must have one correct choice and three distinct distractors.
- Store missed terms, the last wrong choice, and wrong count in local storage. Correctly answering an item in mistake-review mode removes it from the mistake book.
- Keep the UI in Traditional Chinese and preserve the Italian, French, and German diacritics and music symbols in the source material.
- Keep the app installable and offline-capable through the manifest and service worker in `public/`.

## Changes and Git

- Keep changes focused and update this file or `README.md` when workflows or architecture change.
- Before committing, inspect status and stage only task-related files. The user prefers an automatic focused commit after the build check passes.
