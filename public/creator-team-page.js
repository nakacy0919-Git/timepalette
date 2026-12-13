import staticMembers from './creator-team-members.js';
const $=id=>document.getElementById(id),el=(tag,txt,cls)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt!==undefined)e.textContent=txt;return e;};
const endpoint='/api/creator-team';
const safeURL=value=>{try{const u=new URL(value);return u.protocol==='https:'&&!u.username&&!u.password?u.href:'';}catch{return '';}};
async function request(action,payload={}){const r=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action,...payload}),cache:'no-store'});const x=await r.json();if(!r.ok||!x.ok)throw Error(x.error||'通信できませんでした。');return x;}
function avatar(m){if(typeof m.photo==='string'&&m.photo.length<=200000&&/^[A-Za-z0-9+/]+={0,2}$/.test(m.photo)){const img=el('img',undefined,'avatar');img.src='data:'+(m.photoMime==='image/jpeg'?'image/jpeg':'image/webp')+';base64,'+m.photo;img.alt=m.name+' の写真';return img;}return el('div',String(m.name||'?').trim().split(/\s+/).map(x=>x[0]).slice(0,2).join(''),'avatar');}
const dialog=id=>{if(!$(id).open)$(id).showModal();};
function privateLink(id,token){return location.origin+'/creator-team.html#edit='+id+'.'+token;}
function linkNotice(target,id,token,name){
 const box=el('div',undefined,'private-link');
 box.append(el('strong',name+' 先生の専用編集リンク'),el('p','このリンクを保存し、本人以外には共有しないでください。管理者が再発行すると古いリンクは無効になります。','muted'));
 const input=el('input');input.type='text';input.readOnly=true;input.value=privateLink(id,token);input.setAttribute('aria-label',name+' 先生の専用編集リンク');
 const copy=el('button',name+' 先生のリンクをコピー','button secondary');copy.type='button';copy.onclick=async()=>{try{await navigator.clipboard.writeText(input.value);copy.textContent=name+' 先生のリンクをコピーしました';}catch{input.focus();input.select();copy.textContent='選択したリンクをコピーしてください';}};
 box.append(input,copy);target.replaceChildren(box);
}
function parseEditLink(value){try{const u=new URL(value.trim());if(!['https://timepalette.pic-speak-story.com','https://timepalette.vercel.app'].includes(u.origin)||u.pathname!=='/creator-team.html')return null;const m=u.hash.match(/^#edit=([a-f0-9-]{36})\.([a-f0-9]{64})$/i);return m?{id:m[1].toLowerCase(),editToken:m[2].toLowerCase()}:null;}catch{return null;}}
document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>b.closest('dialog').close());
function profile(m){const root=$('profile-content');root.replaceChildren(avatar(m),el('div',m.role||'Global Creator','role'),el('h2',m.name));for(const s of [m.localName,m.country,m.school,m.bio])if(s)root.append(el('p',s));const href=safeURL(m.website);if(href){const a=el('a','View full profile ↗','button');a.href=href;a.target='_blank';a.rel='noopener noreferrer';root.append(a);}dialog('profile-dialog');}
function card(m){const e=el('article',undefined,'member'+(m.role==='Project Leader'?' leader':''));e.append(avatar(m),el('div',m.role||'Global Creator','role'),el('h3',m.name));if(m.localName)e.append(el('div',m.localName,'localname'));if(m.country)e.append(el('div',m.country,'region'));if(m.school)e.append(el('div',m.school,'school'));const b=el('button','プロフィール ↗','profile');b.type='button';b.onclick=()=>profile(m);e.append(b);return e;}
const roster=$('roster'),pages=[''];let page=0,following='',publicMembers=[];const pageSize=()=>innerWidth<=620?5:innerWidth<=850?7:innerWidth<=1050?9:11;let size=pageSize();
function render(){roster.replaceChildren();if(page===0)for(const m of staticMembers.filter(x=>x.approved===true&&x.teamConsent===true))roster.append(card(m));for(const m of publicMembers)roster.append(card(m));if(page===0&&!following&&roster.children.length<size+1){const j=el('button',undefined,'join-card');j.type='button';j.append(el('span','+','plus'),el('strong','Join the Team'),el('small','世界の先生たちと一緒に'));j.onclick=()=>dialog('join-dialog');roster.append(j);}$('pagination').hidden=page===0&&!following;$('prev').disabled=page===0;$('next').disabled=!following;$('page-number').textContent='Page '+(page+1);}
let loadSeq=0;
async function load(){const seq=++loadSeq;$('roster-status').textContent='';try{const r=await fetch(endpoint+'?size='+size+'&cursor='+encodeURIComponent(pages[page]),{cache:'no-store'});const d=await r.json();if(!r.ok||!d.ok)throw Error(d.error||'チーム一覧を取得できません。');if(seq!==loadSeq)return;publicMembers=d.members||[];following=d.next||'';render();}catch(e){if(seq!==loadSeq)return;publicMembers=[];following='';render();$('roster-status').textContent=e.message;}}
$('prev').onclick=()=>{if(page>0){page--;load();}};$('next').onclick=()=>{if(following){pages[page+1]=following;page++;load();}};
$('join-open').onclick=()=>dialog('join-dialog');
// Decode locally, including iPhone HEIC/HEIF when the browser supports it.
const portraitAccept='image/*,.jpg,.jpeg,.png,.webp,.heic,.heif,.avif';
function isPortraitFile(f){return !!f&&f.size>0&&f.size<=25*1024*1024&&(/^image\/(?:jpeg|jpg|png|x-png|webp|heic|heif|heic-sequence|heif-sequence|avif)$/i.test(f.type||'')||/\.(?:jpe?g|png|webp|heic|heif|avif)$/i.test(f.name||''));}
async function loadPortraitImage(url){
 return new Promise((resolve,reject)=>{
  const image=new Image();const timer=setTimeout(()=>{image.onload=image.onerror=null;reject(Error('画像の読み込みがタイムアウトしました。'));},15000);
  const finish=err=>{clearTimeout(timer);image.onload=image.onerror=null;err?reject(err):resolve(image);};
  image.onload=()=>finish();image.onerror=()=>finish(Error('画像を読み込めません。'));image.src=url;
 });
}
async function encodePortrait(f){
 if(!isPortraitFile(f))throw Error('JPEG・PNG・WebP・HEIC・HEIF・AVIF（25MBまで）の写真を選択してください。');
 const url=URL.createObjectURL(f);let img;
 try{
  try{img=await loadPortraitImage(url);}catch{
   if(typeof createImageBitmap==='function'){try{img=await createImageBitmap(f,{imageOrientation:'from-image'});}catch{}}
   if(!img)throw Error(/heic|heif/i.test((f.type||'')+' '+(f.name||''))?'この端末ではHEIC写真を変換できません。写真アプリでJPEGに変換するか、スクリーンショット（PNG）を選んでください。':'写真を読み込めません。JPEGまたはPNGで保存し直してください。');
  }
  const w=img.naturalWidth||img.width,h=img.naturalHeight||img.height;if(!w||!h)throw Error('写真を読み込めません。');
  const s=Math.min(w,h),canvas=document.createElement('canvas');
  for(const size of [480,360,256]){
   canvas.width=canvas.height=size;const ctx=canvas.getContext('2d');if(!ctx)throw Error('写真を変換できません。');
   ctx.fillStyle='#fff';ctx.fillRect(0,0,size,size);ctx.drawImage(img,(w-s)/2,(h-s)/2,s,s,0,0,size,size);
   for(const mime of ['image/webp','image/jpeg'])for(const quality of [.82,.66,.50]){
    let data;try{data=canvas.toDataURL(mime,quality);}catch{continue;}
    const prefix='data:'+mime+';base64,';if(data.startsWith(prefix)){const photo=data.slice(prefix.length);if(photo.length>=28&&photo.length<=200000&&/^[A-Za-z0-9+/]+={0,2}$/.test(photo))return {photo,photoMime:mime};}
   }
  }
  throw Error('写真の圧縮に失敗しました。小さい写真でお試しください。');
 }finally{img?.close?.();URL.revokeObjectURL(url);}
}
const form=$('join-form'),preview=$('photo-preview'),joinPhotoStatus=$('join-photo-status'),joinClear=$('join-photo-clear');let photo='',processing=false,photoSeq=0,joinPhotoError=false,joinBusy=false;
function joinSync(){form.querySelector('[type=submit]').disabled=processing||joinPhotoError||joinBusy;form.elements.portrait.disabled=joinBusy;joinClear.disabled=joinBusy;joinClear.hidden=!processing&&!joinPhotoError&&!photo;}
function clearJoinPhoto(){photoSeq++;photo='';processing=false;joinPhotoError=false;form.elements.portrait.value='';preview.replaceChildren();joinPhotoStatus.textContent='写真なしで申請できます。';joinSync();}
joinClear.onclick=clearJoinPhoto;
form.elements.portrait.onchange=async()=>{const seq=++photoSeq;photo='';processing=false;joinPhotoError=false;preview.replaceChildren();joinPhotoStatus.textContent='';const f=form.elements.portrait.files?.[0];if(!f){joinSync();return;}processing=true;joinPhotoStatus.textContent='写真を変換中…';joinSync();try{const result=await encodePortrait(f);if(seq!==photoSeq)return;photo=result.photo;preview.append(avatar({name:'Preview',...result}));joinPhotoStatus.textContent='写真の準備ができました。下の提出ボタンで写真も登録します。';}catch(e){if(seq===photoSeq){joinPhotoError=true;joinPhotoStatus.textContent=e.message+' 別の写真を選択するか、写真なしを選択してください。';form.elements.portrait.value='';}}finally{if(seq===photoSeq){processing=false;joinSync();}}};
form.onsubmit=async e=>{e.preventDefault();if(processing||joinPhotoError||joinBusy)return;const data=Object.fromEntries(new FormData(form));delete data.portrait;data.consent=form.elements.consent.checked;joinBusy=true;joinSync();$('join-status').textContent='送信中…';try{const x=await request('apply',{...data,photo});if(photo&&x.photoSaved!==true)throw Error('写真の保存を確認できません。管理者にお問い合わせください。');form.reset();clearJoinPhoto();$('join-status').textContent='申請を受け付けました。'+(x.photoSaved?'写真も保存しました。':'')+'管理者承認後に掲載されます。受付ID：'+x.id;if(x.editToken)linkNotice($('join-receipt'),x.id,x.editToken,String(data.name||'').trim());}catch(e){$('join-status').textContent=e.message;}finally{joinBusy=false;joinSync();}};
joinSync();
const editForm=$('edit-form'),editAccess=$('edit-access'),editStatus=$('edit-status'),editPreview=$('edit-preview'),editPhotoStatus=$('edit-photo-status'),editClear=$('edit-photo-clear');
let editCred=null,editVersion='',editBase=null,editPhoto,editSeq=0,editBusy=false,editProcessing=false,editPhotoError=false;
function editSync(){for(const input of editForm.querySelectorAll('input,textarea'))input.disabled=editBusy;editClear.disabled=editBusy;editClear.hidden=!editProcessing&&!editPhotoError&&editPhoto===undefined;editForm.querySelector('[type=submit]').disabled=editBusy||editProcessing||editPhotoError||!editCred||!editVersion;}
function editReset(){editSeq++;editCred=null;editVersion='';editBase=null;editPhoto=undefined;editBusy=false;editProcessing=false;editPhotoError=false;editPhotoStatus.textContent='';editForm.reset();editForm.hidden=true;editAccess.hidden=false;editAccess.reset();editPreview.replaceChildren();editStatus.textContent='';editSync();}
async function openEdit(credential){
 editReset();dialog('edit-dialog');
 if(!credential){editStatus.textContent='本人専用の編集リンクを入力してください。';return;}
 const seq=editSeq;editStatus.textContent='本人確認中…';const b=editAccess.querySelector('button');b.disabled=true;
 try{const d=await request('editLoad',credential);if(seq!==editSeq)return;editCred=credential;editVersion=d.version;editBase=d.profile;
 for(const k of ['name','country','school','bio','website'])editForm.elements[k].value=d.profile[k]||'';
 editPreview.replaceChildren(avatar(d.profile));editPhotoStatus.textContent=d.profile.photo?'現在の写真を保持します。新しい写真を選ぶと差し替えられます。':'顔写真が未登録です。下のボタンから追加できます。';editAccess.hidden=true;editForm.hidden=false;editStatus.textContent=d.waiting?'修正申請は承認待ちです。再提出すると承認待ちの内容を更新します。':'現在のプロフィールを修正できます。';editSync();
 }catch(e){if(seq===editSeq){editStatus.textContent=e.message;editAccess.elements.link.value=privateLink(credential.id,credential.editToken);}}finally{b.disabled=false;}
}
$('edit-open').onclick=()=>{editReset();dialog('edit-dialog');};
editAccess.onsubmit=e=>{e.preventDefault();const cred=parseEditLink(editAccess.elements.link.value);if(!cred){editStatus.textContent='公式サイトの専用編集リンクを貼り付けてください。';return;}openEdit(cred);};
$('edit-dialog').addEventListener('close',editReset);
function resetEditPhoto(){editSeq++;editPhoto=undefined;editProcessing=false;editPhotoError=false;editForm.elements.portrait.value='';editForm.elements.removePhoto.checked=false;if(editBase)editPreview.replaceChildren(avatar(editBase));editPhotoStatus.textContent='現在の写真を保持します。';editSync();}
editClear.onclick=resetEditPhoto;
editForm.elements.portrait.onchange=async()=>{if(editBusy)return;const seq=++editSeq;editPhoto=undefined;editProcessing=false;editPhotoError=false;editForm.elements.removePhoto.checked=false;editPreview.replaceChildren(avatar(editBase));const f=editForm.elements.portrait.files?.[0];if(!f){editPhotoStatus.textContent='現在の写真を保持します。';editSync();return;}editProcessing=true;editPhotoStatus.textContent='写真を変換中…';editSync();try{const d=await encodePortrait(f);if(seq!==editSeq)return;editPhoto=d.photo;editPreview.replaceChildren(avatar({...editBase,...d}));editPhotoStatus.textContent='新しい写真の準備ができました。掲載同意にチェックし、修正内容を提出してください。';}catch(e){if(seq===editSeq){editPhotoError=true;editPhotoStatus.textContent=e.message+' 別の写真を選択するか、現在の写真を保持してください。';editForm.elements.portrait.value='';}}finally{if(seq===editSeq){editProcessing=false;editSync();}}};
editForm.elements.removePhoto.onchange=()=>{if(editBusy)return;editSeq++;editProcessing=false;editPhotoError=false;editForm.elements.portrait.value='';editPhoto=editForm.elements.removePhoto.checked?'':undefined;editPreview.replaceChildren(avatar({...editBase,photo:editPhoto===undefined?editBase.photo:editPhoto}));editPhotoStatus.textContent=editPhoto===''?'承認後に現在の顔写真を削除します。':'現在の写真を保持します。';editSync();};
editForm.onsubmit=async e=>{e.preventDefault();if(editBusy||editProcessing||editPhotoError||!editCred||!editVersion)return;const d=Object.fromEntries(new FormData(editForm));delete d.portrait;delete d.removePhoto;d.consent=editForm.elements.consent.checked;if(editPhoto!==undefined)d.photo=editPhoto;editBusy=true;editSync();const seq=editSeq;editStatus.textContent='提出中…';try{const x=await request('editSubmit',{...editCred,version:editVersion,profile:d});if(seq!==editSeq)return;if(editPhoto&&x.photoSaved!==true)throw Error('写真の保存を確認できません。管理者にお問い合わせください。');editForm.hidden=true;editVersion='';editStatus.textContent='修正申請を受け付けました。'+(editPhoto?'新しい写真も保存しました。':'')+'管理者承認までは現在の公開プロフィールが維持されます。';}catch(e){if(seq===editSeq)editStatus.textContent=e.message;}finally{if(seq===editSeq){editBusy=false;editSync();}}};
const initialEdit=parseEditLink(location.href);if(initialEdit){history.replaceState(null,'',location.pathname+location.search);openEdit(initialEdit);}
let session='',adminCursor='';
const loginForm=$('admin-login'),adminContent=$('admin-content'),adminStatus=$('admin-status');
function sessionFromStorage(){try{return sessionStorage.getItem('tp-mc-session')||'';}catch{return '';}}
function photoEditor(m,state,onSaved){
 const details=el('details',undefined,'photo-edit');const summary=el('summary',m.photo?'写真を差し替える':'写真を追加する');details.append(summary);
 const panel=el('div',undefined,'form');const preview=el('div');preview.append(avatar(m));
 const input=el('input');input.type='file';input.accept=portraitAccept;
 const label=el('label','本人から受け取った写真（JPEG・PNG・WebP・HEIC）');label.append(input);
 const consent=el('input');consent.type='checkbox';const consentLabel=el('label',undefined,'check');consentLabel.append(consent,document.createTextNode('本人からこの写真の掲載許可を得ています。'));
 const save=el('button','写真を保存','button');save.type='button';save.disabled=true;const status=el('p','','error');status.setAttribute('role','status');
 let encoded=null,seq=0,busy=false;
 const sync=()=>{save.disabled=busy||!encoded||!consent.checked;input.disabled=busy;consent.disabled=busy;};
 consent.onchange=sync;input.onchange=async()=>{const n=++seq;encoded=null;sync();status.textContent='写真を変換中…';preview.replaceChildren(avatar(m));try{if(!input.files?.[0]){status.textContent='';return;}const data=await encodePortrait(input.files[0]);if(n!==seq)return;encoded=data;preview.replaceChildren(avatar({...m,...data}));status.textContent='写真を確認して保存してください。';}catch(e){if(n===seq)status.textContent=e.message;}finally{if(n===seq)sync();}};
 save.onclick=async()=>{if(!encoded||!consent.checked||busy)return;busy=true;sync();status.textContent='保存中…';try{await request('updatePhoto',{session,id:m.id,state,photo:encoded.photo,photoConsent:true});await onSaved();}catch(e){status.textContent=e.message;}finally{busy=false;sync();}};
 panel.append(preview,label,consentLabel,save,status);details.append(panel);return details;
}
async function reviewList(cursor=''){adminStatus.textContent='確認中…';try{const d=await request('list',{session,cursor});adminCursor=cursor;loginForm.hidden=true;adminContent.replaceChildren(el('h3','承認待ちの参加申請'));if(!d.applications.length)adminContent.append(el('p','このページに承認待ちの申請はありません。','muted'));for(const m of d.applications){const item=el('article',undefined,'review-card');item.append(avatar(m),el('h3',m.name),el('p',[m.country,m.school,m.bio,m.website].filter(Boolean).join('\n')),el('p','掲載同意：あり','muted'));const actions=el('div',undefined,'actions');for(const [act,label] of [['approve','承認・掲載'],['reject','却下']]){const b=el('button',label,'button '+(act==='reject'?'secondary':''));b.type='button';b.onclick=async()=>{if(!confirm(m.name+'：'+label+'しますか？'))return;for(const x of actions.children)x.disabled=true;try{await request(act,{session,id:m.id});await reviewList();page=0;load();}catch(e){adminStatus.textContent=e.message;for(const x of actions.children)x.disabled=false;}};actions.append(b);}item.append(actions,photoEditor(m,'pending',async()=>{await reviewList(cursor);adminStatus.textContent='写真を保存しました。承認待ちの状態はそのままです。';}));adminContent.append(item);}if(d.next){const b=el('button','次の申請 ›','button secondary');b.onclick=()=>reviewList(d.next);adminContent.append(b);}if(cursor){const b=el('button','最初に戻る','button secondary');b.onclick=()=>reviewList();adminContent.append(b);}
 const section=el('div');section.append(el('h3','公開メンバー・修正申請の管理'));const refresh=el('button','公開メンバー・修正申請を表示','button secondary');refresh.type='button';refresh.onclick=()=>approvedList(section);section.append(refresh);adminContent.append(section);adminStatus.textContent='';}catch(e){loginForm.hidden=false;adminContent.replaceChildren();adminStatus.textContent=e.message;}}
const issuedLinks=new Map();
let approvedLoadSeq=0,issuing=false;
async function approvedList(section,cursor=''){const seq=++approvedLoadSeq;try{
 const d=await request('adminMembers',{session,cursor});if(seq!==approvedLoadSeq)return;section.replaceChildren(el('h3','公開中のメンバー・修正申請'));
 for(const m of d.members){
  const row=el('div',undefined,'review-card');row.append(avatar(m),el('h3',m.name),el('p',[m.country,m.school,m.bio,m.website].filter(Boolean).join('\n')),el('p',m.draft?'修正申請あり・承認待ち':'修正申請なし','muted'));
  const issue=el('button',m.hasEditKey?'編集リンクを再発行':'本人専用編集リンクを発行','button secondary edit-link-button');issue.type='button';
  issue.disabled=!!m.draft;const notice=el('div');notice.dataset.memberId=m.id;
  const issued=issuedLinks.get(m.id);if(issued)linkNotice(notice,m.id,issued,m.name);
  issue.onclick=async()=>{if(issuing)return;if(!confirm(m.name+'先生の本人専用編集リンクを発行しますか？ 既存リンクは無効になります。'))return;issuing=true;issue.disabled=true;try{const x=await request('issueEditLink',{session,id:m.id,version:m.version});if(!$('admin-dialog').open)return;issuedLinks.set(m.id,x.editToken);linkNotice(notice,m.id,x.editToken,m.name);await approvedList(section,cursor);const target=Array.from(section.querySelectorAll('[data-member-id]')).find(e=>e.dataset.memberId===m.id);if(target)target.scrollIntoView({block:'nearest',behavior:'instant'});}catch(e){adminStatus.textContent=e.message;issue.disabled=false;}finally{issuing=false;}};row.append(issue,notice);
  if(m.draft){const rev=el('div',undefined,'edit-review');rev.append(el('strong','修正後のプロフィール（承認待ち）'),avatar(m.draft),el('h3',m.draft.name),el('p',[m.draft.country,m.draft.school,m.draft.bio,m.draft.website].filter(Boolean).join('\n')),el('p','掲載同意あり・肩書きは変更されません。','muted'));const actions=el('div',undefined,'actions');for(const [act,label] of [['approveEdit','修正を承認・公開'],['rejectEdit','修正を却下']]){const button=el('button',label,'button '+(act==='rejectEdit'?'secondary':''));button.type='button';button.onclick=async()=>{if(!confirm(m.name+'：'+label+'しますか？'))return;for(const x of actions.children)x.disabled=true;try{await request(act,{session,id:m.id,version:m.version});await approvedList(section,cursor);page=0;await load();adminStatus.textContent=act==='approveEdit'?'修正を公開しました。':'修正を却下しました。';}catch(e){adminStatus.textContent=e.message;for(const x of actions.children)x.disabled=false;}};actions.append(button);}rev.append(actions);row.append(rev);}
  const b=el('button','掲載解除','button secondary');b.type='button';b.onclick=async()=>{if(!confirm(m.name+'の掲載を解除しますか？'))return;b.disabled=true;try{await request('remove',{session,id:m.id});issuedLinks.delete(m.id);await approvedList(section);page=0;load();}catch(e){adminStatus.textContent=e.message;b.disabled=false;}};
  row.append(b,photoEditor(m,'approved',async()=>{await approvedList(section,cursor);page=0;await load();adminStatus.textContent='写真を保存しました。';}));section.append(row);
 }
 if(d.next){const b=el('button','次へ','button secondary');b.onclick=()=>approvedList(section,d.next);section.append(b);}if(cursor){const b=el('button','最初に戻る','button secondary');b.onclick=()=>approvedList(section);section.append(b);}
 }catch(e){adminStatus.textContent=e.message;}}
$('admin-dialog').addEventListener('close',()=>{issuedLinks.clear();approvedLoadSeq++;adminContent.replaceChildren();});
$('admin-open').onclick=()=>{issuedLinks.clear();dialog('admin-dialog');session=sessionFromStorage();loginForm.hidden=false;adminContent.replaceChildren();adminStatus.textContent='';if(session)reviewList();};
loginForm.onsubmit=async e=>{e.preventDefault();const b=loginForm.querySelector('[type=submit]');b.disabled=true;adminStatus.textContent='認証中…';try{const pin=loginForm.elements.pin.value;const r=await fetch('/api/mission-creator',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'login',pin,withBootstrap:false})});const d=await r.json();if(!r.ok||!d.ok||d.data?.user?.role!=='admin'||!d.data.session)throw Error('管理者コードを確認してください。');session=d.data.session;loginForm.reset();await reviewList();}catch(e){adminStatus.textContent=e.message;}finally{b.disabled=false;}};
addEventListener('resize',()=>{const n=pageSize();if(n!==size){size=n;page=0;pages.splice(1);load();}});render();load();
