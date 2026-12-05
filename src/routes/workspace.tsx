import { createFileRoute } from "@tanstack/react-router";
import { AdvancedPdfEditor } from "../components/AdvancedPdfEditor";
import { useCallback, useEffect, useRef, useState } from "react";
import workerUrl from "pdfjs-dist/build/pdf.worker.min.mjs?url";
import { ImagePlus, ArrowDownToLine, ArrowLeft, ChevronLeft, ChevronRight, FilePlus2, FileText, Files, RotateCcw, RotateCw, Scissors, Trash2, Upload, ZoomIn, ZoomOut, Copy, Check, AlertCircle, LoaderCircle, Highlighter } from "lucide-react";

export const Route = createFileRoute("/workspace")({
  head: () => ({ meta: [
    { title: "PDF Workspace — Mail-a-PDF" },
    { name: "description", content: "View, organize, merge, split, rotate and prepare PDFs in your browser." },
  ] }),
  component: PdfWorkspace,
});

function savePdf(bytes: Uint8Array, name: string) {
  const url = URL.createObjectURL(new Blob([bytes as BlobPart], { type: "application/pdf" }));
  const a = document.createElement("a"); a.href = url; a.download = name; a.click();
  URL.revokeObjectURL(url);
}


type FormFieldInfo = { name: string; kind: "text" | "checkbox" | "dropdown" | "radio" | "unsupported"; value: string; options: string[] };

async function inspectFormFields(data: Uint8Array): Promise<FormFieldInfo[]> {
  const { PDFDocument } = await import("pdf-lib");
  const doc = await PDFDocument.load(data, { updateMetadata: false });
  const form = doc.getForm();
  return form.getFields().map((field) => {
    const name = field.getName();
    const kind = field.constructor.name;
    if (kind === "PDFTextField") return { name, kind: "text" as const, value: (field as any).getText() ?? "", options: [] };
    if (kind === "PDFCheckBox") return { name, kind: "checkbox" as const, value: (field as any).isChecked() ? "true" : "false", options: [] };
    if (kind === "PDFDropdown" || kind === "PDFOptionList") return { name, kind: "dropdown" as const, value: ((field as any).getSelected?.() ?? [])[0] ?? "", options: (field as any).getOptions() ?? [] };
    if (kind === "PDFRadioGroup") return { name, kind: "radio" as const, value: (field as any).getSelected?.() ?? "", options: (field as any).getOptions() ?? [] };
    return { name, kind: "unsupported" as const, value: "", options: [] };
  });
}


type ThumbnailProps = { bytes: Uint8Array | null; pages: number; currentPage: number; onGoTo: (page: number) => void; onMove: (from: number, to: number) => void };

function PdfThumbnailStrip({ bytes, pages, currentPage, onGoTo, onMove }: ThumbnailProps) {
  const strip = useRef<HTMLDivElement>(null);
  const canvases = useRef<(HTMLCanvasElement | null)[]>([]);
  useEffect(() => {
    if (!bytes || !strip.current || !pages) return;
    let cancelled = false;
    let doc: any;
    const tasks = new Map<number, { cancel: () => void }>();
    const rendered = new Set<number>();
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const index = Number((entry.target as HTMLElement).dataset.pageIndex);
        if (rendered.has(index) || cancelled || !doc) continue;
        rendered.add(index);
        void (async () => {
          try {
            const pdfPage = await doc.getPage(index + 1);
            if (cancelled) return;
            const base = pdfPage.getViewport({ scale: 1 });
            const viewport = pdfPage.getViewport({ scale: 116 / base.width });
            const canvas = canvases.current[index];
            if (!canvas) return;
            canvas.width = Math.ceil(viewport.width);
            canvas.height = Math.ceil(viewport.height);
            const task = pdfPage.render({ canvas, viewport });
            tasks.set(index, task);
            await task.promise;
            tasks.delete(index);
          } catch {
            rendered.delete(index);
          }
        })();
      }
    }, { root: strip.current, rootMargin: "160px" });
    void (async () => {
      try {
        const pdfjs = await import("pdfjs-dist");
        pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;
        const loading = pdfjs.getDocument({ data: new Uint8Array(bytes) });
        doc = await loading.promise;
        if (cancelled) { await loading.destroy(); return; }
        strip.current?.querySelectorAll<HTMLElement>("[data-page-index]").forEach((el) => observer.observe(el));
      } catch { /* The main page viewer reports document errors. */ }
    })();
    return () => {
      cancelled = true;
      observer.disconnect();
      for (const task of tasks.values()) task.cancel();
      void doc?.destroy();
    };
  }, [bytes, pages]);
  const dragFrom = useRef<number | null>(null);
  return <div className="pdf-filmstrip" ref={strip} aria-label="PDF page thumbnails">
    {Array.from({ length: pages }, (_, index) => <button
      type="button"
      className={`pdf-thumb ${currentPage === index + 1 ? "current" : ""}`}
      key={index}
      data-page-index={index}
      draggable
      aria-label={`Go to page ${index + 1}. Drag to reorder.`}
      onClick={() => onGoTo(index + 1)}
      onDragStart={(event) => { dragFrom.current = index; event.dataTransfer.effectAllowed = "move"; event.dataTransfer.setData("text/plain", String(index)); }}
      onDragOver={(event) => event.preventDefault()}
      onDrop={(event) => { event.preventDefault(); const from = dragFrom.current; if (from !== null && from !== index) onMove(from, index); dragFrom.current = null; }}
      onDragEnd={() => { dragFrom.current = null; }}
    >
      <canvas ref={(el) => { canvases.current[index] = el; }} />
      <span>{index + 1}</span>
    </button>)}
  </div>;
}

