# Mail-a-PDF

A focused document workspace and physical-mail product built with TanStack Start.

## PDF-first product direction

The first priority is making document preparation genuinely useful before connecting physical mailing. The workspace is designed to process PDFs locally in the browser wherever possible.

### Implemented in the current foundation

- Open and render PDF documents with PDF.js.
- Navigate pages and adjust preview zoom.
- Merge multiple PDFs into one document.
- Rotate, remove, and reorder individual pages.
- Extract a selected page as its own PDF.
- Extract selectable text from a page.\n- Run on-demand OCR on scanned pages and review recognized text.\n- Detect and fill standard AcroForm text fields, checkboxes, and dropdowns.\n- Detect and fill standard AcroForm text fields, checkboxes, and dropdowns.
- Export the modified PDF.

### Planned PDF capabilities

See [PDF capability plan](docs/PDF-CAPABILITY-PLAN.md) for the full roadmap, engine choices, test requirements, and known limitations.

## Architecture

- TanStack Start / TanStack Router
- React + TypeScript
- PDF.js for rendering and text extraction
- pdf-lib for PDF modification and generation
- Browser-local processing by default
- Server-side processing only for capabilities that genuinely require it

The general PDF workspace must not inherit the old mailing-path restrictions (for example, the old 10 MB / page-count validation). Mailing will have its own clearly disclosed provider-specific limits.

## Local development

```bash
npm install
npm run dev
```

## Verification

```bash
npm run build
npm run typecheck
```

## Privacy and safety

- Files opened in the current workspace are processed locally in the browser by the implemented tools.
- This is not yet a secure document vault or persistent cloud storage service.
- Do not claim a file is encrypted at rest or stored securely unless that capability is implemented and verified.
- PDF active content, attachments, signatures, encryption, malformed files, and embedded objects require explicit handling before server-side processing or mailing.
- Scanned pages can be OCRed on demand; OCR output is text for review and is not yet embedded as a searchable text layer. An empty selectable-text extraction result does not mean the page is blank.
- Editing existing page text in-place, redaction, digital-signature validation, and PDF/A conformance are not yet implemented.

## Physical mailing

Physical mailing remains a separate workflow. It must show real printing/postage/provider costs and require explicit approval of the final PDF and recipient before any live submission.
