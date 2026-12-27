const KEY='re_crm_v1';
const STATUSES=['جديد','اتصلت','مهتم','معاينة','تفاوض','حجز','تم البيع','مش مهتم'];
const OUTCOMES=[['رد','✅ رد'],['مردش','📵 مردش'],['مشغول','⏳ مشغول'],['مهتم','🔥 مهتم'],['مش مهتم','❌ مش مهتم'],['رقم غلط','⚠️ رقم غلط']];
const CC_STATUSES=['جديد','اتصلت','مهتم','مش مهتم','رقم غلط'];
const DSTAGES=['جديد','متابعة','زيارة','حجز','تعاقد'];
const dstage=d=>d.stage||'تعاقد';
const TABS=[['today','📅','النهارده'],['leads','👥','العملاء'],['eg','🗂','الليدز'],['cc','❄️','كولد كول'],['calls','📞','مكالمات'],['visits','📍','معاينات'],['deals','💰','صفقات'],['reports','📊','التقارير'],['more','⚙️','المزيد']];
let ui={tab:'today',q:'',st:'الكل',callFilter:'الكل',ccSt:'الكل',dv:'board',rp:'today',rf:'',rt:'',unSt:'الكل',egSt:'الكل',egQ:'',egLim:60,egSort:'last'};
const SYNC_URL='https://script.google.com/macros/s/AKfycbxGe8J1UU95mtZ7a4M192XwC9JSNGZz2xQ8kUs3EkA9hiSJBo2nbq1Zmk1gOp6p1tMf/exec';
const COLS=['leads','calls','visits','deals','projects','cc','ccalls','reps','tasks','units','eg','egAdd'];
const PKEY='re_crm_pass_v1';
function empty(){return{leads:[],calls:[],visits:[],deals:[],projects:[],cc:[],ccalls:[],reps:[],tasks:[],units:[],eg:[],egAdd:[],u:{},del:{}}}
function load(){try{const d=JSON.parse(localStorage.getItem(KEY));if(d&&d.leads){d.u=d.u||{};d.del=d.del||{};COLS.forEach(c=>d[c]=d[c]||[]);return d}}catch(e){}return empty()}
function persist(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){alert('مش قادر يحفظ: '+e.message)}}
let snap={},cryptoKey=null,syncing=false,dirty=false,again=false,pushTimer=null,needLock=false;
function initSnap(){snap={};COLS.forEach(c=>S[c].forEach(r=>snap[r.id]=JSON.stringify(r)))}
function track(){const now=Date.now(),seen={};COLS.forEach(c=>S[c].forEach(r=>{seen[r.id]=1;const t=JSON.stringify(r);if(snap[r.id]!==t){S.u[r.id]=now;snap[r.id]=t;delete S.del[r.id]}}));Object.keys(snap).forEach(id=>{if(!seen[id]){S.del[id]=now;delete snap[id];delete S.u[id]}})}
function save(){track();persist();dirty=true;if(cryptoKey){clearTimeout(pushTimer);pushTimer=setTimeout(sync,1200)}}
const b64=u8=>{let s='';for(let i=0;i<u8.length;i+=0x8000)s+=String.fromCharCode.apply(null,u8.subarray(i,i+0x8000));return btoa(s)};
const unb64=t=>Uint8Array.from(atob(t),c=>c.charCodeAt(0));
async function deriveKey(pass){const km=await crypto.subtle.importKey('raw',new TextEncoder().encode(pass),'PBKDF2',false,['deriveKey']);return crypto.subtle.deriveKey({name:'PBKDF2',salt:new TextEncoder().encode('re-crm-v1-salt'),iterations:150000,hash:'SHA-256'},km,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])}
async function enc(obj){const iv=crypto.getRandomValues(new Uint8Array(12));const ct=await crypto.subtle.encrypt({name:'AES-GCM',iv},cryptoKey,new TextEncoder().encode(JSON.stringify(obj)));return JSON.stringify({v:1,iv:b64(iv),ct:b64(new Uint8Array(ct))})}
async function dec(txt){const o=JSON.parse(txt);if(!o.ct)return null;const pt=await crypto.subtle.decrypt({name:'AES-GCM',iv:unb64(o.iv)},cryptoKey,unb64(o.ct));return JSON.parse(new TextDecoder().decode(pt))}
async function fetchRemote(){const r=await fetch(SYNC_URL,{cache:'no-store'});if(!r.ok)throw new Error('http '+r.status);return await r.text()}
async function pushRemote(t){if(t.length>450000)alert('البيانات قربت تتخطى حد التخزين السحابي. نزّل نسخة احتياطية.');const r=await fetch(SYNC_URL,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:t});if(!r.ok)throw new Error('http '+r.status)}
const payload=()=>({leads:S.leads,calls:S.calls,visits:S.visits,deals:S.deals,projects:S.projects,cc:S.cc,ccalls:S.ccalls,reps:S.reps,tasks:S.tasks,units:S.units,eg:S.eg,egAdd:S.egAdd,u:S.u,del:S.del});
const sig=o=>{const ids=[];COLS.forEach(c=>(o[c]||[]).forEach(r=>ids.push(r.id+':'+((o.u||{})[r.id]||0))));return ids.sort().join(',')+'|'+Object.keys(o.del||{}).sort().join(',')};
function merge(R){
  const before=sig(S);
  if(!R)return{changedLocal:false,needPush:true};
  const del=Object.assign({},S.del);Object.keys(R.del||{}).forEach(id=>{del[id]=Math.max(del[id]||0,R.del[id])});
  const nu={},cols={};
  COLS.forEach(c=>{const m=new Map();S[c].forEach(r=>m.set(r.id,{r,u:S.u[r.id]||0}));(R[c]||[]).forEach(r=>{const u=(R.u||{})[r.id]||0;const e=m.get(r.id);if(!e||u>e.u)m.set(r.id,{r,u})});
    const out=[];m.forEach((e,id)=>{if((del[id]||0)>e.u)return;out.push(e.r);nu[id]=e.u});cols[c]=out});
  const cut=Date.now()-60*864e5;Object.keys(del).forEach(id=>{if(del[id]<cut)delete del[id]});
  COLS.forEach(c=>S[c]=cols[c]);S.u=nu;S.del=del;initSnap();
  const after=sig(S);
  return{changedLocal:after!==before,needPush:after!==sig(R)};
}
function setSy(k){const el=document.getElementById('sy');if(!el)return;el.textContent={ok:'☁️ متزامن',sync:'⏳ بيزامن...',off:'⚠️ مفيش اتصال (البيانات محفوظة على الجهاز)',bad:'🔒 كلمة السر محتاجة تتدخل'}[k]||''}
async function sync(){
  if(!cryptoKey)return;if(syncing){again=true;return}
  syncing=true;setSy('sync');
  try{
    const t=await fetchRemote();let R=null;
    if(t&&t.trim()!=='{}'){R=await dec(t)}
    const m=merge(R);
    if(m.changedLocal){persist();const busy=document.querySelector('#modal .ov')||/INPUT|TEXTAREA|SELECT/.test((document.activeElement||{}).tagName||'');if(!busy)render()}
    if(m.needPush||dirty||!R){dirty=false;await pushRemote(await enc(payload()))}
    setSy('ok');
  }catch(e){if(e&&e.name==='OperationError'){setSy('bad');cryptoKey=null;showLock('كلمة السر اتغيرت أو غلط. اكتب كلمة السر تاني.',false)}else setSy('off')}
  finally{syncing=false;if(again){again=false;setTimeout(sync,500)}}
}
function showLock(msg,first){
  document.getElementById('lock').innerHTML=`<div class="ov" style="align-items:center"><div class="md" style="border-radius:18px;max-width:420px"><h2 style="margin-top:0">🔐 ${first?'أنشئ كلمة سر':'اكتب كلمة السر'}</h2><div class="mut" style="font-size:13px">${first?'كلمة السر دي هتشفّر بياناتك قبل ما تتحفظ في السحابة، وهتكتبها مرة واحدة على كل جهاز. لو نسيتها مش هتتسترجع.':'بيانات شغلك متشفرة. اكتب كلمة السر لفتحها على الجهاز ده.'}</div>${msg?`<div class="late" style="margin-top:8px">${esc(msg)}</div>`:''}<label>كلمة السر</label><input id="lk1" type="password" autocomplete="off">${first?'<label>أكّد كلمة السر</label><input id="lk2" type="password" autocomplete="off">':''}<div class="row" style="margin-top:12px"><button class="b gold" data-act="unlock" data-first="${first?1:0}">${first?'إنشاء':'فتح'}</button>${first?'':'<button class="b" data-act="lockreset">نسيت كلمة السر</button>'}<button class="b" data-act="nosync">استخدم من غير مزامنة</button></div></div></div>`;
  setTimeout(()=>{const i=document.getElementById('lk1');if(i)i.focus()},50)}
