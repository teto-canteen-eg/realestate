function ccCard(c){
  const ph=normPhone(c.phone);
  const n=S.ccalls.filter(x=>x.ccId===c.id).length;
  return `<div class="card"><div class="row sp"><div><div class="name">${esc(c.name||'بدون اسم')}</div><div class="mut" dir="ltr" style="text-align:right">${esc(ph)}</div></div>${ccTag(c.status)}</div>
  <div class="row" style="margin-top:4px;font-size:13px">${c.next?'⏰ '+dlabel(c.next):'<span class="mut">مفيش متابعة محددة</span>'}<span class="mut">· ${n} مكالمة${c.last?' · آخر تواصل '+c.last:''}</span></div>
  ${c.notes?`<div class="note">${esc(c.notes)}</div>`:''}
  <div class="row" style="margin-top:10px">
  ${ph?`<a class="b ok sm" href="tel:${ph}">📞 اتصل</a><a class="b sm" target="_blank" rel="noopener" href="${waLink(ph)}">واتساب</a>`:''}
  <button class="b gold sm" data-act="cccall" data-id="${c.id}">سجّل مكالمة</button>
  <button class="b sm" data-act="ccedit" data-id="${c.id}">تعديل</button>
  <button class="b sm" data-act="cctolead" data-id="${c.id}">حوّله لعميل</button></div></div>`}
function ccDays(n){const out=[];for(let i=n-1;i>=0;i--){const d=new Date();d.setDate(d.getDate()-i);const k=ymd(d);out.push([k,S.ccalls.filter(c=>ymd(new Date(c.ts))===k).length])}return out}
function ccReport(){
  const t=today(),days=ccDays(7),max=Math.max(1,...days.map(x=>x[1]));
  const week=days.reduce((a,x)=>a+x[1],0);
  const mon=S.ccalls.filter(c=>ymd(new Date(c.ts)).slice(0,7)===t.slice(0,7)).length;
  const wd=['الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'];
  let h=`<h2>📊 تقرير الكولد كول</h2><div class="card"><div class="grid"><div class="stat"><b>${week}</b><span>آخر 7 أيام</span></div><div class="stat"><b>${mon}</b><span>الشهر ده</span></div><div class="stat"><b>${S.ccalls.length}</b><span>الإجمالي</span></div><div class="stat"><b>${S.cc.filter(c=>c.status==='مهتم').length}</b><span>مهتمين</span></div></div><div style="margin-top:12px">`;
  h+=days.slice().reverse().map(([k,n])=>{const d=new Date(k+'T00:00:00');return `<div style="margin:7px 0"><div class="row sp"><span style="font-size:13px">${wd[d.getDay()]} ${k.slice(8)}/${k.slice(5,7)}</span><b style="font-size:13px">${n}</b></div><div class="bar"><i style="width:${n/max*100}%"></i></div></div>`}).join('');
  h+=`</div><div class="note" style="margin-top:8px">العدد ده عدد المكالمات اللي سجلتها كل يوم.</div></div>`;
  return h}
function vCC(){
  const t=today();
  const tc=S.ccalls.filter(c=>ymd(new Date(c.ts))===t);
  const ans=tc.filter(c=>['رد','مهتم','مش مهتم'].includes(c.outcome)).length;
  const due=S.cc.filter(c=>c.next&&c.next<=t&&c.status!=='مش مهتم'&&c.status!=='رقم غلط');
  const cnt=s=>S.cc.filter(c=>c.status===s).length;
  let ls=S.cc.filter(c=>ui.ccSt==='الكل'||c.status===ui.ccSt);
  ls=[...ls].sort((a,b)=>(a.next||'9999').localeCompare(b.next||'9999'));
  let h=`<div class="grid"><div class="stat"><b>${tc.length}</b><span>مكالمات النهارده</span></div><div class="stat"><b>${ans}</b><span>اتردّ عليها</span></div><div class="stat"><b>${S.cc.length}</b><span>أرقام كولد كول</span></div><div class="stat"><b>${cnt('مهتم')}</b><span>مهتمين</span></div></div>`;
  h+=`<div class="row" style="margin:12px 0"><button class="b gold" data-act="ccnew">+ رقم جديد</button><button class="b" data-act="ccbulk">📋 لصق أرقام كتير</button></div>`;
  if(due.length)h+=`<div class="card" style="border-color:var(--gold)"><b>⏰ ${due.length} مستني مكالمة متابعة</b><div class="mut" style="font-size:13px;margin-top:4px">ميعاد متابعتها النهارده أو عدّى، شوفهم في القايمة تحت.</div></div>`;
  h+=`<div class="chips" style="margin:12px 0"><button class="chip ${ui.ccSt==='الكل'?'on':''}" data-cs="الكل">الكل ${S.cc.length}</button>${CC_STATUSES.map(s=>`<button class="chip ${ui.ccSt===s?'on':''}" data-cs="${s}">${s} ${cnt(s)}</button>`).join('')}</div>`;
  h+=ls.length?ls.map(ccCard).join(''):'<div class="empty">مفيش أرقام كولد كول هنا.<br>ضيف رقم جديد أو الصق قايمة أرقام.</div>';
  h+=ccReport();
  return h}
