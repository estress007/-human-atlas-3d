import {flushSync} from 'react-dom';
import {registerAtlasTools} from './agent-tools';
import {useEffect,useMemo,useRef,useState,useCallback} from 'react';
import {Activity,ArrowUpRight,ChevronRight,Eye,Focus,Hand,Heart,Info,Layers3,Brain,Mail,User,Wind,Pause,RotateCcw,RotateCw,Search,X,Zap} from 'lucide-react';
import {Button} from '@/components/ui/button';
import {Badge} from '@/components/ui/badge';
import {Slider} from '@/components/ui/slider';
import {Switch} from '@/components/ui/switch';
import {Sheet,SheetContent,SheetTitle,SheetDescription} from '@/components/ui/sheet';
import {Combobox,ComboboxInput,ComboboxContent,ComboboxList,ComboboxItem,ComboboxEmpty} from '@/components/ui/combobox';
import AnatomyScene from './scene';
import {DEFAULT_VISIBLE,SYSTEMS,EXPLANATIONS,explanation,type Atlas,type Concept,type SceneState,type SystemId,type View} from './anatomy';
import {getOrganInspection,type OrganInspection} from './organ-inspector';
import {createHandTracker,type HandGestures,type HandTracker} from './hand-tracking';
import type {PhysiologyMode} from './physiology';

const initial:SceneState={explode:0,visible:DEFAULT_VISIBLE,selected:[],isolate:false,view:'three-quarter',rotate:false,reset:0,ghostMode:false,physiologyMode:'off',handControl:false};

