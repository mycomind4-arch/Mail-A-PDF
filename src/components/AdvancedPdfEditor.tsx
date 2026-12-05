import { useEffect, useRef, useState } from "react";
import { Check, ChevronLeft, ChevronRight, Highlighter, ImagePlus, LoaderCircle, PenLine, Redo2, Save, Search, Type, Undo2 } from "lucide-react";
import { mountPdfViewer, type PdfAnnotationTool, type PdfViewerController } from "@mailapdf/pdf-engine/viewer";
import workerUrl from "pdfjs-dist/build/pdf.worker.min.mjs?url";
import "pdfjs-dist/web/pdf_viewer.css";
import "./AdvancedPdfEditor.css";
type Props = { bytes: Uint8Array; name: string; onSave: (bytes: Uint8Array) => void; onDirtyChange: (dirty: boolean) => void };
const tools: { id: PdfAnnotationTool; label: string; icon: typeof Highlighter }[] = [
 {id:"select",label:"Select",icon:Check},{id:"highlight",label:"Highlight",icon:Highlighter},
 {id:"text",label:"Add text",icon:Type},{id:"ink",label:"Draw",icon:PenLine},{id:"stamp",label:"Add image",icon:ImagePlus},
];
export function AdvancedPdfEditor({bytes,name,onSave,onDirtyChange}:Props) {
 const container=useRef<HTMLDivElement>(null), viewer=useRef<HTMLDivElement>(null);
 const controller=useRef<PdfViewerController|null>(null);
 const [activeTool,setActiveTool]=useState<PdfAnnotationTool>("select");
 const activeToolRef=useRef<PdfAnnotationTool>("select");
 const [query,setQuery]=useState("");
 const [searchCount,setSearchCount]=useState<{current:number;total:number}|null>(null);
 const [pageCount,setPageCount]=useState(0);
 const [loading,setLoading]=useState(true),[saving,setSaving]=useState(false),[changed,setChanged]=useState(false),[error,setError]=useState("");
 useEffect(()=>{
  let cancelled=false; setLoading(true); setError("");
  void (async()=>{
   if(!container.current||!viewer.current)return;
   try{
    const mounted=await mountPdfViewer({container:container.current,viewerElement:viewer.current,bytes,workerSrc:workerUrl,assetsBaseUrl:"/pdfjs/",onChange:()=>{setChanged(true);onDirtyChange(true)},onError:e=>setError(e.message),onSearchResults:setSearchCount});
    if(cancelled){await mounted.destroy();return;}
    controller.current=mounted;setPageCount(mounted.pageCount);mounted.setTool(activeToolRef.current);setLoading(false);
   }catch(e){if(!cancelled){setError(e instanceof Error?e.message:"Could not open advanced editor.");setLoading(false);}}
  })();
  return()=>{cancelled=true;const current=controller.current;controller.current=null;if(current)void current.destroy();};
 },[bytes]);
 async function saveAnnotations(){
  if(!controller.current||saving)return;setSaving(true);setError("");
  try{const output=await controller.current.save();onSave(output);setChanged(false);onDirtyChange(false);}
  catch(e){setError(e instanceof Error?e.message:"Could not save annotations.");}
  finally{setSaving(false);}
 }
 return <section className="advanced-pdf-editor">
  <div className="advanced-pdf-toolbar">
   <div className="advanced-pdf-tools">{tools.map(({id,label,icon:Icon})=><button key={id} type="button" className={activeTool===id?"active":""} onClick={()=>{activeToolRef.current=id;setActiveTool(id);controller.current?.setTool(id);}} title={label}><Icon size={15}/><span>{label}</span></button>)}</div>
   <div className="advanced-pdf-search"><input aria-label="Search PDF text" placeholder="Find in document" value={query} onChange={e=>{setQuery(e.target.value);if(!e.target.value){setSearchCount(null);controller.current?.find("");}}} onKeyDown={e=>{if(e.key==="Enter")controller.current?.find(query);}}/><button type="button" onClick={()=>controller.current?.find(query)} disabled={!query.trim()} title="Find"><Search size={14}/></button><button type="button" onClick={()=>controller.current?.findNext(true)} disabled={!query.trim()} title="Previous match"><ChevronLeft size={14}/></button><button type="button" onClick={()=>controller.current?.findNext(false)} disabled={!query.trim()} title="Next match"><ChevronRight size={14}/></button><small>{searchCount?`${searchCount.current} / ${searchCount.total}`:""}</small></div>
   <div className="advanced-pdf-actions"><button type="button" onClick={()=>controller.current?.undo()} disabled={!changed} title="Undo"><Undo2 size={15}/></button><button type="button" onClick={()=>controller.current?.redo()} disabled={!changed} title="Redo"><Redo2 size={15}/></button><button type="button" className="save" onClick={()=>void saveAnnotations()} disabled={loading||saving||!changed}><Save size={14}/>{saving?"Saving…":"Save annotations"}</button></div>
  </div>
  {loading&&<div className="advanced-pdf-loading"><LoaderCircle size={18}/> Loading full PDF editor…</div>}
  {error&&<div className="advanced-pdf-error">{error}</div>}
  <div className="advanced-pdf-viewer-container" ref={container} tabIndex={0}><div className="pdfViewer" ref={viewer}/></div>
  <div className="advanced-pdf-footer"><span>{name} · {pageCount} pages</span><span>{changed?"Unsaved annotation changes":"Changes are embedded in the PDF when you save annotations"}</span></div>
 </section>;
}
