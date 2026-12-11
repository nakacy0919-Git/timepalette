export function selectBattleRegion(selected,all,region){const world=all.length>0&&all.every(id=>selected.includes(id));if(world)return [...region];const active=region.every(id=>selected.includes(id));return active?selected.filter(id=>!region.includes(id)):[...new Set([...selected,...region])];}
export function setupCanAdvance({listMode=false,step,grade,language,duration,selected,domains,eligibleCount,bankLoading,role,names}){
 const basic=(['elementary','middle','high'].includes(grade)||(listMode&&grade==='all'))&&['ja','en'].includes(language)&&[60,120,180,300,600,900].includes(duration)&&['host','single','face'].includes(role);
 if(step===0)return basic;
 const content=basic&&selected.length>0&&domains.length>0&&!bankLoading&&eligibleCount>=(role==='face'?2:1);
 if(step===1)return content;
 return content&&(role==='host'||(role==='face'?names.length===2:(names.length>=2&&names.length<=8)));
}