export default function Home(){
 const detailTitle=useRef<HTMLHeadingElement>(null);
 const [atlas,setAtlas]=useState<Atlas|null>(null),[state,setState]=useState(initial),[progress,setProgress]=useState(0),[error,setError]=useState(''),[fileBlocked,setFileBlocked]=useState(false),[localFiles,setLocalFiles]=useState<Map<string,File>|null>(null),[handNote,setHandNote]=useState(''),[panel,setPanel]=useState<'layers'|'search'|'physiology'|null>(null),[details,setDetails]=useState(false),[about,setAbout]=useState(false),[query,setQuery]=useState(''),[chosen,setChosen]=useState<Concept|null>(null);
 const [organInspection,setOrganInspection]=useState<OrganInspection|null>(null);
 const [inspectionTab,setInspectionTab]=useState<'layers'|'cells'|'mechanism'>('layers');
 const handTrackerRef=useRef<HandTracker|null>(null);
 const handRafRef=useRef<number|null>(null);
 const handGesturesRef=useRef<HandGestures|null>(null);
 const folderInputRef=useRef<HTMLInputElement>(null);

 useEffect(()=>{
  const abort=new AbortController();
  setProgress(0);setError('');setFileBlocked(false);setAtlas(null);setChosen(null);setDetails(false);setState({...initial,visible:DEFAULT_VISIBLE});
  fetch('./models/atlas.json',{signal:abort.signal})
   .then(r=>{if(!r.ok)throw new Error('The anatomy catalogue could not be loaded.');return r.json();})
   .then(data=>setAtlas(data as Atlas))
   .catch(e=>{
    if(e.name==='AbortError')return;
    if(typeof location!=='undefined'&&location.protocol==='file:'){
     setFileBlocked(true);
     setError('Direct file:// opening blocks loading 3D model files in this browser. Start a local web server (npm run dev or npx vite preview), or select the models/ (or dist/) folder below.');
    }else{
     setError(e instanceof Error?e.message:'The anatomy catalogue could not be loaded.');
    }
   });
  return()=>abort.abort();
 },[]);

 const loadFromFolder=async(files:FileList|null)=>{
  if(!files||files.length===0)return;
  const map=new Map<string,File>();
  for(const f of Array.from(files))map.set(f.name,f);
  const atlasFile=map.get('atlas.json');
  if(!atlasFile){setError('Could not find atlas.json inside the selected folder. Please select the models/ or dist/ folder.');return;}
  try{
   const parsed=JSON.parse(await atlasFile.text()) as Atlas;
   setLocalFiles(map);
   setFileBlocked(false);
   setError('');
   setProgress(0);
   setAtlas(parsed);
  }catch{
   setError('Could not read atlas.json from the selected folder.');
  }
 };
 useEffect(()=>{const key=(e:KeyboardEvent)=>{if(e.key==='/'&&!(e.target instanceof HTMLInputElement)&&!(e.target instanceof HTMLTextAreaElement)){e.preventDefault();setPanel('search');setDetails(false);}};window.addEventListener('keydown',key);return()=>window.removeEventListener('keydown',key);},[]);
 const parts=useMemo(()=>new Map(atlas?.parts.map(p=>[p.id,p])),[atlas]);
 const counts=useMemo(()=>Object.fromEntries(SYSTEMS.map(s=>[s.id,atlas?.parts.filter(p=>p.system===s.id).length??0])),[atlas]);
 const activeSystems=SYSTEMS.filter(s=>counts[s.id]>0);
 const selectedParts=state.selected.map(id=>parts.get(id)).filter(p=>!!p),selected=selectedParts[0],system=SYSTEMS.find(s=>s.id===selected?.system);
 const visibleCount=atlas?.parts.filter(p=>state.isolate?state.selected.includes(p.id):state.visible.includes(p.system)||state.selected.includes(p.id)).length??0;
 const results=useMemo(()=>{if(!atlas)return[];const term=query.toLowerCase().trim();if(!term)return ['heart','brain','liver','stomach','spleen','pancreas','urinary bladder','trachea'].map(name=>atlas.concepts.find(c=>c.name.toLowerCase()===name)).filter((x):x is Concept=>!!x);return atlas.concepts.filter(c=>c.name.toLowerCase().includes(term)||c.id.toLowerCase().includes(term)).sort((a,b)=>a.name.length-b.name.length).slice(0,80);},[atlas,query]);
 const choose=(c:Concept)=>{setChosen(c);setState(s=>({...s,selected:c.elements,isolate:false,rotate:false}));setDetails(true);setPanel(null);
  // Check for organ inspection data
  const inspection=getOrganInspection(c.name);
  setOrganInspection(inspection);
  setInspectionTab('layers');
 };
 useEffect(()=>{if(!atlas)return;return registerAtlasTools(atlas,c=>flushSync(()=>choose(c)));},[atlas]);
 const choosePart=(id:string)=>{const p=parts.get(id);if(!p)return;const concept={id:p.conceptId,name:p.name,elements:[id]};setChosen(concept);setState(s=>({...s,selected:[id],isolate:false,rotate:false}));setDetails(true);setPanel(null);
  const inspection=getOrganInspection(p.name);
  setOrganInspection(inspection);
  setInspectionTab('layers');
 };
 const toggle=(id:SystemId)=>{setDetails(false);setState(s=>({...s,selected:[],isolate:false,visible:s.visible.includes(id)?s.visible.filter(x=>x!==id):[...s.visible,id]}));};
 const reset=()=>{setState(s=>({...initial,visible:DEFAULT_VISIBLE,reset:s.reset+1}));setChosen(null);setDetails(false);setPanel(null);setOrganInspection(null);};
 const openPanel=(next:'layers'|'search'|'physiology')=>{setDetails(false);setPanel(p=>p===next?null:next);};

 // Hand tracking toggle
 const toggleHandControl=useCallback(async()=>{
  if(state.handControl){
   // Disable
   if(handRafRef.current!==null){cancelAnimationFrame(handRafRef.current);handRafRef.current=null;}
   handTrackerRef.current?.stop();
   handGesturesRef.current=null;
   setHandNote('');
   setState(s=>({...s,handControl:false}));
  }else{
   // Enable
   setHandNote('');
   if(!handTrackerRef.current)handTrackerRef.current=createHandTracker();
   await handTrackerRef.current.start();
   if(!handTrackerRef.current.isRunning()){
    setHandNote('Camera access unavailable or denied. Allow camera permission in a secure (HTTPS/app) context.');
    return;
   }
   setState(s=>({...s,handControl:true}));
   const pollGestures=()=>{
    if(!handTrackerRef.current?.isRunning())return;
    const g=handTrackerRef.current.getGestures();
    handGesturesRef.current=g;
    if(g.active&&g.explode>=0){
     setState(s=>Math.abs(s.explode-g.explode)>0.015?{...s,explode:g.explode}:s);
    }
    handRafRef.current=requestAnimationFrame(pollGestures);
   };
   handRafRef.current=requestAnimationFrame(pollGestures);
  }
 },[state.handControl]);

 // Cleanup hand tracker on unmount
 useEffect(()=>()=>{
  if(handRafRef.current!==null)cancelAnimationFrame(handRafRef.current);
  handTrackerRef.current?.dispose();
 },[]);

 const setPhysiologyMode=(mode:PhysiologyMode)=>{
  setState(s=>({...s,physiologyMode:mode}));
  // Auto-show relevant system when activating physiology
  if(mode==='cardiovascular')setState(s=>({...s,visible:[...new Set([...s.visible,'cardiac','arterial','venous'])] as SystemId[]}));
  if(mode==='respiratory')setState(s=>({...s,visible:[...new Set([...s.visible,'respiratory'])] as SystemId[]}));
  if(mode==='nervous')setState(s=>({...s,visible:[...new Set([...s.visible,'nervous'])] as SystemId[]}));
 };

 return <main className="studio">
  {atlas&&<AnatomyScene atlas={atlas} state={{...state,inspectorOpen:details&&selectedParts.length>0}} localFiles={localFiles} handGesturesRef={handGesturesRef} onSelect={choosePart} onProgress={n=>{setProgress(n);if(n===100)setError('');}} onError={setError}/>}
  <div className="vignette"/>
  <header className="identity"><div className="eyebrow"><span className="status-dot"/> INTERACTIVE ANATOMY &amp; PHYSIOLOGY</div><h1>Human Atlas<Badge variant="outline" className="edition">3D</Badge></h1><div className="identity-meta">{atlas?atlas.parts.length.toLocaleString():'2,234'} modeled pieces <span>·</span> BodyParts3D <span>·</span> By Shivdatt Kumar</div></header>
  <nav className="top-actions" aria-label="Explorer panels"><Button variant="ghost" className={panel==='search'?'active':''} onClick={()=>openPanel('search')} aria-label="Search anatomy"><Search size={18}/><span>Find a structure</span><kbd>/</kbd></Button><Button variant="ghost" className={`icon-button ${panel==='physiology'?'active':''}`} aria-label="Physiology mode" onClick={()=>openPanel('physiology')} title="Live Physiology"><Activity size={18}/></Button><Button variant="ghost" className="icon-button" aria-label="About this atlas" onClick={()=>{setDetails(false);setPanel(null);setAbout(true);}}><Info size={18}/></Button></nav>
  <section className={`layers-panel glass ${panel==='layers'?'mobile-open':''}`} aria-label="Anatomical layers">
   <div className="panel-heading"><span>Systems</span><Button variant="ghost" className="mobile-only icon-button" onClick={()=>setPanel(null)} aria-label="Close systems"><X size={18}/></Button><Badge variant="secondary" className="desktop-only small-number">{activeSystems.length}</Badge></div>
   <div className="layer-presets"><Button variant="ghost" aria-pressed={activeSystems.every(x=>state.visible.includes(x.id))} onClick={()=>setState(s=>({...s,selected:[],isolate:false,visible:activeSystems.map(x=>x.id)}))}>All</Button><Button variant="ghost" aria-pressed={state.visible.length===1&&state.visible[0]==='skeletal'} onClick={()=>setState(s=>({...s,selected:[],isolate:false,visible:['skeletal']}))}>Skeleton</Button><Button variant="ghost" aria-pressed={state.visible.length===6&&['cardiac','respiratory','digestive','urinary','endocrine','reproductive'].every(id=>state.visible.includes(id as SystemId))} onClick={()=>setState(s=>({...s,selected:[],isolate:false,visible:['cardiac','respiratory','digestive','urinary','endocrine','reproductive']}))}>Organs</Button></div>
   <div className="system-list">{activeSystems.map(s=><div className={`system-row ${state.visible.includes(s.id)?'enabled':''}`} key={s.id}><Button variant="ghost" className="system-name" title={`Show only ${s.name.toLowerCase()}`} onClick={()=>setState(v=>({...v,visible:[s.id],isolate:false,selected:[]}))}><span className="system-dot" style={{background:s.color}}/>{s.name}<span className="system-count">{counts[s.id]}</span></Button><Switch checked={state.visible.includes(s.id)} onCheckedChange={()=>toggle(s.id)} aria-label={`Show ${s.name.toLowerCase()}`} /></div>)}</div>
   <div className="panel-foot"><span>{visibleCount.toLocaleString()} pieces visible</span><Button variant="ghost" onClick={()=>setState(s=>({...s,visible:[],selected:[],isolate:false}))}>Hide all</Button></div>
  </section>
  {panel==='search'&&<section className="search-panel glass" aria-label="Find anatomy"><div className="panel-heading"><span>Find a structure</span><Button variant="ghost" className="icon-button" onClick={()=>setPanel(null)} aria-label="Close search"><X size={18}/></Button></div><Combobox<Concept> items={results} value={null} onValueChange={value=>{if(value)choose(value);}} inputValue={query} onInputValueChange={setQuery} itemToStringLabel={c=>c.name} filter={null} open onOpenChange={open=>{if(!open)setPanel(null);}}><ComboboxInput autoFocus placeholder="Heart, femur, cranial nerve…" aria-label="Search named anatomical structures" showTrigger={false}/><ComboboxContent className="anatomy-search-results"><ComboboxEmpty>No structures match your search.</ComboboxEmpty><ComboboxList>{(c:Concept)=><ComboboxItem key={c.id} value={c}><span className="search-result-name">{c.name}</span><span className="small-number">{c.elements.length} {c.elements.length===1?'piece':'pieces'}</span></ComboboxItem>}</ComboboxList></ComboboxContent></Combobox><p className="search-note">{query?'Showing up to 80 matches. Refine your search to find smaller structures.':'Start with a major organ, or search every named structure.'}</p></section>}

  {/* Physiology Mode Panel */}
  {panel==='physiology'&&<section className="physiology-panel glass" aria-label="Physiology modes">
   <div className="panel-heading"><span>Live Physiology</span><Button variant="ghost" className="icon-button" onClick={()=>setPanel(null)} aria-label="Close physiology"><X size={18}/></Button></div>
   <p className="physiology-desc">Animate how body systems function in real time.</p>
   <div className="physiology-modes">
    <Button variant="ghost" className={`physiology-mode-btn ${state.physiologyMode==='cardiovascular'?'active':''}`} onClick={()=>setPhysiologyMode(state.physiologyMode==='cardiovascular'?'off':'cardiovascular')}><Heart size={18}/><div><strong>Cardiovascular</strong><span>Blood flow &amp; heart rhythm</span></div></Button>
    <Button variant="ghost" className={`physiology-mode-btn ${state.physiologyMode==='respiratory'?'active':''}`} onClick={()=>setPhysiologyMode(state.physiologyMode==='respiratory'?'off':'respiratory')}><Wind size={18}/><div><strong>Respiratory</strong><span>Breathing &amp; gas exchange</span></div></Button>
    <Button variant="ghost" className={`physiology-mode-btn ${state.physiologyMode==='nervous'?'active':''}`} onClick={()=>setPhysiologyMode(state.physiologyMode==='nervous'?'off':'nervous')}><Zap size={18}/><div><strong>Nervous</strong><span>Neural signal pulses</span></div></Button>
   </div>
   <div className="physiology-options">
    <div className="ghost-toggle"><Eye size={14}/><span>X-ray ghost mode</span><Switch checked={!!state.ghostMode} onCheckedChange={v=>setState(s=>({...s,ghostMode:v}))} aria-label="Toggle X-ray ghost mode"/></div>
    <div className="ghost-toggle"><Hand size={14}/><span>Hand gesture control</span><Switch checked={!!state.handControl} onCheckedChange={toggleHandControl} aria-label="Toggle hand control"/></div>
    {handNote&&<p className="hand-note">{handNote}</p>}
   </div>
  </section>}

  <nav className="view-controls glass" aria-label="Camera controls">{(['three-quarter','front','side','back'] as View[]).map((v,i)=><Button variant="ghost" key={v} className={state.view===v?'active':''} aria-pressed={state.view===v} disabled={state.explode>.8&&v!=='front'} onClick={()=>setState(s=>({...s,view:v,reset:s.reset+1,rotate:false}))} title={`${v} view`} aria-label={`${v} view`}><span>{['¾','F','S','B'][i]}</span></Button>)}<i/><Button variant="ghost" disabled={state.explode>=.4} aria-label={state.rotate?'Pause rotation':'Rotate body'} title="Auto rotate" className={state.rotate?'active':''} onClick={()=>setState(s=>({...s,rotate:!s.rotate}))}>{state.rotate?<Pause size={17}/>:<RotateCw size={18}/>}</Button><Button variant="ghost" aria-label="Reset view and layers" title="Reset" onClick={reset}><RotateCcw size={17}/></Button></nav>
  <div className="scene-caption"><span className="caption-line"/><span>{state.isolate?(chosen?.name??'SELECTED STRUCTURE'):state.physiologyMode!=='off'?`LIVE ${state.physiologyMode?.toUpperCase()} PHYSIOLOGY`:state.explode>.95?'ANATOMICAL INVENTORY':state.explode>.05?'SEPARATED STRUCTURES':'ADULT HUMAN · MALE'}</span><span className="caption-line"/></div>
  <div className="bottom-dock glass"><Button variant="ghost" className="mobile-only dock-layers" onClick={()=>openPanel('layers')} aria-label="Open system layers"><Layers3 size={20}/><span>Systems</span></Button><div className="explode-control"><div className="explode-label"><label id="explode-label">Explode anatomy</label><output>{Math.round(state.explode*100)}<span>%</span></output></div><Slider aria-labelledby="explode-label" min={0} max={100} step={1} value={[state.explode*100]} onValueChange={v=>setState(s=>({...s,explode:(Array.isArray(v)?v[0]:v)/100,view:(Array.isArray(v)?v[0]:v)>80?'front':s.view,rotate:false}))}/><div className="slider-endpoints"><span>Assembled</span><span>Every piece</span></div></div><Button variant="ghost" className="dock-reset" onClick={reset} aria-label="Assemble and reset"><RotateCcw size={18}/><span>Reset</span></Button></div>
  <footer className="studio-footer"><span>{state.explode>.8?'Drag to pan':'Drag to orbit'} <b>·</b> Pinch to zoom <b>·</b> Tap to inspect{state.handControl?' <b>·</b> ✋ Hand control on':''}</span><Button variant="ghost" onClick={()=>{setDetails(false);setPanel(null);setAbout(true);}}>By Shivdatt Kumar · Credits <ArrowUpRight size={12}/></Button></footer>
  {progress<100&&!error&&<div className="loading glass" role="status"><Activity size={18}/><div><strong>Preparing the anatomy</strong><span>{progress}% · Loading {atlas?.parts.length.toLocaleString()??'2,234'} pieces</span><div className="loading-track"><i style={{width:`${progress}%`}}/></div></div></div>}
  {error&&<div className="loading glass error" role="alert"><p>{error}</p><div className="error-actions">{fileBlocked&&<><input ref={folderInputRef} type="file" hidden {...({webkitdirectory:'',directory:''} as Record<string,string>)} onChange={e=>void loadFromFolder(e.target.files)}/><Button variant="ghost" onClick={()=>folderInputRef.current?.click()}>Select models folder</Button></>}<Button variant="ghost" onClick={()=>location.reload()}>Reload viewer</Button></div></div>}

  {/* Detail Sheet with Organ Inspection */}
  <Sheet open={details&&selectedParts.length>0} modal={false} disablePointerDismissal onOpenChange={setDetails}><SheetContent initialFocus={detailTitle} className={`detail-sheet glass ${state.isolate?'is-isolated':''}`} showCloseButton={true}><div className="detail-header"><div className="detail-accent" style={{background:system?.color}}/><div className="eyebrow">{system?.name??'ANATOMY'}</div><SheetTitle ref={detailTitle} tabIndex={-1} className="structure-title">{chosen?.name}</SheetTitle></div><div className="detail-scroll" key={`${chosen?.id}-${state.isolate}`}><SheetDescription className="structure-description">{chosen&&selected?explanation(chosen.name,selected.system):''}</SheetDescription>{chosen&&!EXPLANATIONS[chosen.name.toLowerCase()]&&<span className="context-note">System overview · structure identified from source anatomy</span>}

   {/* Organ Inspector: Deep Layer Inspection */}
   {organInspection&&<div className="organ-inspector">
    <div className="inspector-header"><Brain size={14}/><span>Inside View</span></div>
    <div className="inspector-tabs">
     <Button variant="ghost" className={inspectionTab==='layers'?'active':''} onClick={()=>setInspectionTab('layers')}>Layers</Button>
     <Button variant="ghost" className={inspectionTab==='cells'?'active':''} onClick={()=>setInspectionTab('cells')}>Cells</Button>
     <Button variant="ghost" className={inspectionTab==='mechanism'?'active':''} onClick={()=>setInspectionTab('mechanism')}>Mechanism</Button>
    </div>
    {inspectionTab==='layers'&&<div className="inspector-content">
     {organInspection.layers.map(l=><div className="layer-card" key={l.name}><div className="layer-indicator" style={{background:l.color,opacity:l.opacity}}/><div><strong>{l.name}</strong><span className="layer-depth">Depth {Math.round(l.depth*100)}%</span><p>{l.description}</p></div></div>)}
    </div>}
    {inspectionTab==='cells'&&<div className="inspector-content">
     {organInspection.cells.map(c=><div className="cell-card" key={c.name}><strong>{c.name}</strong><p>{c.description}</p><p className="cell-function"><em>Function:</em> {c.function}</p></div>)}
    </div>}
    {inspectionTab==='mechanism'&&<div className="inspector-content">
     <p className="mechanism-overview">{organInspection.overview}</p>
     {organInspection.mechanism.map(m=><div className="mechanism-step" key={m.step}><span className="step-number">{m.step}</span><div><strong>{m.title}</strong><p>{m.description}</p></div></div>)}
    </div>}
   </div>}

   <div className="structure-meta"><span>Atlas reference<strong>{chosen?.id}</strong></span><span>Selected pieces<strong>{state.selected.length.toLocaleString()}</strong></span></div>{selectedParts.length>1&&<div className="member-list"><h3>Included structures</h3>{selectedParts.slice(0,50).map(p=><Button variant="ghost" key={p.id} onClick={()=>choosePart(p.id)}><span>{p.name}</span><ChevronRight size={14}/></Button>)}{selectedParts.length>50&&<p>And {selectedParts.length-50} more modeled pieces.</p>}</div>}<a className="source-link" href="https://lifesciencedb.jp/bp3d/" target="_blank" rel="noreferrer">View anatomical source <ArrowUpRight size={14}/></a></div><div className="detail-actions"><Button className={`primary-action ${state.isolate?'active':''}`} onClick={()=>setState(s=>({...s,isolate:!s.isolate,explode:0}))}><Focus size={18}/>{state.isolate?'Show surrounding anatomy':'Isolate structure'}<ChevronRight size={16}/></Button><Button variant="ghost" className="secondary-action" onClick={()=>{setState(s=>({...s,selected:[],isolate:false}));setDetails(false);setOrganInspection(null);}}>Clear selection</Button></div></SheetContent></Sheet>
  <Sheet open={about} onOpenChange={setAbout}><SheetContent className="about-sheet glass"><div className="eyebrow">DEVELOPER, CREDITS &amp; LICENSES</div><SheetTitle className="structure-title">Human Atlas 3D</SheetTitle><SheetDescription>Interactive 3D human anatomy &amp; live physiology explorer maintained by Shivdatt Kumar.</SheetDescription><div className="about-copy"><div className="developer-card"><div className="developer-eyebrow">MAINTAINED &amp; EXTENDED BY</div><div className="developer-name">Shivdatt Kumar</div><a href="mailto:iamshivdattkumar@gmail.com"><Mail size={14}/><span>iamshivdattkumar@gmail.com</span><ArrowUpRight size={14}/></a><a href="https://www.linkedin.com/in/shivdatt-kumar-1b1361434?utm_source=share_via&utm_content=profile&utm_medium=member_android" target="_blank" rel="noreferrer"><User size={14}/><span>LinkedIn Profile</span><ArrowUpRight size={14}/></a></div><p><strong>Male · BodyParts3D</strong><br/>2,234 individual meshes and 3,432 named concepts from an adult male reference anatomy.</p><p><strong>Live Physiology</strong><br/>Animated cardiovascular, respiratory, and nervous system simulations with particle-based visualization of blood flow, breathing, and neural signaling.</p><p><strong>Inside View</strong><br/>Deep organ inspection reveals internal tissue layers, cellular structure, and step-by-step physiological mechanisms for major organs.</p><p>Colors and system groupings are designed for exploration. The geometry is simplified for the web, and short explanations provide general educational context. This is an anatomical reference, not a diagnostic or surgical tool.</p><h3>Upstream Software Attribution (MIT)</h3><p>Derived from the open-source <strong>Human Atlas</strong> project by <strong>ashemag</strong> (Copyright © 2026 ashemag, MIT License). Modifications, physiology simulations, organ inspector, hand tracking, and Android packaging by Shivdatt Kumar (Copyright © 2026 Shivdatt Kumar, MIT License).</p><a href="https://github.com/ashemag/human-atlas" target="_blank" rel="noreferrer">Original upstream repository (ashemag/human-atlas) <ArrowUpRight size={14}/></a><h3>Dataset Source (CC BY 4.0)</h3><p>BodyParts3D 4.0, © The Database Center for Life Science (DBCLS), licensed under Creative Commons Attribution 4.0 International. Mesh geometry converted to meters/Y-up, simplified with meshoptimizer (0.2% max error), and packed into binary chunks.</p><a href="https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html" target="_blank" rel="noreferrer">Dataset license <ArrowUpRight size={14}/></a><a href="https://dbarchive.biosciencedbc.jp/en/bodyparts3d/download.html" target="_blank" rel="noreferrer">Original geometry &amp; metadata <ArrowUpRight size={14}/></a><a href="https://academic.oup.com/nar/article/37/suppl_1/D782/1000752" target="_blank" rel="noreferrer">Read the source publication <ArrowUpRight size={14}/></a><a href="./ATTRIBUTION.md" target="_blank" rel="noreferrer">Full adaptation &amp; attribution notes <ArrowUpRight size={14}/></a><h3>Open-Source Libraries</h3><p>Built with React, Three.js, Base UI, shadcn/ui, Tailwind CSS, meshoptimizer, Vite (MIT), Lucide Icons (ISC), TypeScript, and AndroidX (Apache 2.0).</p></div></SheetContent></Sheet>
 </main>;
}
