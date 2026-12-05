# @mailapdf/pdf-engine

Framework-independent, browser-first PDF document operations extracted from Mail-a-PDF.

## Current scope

- Page count and validation
- Delete and rotate pages
- Move one page or a group of pages
- Insert blank pages and pages from another PDF
- Extract selected pages
- Reorder pages
- Split a document into one-page PDFs
- Preserve supported AcroForm fields and document outlines when inserting/extracting pages

All page indexes are zero-based. Operations accept Uint8Array and return new Uint8Array values; caller-owned input bytes are not intentionally mutated.

## Usage

```ts
import { movePage, extractPages, mergePdfs } from "@mailapdf/pdf-engine";
```

The initial package currently exports page operations. Other capabilities will be moved into the same stable public package as they are extracted and tested.

## Development

The package is currently consumed from the Mail-a-PDF monorepo as a local file dependency. It is not published to npm yet. Build and test it through the host repository's CI.

## License and provenance

The page-operation implementation is adapted from [GreatOSS/pdf-fable](https://github.com/GreatOSS/pdf-fable), distributed under the MIT License. See the preserved source header and the repository's THIRD-PARTY-NOTICES.md.
