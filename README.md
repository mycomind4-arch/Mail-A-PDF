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
- Detect and fill standard AcroForm text fields, checkboxes, dropdowns, and radio groups.\n- Annotate PDFs with PDF.js native text highlights, free text, freehand ink, and image stamps; undo/redo and serialize annotations into the PDF.
- Export the modified PDF.

### Not yet implemented

- Search across all pages, undo/redo, multi-select page operations.
- PDF annotation editor for highlights, free text, drawing, and stamps.
- XFA form support.
- Searchable OCR text layers written back into the PDF.
- Metadata editor, compression, password unlock, secure redaction, digital-signature validation, PDF/A, and accessibility remediation.

See [PDF capability plan](docs/PDF-CAPABILITY-PLAN.md) for the roadmap, engine choices, test requirements, and known limitations.

## Architecture

- TanStack Start / TanStack Router
- React + TypeScript
- PDF.js for rendering, thumbnails, text extraction, OCR rasterization, and the native annotation editor
- pdf-lib for document modification and image-to-PDF generation
- Tesseract.js for optional, on-demand OCR\n- Reusable engine package at `packages/pdf-engine`, with a framework-independent core and an optional PDF.js viewer adapter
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
- Scanned pages can be OCRed on demand; OCR output is text for review and is not yet embedded as a searchable text layer. OCR may be inaccurate.
- Image conversion currently supports PNG and JPEG inputs.
- Editing existing page text in-place, redaction, digital-signature validation, and PDF/A conformance are not implemented.

## Physical mailing

Physical mailing remains a separate workflow. It must show real printing/postage/provider costs and require explicit approval of the final PDF and recipient before any live submission.
