# Reusable PDF Engine Architecture

## Product boundary

Mail-a-PDF is the first application built on this engine, not the home of the engine. The engine stays independent of Mail-a-PDF branding, mailing, accounts, billing, storage, React, and TanStack Router.

The package is a browser-first TypeScript library. Its core accepts PDF bytes and returns PDF bytes or structured document data. The optional viewer adapter accepts DOM elements and PDF.js runtime URLs; the consuming application owns its own UI.

## Current package structure

    packages/pdf-engine/
      src/
        index.ts       # stable core API
        pages.ts       # merge, split, rotate, reorder, insert, extract, delete
        forms.ts       # AcroForm inspection and filling
        images.ts      # PNG/JPEG to PDF
        text.ts        # selectable text extraction
        ocr.ts         # Tesseract.js OCR adapter
        viewer.ts      # optional PDF.js viewer, annotation and search adapter
        *.test.ts      # package regression tests
      tsconfig.json
      package.json
      README.md
      LICENSE

The core API is imported from `@mailapdf/pdf-engine`. The optional native viewer is imported from `@mailapdf/pdf-engine/viewer`, so applications that only need document operations do not have to initialize the viewer.

## Current public API

    import {
      pageCount,
      mergePdfs,
      extractPages,
      rotatePages,
      inspectFormFields,
      fillFormFields,
      imagesToPdf,
      extractPageText,
      ocrPageText,
    } from "@mailapdf/pdf-engine";

    const count = await pageCount(pdfBytes);
    const merged = await mergePdfs([firstPdfBytes, secondPdfBytes]);
    const page = await extractPages(pdfBytes, [0]);
    const fields = await inspectFormFields(pdfBytes);

All page indexes are zero-based. Operations accept `Uint8Array` and return new byte arrays. Inputs are not intentionally mutated. The package exposes configurable aggregate size limits for merge and image conversion.

The optional viewer adapter exposes the PDF.js native viewer, text search, annotation tools (highlight, free text, ink, image stamp), undo/redo, and serialization back into the PDF. The application supplies the worker URL and the base URL for PDF.js CMaps, fonts, WASM decoders, ICC profiles and viewer images.

## What belongs in the engine

- PDF loading, validation, metadata and page inspection
- Page operations: rotate, reorder, delete, extract, insert, split and merge
- AcroForm inspection and filling
- Image-to-PDF conversion
- Text extraction and OCR orchestration
- PDF.js rendering, search and native annotation adapter
- Export, typed errors, resource limits and capability reporting

## What does not belong in the engine

- React components, routes, CSS, buttons, dialogs or product-specific UX
- User accounts, authentication, billing, analytics or cloud storage
- Physical mailing, recipients, postage, provider credentials or approval workflows
- Product copy, branding, vertical-specific workflows or business rules

## Dependency strategy

- PDF.js: rendering, text extraction, page viewports, search and native annotation editor.
- pdf-lib: structural document edits, AcroForm values and image-to-PDF.
- Tesseract.js: optional on-device OCR; worker/core/language assets can be self-hosted.
- Keep heavy features lazy or behind optional package subpaths where practical.
- Do not pull a full editor UI framework into the engine.
- Preserve third-party license notices and track provenance for every adapted module.

The page-operation implementation is adapted from [GreatOSS/pdf-fable](https://github.com/GreatOSS/pdf-fable), under MIT. PDF.js is Apache-2.0, pdf-lib is MIT, and Tesseract.js is Apache-2.0. See `THIRD-PARTY-NOTICES.md`.

## Reuse and release strategy

- The package is already an npm workspace in this repository.
- Mail-a-PDF imports the engine through the same package entry points intended for other applications.
- `npm run build:engine` compiles the package to JavaScript and declaration files under `packages/pdf-engine/dist`.
- The package remains private until API stability and a second independent consumer are proven.
- Once verified, publish a versioned npm package or release a pinned Git tag. Avoid copying the engine source into each application.

Do not create a separate repository prematurely. The package boundary is what makes it reusable; a separate repository can come after the API stabilizes.

## Verification status and next steps

The package now contains 13 regression tests covering page operations, AcroForm inspection/filling and image conversion validation. The latest GitHub Actions verification passed dependency installation, all 13 tests, production build, and TypeScript checks: https://github.com/mycomind4-arch/Mail-A-PDF/actions/runs/47476596671. The root test, build and typecheck commands build the engine package first.

The annotation editor, text search, OCR and PDF.js runtime-asset integration still need real-browser verification. The next quality gate is a Playwright smoke suite and a minimal second consumer application.

QPDF WebAssembly is a candidate for password encryption/decryption, linearization and best-effort recovery. It is not integrated yet; first verify worker isolation, memory limits, error reporting and damaged-PDF fixtures. Never claim secure redaction, signature validation, PDF/A conformance or searchable OCR output until those features are separately implemented and tested.
