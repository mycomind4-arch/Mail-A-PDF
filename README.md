# Mail-a-PDF

A focused document workspace and physical-mail product built with TanStack Start.

## PDF-first product direction

The first priority is making document preparation genuinely useful before connecting physical mailing. The workspace processes supported PDF operations locally in the browser.

### Implemented

- Open and render local PDFs with PDF.js.
- Navigate pages, zoom, and preview a lazy-rendered page thumbnail strip.
- Drag thumbnails to reorder pages.
- Merge PDFs using page operations that retain supported form fields and document outlines.
- Rotate, delete, and reorder pages using in-document operations that preserve page objects and annotations where supported.
- Extract a selected page.
- Convert multiple PNG/JPEG images into a multi-page PDF.
- Extract selectable text from a page.
- Run on-demand OCR on scanned pages and review recognized text.
- Detect and fill standard AcroForm text fields, checkboxes, dropdowns, and radio groups.
- PDF.js native annotation editor for text highlights, free text, freehand ink, and image stamps; undo/redo and save into the PDF (browser verification pending).
- Full-document text search through PDF.js find controller (browser verification pending).
- Export the modified PDF.

### Not yet implemented

- Multi-select page operations and page-operation undo/redo.
- XFA form support.
- Searchable OCR text layers written back into the PDF.
- Metadata editor, compression, password unlock, secure redaction, digital-signature validation, PDF/A, and accessibility remediation.

See [PDF capability plan](docs/PDF-CAPABILITY-PLAN.md) for the roadmap, engine choices, test requirements, and known limitations. See [reusable PDF engine architecture](docs/REUSABLE-PDF-ENGINE.md) for the package API and reuse strategy.

## Architecture

- TanStack Start / TanStack Router
- React + TypeScript
- Reusable engine package at `packages/pdf-engine` for page operations, forms, image conversion, text extraction, OCR, and export
- PDF.js for rendering, thumbnails, text extraction, OCR rasterization, full-document search, and the native annotation editor
- Build hooks copy PDF.js CMaps, standard fonts, WASM decoders, ICC profiles, and viewer images into `public/pdfjs/`
- pdf-lib for structural document changes and image-to-PDF generation inside the engine
- Tesseract.js for optional, on-demand OCR inside the engine
- Browser-local processing by default

Selected page-operation code is adapted from [GreatOSS/pdf-fable (Leafline)](https://github.com/GreatOSS/pdf-fable), under its MIT license. See [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md).

## Local development

```bash
npm install
npm run dev
```

## Verification

```bash
npm run test
npm run build
npm run typecheck
```

## Privacy and safety

- Files opened in the workspace are processed locally in the browser by the implemented tools.
- This is not yet a secure document vault or persistent cloud storage service.
- Do not claim a file is encrypted at rest or stored securely unless that capability is implemented and verified.
- PDF active content, attachments, signatures, encryption, malformed files, and embedded objects require explicit handling before server-side processing or mailing.
- Scanned pages can be OCRed on demand; OCR output is text for review and is not yet embedded as a searchable text layer. OCR may be inaccurate. Tesseract worker/model assets can be self-hosted for offline deployments; document bytes remain in the browser.
- Image conversion currently supports PNG and JPEG inputs.
- Editing existing page text in-place, redaction, digital-signature validation, and PDF/A conformance are not implemented.

## Physical mailing

Physical mailing remains a separate workflow. It must show real printing/postage/provider costs and require explicit approval of the final PDF and recipient before any live submission.