function hideLock(){document.getElementById('lock').innerHTML=''}
async function doUnlock(first){
  const p=v('lk1');if(p.length<6){showLock('كلمة السر لازم 6 حروف على الأقل',first);return}
  if(first&&p!==v('lk2')){showLock('كلمتين السر مش زي بعض',first);return}
  try{cryptoKey=await deriveKey(p);
    if(!first){const t=await fetchRemote();if(t&&t.trim()!=='{}'){try{await dec(t)}catch(e){cryptoKey=null;showLock('كلمة السر غلط',false);return}}}
    if(window._reset){window._reset=0;await pushRemote(await enc(payload()))}localStorage.setItem(PKEY,p);hideLock();startSync()}catch(e){cryptoKey=null;showLock('مفيش اتصال بالسحابة. جرب تاني.',first)}}
function startSync(){initSnap();render();sync()}
async function boot(){
  initSnap();render();
  const p=localStorage.getItem(PKEY);
  if(p==='off'){setSy('');return}
  if(p){try{cryptoKey=await deriveKey(p);startSync()}catch(e){setSy('off')}return}
  try{const t=await fetchRemote();showLock('',!(t&&t.trim()!=='{}'))}catch(e){setSy('off');showLock('مفيش اتصال بالسحابة. تقدر تشتغل من غير مزامنة دلوقتي.',false)}
}
setInterval(()=>{if(document.visibilityState==='visible')sync()},30000);
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')sync()});

