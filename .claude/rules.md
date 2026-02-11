# Coding Rules

## General
- Keep it simple. No over-engineering or premature abstractions.
- Prefer editing existing files over creating new ones.
- Don't add comments unless the logic is non-obvious.

## TypeScript
- Use `defineEventHandler`, `defineNitroPlugin`, etc. — no manual typing of handler signatures.
- Use `interface` over `type` for object shapes.
- Avoid `any`. Use `unknown` with narrowing if the type isn't known.
- Run `npx nuxi typecheck` before considering work complete.

## Vue / Nuxt
- Use `<script setup lang="ts">` with Composition API only. No Options API.
- Use Nuxt auto-imports (`ref`, `watch`, `onMounted`, `$fetch`, `useRuntimeConfig`, etc.) — don't import from `vue` or `nuxt` explicitly.
- Keep components in `app/pages/` or `app/components/`. No `src/` directory.
- SSR-sensitive code (DOM access, `window`, `document`) goes inside `onMounted`.

## Styling
- Use Tailwind utility classes. No custom CSS unless absolutely necessary (e.g. `env(safe-area-inset-*)`).
- Mobile-first: use `sm:` breakpoints for desktop overrides.
- Use `h-dvh` instead of `h-screen` for mobile viewport correctness.

## Server / API
- One handler per file: `server/api/<name>.<method>.ts`.
- Use `useDatabase()` for DB access — no manual SQLite imports in handlers.
- Validate all user input. Use `createError()` for error responses.
- Store uploaded files in `.data/uploads/` with UUID filenames.

## Git
- Don't commit `.env`, `.data/`, `node_modules/`, or build artifacts.
- Write concise commit messages focused on the "why".
