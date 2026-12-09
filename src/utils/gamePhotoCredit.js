// Educational photo attribution is distinct from internal question provenance.
// Only recognized original photo and license hosts may be linked in game screens.
export function gamePhotoCreditLink(value,kind){
 if(typeof value!=='string')return null;
 try{const u=new URL(value);if(u.protocol!=='https:'||u.username||u.password||u.port)return null;
 if(kind==='license'&&u.hostname==='creativecommons.org'&&/^\/(licenses|publicdomain)\//.test(u.pathname))return u.href;
 if(kind==='photo'&&u.hostname==='commons.wikimedia.org'&&/^\/wiki\/File:/i.test(u.pathname))return u.href;
 }catch{}
 return null;
}