let S=load();
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const pad=n=>String(n).padStart(2,'0');
const ymd=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const today=()=>ymd(new Date());
const addDays=n=>{const d=new Date();d.setDate(d.getDate()+n);return ymd(d)};
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const nf=n=>Number(n||0).toLocaleString('en-US');
function normPhone(p){let d=String(p||'').replace(/[٠-٩]/g,c=>'٠١٢٣٤٥٦٧٨٩'.indexOf(c)).replace(/\D/g,'');if(d.startsWith('0020'))d='0'+d.slice(4);else if(d.startsWith('20')&&d.length>=12)d='0'+d.slice(2);else if(/^1\d{9}$/.test(d))d='0'+d;return d}
const waLink=p=>{const d=normPhone(p);return d?'https://wa.me/20'+d.replace(/^0/,''):'#'};
const lead=id=>S.leads.find(l=>l.id===id);
function dlabel(d){if(!d)return'';const t=today();if(d<t)return'<span class="late">متأخر · '+d+'</span>';if(d===t)return'<span class="today">النهارده</span>';if(d===addDays(1))return'<span>بكرة</span>';return'<span>'+d+'</span>'}
function fmtTs(ts){const d=new Date(ts);return ymd(d)+' '+pad(d.getHours())+':'+pad(d.getMinutes())}

