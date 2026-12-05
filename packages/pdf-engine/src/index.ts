/**
 * Public entry point for the reusable PDF document-operation core.
 * Browser viewer functionality is an optional subpath: @mailapdf/pdf-engine/viewer.
 */
export {
  pageCount,
  mergePdfs,
  type MergePdfsOptions,
  deletePages,
  rotatePages,
  movePage,
  movePages,
  insertBlankPage,
  insertPdf,
  extractPages,
  reorderPages,
  splitPages,
} from "./pages";
export { inspectFormFields, fillFormFields, type PdfFormField } from "./forms";
export { imagesToPdf, type PdfImageInput, type ImagesToPdfOptions } from "./images";
export { extractPageText } from "./text";
export { ocrPageText, type OcrOptions } from "./ocr";
