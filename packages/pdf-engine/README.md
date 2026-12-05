# @mailapdf/pdf-engine

A reusable, browser-first PDF engine. Mail-a-PDF is its first consumer; the package is deliberately independent of Mail-a-PDF product workflows and UI.

## Current public API

- Page operations: count, delete, rotate, move, reorder, insert blank pages, insert another PDF, extract pages, split pages.
- Native PDF.js viewer adapter: render a document and expose annotation tools, undo/redo, text search, and serialization.
- AcroForm inspection and filling for standard text, checkbox, dropdown, and radio fields.
- PNG/JPEG to multi-page PDF conversion.
- Selectable text extraction and on-demand local OCR.

## Annotation viewer

```ts
import { mountPdfViewer } from "@mailapdf/pdf-engine/viewer";

const controller = await mountPdfViewer({
  container,
  viewerElement,
  bytes: pdfBytes,
  workerSrc: pdfWorkerUrl,
  assetsBaseUrl: "/pdfjs/",
  onChange: () => markDocumentDirty(),
});
controller.setTool("highlight"); // select | highlight | text | ink | stamp
const updatedPdf = await controller.save();
await controller.destroy();
```

The adapter uses Mozilla PDF.js's viewer, native annotation editor, and find controller. The consuming application owns its toolbar, dialogs, layout, and save destination. The application supplies the PDF.js worker URL and the runtime assets base URL, and imports `pdfjs-dist/web/pdf_viewer.css`. It must provide a scrollable container and a child element with the `pdfViewer` class. This keeps bundler-specific worker resolution and presentation CSS outside the engine package.

## Other document operations

```ts
import {
  inspectFormFields,
  fillFormFields,
  imagesToPdf,
  extractPageText,
  ocrPageText,
} from "@mailapdf/pdf-engine";

const fields = await inspectFormFields(pdfBytes);
const filled = await fillFormFields(pdfBytes, { "contact.name": "Taylor" });
const imagePdf = await imagesToPdf([{ name: "scan.png", type: "image/png", bytes: pngBytes }]);
const text = await extractPageText(pdfBytes, 0, pdfWorkerUrl);
const recognized = await ocrPageText(pdfBytes, 0, { workerSrc: pdfWorkerUrl, language: "eng" });
```

Form filling, image conversion, text extraction and OCR accept byte arrays and return data without depending on the Mail-a-PDF React UI. OCR requires a browser canvas and a configured PDF.js worker URL. `OcrOptions` can also point Tesseract worker, core, and language data paths at self-hosted assets for offline use.

## Page-operation usage

```ts
import { movePage, extractPages, insertPdf } from "@mailapdf/pdf-engine";

const reordered = await movePage(pdfBytes, 4, 0);
const page = await extractPages(pdfBytes, [0]);
const combined = await insertPdf(pdfBytes, anotherPdfBytes);
```

All page indexes are zero-based. Operations accept Uint8Array and return new Uint8Array values. Keep the original until exported output has been checked.

## Package boundary

The package must not import React, TanStack Router, app routes, app CSS, mailing providers, account/billing code, or product-specific business logic. Metadata editing, compression, password handling, redaction, digital signatures, PDF/A and accessibility tooling remain future work and must use specialized implementations with dedicated tests.

## Development and distribution

The package is consumed as a local npm workspace. Its build emits JavaScript and declaration files to dist/. It remains private until its API and compatibility are proven from an independent example consumer; then it can be released as a versioned package.

## License and provenance

The page-operation implementation is adapted from [GreatOSS/pdf-fable](https://github.com/GreatOSS/pdf-fable), under MIT. The viewer adapter uses the PDF.js public viewer API; PDF.js is Apache-2.0. See the repository's THIRD-PARTY-NOTICES.md.
