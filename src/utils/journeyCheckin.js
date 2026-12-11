// Keep check-in events local to the current room and stable across repeated snapshots.
export function collectCheckins(previous,code,approved){
 const ids=previous.code===code?new Set(previous.ids):new Set();
 const fresh=approved.filter(p=>!ids.has(p.id));
 fresh.forEach(p=>ids.add(p.id));
 return {seen:{code,ids},fresh};
}