function ccForm(c){c=c||{status:'جديد'};
  modal(`<h2 style="margin-top:0">${c.id?'تعديل رقم كولد كول':'رقم كولد كول جديد'}</h2>
  <label>الاسم (لو معروف)</label><input id="cc_name" value="${esc(c.name)}">
  <label>رقم الموبايل</label><input id="cc_phone" inputmode="tel" dir="ltr" style="text-align:right" value="${esc(c.phone)}">
  <label>الحالة</label><select id="cc_status">${CC_STATUSES.map(s=>`<option ${s===c.status?'selected':''}>${s}</option>`).join('')}</select>
  <label>معاد المتابعة الجاي</label><input id="cc_next" type="date" value="${esc(c.next)}">
  <label>ملاحظات</label><textarea id="cc_notes">${esc(c.notes)}</textarea>
  <div class="row" style="margin-top:12px"><button class="b gold" data-act="savecc" data-id="${c.id||''}">حفظ</button><button class="b" data-close="1">إلغاء</button>${c.id?`<button class="b bad" data-act="ccdel" data-id="${c.id}" style="margin-inline-start:auto">حذف</button>`:''}</div>`)}
function ccCallForm(id){const c=ccOf(id);if(!c)return;callCtx={id,outcome:'رد',next:''};
  modal(`<h2 style="margin-top:0">مكالمة كولد كول · ${esc(c.name||c.phone)}</h2><label>النتيجة</label><div class="chips" id="oc">${OUTCOMES.map(o=>`<button class="chip ${o[0]==='رد'?'on':''}" data-oc="${o[0]}">${o[1]}</button>`).join('')}</div>
  <label>ملاحظات المكالمة</label><textarea id="c_note"></textarea>
  <label>المتابعة الجاية</label><div class="chips" id="nx">${[['',' من غير'],[addDays(1),'بكرة'],[addDays(3),'بعد 3 أيام'],[addDays(7),'بعد أسبوع'],[addDays(14),'بعد أسبوعين']].map(x=>`<button class="chip" data-nx="${x[0]}">${x[1]}</button>`).join('')}</div>
  <input id="c_next" type="date" style="margin-top:8px">
  <label>غيّر الحالة (اختياري)</label><select id="c_status"><option value="">زي ما هي (${esc(c.status)})</option>${CC_STATUSES.map(s=>`<option>${s}</option>`).join('')}</select>
  <div class="row" style="margin-top:12px"><button class="b gold" data-act="savecccall">حفظ</button><button class="b" data-close="1">إلغاء</button></div>`)}
function visitCard(v){const l=lead(v.leadId);return `<div class="card"><div class="row sp"><div><div class="name">${esc(l?l.name:'(عميل محذوف)')}</div><div style="font-size:13px">${dlabel(v.date)} ${v.time?'· 🕒 '+esc(v.time):''}</div></div>${v.done?'<span class="tag good">تمت</span>':''}</div>${v.place?`<div class="mut" style="font-size:13px">📍 ${esc(v.place)}</div>`:''}${v.note?`<div class="note">${esc(v.note)}</div>`:''}
  <div class="row" style="margin-top:8px">${v.done?'':`<button class="b ok sm" data-act="visitdone" data-id="${v.id}">تمت</button>`}<button class="b sm bad" data-act="visitdel" data-id="${v.id}">حذف</button></div></div>`}
function vVisits(){
  const up=S.visits.filter(v=>!v.done).sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time));
  const dn=S.visits.filter(v=>v.done).sort((a,b)=>b.date.localeCompare(a.date));
  return `<div class="mut" style="margin-bottom:8px">لإضافة معاينة: من كارت العميل دوس "معاينة".</div><h2>جاية / مستنية</h2>${up.length?up.map(visitCard).join(''):'<div class="empty">مفيش</div>'}<h2>اللي تمت</h2>${dn.length?dn.map(visitCard).join(''):'<div class="empty">مفيش</div>'}`}