// ================= Engaz leads =================
const EG_STAGES=['Fresh','Cold Calls','1st call no answer','Following','Interested','Follow after meeting','Meeting','Potential','Reservation','Done deal','Cancellation','بدون مرحلة'];
const EG_SRC='ملف إنجاز 24/12/2026';
// [name,phone,stage,project,channel,lastComment,lastAction,lastActionDate,cancelReason]
const EG_SEED=[].concat.apply([],EG_SEED_PARTS);
const egId=i=>'eg'+i;
const isSeedId=id=>/^eg\d+$/.test(String(id));
function egOverrides(){const m=new Map();(S.eg||[]).forEach(o=>{if(o&&o.id)m.set(o.id,o)});return m}
function egList(){
  const ov=egOverrides(),out=[];
  for(let i=0;i<EG_SEED.length;i++){
    const a=EG_SEED[i],id=egId(i),o=ov.get(id);
    if(o&&o.del)continue;
    out.push({id,seed:1,name:a[0],phone:a[1],stage:(o&&o.stage)||a[2],project:a[3],channel:a[4],
      comment:(o&&o.comment!=null)?o.comment:a[5],lastAction:a[6],lastDate:a[7],cancel:a[8],
      next:(o&&o.next)||'',notes:(o&&o.notes)||'',sd:(o&&o.sd)||''});
  }
  (S.egAdd||[]).forEach(o=>out.push(Object.assign({seed:0,name:'',phone:'',stage:'Fresh',project:'',channel:'',comment:'',lastAction:'',lastDate:'',cancel:'',next:'',notes:'',sd:''},o)));
  return out;
}
const egOf=id=>egList().find(l=>l.id===id);
function egPatch(id,o){let e=(S.eg||[]).find(x=>x.id===id);if(!e){e={id};S.eg.push(e)}Object.assign(e,o);save()}
function egCard(l){
  const ph=normPhone(l.phone);
  const stc=l.stage==='Cancellation'?'late':(l.stage==='Done deal'||l.stage==='Reservation')?'good':(l.stage==='Interested'||l.stage==='Potential')?'today':'';
  return `<div class="card"><div class="row sp"><div style="min-width:0"><div class="name">${esc(l.name||'بدون اسم')}</div><div class="mut" dir="ltr" style="text-align:right;font-size:13px">${esc(ph)}</div></div><span class="tag ${stc}">${esc(l.stage)}</span></div>
  <div class="row mut" style="margin-top:6px;font-size:13px">${l.project?'🏗 '+esc(l.project):''}${l.channel?' · 📣 '+esc(l.channel):''}</div>
  ${l.comment?`<div class="note">💬 ${esc(l.comment)}</div>`:''}
  <div class="mut" style="font-size:12px;margin-top:4px">${l.lastAction?'آخر إجراء: '+esc(l.lastAction):''}${l.sd?' · المرحلة من '+l.sd:(l.lastDate?' · '+l.lastDate:'')}${l.cancel?' · ❌ '+esc(l.cancel):''}</div>
  <div style="font-size:13px;margin-top:4px">${l.next?'⏰ متابعة '+dlabel(l.next):'<span class="mut">مفيش متابعة محددة</span>'}</div>
  ${l.notes?`<div class="note">📝 ${esc(l.notes)}</div>`:''}
  <div class="row" style="margin-top:8px;gap:6px"><select data-egst="${l.id}" style="flex:1;min-width:120px;padding:6px 8px;font-size:13px">${EG_STAGES.map(s=>`<option ${s===l.stage?'selected':''}>${esc(s)}</option>`).join('')}</select></div>
  <div class="row" style="margin-top:6px">
  ${ph?`<a class="b ok sm" href="tel:${ph}">📞 اتصل</a><a class="b sm" target="_blank" rel="noopener" href="${waLink(ph)}">واتساب</a>`:''}
  <button class="b gold sm" data-act="egedit" data-id="${l.id}">متابعة / تعديل</button>
  <button class="b sm bad" data-act="egdel" data-id="${l.id}">🗑</button></div></div>`}
