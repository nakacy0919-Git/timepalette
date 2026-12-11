import {useEffect,useRef,useState} from 'react';
import {Wrench,QrCode,Minus,Plus,Maximize,Minimize,X,Music2} from 'lucide-react';
import ToolsMenu from './ToolsMenu';

const HOME_URL='https://timepalette.pic-speak-story.com/';
// QR version 3, error correction M, generated for HOME_URL and verified by decoding.
// Render with four modules of white quiet zone on every side.
const QR_ROWS=[
'11111110101011100110001111111',
'10000010001011000100101000001',
'10111010110001000101101011101',
'10111010010101110101001011101',
'10111010011100101010001011101',
'10000010111001101010001000001',
'11111110101010101010101111111',
'00000000000100100010000000000',
'10100011001100000001000100101',
'11101100010111011011111100011',
'11100011100101011011111011101',
'01001101001100110011100101000',
'01101010100010110000101100001',
'01000100101001011011001100011',
'00101110010000010111011010001',
'01011101010010111000110110000',
'10011010101101101001101100001',
'01100000110001011001101100111',
'11110011001000011101100011001',
'00010101101101001010100010000',
'11100010111001010001111111010',
'00000000111110011001100011101',
'11111110101011110110101010001',
'10000010000110110011100010000',
'10111010011111110001111111010',
'10111010010100111100010011101',
'10111010111110010010110010011',
'10000010011001001011110001000',
'11111110110100101010101010001',
];
const QR_PATH=QR_ROWS.flatMap((row,y)=>[...row].map((bit,x)=>bit==='1'?'M'+(x+4)+' '+(y+4)+'h1v1h-1z':'')).join('');
const ZOOM_NAMES=['通常','拡大','全画面'];
const qrSizes=['min(320px, 86vw, max(140px, calc(100dvh - 180px)))','min(560px, 90vw, max(140px, calc(100dvh - 180px)))','min(96vw, max(120px, calc(100dvh - 108px)))'];
const controlClass='flex min-h-10 items-center justify-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-bold text-slate-700 hover:bg-slate-100 disabled:opacity-35 focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-600';

export default function HomeToolsButton({onSelectTool}){
 const [open,setOpen]=useState(false);
 const [zoom,setZoom]=useState(0);
 const root=useRef(null),button=useRef(null),qrButton=useRef(null),dialog=useRef(null);
 useEffect(()=>{
  const outside=e=>{if(!root.current?.contains(e.target))setOpen(false);};
  const escape=e=>{if(e.key==='Escape'&&open&&!dialog.current?.open){setOpen(false);button.current?.focus();}};
  document.addEventListener('pointerdown',outside);
  document.addEventListener('keydown',escape);
  return()=>{document.removeEventListener('pointerdown',outside);document.removeEventListener('keydown',escape);};
 },[open]);
 const showQr=()=>{setOpen(false);setZoom(0);dialog.current?.showModal();};
 const closeQr=()=>{dialog.current?.close();};
 const full=zoom===2;
 return <div ref={root} className="absolute right-4 top-4 z-[1001] flex items-center gap-2 text-slate-900 sm:right-6 sm:top-6" data-testid="home-tools">
  <button type="button" onClick={()=>onSelectTool?.('themeSong')} aria-label="TimePaletteの主題歌" title="主題歌 · Theme Song" data-testid="home-theme-song" className="flex min-h-11 shrink-0 items-center gap-1.5 rounded-full border border-cyan-200/80 bg-slate-950/90 px-3 py-2 text-xs font-bold text-cyan-100 shadow-lg hover:bg-sky-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan-300 sm:px-4 sm:text-sm"><Music2 size={19}/><span>主題歌</span></button>
  <button ref={qrButton} type="button" onClick={showQr} aria-label="TimePaletteのQRコードを表示" aria-haspopup="dialog" title="QRコードで共有" data-testid="home-qr-button" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/70 bg-white/95 text-slate-700 shadow-lg hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan-400"><QrCode size={22}/></button>
  <button ref={button} type="button" onClick={()=>setOpen(v=>!v)} aria-expanded={open} className="flex min-h-11 items-center gap-2 rounded-full border border-white/70 bg-white/95 px-4 py-2 text-sm font-bold text-slate-700 shadow-lg"><Wrench size={16}/>ツール</button>
  {open&&<ToolsMenu onSelectTool={onSelectTool} onClose={()=>setOpen(false)}/>}
  <dialog ref={dialog} aria-labelledby="tp-home-qr-title" data-testid="home-qr-dialog" onClose={()=>{setZoom(0);qrButton.current?.focus();}} onClick={e=>{if(e.target===dialog.current)closeQr();}} className={'m-auto overflow-auto border-0 bg-white p-0 text-slate-900 shadow-2xl backdrop:bg-slate-950/80 '+(full?'rounded-none':'rounded-3xl')} style={full?{width:'100vw',height:'100dvh',maxWidth:'none',maxHeight:'none'}:{width:'max-content',maxWidth:'calc(100vw - 24px)',maxHeight:'calc(100dvh - 24px)'}}>
   <div className={'flex flex-col items-center justify-center gap-2 '+(full?'min-h-full px-2 py-2':'px-3 py-3 sm:px-5 sm:py-4')}>
    <div className="flex w-full items-center justify-between gap-2">
     <h2 id="tp-home-qr-title" className="text-base font-black tracking-tight sm:text-lg">TimePalette <span className="text-slate-500">QRコード</span></h2>
     <button type="button" onClick={closeQr} aria-label="QRコードを閉じる" className={controlClass}><X size={20}/></button>
    </div>
    <svg role="img" aria-label="TimePaletteホームへのQRコード" data-testid="home-share-qr" viewBox="0 0 37 37" shapeRendering="crispEdges" style={{display:'block',width:qrSizes[zoom],maxWidth:'100%',height:'auto',flexShrink:0,aspectRatio:'1'}} xmlns="http://www.w3.org/2000/svg"><rect width="37" height="37" fill="#fff"/><path d={QR_PATH} fill="#000"/></svg>
    {!full&&<p className="text-center text-xs font-medium text-slate-500">カメラで読み取ってアクセス</p>}
    <a href={HOME_URL} target="_blank" rel="noopener noreferrer" className="max-w-full break-all text-center text-xs font-semibold text-blue-700 underline">{HOME_URL}</a>
    <div className="flex flex-wrap items-center justify-center gap-2">
     <button type="button" aria-label="縮小" title="縮小" disabled={zoom===0} onClick={()=>setZoom(v=>Math.max(0,v-1))} className={controlClass}><Minus size={16}/></button>
     <span aria-live="polite" className="min-w-12 text-center text-xs font-bold text-slate-500">{ZOOM_NAMES[zoom]}</span>
     <button type="button" aria-label="拡大" disabled={full} onClick={()=>setZoom(v=>Math.min(2,v+1))} className={controlClass}><Plus size={16}/><span>拡大</span></button>
     <button type="button" onClick={()=>setZoom(full?0:2)} className={controlClass}>{full?<Minimize size={16}/>:<Maximize size={16}/>}<span>{full?'通常表示':'全画面'}</span></button>
    </div>
   </div>
  </dialog>
 </div>;
}
