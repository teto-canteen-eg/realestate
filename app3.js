function dealCalc(d){return Math.round(Number(d.value||0)*Number(d.pct||0)/100)}
function dealCard(d){
  const l=lead(d.leadId),st=dstage(d),i=DSTAGES.indexOf(st);
  return `<div class="pcard"><div class="row sp"><div class="nm">${esc(l?l.name:(d.client||'—'))}</div><span class="mut" style="font-size:11px">${d.date||''}</span></div>
  <div class="mut" style="font-size:12px;margin-top:2px">${esc(d.project||'')}${d.unit?' · '+esc(d.unit):''}</div>
  <div style="font-size:13px;margin-top:4px">${nf(d.value)} · عمولة ${d.pct||0}% = <b class="good">${nf(dealCalc(d))}</b></div>
  <div class="row" style="margin-top:7px;gap:4px"><button class="b sm gold" data-act="dstage" data-id="${d.id}" data-dir="1" ${i>=DSTAGES.length-1?'disabled style="opacity:.35"':''}>التالي</button><button class="b sm" data-act="dstage" data-id="${d.id}" data-dir="-1" ${i<=0?'disabled style="opacity:.35"':''}>رجوع</button><button class="b sm" data-act="dealedit" data-id="${d.id}">تعديل</button>${d.paid?'<span class="tag good" style="font-size:11px">اتحصلت</span>':''}</div></div>`}
function vDeals(){
  const ds=[...S.deals].sort((a,b)=>(b.date||'').localeCompare(a.date||''));
  const tot=ds.reduce((a,d)=>a+dealCalc(d),0),paid=ds.filter(d=>d.paid).reduce((a,d)=>a+dealCalc(d),0);
  let h=`<div class="grid"><div class="stat"><b>${ds.length}</b><span>صفقات</span></div><div class="stat"><b>${nf(tot)}</b><span>إجمالي العمولات</span></div><div class="stat"><b class="good">${nf(paid)}</b><span>اتحصل</span></div><div class="stat"><b class="today">${nf(tot-paid)}</b><span>لسه</span></div></div>`;
  h+=`<div class="row" style="margin:12px 0"><button class="b gold" data-act="dealnew">+ صفقة</button><button class="chip ${ui.dv==='board'?'on':''}" data-dv="board">🔀 لوحة</button><button class="chip ${ui.dv==='list'?'on':''}" data-dv="list">📋 قايمة</button></div>`;
  if(ui.dv==='list'){
    h+=ds.length?ds.map(d=>{const l=lead(d.leadId);return `<div class="card"><div class="row sp"><div class="name">${esc(l?l.name:d.client||'—')}</div><span class="tag ${d.paid?'good':''}">${d.paid?'العمولة اتحصلت':'العمولة لسه'}</span></div><div class="mut" style="font-size:13px">${esc(d.project||'')} ${d.unit?'· '+esc(d.unit):''} · ${d.date||''} · <b>${esc(dstage(d))}</b></div><div style="margin-top:6px">قيمة الوحدة: <b>${nf(d.value)}</b> · العمولة ${d.pct||0}% = <b class="good">${nf(dealCalc(d))}</b></div><div class="row" style="margin-top:8px"><button class="b sm" data-act="dealpaid" data-id="${d.id}">${d.paid?'إلغاء التحصيل':'علّم إنها اتحصلت'}</button><button class="b sm" data-act="dealedit" data-id="${d.id}">تعديل</button><button class="b sm bad" data-act="dealdel" data-id="${d.id}">حذف</button></div></div>`}).join(''):'<div class="empty">لسه مفيش صفقات</div>';
  }else{
    h+='<div class="board">'+DSTAGES.map(st=>{const col=ds.filter(d=>dstage(d)===st);return `<div class="col"><h4><span>${st}</span><span>${col.length}</span></h4>${col.length?col.map(dealCard).join(''):'<div class="mut" style="font-size:12px;padding:2px 0">مفيش</div>'}</div>`}).join('')+'</div>';
    h+='<div class="note" style="font-size:12px">اسحب الكارت مرحلة مرحلة بزر «التالي». للرجوع مرحلة ورا دوس «رجوع».</div>';
  }
  return h}