function vEg(){
  const t=today(),all=egList();
  const cnt=s=>all.filter(l=>l.stage===s).length;
  const q=(ui.egQ||'').trim().toLowerCase();
  let ls=all.filter(l=>(ui.egSt==='الكل'||l.stage===ui.egSt)&&(!q||[l.name,l.phone,l.project,l.comment,l.channel,l.notes,l.stage].join(' ').toLowerCase().includes(q)));
  if(ui.egSort==='name')ls.sort((a,b)=>String(a.name||'').localeCompare(String(b.name||''),'ar'));
  else ls.sort((a,b)=>String(b.sd||b.lastDate||'').localeCompare(String(a.sd||a.lastDate||'')));
  const due=all.filter(l=>l.next&&l.next<=t).length;
  const lim=ui.egLim||60,shown=ls.slice(0,lim),rest=ls.length-shown.length;
  let h=`<div class="grid"><div class="stat"><b>${nf(all.length)}</b><span>إجمالي الليدز</span></div><div class="stat"><b>${nf(cnt('بدون مرحلة'))}</b><span>بدون مرحلة</span></div><div class="stat"><b>${nf(due)}</b><span>متابعة مستنية</span></div><div class="stat"><b>${nf(cnt('Cancellation'))}</b><span>Cancellation</span></div></div>`;
  h+=`<div class="row" style="margin:12px 0"><button class="b gold" data-act="egnew">+ ليد جديد</button><button class="b" data-act="egimport">⬇️ استيراد ليدز إنجاز</button><button class="b" data-act="egsort">${ui.egSort==='last'?'⇅ آخر إجراء':'⇅ الاسم'}</button></div>`;
  h+=`<input id="egq" placeholder="🔍 ابحث بالاسم أو الرقم أو المشروع" value="${esc(ui.egQ)}">`;
  h+=`<div class="chips" style="margin:10px 0"><button class="chip ${ui.egSt==='الكل'?'on':''}" data-egst2="الكل">الكل ${nf(all.length)}</button>${EG_STAGES.map(s=>`<button class="chip ${ui.egSt===s?'on':''}" data-egst2="${esc(s)}">${esc(s)} ${nf(cnt(s))}</button>`).join('')}</div>`;
  h+=shown.length?shown.map(egCard).join(''):'<div class="empty">مفيش ليدز هنا</div>';
  if(rest>0)h+=`<div class="row" style="justify-content:center;margin:10px 0"><button class="b" data-act="egmore">عرض ${Math.min(60,rest)} كمان · فاضل ${nf(rest)}</button></div>`;
  h+=`<div class="note" style="margin-top:10px">المصدر: ${EG_SRC} · ${nf(EG_SEED.length)} ليد. أي تعديل بتعمله هنا بيتحفظ ومش بيتمسح لو استوردت تاني.</div>`;
  return h}
function egForm(l){
  l=l||{stage:'Fresh'};
  const isNew=!l.id;
  modal(`<h2 style="margin-top:0">${isNew?'ليد جديد':'تحديث ليد'}</h2>
  <label>الاسم</label><input id="g_name" value="${esc(l.name)}">
  <label>رقم الموبايل</label><input id="g_phone" inputmode="tel" dir="ltr" style="text-align:right" value="${esc(l.phone)}">
  <label>المشروع</label><input id="g_project" value="${esc(l.project)}">
  <label>القناة / المصدر</label><input id="g_channel" value="${esc(l.channel)}">
  <label>المرحلة</label><select id="g_stage">${EG_STAGES.map(s=>`<option ${s===l.stage?'selected':''}>${esc(s)}</option>`).join('')}</select>
  <label>معاد المتابعة الجاي</label><input id="g_next" type="date" value="${esc(l.next)}">
  <label>آخر تعليق</label><textarea id="g_comment">${esc(l.comment)}</textarea>
  <label>ملاحظاتك</label><textarea id="g_notes">${esc(l.notes)}</textarea>
  <div class="row" style="margin-top:12px"><button class="b gold" data-act="saveeg" data-id="${l.id||''}">حفظ</button><button class="b" data-close="1">إلغاء</button>${isNew?'':`<button class="b bad" data-act="egdel" data-id="${l.id}" style="margin-inline-start:auto">حذف</button>`}</div>`)}

