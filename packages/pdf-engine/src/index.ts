/**
 * Public entry point for the reusable PDF engine.
 * Keep app frameworks, UI and product-specific workflows out of this package.
 */
export {
  pageCount,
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
\nexport { mountPdfViewer, type PdfAnnotationTool, type PdfViewerController, type PdfViewerMountOptions } from "./viewer";\n