const USTAT=['متاح','محجوز','متعاقد','مباع'];
function unitCard(u){
  const d=S.deals.find(x=>x.id===u.dealId);
  return `<div class="card"><div class="row sp"><div><div class="name">${esc(u.code||'وحدة')}</div><div class="mut" style="font-size:12px">${esc(u.project||'')}${u.area?' · '+esc(u.area)+' م²':''}</div></div><span class="tag">${esc(u.status||'متاح')}</span></div>
  ${u.price?`<div style="font-size:13px;margin-top:4px">💵 ${nf(u.price)}</div>`:''}
  ${d?`<div class="mut" style="font-size:12px;margin-top:2px">🔗 مربوطة بصفقة: ${esc((lead(d.leadId)||{}).name||d.client||'—')}</div>`:''}
  ${u.notes?`<div class="note">${esc(u.notes)}</div>`:''}
  <div class="row" style="margin-top:8px"><button class="b sm" data-act="unitedit" data-id="${u.id}">تعديل</button><button class="b sm bad" data-act="unitdel" data-id="${u.id}">حذف</button></div></div>`}
function unitForm(u){
  u=u||{status:'متاح',project:(S.projects[0]||{}).name||'أصل'};
  const projs=[...new Set([...S.projects.map(p=>p.name),'أصل',u.project].filter(Boolean))];
  modal(`<h2 style="margin-top:0">${u.id?'تعديل وحدة':'وحدة جديدة'}</h2>
  <label>المشروع</label><select id="u_project">${projs.map(p=>`<option ${p===u.project?'selected':''}>${esc(p)}</option>`).join('')}</select>
  <label>كود / رقم الوحدة</label><input id="u_code" value="${esc(u.code)}" placeholder="A-12">
  <label>المساحة (م²)</label><input id="u_area" inputmode="decimal" value="${esc(u.area)}">
  <label>السعر</label><input id="u_price" inputmode="numeric" value="${esc(u.price)}">
  <label>الحالة</label><select id="u_status">${USTAT.map(x=>`<option ${x===u.status?'selected':''}>${x}</option>`).join('')}</select>
  <label>مربوطة بصفقة (اختياري)</label><select id="u_deal"><option value="">— من غير صفقة</option>${S.deals.map(d=>{const l=lead(d.leadId);return `<option value="${d.id}" ${d.id===u.dealId?'selected':''}>${esc((l?l.name:d.client)||'صفقة')} · ${esc(d.unit||d.project||'')}</option>`}).join('')}</select>
  <label>ملاحظات</label><textarea id="u_notes">${esc(u.notes)}</textarea>
  <div class="row" style="margin-top:12px"><button class="b gold" data-act="saveunit" data-id="${u.id||''}">حفظ</button><button class="b" data-close="1">إلغاء</button>${u.id?`<button class="b bad" data-act="unitdel" data-id="${u.id}" style="margin-inline-start:auto">حذف</button>`:''}</div>`)}
