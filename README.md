# Mail-a-PDF

A focused online document preparation and physical-mail service, rebuilt as an independent TanStack Start application.

## Product direction

Mail-a-PDF helps people prepare a document, review the final PDF, address it, and send it through a real print-and-mail provider. The software is designed to be free to use; physical printing, postage, and optional postal services still have real costs that must be shown before a user authorizes a mailing.

The homepage includes a dynamically managed area for specialist verticals. A vertical is displayed only when its registry entry is marked `published: true`. New verticals can be added by editing `src/data/verticals.ts`; no homepage component changes are needed.

## Stack

- TanStack Start and TanStack Router
- React + TypeScript
- Vite
- Tailwind CSS v4
- Lucide icons

## Local development

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
npm run preview
```

## Publishing a vertical

Add an entry to `src/data/verticals.ts` with a unique `id`, title, description, href, icon key, and `published: true`. Draft entries remain hidden from the public homepage. Keep each specialist business independently deployed; this registry is a presentation layer, not a shared runtime dependency.

## Current scope

This repository starts with the public homepage and vertical registry. It does not yet submit real mail, quote postage, collect payments, or store customer documents. Those workflows will be connected after the homepage and product boundaries are settled. Never imply a document has been mailed until a provider confirms the submission.
