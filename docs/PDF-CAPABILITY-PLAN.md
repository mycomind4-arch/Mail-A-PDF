# PDF capability plan

## Product standard

Mail-a-PDF should be a dependable document workspace, not a thin upload form. Keep the original file intact, make transformations explicit, preview the resulting PDF, and let the user download and inspect it before mailing.

## Current implementation

| Capability | Status | Engine |
|---|---|---|
| Open local PDF | Implemented | Browser File API + reusable engine validation |
| Render pages / zoom / navigation | Implemented | PDF.js |
| Lazy page thumbnails | Implemented | PDF.js + IntersectionObserver |
| Drag-and-drop page reorder | Implemented | React UI + reusable engine page operations |
| Merge PDFs | Implemented | Reusable engine (pdf-lib + adapted Leafline page operations) |
| Rotate pages | Implemented | Reusable engine page operations |
| Delete pages | Implemented | Reusable engine page operations |
| Extract individual pages | Implemented | Reusable engine page operations |
| Convert PNG/JPEG images to PDF | Implemented | Reusable engine image converter (pdf-lib) |
| Extract selectable text | Implemented | Reusable engine text adapter (PDF.js) |
| OCR scanned page for text review | Implemented | Reusable engine OCR adapter (PDF.js + Tesseract.js) |
| Fill standard AcroForm text, checkbox, dropdown, radio fields | Basic support | Reusable engine form adapter (pdf-lib) |
| Export modified PDF | Implemented | Download exact edited PDF bytes |
| Radio groups, XFA and advanced forms | Planned | Dedicated implementation and fixtures |
| Flatten form fields | Planned | pdf-lib, with appearance verification |
| PDF structural check / best-effort recovery | Candidate under evaluation | QPDF WebAssembly; worker isolation and damaged-file fixtures required |
| Password encryption / decryption | Candidate under evaluation | QPDF WebAssembly; password handling must remain local and never be logged |
| Linearization / optimization | Candidate under evaluation | QPDF WebAssembly; benchmark output size and browser memory use |
| PDF annotation editor (highlight, free text, ink, stamp/image) | Implemented; browser verification pending | PDF.js native annotation editor through reusable engine adapter |
| Search across all pages | Implemented; browser verification pending | PDF.js find controller through reusable viewer adapter |
| Multi-select page operations | Planned | PDF.js thumbnails + page operation layer |
| Annotation undo/redo | Implemented; browser verification pending | PDF.js annotation editor history |
| Page-operation undo/redo | Planned | Immutable byte snapshots or operation history |
| Metadata editing | Planned | pdf-lib |
| Compression/optimization | Planned | Evaluate safe browser/server engines |
| Password-protected PDFs | Planned | Explicit password flow and tested crypto engine |
| Digital-signature validation | Planned | Dedicated signature-aware engine |
| True redaction | Planned | Dedicated redaction implementation with content-removal verification |
| PDF/A validation/conversion | Planned | Dedicated conformance tooling |
| Accessibility checks / tagged PDF remediation | Planned | Dedicated inspection and remediation workflow |

## Engine choices

### PDF.js — viewing, extraction and annotation editing

Use Mozilla PDF.js for rendering, text extraction, and its maintained native annotation editor. The reusable engine exposes this through an optional viewer adapter; product-specific React UI remains outside the package. Keep its worker bundled with the application and test it in a real browser. Annotation saving uses PDF.js document serialization, not a visual-only overlay.

### pdf-lib — document operations

Use pdf-lib for page insertion/removal/copying, rotation, merge/split, basic generation, AcroForm operations, images, metadata, and drawing text or graphics. The adapted Leafline page-operation module adds careful page movement/deletion and merge/extract handling for supported form fields and document outlines. The upstream source is MIT licensed; attribution is in [THIRD-PARTY-NOTICES.md](../THIRD-PARTY-NOTICES.md).

Important limitation: pdf-lib is not a full arbitrary text editor for existing PDFs. Replacing text already drawn into a page is not the same as editing a Word document.

### OCR

OCR is optional and lazy-loaded. The current implementation rasterizes the selected page with PDF.js and runs Tesseract.js. It returns recognized text for review; it does not yet embed an invisible searchable text layer or alter the source PDF. OCR output can contain mistakes.

### Advanced PDF functions

Do not improvise digital-signature validation, cryptographic unlock, irreversible redaction, PDF/A compliance, or accessibility remediation with simple drawing overlays. These require specialized engines and validation fixtures.

## Required document UX

1. Preserve the original file; edits produce a new working version.
2. Undo/redo for operations that alter page order or content.
3. Page thumbnails with keyboard-accessible navigation and drag-and-drop ordering.
4. Clear progress and useful errors for malformed, encrypted, unsupported, or oversized files.
5. Preview the actual exported bytes before a mailing can be approved.
6. Preserve page size, orientation, links, form fields, and metadata where supported.
7. Never claim text is searchable if it is only an image.
8. Never claim a redaction is secure unless underlying text, images, OCR layers, metadata, and object references have been removed and independently checked.

## Security and privacy

- Treat PDFs and all embedded objects as untrusted input.
- Validate file signatures, not just browser MIME types or extensions.
- Set separate limits for local workspace, server processing, and physical-mail submission.
- Reject or safely neutralize JavaScript, launch actions, unsafe embedded files, and other active content before server-side processing.
- Do not send document bytes to AI/OCR/conversion providers without a clear user action and disclosure.
- Protect against decompression bombs, huge page dimensions, pathological object graphs, malformed cross-reference tables, and worker exhaustion.
- Preserve a cryptographic hash of the exact final PDF bytes used for mailing approval.

## Acceptance tests

Maintain fixture PDFs for:
- Simple text PDFs with selectable text.
- Image-only scans in common orientations.
- Multi-page PDFs with mixed page sizes and rotations.
- PDFs with AcroForms (text, checkbox, radio, dropdown).
- PDFs with embedded fonts and non-Latin text.
- Encrypted/password-protected PDFs.
- Malformed and truncated files.
- PDFs with links, annotations, attachments, JavaScript, and embedded files.
- Digitally signed PDFs, including incremental updates.

For every supported operation, verify page count, page order, rotation, dimensions, text extraction, form-field values, outlines, and exported-file readability. For mailing, verify that the final approved bytes match the bytes handed to the provider.

## Reuse from legacy MailMyPDF

The old repository contains packet-building, document lifecycle, provenance, MIME sniffing, filename sanitization, and mailing-specific validation code. Migrate these selectively after dependencies and tests are isolated. Do not copy old mailing limits into the general-purpose workspace.