function vMore(){
  const max=Math.max(1,...STATUSES.map(s=>S.leads.filter(l=>l.status===s).length));
  const ot=openTasks();
  let h=`<h2>✅ المهام</h2><div class="card"><div class="row sp" style="margin-bottom:6px"><b>${ot.length} مهمة مفتوحة</b><button class="b sm gold" data-act="tasknew">+ مهمة</button></div>${ot.length?ot.map(taskRow).join(''):'<div class="mut" style="font-size:13px">مفيش مهام مفتوحة</div>'}${S.tasks.filter(x=>x.done).length?`<div class="mut" style="font-size:12px;margin-top:8px">خلصت ${S.tasks.filter(x=>x.done).length} مهمة</div>`:''}</div>`;
  h+=`<h2>📊 مراحل العملاء</h2><div class="card">${STATUSES.map(s=>{const n=S.leads.filter(l=>l.status===s).length;return `<div style="margin:6px 0"><div class="row sp"><span>${s}</span><b>${n}</b></div><div class="bar"><i style="width:${n/max*100}%"></i></div></div>`}).join('')}</div>
  <h2>🏗 المشاريع والوحدات</h2><button class="b gold sm" data-act="projnew">+ مشروع</button>
  ${S.projects.map(p=>`<div class="card"><div class="row sp"><div class="name">${esc(p.name)}</div><div class="row"><button class="b sm" data-act="projedit" data-id="${p.id}">تعديل</button><button class="b sm bad" data-act="projdel" data-id="${p.id}">حذف</button></div></div><div class="mut" style="font-size:13px">${esc(p.area||'')} ${p.price?'· من '+esc(p.price):''}</div>${p.notes?`<div class="note">${esc(p.notes)}</div>`:''}</div>`).join('')}
  <h2>🏢 مخزون الوحدات</h2><div class="card"><div class="row sp"><b>${S.units.length} وحدة</b><button class="b sm gold" data-act="unitnew">+ وحدة</button></div>
  <div class="chips" style="margin:8px 0"><button class="chip ${ui.unSt==='الكل'?'on':''}" data-us="الكل">الكل</button>${USTAT.map(x=>`<button class="chip ${ui.unSt===x?'on':''}" data-us="${x}">${x} ${S.units.filter(u=>u.status===x).length}</button>`).join('')}</div>
  ${(ui.unSt==='الكل'?S.units:S.units.filter(u=>u.status===ui.unSt)).length?(ui.unSt==='الكل'?S.units:S.units.filter(u=>u.status===ui.unSt)).map(unitCard).join(''):'<div class="mut" style="font-size:13px">مفيش وحدات مسجلة. ضيف وحدات أصل (كود، مساحة، سعر) واربطها بالصفقة.</div>'}</div>
  <h2>💾 نسخة احتياطية</h2>
  <div class="card"><div class="mut" style="font-size:13px;margin-bottom:8px">البيانات محفوظة في متصفحك على الجهاز ده بس. خد نسخة بشكل دوري، وفي حالة تغيير الجهاز استرجعها.</div>
  <div class="row"><button class="b gold" data-act="export">⬇️ نزّل نسخة</button><button class="b" data-act="import">⬆️ استرجاع نسخة</button><button class="b" data-act="csv">📄 تصدير العملاء CSV</button></div></div>
  <div class="card"><div class="mut" style="font-size:13px;margin-bottom:8px">المزامنة: ${cryptoKey?'شغالة (البيانات متشفرة في السحابة وبتظهر على كل أجهزتك بنفس الكلمة).':'مقفولة على الجهاز ده.'}</div><div class="row"><button class="b" data-act="syncnow">🔄 زامن دلوقتي</button><button class="b" data-act="logout">تسجيل خروج من الجهاز</button><button class="b bad" data-act="wipe">مسح كل البيانات</button></div></div>`;
  return h}

function modal(html){document.getElementById('modal').innerHTML=`<div class="ov" data-close="1"><div class="md">${html}</div></div>`}
function closeM(){document.getElementById('modal').innerHTML=''}
const v=id=>document.getElementById(id).value;
function statusOpts(s){return STATUSES.map(x=>`<option ${x===s?'selected':''}>${x}</option>`).join('')}
function leadForm(l){l=l||{status:'جديد'};
  modal(`<h2 style="margin-top:0">${l.id?'تعديل عميل':'عميل جديد'}</h2>
  <label>الاسم</label><input id="f_name" value="${esc(l.name)}"><label>رقم الموبايل</label><input id="f_phone" inputmode="tel" dir="ltr" style="text-align:right" value="${esc(l.phone)}">
  <label>المشروع / المنطقة المهتم بيها</label><input id="f_project" value="${esc(l.project)}"><label>الميزانية (جنيه)</label><input id="f_budget" inputmode="numeric" value="${esc(l.budget)}">
  <label>المصدر</label><input id="f_source" placeholder="فيسبوك / جروب / ترشيح / كولد كول" value="${esc(l.source)}">
  <label>الحالة</label><select id="f_status">${statusOpts(l.status)}</select>
  <label>معاد المتابعة الجاي</label><input id="f_next" type="date" value="${esc(l.next)}">
  <label>ملاحظات</label><textarea id="f_notes">${esc(l.notes)}</textarea>
  <div class="row" style="margin-top:12px"><button class="b gold" data-act="savelead" data-id="${l.id||''}">حفظ</button><button class="b" data-close="1">إلغاء</button>${l.id?`<button class="b bad" data-act="dellead" data-id="${l.id}" style="margin-inline-start:auto">حذف</button>`:''}</div>`)}
