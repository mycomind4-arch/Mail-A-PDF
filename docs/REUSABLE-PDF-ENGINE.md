# Reusable PDF Engine Architecture

## Product boundary

Mail-a-PDF is the first application built on this engine, not the home of the engine. The engine must remain independent of Mail-a-PDF branding, mailing, accounts, billing, storage, and any particular UI framework.

The target is a framework-independent TypeScript package that can be embedded in other web applications and later adapted for server-side workflows without changing its public document-operation API.

## What belongs in the engine

- PDF loading, validation, metadata and page inspection
- Page operations: rotate, reorder, delete, extract, insert and merge
- Rendering primitives and thumbnails through a configurable PDF.js adapter
- Text extraction and search
- AcroForm inspection and filling
- Image-to-PDF conversion
- OCR orchestration behind an adapter
- Annotation creation/editing and serialization
- Export, typed errors, limits and capability reporting

## What does not belong in the engine

- React components, routes, CSS, dialogs or product-specific UX
- User accounts, authentication, billing, analytics or cloud storage
- Physical mailing, recipients, postage, provider credentials or approval workflows
- Product copy, branding, vertical-specific workflows or business rules

## Proposed package layout

    packages/pdf-engine/
      src/
        index.ts
        types.ts
        errors.ts
        document/
        pages/
        forms/
        text/
        images/
        rendering/
        ocr/
        annotations/
        adapters/
          pdfjs/
          pdflib/
          tesseract/
      tests/
      README.md
      LICENSE

This is the target layout, not a demand to split every file immediately. Keep the working implementation intact while moving capabilities behind tested interfaces.

## Public API principles

- Accept and return Uint8Array or typed document/page handles; never require React or a DOM route.
- Keep page indexes consistently zero-based in the engine.
- Make operations explicit and composable; do not mutate caller-owned bytes.
- Expose typed errors and capability/limitation information rather than silently degrading.
- Lazy-load expensive features such as OCR and rendering.
- Accept configuration for workers, OCR, resource limits and runtime environment.
- Keep browser processing local by default. A future server adapter must be opt-in and must never silently upload documents.
- Keep replaceable dependencies behind narrow interfaces where practical.

Illustrative API:

    import { openPdf, mergePdfs, extractPage, inspectForms } from "@mailapdf/pdf-engine";

    const document = await openPdf(fileBytes);
    const pageCount = document.pageCount;
    const merged = await mergePdfs([firstPdfBytes, secondPdfBytes]);
    const onePage = await extractPage(fileBytes, 0);
    const fields = await inspectForms(fileBytes);

The final API should be settled against real consumers and tests, not frozen from this illustration.

## Dependency strategy

- PDF.js: rendering, text extraction, page viewports and native annotation-editor support.
- pdf-lib: structural document edits, form values, image-to-PDF and serialization where supported.
- Tesseract.js: optional OCR adapter, loaded only when OCR is requested.
- Do not pull a full editor UI framework into the engine.
- Preserve third-party license notices beside adapted code and track provenance for every imported module.

## Reuse and release strategy

1. Stabilize the current Mail-a-PDF feature set and tests.
2. Extract pure PDF operations from route components into package modules without changing behavior.
3. Add package-level tests and a small example consumer with no Mail-a-PDF imports.
4. Make Mail-a-PDF consume the package through the same public API intended for other apps.
5. Add a second small demo consumer to prove the package is portable.
6. Once the API and compatibility are stable, publish a versioned package or tag/release. Until then, other repositories can consume a pinned Git dependency or the isolated package directory.

Do not create a separate repository prematurely. Keeping the package in this repository initially makes refactoring and CI simpler. The package boundary, not the repository boundary, is what makes it reusable.

## Quality gates

- No imports from app routes, app CSS, React, TanStack or Mail-a-PDF business modules inside the engine.
- Tests cover successful operations, malformed/encrypted PDFs, unsupported features, page bounds, memory/size limits and preservation of forms, links and outlines where supported.
- Browser smoke tests verify real rendering, annotations, OCR and export.
- Build the package independently and test it from a separate example app.
- Document browser support, worker setup, limits, known PDF feature gaps and license provenance.
- Never claim secure redaction, signature validation, PDF/A conformance or searchable OCR output until implemented and separately tested.

## Immediate extraction order

First extract the capabilities already implemented in src/lib/pdf-page-operations.ts. Next extract form inspection/filling and image conversion currently embedded in src/routes/workspace.tsx. The route should become a thin UI layer that calls the engine and displays results.
