import {useLayoutEffect,useRef} from 'react';

// Measure intrinsic content at full size, then fit the entire setup page.
// Width is held constant visually; no overflow is hidden inside a step.
export function useSetupViewportFit(kind,stepKey){
 const ref=useRef(null);
 useLayoutEffect(()=>{
  const el=ref.current,parent=el?.parentElement;if(!el||!parent||kind==='journey-scope')return;
  let frame=0;
  const fit=()=>{
   const viewport=window.visualViewport?.height||window.innerHeight;
   const pc=getComputedStyle(parent),px=v=>parseFloat(v)||0;
   const width=parent.clientWidth-px(pc.paddingLeft)-px(pc.paddingRight)-2;
   // A hidden or not-yet-laid-out viewport must never collapse the wizard.
   if(!Number.isFinite(width)||width<160||!Number.isFinite(viewport)||viewport<120){
    el.style.removeProperty('zoom');el.style.removeProperty('width');return;
   }
   const available=kind==='wizard'?Math.max(1,Math.min(parent.clientHeight,viewport)-px(pc.paddingTop)-px(pc.paddingBottom)-12):Math.max(1,viewport-el.getBoundingClientRect().top-px(pc.paddingBottom)-8);
   const desired=Math.min(width,kind==='wizard'?1600:1570);
   if(available<80||!('zoom' in el.style)){
    el.style.removeProperty('zoom');el.style.width=desired+'px';parent.style.setProperty('overflow-y','auto','important');return;
   }
   el.style.zoom='1';el.style.width=desired+'px';
   let scale=Math.max(.55,Math.min(1,available/Math.max(1,el.offsetHeight)));
   // Keep the useful horizontal space, rather than scaling a narrow popup.
   for(let i=0;i<4;i++){
    el.style.width=Math.min(2400,desired/scale)+'px';el.style.zoom=String(scale);
    const actual=el.offsetHeight*scale;
    if(actual<=available+1)break;
    scale=Math.max(.55,scale*available/actual);
   }
   el.style.zoom=String(scale);el.style.width=Math.min(2400,desired/scale)+'px';
   if(el.offsetHeight*scale>available+1){parent.style.setProperty('overflow-y','auto','important');parent.style.setProperty('align-items','flex-start','important');}
   else{parent.style.removeProperty('overflow-y');parent.style.removeProperty('align-items');}
  };
  const schedule=()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(fit);};
  fit();
  window.addEventListener('resize',schedule);window.visualViewport?.addEventListener('resize',schedule);
  el.addEventListener('load',schedule,true);el.addEventListener('toggle',schedule,true);
  const mutations=new MutationObserver(schedule);mutations.observe(el,{childList:true,subtree:true,characterData:true});
  document.fonts?.ready.then(()=>{if(ref.current===el)schedule();});
  return()=>{cancelAnimationFrame(frame);mutations.disconnect();window.removeEventListener('resize',schedule);window.visualViewport?.removeEventListener('resize',schedule);el.removeEventListener('load',schedule,true);el.removeEventListener('toggle',schedule,true);el.style.removeProperty('zoom');el.style.removeProperty('width');parent.style.removeProperty('overflow-y');parent.style.removeProperty('align-items');};
 },[kind,stepKey]);
 return ref;
}

export function useJourneyPromptFit(questionId){
 const ref=useRef(null);
 useLayoutEffect(()=>{
  const row=ref.current;if(!questionId||!row)return;
  let frame=0;
  const fit=()=>{
   const panel=row.querySelector('.wj-question-prompt'),heading=panel?.querySelector('h2'),media=row.querySelector('.wj-question-media');
   if(!heading||!panel)return;
   if(media&&row.clientWidth>650){
    const img=media.querySelector('img'),caption=media.querySelector('figcaption');
    const ratio=img?.naturalWidth&&img.naturalHeight?img.naturalWidth/img.naturalHeight:1.5;
    const imageHeight=Math.max(30,row.clientHeight-(caption?.offsetHeight||0)-10);
    const right=Math.min(row.clientWidth*.58,Math.max(row.clientWidth*.26,imageHeight*ratio+8));
    row.style.setProperty('--wj-media-width',Math.round(right)+'px');
   }else row.style.removeProperty('--wj-media-width');
   const css=getComputedStyle(panel),px=v=>parseFloat(v)||0;
   const siblings=[...panel.children].filter(n=>n!==heading);
   const available=panel.clientHeight-px(css.paddingTop)-px(css.paddingBottom)-siblings.reduce((h,n)=>h+n.offsetHeight+px(getComputedStyle(n).marginTop)+px(getComputedStyle(n).marginBottom),0)-siblings.length*px(css.rowGap)-4;
   if(available<=0||panel.clientWidth===0)return;
   heading.style.removeProperty('font-size');
   let low=10,high=Math.max(low,Math.floor(parseFloat(getComputedStyle(heading).fontSize)||40)),best=low;
   while(low<=high){
    const size=Math.floor((low+high)/2);
    heading.style.setProperty('font-size',size+'px','important');
    if(heading.scrollHeight<=available&&heading.scrollWidth<=heading.clientWidth+1){best=size;low=size+1;}else high=size-1;
   }
   heading.style.setProperty('font-size',best+'px','important');
  };
  const schedule=()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(fit);};
  const observer=typeof ResizeObserver!=='undefined'?new ResizeObserver(schedule):null;observer?.observe(row);
  row.addEventListener('load',schedule,true);window.addEventListener('resize',schedule);window.visualViewport?.addEventListener('resize',schedule);
  document.fonts?.ready.then(()=>{if(ref.current===row)schedule();});
  fit();return()=>{cancelAnimationFrame(frame);observer?.disconnect();row.removeEventListener('load',schedule,true);window.removeEventListener('resize',schedule);window.visualViewport?.removeEventListener('resize',schedule);row.style.removeProperty('--wj-media-width');row.querySelector('h2')?.style.removeProperty('font-size');};
 },[questionId]);return ref;
}