let callCtx={};
function callForm(id){const l=lead(id);callCtx={id,outcome:'رد',next:''};
  modal(`<h2 style="margin-top:0">مكالمة مع ${esc(l.name)}</h2><label>النتيجة</label><div class="chips" id="oc">${OUTCOMES.map(o=>`<button class="chip ${o[0]==='رد'?'on':''}" data-oc="${o[0]}">${o[1]}</button>`).join('')}</div>
  <label>ملاحظات المكالمة</label><textarea id="c_note"></textarea>
  <label>المتابعة الجاية</label><div class="chips" id="nx">${[['',' من غير'],[addDays(1),'بكرة'],[addDays(3),'بعد 3 أيام'],[addDays(7),'بعد أسبوع'],[addDays(14),'بعد أسبوعين']].map(x=>`<button class="chip" data-nx="${x[0]}">${x[1]}</button>`).join('')}</div>
  <input id="c_next" type="date" style="margin-top:8px">
  <label>غيّر الحالة (اختياري)</label><select id="c_status"><option value="">زي ما هي (${esc(l.status)})</option>${STATUSES.map(s=>`<option>${s}</option>`).join('')}</select>
  <div class="row" style="margin-top:12px"><button class="b gold" data-act="savecall">حفظ</button><button class="b" data-close="1">إلغاء</button></div>`)}
function visitForm(id){modal(`<h2 style="margin-top:0">معاينة جديدة · ${esc(lead(id).name)}</h2><label>التاريخ</label><input id="v_date" type="date" value="${addDays(1)}"><label>الساعة</label><input id="v_time" type="time"><label>المكان / الوحدة</label><input id="v_place"><label>ملاحظات</label><textarea id="v_note"></textarea><div class="row" style="margin-top:12px"><button class="b gold" data-act="savevisit" data-id="${id}">حفظ</button><button class="b" data-close="1">إلغاء</button></div>`)}
function dealForm(d){d=d||{pct:2,date:today(),stage:'جديد'};
  const cur=d.stage||(d.id?'تعاقد':'جديد');
  modal(`<h2 style="margin-top:0">${d.id?'تعديل صفقة':'صفقة جديدة'}</h2><label>العميل</label><select id="d_lead"><option value="">—</option>${S.leads.map(l=>`<option value="${l.id}" ${l.id===d.leadId?'selected':''}>${esc(l.name)}</option>`).join('')}</select>
  <label>المشروع</label><input id="d_project" value="${esc(d.project)}"><label>الوحدة</label><input id="d_unit" value="${esc(d.unit)}"><label>قيمة الوحدة</label><input id="d_value" inputmode="numeric" value="${esc(d.value)}"><label>نسبة العمولة %</label><input id="d_pct" inputmode="decimal" value="${esc(d.pct)}"><label>التاريخ</label><input id="d_date" type="date" value="${esc(d.date)}">
  <label>المرحلة</label><select id="d_stage">${DSTAGES.map(s=>`<option ${s===cur?'selected':''}>${s}</option>`).join('')}</select>
  <div class="row" style="margin-top:12px"><button class="b gold" data-act="savedeal" data-id="${d.id||''}">حفظ</button><button class="b" data-close="1">إلغاء</button></div>`)}
function projForm(p){p=p||{};modal(`<h2 style="margin-top:0">مشروع</h2><label>الاسم</label><input id="p_name" value="${esc(p.name)}"><label>المنطقة</label><input id="p_area" value="${esc(p.area)}"><label>السعر / بيبدأ من</label><input id="p_price" value="${esc(p.price)}"><label>ملاحظات (مساحات، سداد، مطور...)</label><textarea id="p_notes">${esc(p.notes)}</textarea><div class="row" style="margin-top:12px"><button class="b gold" data-act="saveproj" data-id="${p.id||''}">حفظ</button><button class="b" data-close="1">إلغاء</button></div>`)}

document.addEventListener('input',e=>{const id=e.target.id;
  if(id!=='q'&&id!=='egq')return;
  if(id==='q')ui.q=e.target.value;else{ui.egQ=e.target.value;ui.egLim=60}
  const p=e.target.selectionStart;render();const q=document.getElementById(id);if(q){q.focus();q.setSelectionRange(p,p)}});
document.addEventListener('change',e=>{const el=e.target;
  if(el&&el.dataset&&el.dataset.egst!==undefined&&el.dataset.egst!==''){egPatch(el.dataset.egst,{stage:el.value,sd:today()});render()}});