function PdfWorkspace() {
  const [bytes, setBytes] = useState<Uint8Array | null>(null);
  const [name, setName] = useState("Untitled document.pdf");
  const [pages, setPages] = useState(0);
  const [page, setPage] = useState(1);
  const [zoom, setZoom] = useState(1.05);
  const [busy, setBusy] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [advancedOpen, setAdvancedOpen] = useState(false);
  const [annotationDirty, setAnnotationDirty] = useState(false);
  const [notice, setNotice] = useState<{error?:boolean;text:string}|null>(null);
  const [text, setText] = useState("");
  const [textOpen, setTextOpen] = useState(false);
  const [formFields, setFormFields] = useState<FormFieldInfo[]>([]);
  const [formValues, setFormValues] = useState<Record<string, string>>({});
  useEffect(() => {
    if (!annotationDirty) return;
    const warn = (event: BeforeUnloadEvent) => { event.preventDefault(); event.returnValue = ""; };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [annotationDirty]);

  const canvas = useRef<HTMLCanvasElement>(null);
  const openInput = useRef<HTMLInputElement>(null);
  const mergeInput = useRef<HTMLInputElement>(null);
  const imageInput = useRef<HTMLInputElement>(null);

  const openPdf = useCallback(async (file: File) => {
    setBusy(true); setNotice(null);
    try {
      if (file.size > 100 * 1024 * 1024) throw new Error("Maximum file size is 100 MB.");
      if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) throw new Error("Choose a PDF file.");
      const data = new Uint8Array(await file.arrayBuffer());
      const { PDFDocument } = await import("pdf-lib");
      const doc = await PDFDocument.load(data, { updateMetadata:false });
      if (!doc.getPageCount()) throw new Error("This PDF has no pages.");
      const detected = await inspectFormFields(data);
      setFormFields(detected);
      setFormValues(Object.fromEntries(detected.filter(x => x.kind !== "unsupported").map(x => [x.name, x.value])));
      setBytes(data); setName(file.name); setPages(doc.getPageCount()); setPage(1); setDirty(false); setText(""); setTextOpen(false);
      setNotice({text:`Opened ${file.name} · ${doc.getPageCount()} pages`});
    } catch(e) { setNotice({error:true,text:e instanceof Error?e.message:"Unable to open this PDF."}); }
    finally { setBusy(false); }
  }, []);

  useEffect(() => {
    if (!bytes || !canvas.current) return;
    let cancelled=false;
    let renderTask: {cancel:()=>void}|undefined;
    const target=canvas.current, ctx=target.getContext("2d");
    if (!ctx) return;
    void (async()=>{
      try {
        const pdfjs=await import("pdfjs-dist"); pdfjs.GlobalWorkerOptions.workerSrc=workerUrl;
        const task=pdfjs.getDocument({data:new Uint8Array(bytes)});
        const doc=await task.promise;
        if(cancelled){await task.destroy();return;}
        const p=await doc.getPage(page), viewport=p.getViewport({scale:zoom});
        const ratio=Math.min(window.devicePixelRatio||1,2);
        target.width=Math.floor(viewport.width*ratio); target.height=Math.floor(viewport.height*ratio);
        target.style.width=`${viewport.width}px`; target.style.height=`${viewport.height}px`;
        const render=p.render({canvas:target,viewport,transform:ratio===1?undefined:[ratio,0,0,ratio,0,0]});
        renderTask=render; await render.promise; await task.destroy();
      } catch(e) { if(!cancelled && !(e instanceof Error && e.name==="RenderingCancelledException")) setNotice({error:true,text:"This page could not be rendered. The PDF may be damaged or use an unsupported feature."}); }
    })();
    return ()=>{cancelled=true;renderTask?.cancel();};
  },[bytes,page,zoom]);

  async function apply(next: Uint8Array, message: string, nextPage = page) {
    const { PDFDocument } = await import("pdf-lib");
    const doc = await PDFDocument.load(next, { updateMetadata: false });
    const count = doc.getPageCount();
    const detected = await inspectFormFields(next);
    setFormFields(detected);
    setFormValues(Object.fromEntries(detected.filter((field) => field.kind !== "unsupported").map((field) => [field.name, field.value])));
    setBytes(next);
    setPages(count);
    setPage(Math.max(1, Math.min(nextPage, count)));
    setDirty(true);
    setText("");
    setTextOpen(false);
    setNotice({ text: message });
  }
  async function rotate(direction:90|-90) {
    if(!bytes)return;setBusy(true);
    try{const {PDFDocument,degrees}=await import("pdf-lib");const doc=await PDFDocument.load(bytes);const p=doc.getPage(page-1);p.setRotation(degrees((p.getRotation().angle+direction+360)%360));await apply(await doc.save(),"Page rotated.");}
    catch{setNotice({error:true,text:"Could not rotate this page."});}finally{setBusy(false);}
  }
  async function removePage() {
    if (!bytes) return;
    if (pages <= 1) { setNotice({ error: true, text: "A PDF must contain at least one page." }); return; }
    setBusy(true);
    try {
      const { deletePages } = await import("@mailapdf/pdf-engine");
      const next = await deletePages(bytes, [page - 1]);
      await apply(next, "Page removed.", Math.min(page, pages - 1));
    } catch (e) {
      setNotice({ error: true, text: e instanceof Error ? e.message : "Could not remove this page." });
    } finally { setBusy(false); }
  }
  async function movePage(direction: -1 | 1) {
    void movePageTo(page - 1, page - 1 + direction);
  }
  async function merge(files: FileList | null) {
    if (!files?.length) return;
    setBusy(true);
    try {
      const { PDFDocument } = await import("pdf-lib");
      let output = bytes ?? await (await PDFDocument.create()).save();
      for (const file of Array.from(files)) {
        const incoming = new Uint8Array(await file.arrayBuffer());
        const { insertPdf } = await import("@mailapdf/pdf-engine");
        output = await insertPdf(output, incoming);
      }
      await apply(output, `Merged ${files.length} PDF file(s). Page order and supported form/bookmark structures retained where possible.`, 1);
      setName("merged-document.pdf");
    } catch (e) {
      setNotice({ error: true, text: e instanceof Error ? e.message : "Could not merge those PDFs." });
    } finally {
      setBusy(false);
      if (mergeInput.current) mergeInput.current.value = "";
    }
  }

  async function imagesToPdf(files: FileList | null) {
    if (!files?.length) return;
    setBusy(true);
    try {
      const imageFiles = Array.from(files);
      const totalBytes = imageFiles.reduce((total, file) => total + file.size, 0);
      if (totalBytes > 100 * 1024 * 1024) throw new Error("The selected images exceed the 100 MB workspace limit.");
      const { PDFDocument } = await import("pdf-lib");
      const doc = await PDFDocument.create();
      doc.setTitle("Images converted by Mail-a-PDF");
      for (const file of imageFiles) {
        if (file.type !== "image/png" && file.type !== "image/jpeg") throw new Error(`Unsupported image: ${file.name}. Choose PNG or JPEG files.`);
        const data = new Uint8Array(await file.arrayBuffer());
        const image = file.type === "image/png" ? await doc.embedPng(data) : await doc.embedJpg(data);
        const scale = Math.min(1, 1440 / Math.max(image.width, image.height));
        const width = Math.max(1, image.width * scale);
        const height = Math.max(1, image.height * scale);
        const page = doc.addPage([width, height]);
        page.drawImage(image, { x: 0, y: 0, width, height });
      }
      const output = await doc.save();
      setBytes(output); setName("images-converted.pdf"); setPages(doc.getPageCount()); setPage(1);
      setFormFields([]); setFormValues({}); setDirty(true); setText(""); setTextOpen(false);
      setNotice({ text: `Converted ${imageFiles.length} image(s) into a PDF. Download to save the new document.` });
    } catch (e) {
      setNotice({ error: true, text: e instanceof Error ? e.message : "Could not convert these images." });
    } finally {
      setBusy(false);
      if (imageInput.current) imageInput.current.value = "";
    }
  }

  async function movePageTo(from: number, to: number) {
    if (!bytes || from < 0 || to < 0 || from >= pages || to >= pages || from === to) return;
    setBusy(true);
    try {
      const { movePage } = await import("@mailapdf/pdf-engine");
      const next = await movePage(bytes, from, to);
      await apply(next, "Page order updated.", to + 1);
    } catch (e) {
      setNotice({ error: true, text: e instanceof Error ? e.message : "Could not reorder these pages." });
    } finally { setBusy(false); }
  }

  async function splitPage() {
    if (!bytes) return;
    setBusy(true);
    try {
      const { extractPages } = await import("@mailapdf/pdf-engine");
      const extracted = await extractPages(bytes, [page - 1]);
      savePdf(extracted, `${name.replace(/\.pdf$/i, "")}-page-${page}.pdf`);
      setNotice({ text: `Downloaded page ${page} separately.` });
    } catch (e) {
      setNotice({ error: true, text: e instanceof Error ? e.message : "Could not extract this page." });
    } finally { setBusy(false); }
  }
  async function extractText() {
    if(!bytes)return;setBusy(true);
    try{const pdfjs=await import("pdfjs-dist");pdfjs.GlobalWorkerOptions.workerSrc=workerUrl;const task=pdfjs.getDocument({data:new Uint8Array(bytes)}),doc=await task.promise,p=await doc.getPage(page),content=await p.getTextContent();const result=content.items.map(x=>"str"in x?x.str:"").join(" ").replace(/\s+/g," ").trim();setText(result||"No selectable text found. This page may be a scan and require OCR.");setTextOpen(true);await task.destroy();}
    catch{setNotice({error:true,text:"Text extraction failed."});}finally{setBusy(false);}
  }
  async function applyFormValues() {
    if (!bytes) return;
    setBusy(true);
    try {
      const { PDFDocument } = await import("pdf-lib");
      const doc = await PDFDocument.load(bytes);
      const form = doc.getForm();
      for (const field of formFields) {
        if (field.kind === "unsupported") continue;
        const value = formValues[field.name] ?? "";
        if (field.kind === "text") form.getTextField(field.name).setText(value);
        else if (field.kind === "checkbox") value === "true" ? form.getCheckBox(field.name).check() : form.getCheckBox(field.name).uncheck();
        else if (field.kind === "dropdown" && value) {
          const target = form.getField(field.name) as any;
          target.select(value);
        }
        else if (field.kind === "radio" && value) form.getRadioGroup(field.name).select(value);
      }
      await apply(await doc.save(), "Form values applied to the PDF.");
    } catch (e) {
      setNotice({ error: true, text: e instanceof Error ? e.message : "Could not apply these form values." });
    } finally { setBusy(false); }
  }


  async function runOcr() {
    if (!bytes) return;
    setBusy(true); setNotice({ text: "Preparing page image for OCR…" });
    let worker: { recognize: (image: HTMLCanvasElement) => Promise<{ data: { text: string } }>; terminate: () => Promise<unknown> } | undefined;
    let loadingTask: { promise: Promise<any>; destroy: () => Promise<void> } | undefined;
    try {
      const pdfjs = await import("pdfjs-dist");
      pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;
      loadingTask = pdfjs.getDocument({ data: new Uint8Array(bytes) });
      const doc = await loadingTask.promise;
      const pdfPage = await doc.getPage(page);
      const viewport = pdfPage.getViewport({ scale: 2 });
      const image = document.createElement("canvas");
      image.width = Math.ceil(viewport.width);
      image.height = Math.ceil(viewport.height);
      const context = image.getContext("2d");
      if (!context) throw new Error("Could not prepare this page for OCR.");
      await pdfPage.render({ canvas: image, viewport }).promise;
      const tesseract = await import("tesseract.js");
      worker = await tesseract.createWorker("eng");
      setNotice({ text: "Reading text from page image…" });
      const result = await worker.recognize(image);
      setText(result.data.text.trim() || "OCR did not detect readable text on this page.");
      setTextOpen(true);
      setNotice({ text: "OCR finished. Review the recognized text for errors before using it." });
    } catch (e) {
      setNotice({ error: true, text: e instanceof Error ? e.message : "OCR could not process this page." });
    } finally {
      if (worker) await worker.terminate();
      if (loadingTask) await loadingTask.destroy();
      setBusy(false);
    }
  }

  async function exportPdf() {
    if(!bytes)return;setBusy(true);
    try{const {PDFDocument}=await import("pdf-lib");const doc=await PDFDocument.load(bytes);savePdf(await doc.save(),name.toLowerCase().endsWith(".pdf")?name:`${name}.pdf`);setNotice({text:"Edited PDF downloaded. Keep your original until you verify the export."});}
    catch{setNotice({error:true,text:"Could not export this PDF."});}finally{setBusy(false);}
  }

  return <div className="pdf-app">
    <header className="pdf-head">
      <a href="/" className="pdf-brand"><span><FileText size={18}/></span>mail<span className="brand-coral">-a-</span>pdf</a>
      <div className="pdf-head-label">DOCUMENT WORKSPACE <i/> <b>{name}</b>{dirty&&<em title="Unsaved edits"/>}</div>
      <a href="/" className="pdf-home"><ArrowLeft size={14}/> Home</a>
    </header>
    <nav className="pdf-toolbar">
      <div className="tool-group">
        <button className="tool primary" onClick={()=>openInput.current?.click()} disabled={advancedOpen||busy}><Upload size={14}/> Open PDF</button>
        <button className="tool" onClick={()=>mergeInput.current?.click()} disabled={busy||advancedOpen}><Files size={14}/> Merge PDFs</button>
        <button className="tool" onClick={()=>imageInput.current?.click()} disabled={busy||advancedOpen}><ImagePlus size={14}/> Images to PDF</button>
        <input ref={openInput} hidden type="file" accept=".pdf,application/pdf" onChange={e=>{const f=e.target.files?.[0];if(f)void openPdf(f);e.currentTarget.value="";}}/>
        <input ref={mergeInput} hidden multiple type="file" accept=".pdf,application/pdf" onChange={e=>void merge(e.target.files)}/>
        <input ref={imageInput} hidden multiple type="file" accept="image/png,image/jpeg" onChange={e=>void imagesToPdf(e.target.files)}/>
      </div>
      <div className="tool-group page-controls">
        <button className="square" onClick={()=>setPage(p=>Math.max(1,p-1))} disabled={!bytes||page<=1||advancedOpen}><ChevronLeft size={17}/></button>
        <span>{bytes?`Page ${page} of ${pages}`:"No document"}</span>
        <button className="square" onClick={()=>setPage(p=>Math.min(pages,p+1))} disabled={!bytes||page>=pages||advancedOpen}><ChevronRight size={17}/></button>
      </div>
      <div className="tool-group">
        <button className="square" onClick={()=>setZoom(z=>Math.max(.55,z-.15))} disabled={!bytes||advancedOpen}><ZoomOut size={15}/></button><small>{Math.round(zoom*100)}%</small>
        <button className="square" onClick={()=>setZoom(z=>Math.min(2.1,z+.15))} disabled={!bytes||advancedOpen}><ZoomIn size={15}/></button>
        <button className="tool" onClick={()=>{if(advancedOpen&&annotationDirty&&!window.confirm("You have unsaved annotations. Close the annotator and discard them?"))return;if(advancedOpen)setAnnotationDirty(false);setAdvancedOpen(v=>!v);}} disabled={!bytes||busy}><Highlighter size={14}/>{advancedOpen?"Close annotator":"Annotate PDF"}</button><button className="tool export" onClick={()=>void exportPdf()} disabled={!bytes||busy||advancedOpen}><ArrowDownToLine size={14}/> Download PDF</button>
      </div>
    </nav>
    {notice&&<div className={`pdf-alert ${notice.error?"is-error":"is-ok"}`}>{notice.error?<AlertCircle size={14}/>:<Check size={14}/>} {notice.text}<button onClick={()=>setNotice(null)}>×</button></div>}
    <main className="pdf-main">
      <aside className="pdf-tools">
        <div className="tool-title">PAGE ORGANIZATION</div>
        <button onClick={()=>void movePage(-1)} disabled={!bytes||page<=1||busy||advancedOpen}><ArrowLeft size={15}/> Move earlier</button>
        <button onClick={()=>void movePage(1)} disabled={!bytes||page>=pages||busy||advancedOpen}><ChevronRight size={15}/> Move later</button>
        <button onClick={()=>void rotate(-90)} disabled={!bytes||busy||advancedOpen}><RotateCcw size={15}/> Rotate left</button>
        <button onClick={()=>void rotate(90)} disabled={!bytes||busy||advancedOpen}><RotateCw size={15}/> Rotate right</button>
        <button onClick={()=>void splitPage()} disabled={!bytes||busy||advancedOpen}><Scissors size={15}/> Extract this page</button>
        <button className="remove" onClick={()=>void removePage()} disabled={!bytes||pages<=1||busy||advancedOpen}><Trash2 size={15}/> Delete this page</button>
        <div className="tool-title content-title">TEXT & CONTENT</div>
        <button onClick={()=>void extractText()} disabled={!bytes||busy||advancedOpen}><FileText size={15}/> Extract selectable text</button>
        <button onClick={()=>void runOcr()} disabled={!bytes||busy||advancedOpen}><FileText size={15}/> OCR scanned page</button>
        {formFields.length > 0 && <div className="pdf-form-editor">
          <div className="tool-title content-title">FILLABLE PDF FIELDS</div>
          <p className="pdf-form-help">Detected {formFields.length} field(s). Changes are applied to the PDF when you choose Apply fields.</p>
          {formFields.map(field => <label className="pdf-form-field" key={field.name}>
            <span>{field.name}{field.kind === "unsupported" && <em> · unsupported</em>}</span>
            {field.kind === "text" && <input value={formValues[field.name] ?? ""} onChange={e=>setFormValues(v=>({...v,[field.name]:e.target.value}))}/>}
            {field.kind === "checkbox" && <input type="checkbox" checked={(formValues[field.name] ?? "false") === "true"} onChange={e=>setFormValues(v=>({...v,[field.name]:e.target.checked?"true":"false"}))}/>}
            {(field.kind === "dropdown" || field.kind === "radio") && <select value={formValues[field.name] ?? ""} onChange={e=>setFormValues(v=>({...v,[field.name]:e.target.value}))}><option value="">Select…</option>{field.options.map(option=><option key={option} value={option}>{option}</option>)}</select>}
            {field.kind === "unsupported" && <small>Not editable in this workspace yet</small>}
          </label>)}
          <button className="pdf-form-apply" onClick={()=>void applyFormValues()} disabled={busy}>Apply fields</button>
        </div>}
        <div className="pdf-privacy"><Check size={14}/><b>Local processing</b><p>These tools process your file in this browser session. They do not upload it to a Mail-a-PDF server.</p></div>
        <p className="pdf-caution">Keep your original document until you have checked the exported copy.</p>
      </aside>
      <section className="pdf-stage">
        {!bytes?<div className="pdf-empty"><div><FilePlus2 size={30}/></div><h1>Your document workspace</h1><p>Open a PDF to view it, rearrange pages, combine files, extract text, and prepare a final document.</p><button onClick={()=>openInput.current?.click()}><Upload size={15}/> Choose a PDF</button><small>PDF files up to 100 MB · Processed in your browser</small></div>
        : advancedOpen ? <AdvancedPdfEditor bytes={bytes} name={name} onDirtyChange={setAnnotationDirty} onSave={(next)=>{setBytes(next);setDirty(true);setAnnotationDirty(false);setNotice({text:"Annotations saved into the PDF. Close the annotator to continue editing pages or download."});}}/> : <div className="pdf-preview">{busy&&<div className="pdf-busy"><LoaderCircle size={18}/> Working…</div>}<div className="pdf-paper"><canvas ref={canvas}/></div><small>{name} · Page {page} of {pages}</small></div>}
        {textOpen&&<div className="pdf-extracted"><div><span><b>Extracted text</b><small>Text available on the selected page</small></span><span><button onClick={()=>void navigator.clipboard.writeText(text).then(()=>setNotice({text:"Text copied to clipboard."}))}><Copy size={13}/> Copy</button><button onClick={()=>setTextOpen(false)}>×</button></span></div><textarea readOnly value={text}/></div>}
      </section>
    </main>
    <footer className="pdf-foot"><span><i/> {bytes?"DOCUMENT LOADED":"READY"}</span><span>{bytes?`${pages} pages · ${(bytes.byteLength/1048576).toFixed(2)} MB`:"Open a PDF to begin"}</span><span>MAIL-A-PDF</span></footer>
  </div>;
}
