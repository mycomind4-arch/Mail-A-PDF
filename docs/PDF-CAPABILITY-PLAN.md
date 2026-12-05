 Basic text, checkbox, and dropdown fields implemented; radio groups and other field types remain unsupportedn

## Product standard

Mail-a-PDF should be a dependable document workspace, not a thin upload form. The first principle is to keep the original file intact, make transformations explicit, show the exact resulting PDF, and let the user download and inspect it before mailing.

## Current implementation

| Capability | Current status | Engine |
|---|---|---|
| Open local PDF | Implemented | Browser File API + pdf-lib |
| Render pages / zoom / navigation | Implemented | PDF.js |
| Merge PDFs | Implemented | pdf-lib |
| Rotate pages | Implemented | pdf-lib |
| Delete pages | Implemented | pdf-lib |
| Reorder pages | Implemented | pdf-lib |
| Extract individual pages | Implemented | pdf-lib |
| Extract selectable text | Implemented | PDF.js |
| Export modified PDF | Implemented | pdf-lib |
| OCR scanned pages | Planned | Tesseract.js or server OCR adapter |
| Fill AcroForms | Planned | pdf-lib |
| Flatten form fields | Planned | pdf-lib |
| Add text, images, stamps and signature appearances | Planned | pdf-lib + dedicated editor UI |
| Create PDFs from images | Planned | pdf-lib |
| Create reusable letter/form templates | Planned | Evaluate pdfme |
| Metadata editing | Planned | pdf-lib |
| Page thumbnails and drag/drop page organizer | Planned | PDF.js + sortable UI |
| Search across all pages | Planned | PDF.js text extraction |
| Compress/optimize | Planned | Evaluate safe browser/server implementations |
| Office document conversion | Planned | Separate conversion service; do not fake browser-native support |
| Password-protected PDFs | Planned | Explicit unlock flow and supported crypto engine |
| Digital-signature validation | Planned | Dedicated signature-aware engine |
| True redaction | Planned | Dedicated redaction implementation with content removal verification |
| PDF/A validation/conversion | Planned | Dedicated conformance tooling |
| Accessibility checks / tagged PDF | Planned | Dedicated inspection and remediation workflow |

## Engine choices

### PDF.js — viewing and extraction

Use Mozilla PDF.js for rendering and text extraction. It is the viewing engine, not the document mutation engine. Keep the worker bundled with the application and test it in the actual production build.

### pdf-lib — document operations

Use pdf-lib for page insertion/removal/copying, rotation, merge/split, basic generation, AcroForm reading/filling/flattening, images, metadata, and drawing text or graphics. It is a good browser-compatible baseline and is already used by the legacy MailMyPDF packet builder.

Important limitation: pdf-lib is not a full arbitrary text editor for existing PDFs. Replacing text already drawn into a page is not the same as editing a Word document. Do not advertise true in-place text editing until a purpose-built workflow exists.

### pdfme — designed documents and templates

Evaluate pdfme for a later visual template designer, structured forms, and repeatable document generation. Keep it as a separate module so its UI and dependency tree do not bloat the core PDF viewer.

### OCR

Add OCR as an optional, lazy-loaded capability. First detect whether a page has usable text. If not, render it to an image and run OCR. Keep the original PDF unchanged; store OCR output as a separate searchable text layer or create a new searchable PDF only after the user chooses that action. Always label OCR output as machine-recognized and potentially imperfect.

### Advanced PDF functions

Do not improvise digital-signature validation, cryptographic unlock, irreversible redaction, PDF/A compliance, or accessibility remediation with simple drawing overlays. These require specialized engines and validation fixtures.

## Required document UX

1. Original file is immutable; every edit creates a new working version.
2. Undo/redo for operations that alter page order or page content.
3. Page thumbnails with selection and drag-and-drop ordering.
4. Clear progress and useful errors for malformed, encrypted, unsupported, or oversized files.
5. Preview the actual exported bytes before a mailing can be approved.
6. Export must preserve page size, orientation, links, form fields, and metadata where supported.
7. Never claim text is searchable if it is only an image.
8. Never claim a redaction is secure unless underlying text, images, OCR layers, metadata, and object references have been removed and independently checked.

## Security and privacy

- Treat PDFs and all embedded objects as untrusted input.
- Validate file signatures, not just browser MIME types or extensions.
- Set separate limits for local workspace, server processing, and physical-mail submission.
- Reject or safely neutralize JavaScript, launch actions, unsafe embedded files, and other active content before server-side processing.
- Do not send document bytes to AI/OCR/conversion providers without a clear user action and disclosure.
- Do not retain browser files after the workspace session unless the user explicitly saves them to an account-backed vault.
- Protect against decompression bombs, huge page dimensions, pathological object graphs, malformed cross-reference tables, and worker exhaustion.
- Preserve a cryptographic hash of the exact final PDF bytes used for the mailing approval record.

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

For every supported operation, verify page count, page order, rotation, dimensions, text extraction, form-field values, and exported-file readability. For mailing, verify that the final approved bytes match the bytes handed to the provider.

## Reuse from legacy MailMyPDF

The old repository already contains:
- `packages/packet-builder`: canonical printable letter and packet assembly primitives built on pdf-lib.
- `mailmypdf/src/lib/pdf-validation.server.ts`: a mailing-specific structural validation layer and active-content checks.
- `packages/documents`: document lifecycle, provenance, MIME sniffing, filename sanitization, and document trust-boundary concepts.

These are candidates for selective migration after their package dependencies and tests are isolated. Do not copy the old mailing limits into the general-purpose workspace. The new product should keep document processing independent from provider integrations.