function render(){
  document.getElementById('dt').textContent=new Date().toLocaleDateString('ar-EG',{weekday:'long',day:'numeric',month:'long'});
  document.getElementById('nav').innerHTML=TABS.map(t=>`<button class="${ui.tab===t[0]?'on':''}" data-tab="${t[0]}"><b>${t[1]}</b>${t[2]}</button>`).join('');
  const f={today:vToday,leads:vLeads,eg:vEg,cc:vCC,calls:vCalls,visits:vVisits,deals:vDeals,reports:vReports,more:vMore}[ui.tab];
  document.getElementById('app').innerHTML=f();
}
const WDAYS=['الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'];
const wdOf=k=>WDAYS[new Date(k+'T00:00:00').getDay()];
const REPF=[['numbers','أرقام كتبتها'],['answered','رد'],['noAnswer','مردش'],['interested','مهتم']];
const repOf=d=>S.reps.find(r=>r.date===d);
function repSum(list){const o={numbers:0,answered:0,noAnswer:0,interested:0};list.forEach(r=>REPF.forEach(f=>{o[f[0]]+=Number(r[f[0]]||0)}));return o}
const repRate=s=>{const n=s.numbers;return n?Math.round(s.answered/n*100)+'%':'—'};
const RPERS=[['today','النهارده'],['week','الأسبوع'],['month','الشهر'],['custom','مخصص']];
function rpRange(){
  const t=today();
  if(ui.rp==='week')return [addDays(-6),t,'آخر 7 أيام'];
  if(ui.rp==='month')return [t.slice(0,7)+'-01',t,'الشهر ده'];
  if(ui.rp==='custom'){let f=ui.rf||addDays(-29),r=ui.rt||t;if(f>r){const x=f;f=r;r=x}return [f,r,'من '+f+' لـ '+r]}
  return [t,t,'النهارده'];
}
function prevRange(f,r){const d1=new Date(f+'T00:00:00'),d2=new Date(r+'T00:00:00');const len=Math.round((d2-d1)/864e5)+1;const p2=new Date(d1);p2.setDate(p2.getDate()-1);const p1=new Date(p2);p1.setDate(p1.getDate()-(len-1));return [ymd(p1),ymd(p2)]}
const repsIn=(f,r)=>S.reps.filter(x=>x.date>=f&&x.date<=r);
const leadsIn=(f,r)=>S.leads.filter(l=>l.created&&l.created>=f&&l.created<=r);
function daysIn(f,r,cap){const out=[];const d=new Date(f+'T00:00:00');const e=new Date(r+'T00:00:00');let i=0;while(d<=e&&i<400){out.push(ymd(d));d.setDate(d.getDate()+1);i++}return cap?out.slice(-cap):out}
function dlt(cur,prev,pts){
  if(!prev&&!cur)return '';
  if(!prev)return '<span class="mut">أول فترة</span>';
  const d=cur-prev;
  const cls=d>0?'good':d<0?'late':'mut';
  if(pts)return `<span class="${cls}"><span dir="ltr">${d>0?'+':''}${Math.round(d)}</span> نقطة</span>`;
  const pc=Math.round(d/prev*100);
  return `<span class="${cls}"><span dir="ltr">${d>0?'+':''}${pc}%</span></span>`;
}
const kpi=(label,val,deltaHtml,sub)=>`<div class="stat kpi"><b>${val}</b><span>${label}</span>${deltaHtml?`<div class="d">${deltaHtml}</div>`:''}${sub?`<div class="s">${sub}</div>`:''}</div>`;
function repChart(days){
  const rows=days.map(k=>{const r=repOf(k);return [k,Number(r&&r.numbers||0),Number(r&&r.answered||0)]});
  const mx=Math.max(1,...rows.map(x=>Math.max(x[1],x[2])));
  return `<div class="chart">${rows.map(([k,n,a])=>`<div class="cbar"><div class="bars"><i class="b1" style="height:${n/mx*100}%"></i><i class="b2" style="height:${a/mx*100}%"></i></div><span>${k.slice(8)}</span></div>`).join('')}</div>
  <div class="legend"><span><b style="background:var(--gold)"></b>أرقام كتبتها</span><span><b style="background:var(--blue)"></b>رد</span></div>`;
}
function repFunnel(steps){
  const top=Math.max(1,steps[0][1]);
  return steps.map(([lbl,n],i)=>{const conv=i?Math.round(n/(steps[i-1][1]||1)*100):100;
    const cols=['var(--gold)','#e0bd72','var(--blue)','var(--ok)'];
    return `<div style="margin:10px 0"><div class="row sp"><span style="font-size:13px">${lbl}</span><b style="font-size:14px">${nf(n)}</b></div><div class="bar" style="height:10px"><i style="width:${Math.max(n/top*100,n?3:0)}%;background:${cols[i]||'var(--gold)'}"></i></div><div class="mut" style="font-size:11px;margin-top:2px">${i?'↓ '+conv+'% من اللي قبله':'الأساس'}</div></div>`}).join('');
}
