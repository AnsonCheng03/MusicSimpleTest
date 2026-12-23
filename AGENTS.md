# Project instructions

## Purpose

Maintain Note by Note, a Traditional Chinese React and Three.js PWA RPG where players match Italian, French, and German music terms to English definitions.

## Stack and commands

- Use React 19, Vite, and Three.js. Keep the app dependency-light and usable offline after the first visit.
- Run `npm run dev` for local development and `npm run build` for a production build.
- `npm run check` is the pre-commit build check. Enable the tracked hook with `./scripts/setup-git-hooks.sh`.
- Keep `base: './'` in Vite and use relative public asset paths so production builds work under a subpath.

## Product behavior

- Render all visible gameplay in a single full-screen Three.js canvas. The 3D forest and characters form the main screen; HUD, answers, settings, and glossary controls float over the scene.
- Start on a dedicated title screen with clear actions to start a session or open 冒險筆記. Keep the notes entry available only from the title screen, not during active questions.
- Make the display mode a global preference in Settings and persist it in local storage. The `?mode=simple` URL parameter can select 簡單答題 on load.
- 簡單答題 uses plain static layouts across the title, notes, and question screens with no forest, characters, attack effects, or transitions. It keeps the same vocabulary, four answer choices, wrong-answer feedback, and saved learning progress.
- Every normal run draws from the complete Italian, French, and German vocabulary set. Do not add a language picker. 冒險筆記 shows all terms by default and can filter to missed terms.
- Keep the game fixed to the viewport on desktop and mobile. Do not add page scrolling, browser alerts, or visible DOM controls. Use in-game overlays for confirmation.
- Support canvas pointer/touch interaction and keyboard shortcuts: 1–4 answer, Enter continue, Escape close/back, and left/right to browse the glossary.
- Preserve the 178-card vocabulary set in `src/vocabulary.js`. When changing content, keep it consistent with the Markdown glossary files in `docs/` and keep the original PDFs there as references.
- Each question must have one correct choice and three distinct distractors.
- Correct answers award persistent XP and coins, add session points with a streak bonus, heal one heart, and launch one of three visible 3D attacks from the hero to the slime, followed by an impact effect.
- Wrong answers animate a screen hit, cost one heart, and launch one of three visible counterattacks from the slime to the hero before saving the term to the compendium. Hearts do not end a run; they can be restored by a correct answer.
- Store missed terms, the last wrong choice, and wrong count in local storage. Correctly answering an item in mistake-review mode removes it from the mistake book.
- Persist player XP, coins, and cleared-stage count in local storage.
- Persist memorized vocabulary IDs. Derive levels 1–10 from mastery across the current vocabulary; level 10 is full mastery, and new vocabulary automatically expands the total.
- Use a short full-screen crossfade for screen changes and task completion. Animate question and notebook content within its area so the HUD stays in place. Settings and confirmation popups appear over the current screen without moving the underlying UI. Keep content centered within each screen and preserve safe viewport padding on mobile.
- Keep the in-game text in Traditional Chinese and preserve the Italian, French, and German diacritics and music symbols in the source material.
- Keep the app installable and offline-capable through the manifest and service worker in `public/`.

## Changes and Git

- Keep changes focused and update this file or `README.md` when workflows or architecture change.
- Before committing, inspect status and stage only task-related files. The user prefers an automatic focused commit after the build check passes.
