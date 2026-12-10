import {mascotFor} from '../../utils/journeyMascots.js';
export {MASCOTS,mascotFor} from '../../utils/journeyMascots.js';
export default function JourneyMascot({id,hero=false}) {
 const m=mascotFor(id),size=m.size||256,offset=(256-size)/2;
 return <svg className={'wj-mascot-art'+(hero?' wj-mascot-hero-art':'')} viewBox={offset+' '+offset+' '+size+' '+size} aria-hidden="true"><image href={'/mascots/'+m.id+'.webp'} width="256" height="256" style={m.id==='sagrada'?{clipPath:'polygon(0 0, 72% 0, 72% 7%, 100% 7%, 100% 100%, 0 100%)'}:undefined}/></svg>;
}
