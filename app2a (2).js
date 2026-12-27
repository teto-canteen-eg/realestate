function vReports(){
  const t=today();
  const [pf,pr,plabel]=rpRange();
  const [vf,vr]=prevRange(pf,pr);
  const cur=repSum(repsIn(pf,pr)),prev=repSum(repsIn(vf,vr));
  const cRate=cur.numbers?Math.round(cur.answered/cur.numbers*100):0;
  const pRate=prev.numbers?Math.round(prev.answered/prev.numbers*100):0;
  const cInt=cur.answered?Math.round(cur.interested/cur.answered*100):0;
  const pInt=prev.answered?Math.round(prev.interested/prev.answered*100):0;
  const newClients=leadsIn(pf,pr).length,prevClients=leadsIn(vf,vr).length;
  let h='<h2>📊 التقارير</h2>';
  // period filter
  h+=`<div class="chips">${RPERS.map(([k,l])=>`<button class="chip ${ui.rp===k?'on':''}" data-rp="${k}">${l}</button>`).join('')}</div>`;
  if(ui.rp==='custom')h+=`<div class="card" style="margin-top:8px"><div class="row"><div style="flex:1"><label style="margin-top:0">من</label><input id="rf" type="date" value="${esc(ui.rf||addDays(-29))}"></div><div style="flex:1"><label style="margin-top:0">لـ</label><input id="rt" type="date" value="${esc(ui.rt||t)}"></div></div><div class="row" style="margin-top:8px"><button class="b gold sm" data-act="rapply">تطبيق</button></div></div>`;
  h+=`<div class="mut" style="font-size:12px;margin:10px 0 6px">${plabel}${ui.rp!=='today'?' · المقارنة بالفترة اللي قبلها':''}</div>`;
  // KPI row
  h+=`<div class="grid">${kpi('أرقام كتبتها',nf(cur.numbers),dlt(cur.numbers,prev.numbers))}${kpi('رد',nf(cur.answered),dlt(cur.answered,prev.answered))}${kpi('مردش',nf(cur.noAnswer),dlt(cur.noAnswer,prev.noAnswer))}${kpi('مهتم',nf(cur.interested),dlt(cur.interested,prev.interested))}${kpi('نسبة الرد',cRate+'%',dlt(cRate,pRate,1),'من الأرقام')}${kpi('نسبة المهتمين',cInt+'%',dlt(cInt,pInt,1),'من اللي رد')}</div>`;
  // manual entry (kept as is)
  const td=repOf(t);
  h+=`<div class="card" style="margin-top:10px"><div class="row sp"><b>تسجيل النهارده</b><span class="mut" style="font-size:12px">${wdOf(t)} ${t.slice(8)}/${t.slice(5,7)}</span></div>`;
  if(td){h+=`<div class="grid" style="margin-top:8px">${REPF.map(f=>`<div class="stat"><b>${nf(td[f[0]])}</b><span>${f[1]}</span></div>`).join('')}</div><div class="row" style="margin-top:10px"><button class="b gold sm" data-act="repedit" data-id="${td.id}">✏️ تعديل أرقام النهارده</button><button class="b sm" data-act="repnew">🗓 يوم تاني</button></div>`}
  else{h+=`<div class="mut" style="font-size:13px;margin-top:6px">لسه مسجلتش أرقام النهارده.</div><div class="row" style="margin-top:8px"><button class="b gold" data-act="repnew">✍️ سجّل أرقام النهارده</button></div>`}
  h+='</div>';
  // chart
  const chartDays=(ui.rp==='today')?daysIn(addDays(-6),t):daysIn(pf,pr,31);
  h+=`<h2>أرقام كتبتها مقابل الرد</h2><div class="card">${repChart(chartDays)}${ui.rp==='today'?'<div class="note" style="font-size:12px">الرسم بيوضح آخر 7 أيام.</div>':''}</div>`;
  // funnel
  h+=`<h2>المسار: من الرقم للعميل</h2><div class="card">${repFunnel([['أرقام كتبتها',cur.numbers],['رد',cur.answered],['مهتم',cur.interested],['عملاء جداد',newClients]])}<div class="mut" style="font-size:12px;margin-top:6px">العملاء الجداد = اللي ضفتهم بنفسك في الفترة (${nf(prevClients)} في الفترة اللي قبلها).</div></div>`;
  // totals table
  const wf=addDays(-6),mf=t.slice(0,7)+'-01';
  const sT=repSum(repsIn(t,t)),sW=repSum(repsIn(wf,t)),sM=repSum(repsIn(mf,t)),sA=repSum(S.reps);
  const row=(lbl,sm)=>`<tr><td>${lbl}</td>${REPF.map(f=>`<td>${nf(sm[f[0]])}</td>`).join('')}</tr>`;
  h+=vAnalytics();
  h+=`<h2>الإجماليات</h2><div class="card"><table class="tbl"><thead><tr><th>الفترة</th>${REPF.map(f=>`<th>${f[1]}</th>`).join('')}</tr></thead><tbody>${row('النهارده',sT)}${row('آخر 7 أيام',sW)}${row('الشهر',sM)}<tr class="sum"><td>الإجمالي</td>${REPF.map(f=>`<td>${nf(sA[f[0]])}</td>`).join('')}</tr></tbody></table><div class="note" style="margin-top:8px">الأرقام دي اللي بتكتبها بإيدك، مش محسوبة من التبويبات التانية.</div></div>`;
  // day by day
  const days=[...S.reps].sort((a,b)=>b.date.localeCompare(a.date));
  const mx=Math.max(1,...days.map(d=>Number(d.numbers||0)));
  h+='<h2>اليوم بيوم</h2>';
  h+=days.length?`<div class="card">${days.slice(0,31).map(d=>`<div class="rday"><div class="row sp"><b style="font-size:13px">${wdOf(d.date)} ${d.date.slice(8)}/${d.date.slice(5,7)}</b><span class="row" style="gap:4px"><button class="b sm" data-act="repedit" data-id="${d.id}">✏️</button><button class="b sm bad" data-act="repdel" data-id="${d.id}">🗑</button></span></div><div class="mut" style="font-size:12px;margin:2px 0">${nf(d.numbers)} رقم · ${nf(d.answered)} رد · ${nf(d.noAnswer)} مردش · ${nf(d.interested)} مهتم</div><div class="bar"><i style="width:${Number(d.numbers||0)/mx*100}%"></i></div></div>`).join('')}</div>`:'<div class="empty">لسه مفيش أيام متسجلة</div>';
  // clients
  const added=leadsIn(t,t);
  h+=`<h2>👥 ضفت عملاء بإيدك</h2><div class="card"><div class="mut" style="font-size:13px">أي عميل بتضيفه من هنا ينزل في تبويب العملاء بالاسم والرقم.</div>
  <div class="row" style="margin-top:8px"><button class="b gold" data-act="quickadd">+ عميل جديد</button><button class="b" data-act="bulk">📋 لصق أرقام كتير</button></div>
  ${added.length?`<div style="margin-top:10px"><div class="mut" style="font-size:12px">ضفت النهارده ${added.length} عميل</div>${added.map(l=>`<div class="row sp" style="border-top:1px solid var(--line);padding:7px 0"><span>${esc(l.name||'بدون اسم')}</span><span class="mut" dir="ltr" style="font-size:13px">${esc(normPhone(l.phone))}</span></div>`).join('')}</div>`:`<div class="mut" style="font-size:12px;margin-top:8px">مفيش عملاء اتضافوا النهارده.</div>`}</div>`;
  return h}
function srcStats(){const m=new Map();S.leads.forEach(l=>{const k=(l.source||'').trim()||'من غير مصدر';m.set(k,(m.get(k)||0)+1)});return [...m.entries()].sort((a,b)=>b[1]-a[1])}
function monthKeys(n){const out=[],d=new Date();d.setDate(1);for(let i=n-1;i>=0;i--){const x=new Date(d.getFullYear(),d.getMonth()-i,1);out.push(x.getFullYear()+'-'+pad(x.getMonth()+1))}return out}
function vAnalytics(){
  const src=srcStats(),maxS=Math.max(1,...src.map(x=>x[1]));
  const sold=S.leads.filter(l=>l.status==='تم البيع').length;
  const conv=S.leads.length?Math.round(sold/S.leads.length*100):0;
  const months=monthKeys(6);
  const callsM=months.map(k=>S.calls.filter(c=>ymd(new Date(c.ts)).slice(0,7)===k).length);
  const visM=months.map(k=>S.visits.filter(v=>(v.date||'').slice(0,7)===k).length);
  const mx=Math.max(1,...callsM,...visM);
  const mlab=k=>new Date(k+'-01T00:00:00').toLocaleDateString('ar-EG',{month:'long',year:'numeric'});
  let h=`<h2>تحليلات الشغل</h2><div class="card"><b>مصدر العملاء</b><div style="margin-top:8px">${src.length?src.slice(0,8).map(([k,n])=>`<div style="margin:6px 0"><div class="row sp"><span style="font-size:13px">${esc(k)}</span><b style="font-size:13px">${n}</b></div><div class="bar"><i style="width:${n/maxS*100}%"></i></div></div>`).join(''):'<div class="mut" style="font-size:13px">مفيش مصادر مسجلة</div>'}</div></div>`;
  h+=`<div class="card"><div class="row sp"><b>نسبة التحويل</b><b class="good" style="font-size:20px">${conv}%</b></div><div class="mut" style="font-size:13px;margin-top:4px">${sold} عميل تم البيع من ${S.leads.length} عميل.</div><div class="bar" style="margin-top:8px"><i style="width:${conv}%"></i></div></div>`;
  h+=`<div class="card"><b>مكالماتك وزياراتك في الشهر</b><div style="margin-top:10px">${months.map((k,i)=>`<div style="margin:8px 0"><div class="row sp"><span style="font-size:12px">${mlab(k)}</span><span class="mut" style="font-size:12px">📞 ${callsM[i]} · 📍 ${visM[i]}</span></div><div class="bar" style="margin-top:3px"><i style="width:${callsM[i]/mx*100}%"></i></div><div class="bar" style="margin-top:3px"><i style="width:${visM[i]/mx*100}%;background:var(--blue)"></i></div></div>`).join('')}</div><div class="legend"><span><b style="background:var(--gold)"></b>مكالمات</span><span><b style="background:var(--blue)"></b>زيارات</span></div></div>`;
  return h}
function repForm(r){r=r||{date:today()};
  modal(`<h2 style="margin-top:0">${r.id?'تعديل يوم':'تسجيل يوم'}</h2>
  <label>التاريخ</label><input id="r_date" type="date" value="${esc(r.date)}">
  <label>عدد الأرقام اللي كتبتها</label><input id="r_numbers" inputmode="numeric" value="${esc(r.numbers)}">
  <label>اللي رد</label><input id="r_answered" inputmode="numeric" value="${esc(r.answered)}">
  <label>اللي مردش</label><input id="r_noAnswer" inputmode="numeric" value="${esc(r.noAnswer)}">
  <label>اللي مهتم</label><input id="r_interested" inputmode="numeric" value="${esc(r.interested)}">
  <div class="row" style="margin-top:12px"><button class="b gold" data-act="saverep" data-id="${r.id||''}">حفظ</button><button class="b" data-close="1">إلغاء</button>${r.id?`<button class="b bad" data-act="repdel" data-id="${r.id}" style="margin-inline-start:auto">حذف</button>`:''}</div>`)}
function leadCard(l,extra){
  const ph=normPhone(l.phone);
  return `<div class="card"><div class="row sp"><div><div class="name">${esc(l.name||'بدون اسم')}</div><div class="mut" dir="ltr" style="text-align:right">${esc(ph)}</div></div><span class="tag">${esc(l.status)}</span></div>
  <div class="row mut" style="margin-top:6px;font-size:13px">${l.project?'🏗 '+esc(l.project):''} ${l.budget?'· 💵 '+nf(l.budget):''} ${l.source?'· '+esc(l.source):''}</div>
  <div class="row" style="margin-top:4px;font-size:13px">${l.next?'⏰ '+dlabel(l.next):'<span class="mut">مفيش متابعة محددة</span>'} ${l.last?'<span class="mut">· آخر تواصل '+l.last+'</span>':''}</div>
  ${(()=>{const ot=openTasks(l.id);return ot.length?`<div class="mut" style="font-size:12px">✅ ${ot.length} مهمة مفتوحة · أقربها ${dlabel(ot[0].due)}</div>`:''})()}
  ${l.notes?`<div class="note">${esc(l.notes)}</div>`:''}${extra||''}
  <div class="row" style="margin-top:10px">
  ${ph?`<a class="b ok sm" href="tel:${ph}">📞 اتصل</a><a class="b sm" target="_blank" rel="noopener" href="${waLink(ph)}">واتساب</a>`:''}
  <button class="b gold sm" data-act="calllog" data-id="${l.id}">سجّل مكالمة</button>
  <button class="b sm" data-act="tasknew" data-id="${l.id}">✅ مهمة</button>
  <button class="b sm" data-act="visitnew" data-id="${l.id}">معاينة</button>
  <button class="b sm" data-act="editlead" data-id="${l.id}">تعديل</button></div></div>`}
const openTasks=leadId=>S.tasks.filter(t=>!t.done&&(!leadId||t.leadId===leadId)).sort((a,b)=>(a.due||'').localeCompare(b.due||''));
function taskRow(t){
  const l=t.leadId?lead(t.leadId):null;
  const late=t.due&&t.due<today();
  return `<div class="task"><button class="chk" data-act="taskdone" data-id="${t.id}" title="تم">✓</button>
  <div class="tt"><div>${esc(t.title||'مهمة')}</div>
  <div class="mut" style="font-size:12px">${l?'👤 '+esc(l.name||l.phone)+' · ':''}${late?'<span class="late">متأخرة · '+t.due+'</span>':(t.due===today()?'<span class="today">النهارده</span>':'<span>'+t.due+'</span>')}${t.time?' · 🕒 '+esc(t.time):''}</div>
  ${t.note?`<div class="note">${esc(t.note)}</div>`:''}</div>
  <div class="row" style="gap:4px;flex:0 0 auto"><button class="b sm" data-act="tasksnooze" data-id="${t.id}">بكرة</button><button class="b sm bad" data-act="taskdel" data-id="${t.id}">🗑</button></div></div>`}
function taskForm(t,leadId){
  t=t||{due:today(),leadId:leadId||''};
  modal(`<h2 style="margin-top:0">${t.id?'تعديل مهمة':'مهمة جديدة'}</h2>
  <label>المهمة</label><input id="t_title" placeholder="اتصل بيه / ابعت العرض / متابعة حجز" value="${esc(t.title)}">
  <label>العميل (اختياري)</label><select id="t_lead"><option value="">— من غير عميل</option>${S.leads.map(l=>`<option value="${l.id}" ${l.id===t.leadId?'selected':''}>${esc(l.name||l.phone)}</option>`).join('')}</select>
  <label>الميعاد</label><input id="t_due" type="date" value="${esc(t.due)}">
  <label>الساعة (اختياري)</label><input id="t_time" type="time" value="${esc(t.time)}">
  <label>ملاحظات</label><textarea id="t_note">${esc(t.note)}</textarea>
  <div class="row" style="margin-top:12px"><button class="b gold" data-act="savetask" data-id="${t.id||''}">حفظ</button><button class="b" data-close="1">إلغاء</button>${t.id?`<button class="b bad" data-act="taskdel" data-id="${t.id}" style="margin-inline-start:auto">حذف</button>`:''}</div>`)}
function vToday(){
  const t=today();
  const due=S.leads.filter(l=>l.next&&l.next<=t&&!['تم البيع','مش مهتم'].includes(l.status)).sort((a,b)=>a.next.localeCompare(b.next));
  const vis=S.visits.filter(v=>!v.done&&v.date>=t).sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time)).slice(0,5);
  const lateV=S.visits.filter(v=>!v.done&&v.date<t);
  const callsToday=S.calls.filter(c=>ymd(new Date(c.ts))===t);
  const ccToday=S.ccalls.filter(c=>ymd(new Date(c.ts))===t).length;
  const ccDue=S.cc.filter(c=>c.next&&c.next<=t&&c.status!=='مش مهتم'&&c.status!=='رقم غلط');
  const newL=S.leads.filter(l=>l.status==='جديد').length;
  const tdTasks=openTasks().filter(x=>!x.due||x.due<=t);
  let h=`<div class="grid"><div class="stat"><b>${due.length}</b><span>متابعات مطلوبة</span></div><div class="stat"><b>${tdTasks.length}</b><span>مهام النهارده</span></div><div class="stat"><b>${callsToday.length}</b><span>مكالمات العملاء</span></div><div class="stat"><b>${ccToday}</b><span>كولد كول النهارده</span></div><div class="stat"><b>${newL}</b><span>عملاء جدد</span></div><div class="stat"><b>${S.leads.length}</b><span>كل العملاء</span></div></div>`;
  h+=`<div class="card"><div class="row sp" style="margin-bottom:6px"><b>✅ مهام النهارده</b><button class="b sm gold" data-act="tasknew">+ مهمة</button></div>${tdTasks.length?tdTasks.map(taskRow).join(''):'<div class="mut" style="font-size:13px">مفيش مهام مستنية النهارده.</div>'}</div>`;
  if(ccDue.length)h+=`<div class="card" style="border-color:var(--gold)"><div class="row sp"><b>❄️ ${ccDue.length} متابعة كولد كول مستنية</b><button class="b sm" data-tab="cc">افتح</button></div></div>`;
  const egDueN=egList().filter(l=>l.next&&l.next<=t).length;
  if(egDueN)h+=`<div class="card" style="border-color:var(--gold)"><div class="row sp"><b>🗂 ${egDueN} ليد مستني متابعة</b><button class="b sm" data-tab="eg">افتح</button></div></div>`;
  if(!repOf(t))h+=`<div class="card"><div class="row sp"><b>📊 مسجلتش أرقام النهارده</b><button class="b sm gold" data-tab="reports">سجّل</button></div></div>`;
  h+='<h2>📞 متابعات النهارده والمتأخرة</h2>';
  h+=due.length?due.map(l=>leadCard(l)).join(''):'<div class="empty">مفيش متابعات مطلوبة 👌<br>ضيف عملاء أو حدد معاد متابعة.</div>';
  h+='<h2>📍 المعاينات الجاية</h2>';
  h+=(lateV.length?`<div class="card late">فيه ${lateV.length} معاينة عدّت ومتعلمة مش تمت، راجعها في تبويب المعاينات.</div>`:'');
  h+=vis.length?vis.map(visitCard).join(''):'<div class="empty">مفيش معاينات جاية</div>';
  return h}
function vLeads(){
  const q=ui.q.trim().toLowerCase();
  let ls=S.leads.filter(l=>(ui.st==='الكل'||l.status===ui.st)&&(!q||[l.name,l.phone,l.project,l.notes,l.source].join(' ').toLowerCase().includes(q)));
  ls=ls.sort((a,b)=>(a.next||'9999').localeCompare(b.next||'9999'));
  const cnt=s=>S.leads.filter(l=>l.status===s).length;
  return `<input id="q" placeholder="🔍 ابحث بالاسم أو الرقم أو المشروع" value="${esc(ui.q)}">
  <div class="chips" style="margin:10px 0"><button class="chip ${ui.st==='الكل'?'on':''}" data-st="الكل">الكل ${S.leads.length}</button>${STATUSES.map(s=>`<button class="chip ${ui.st===s?'on':''}" data-st="${s}">${s} ${cnt(s)}</button>`).join('')}</div>
  <div class="row" style="margin-bottom:10px"><button class="b gold" data-act="quickadd">+ عميل جديد</button><button class="b" data-act="bulk">📋 لصق أرقام كتير</button></div>
  ${ls.length?ls.map(l=>leadCard(l)).join(''):'<div class="empty">مفيش عملاء هنا</div>'}`}
function vCalls(){
  const cs=[...S.calls].sort((a,b)=>b.ts-a.ts).filter(c=>ui.callFilter==='الكل'||c.outcome===ui.callFilter);
  const t=today(),tc=S.calls.filter(c=>ymd(new Date(c.ts))===t);
  const ans=tc.filter(c=>['رد','مهتم','مش مهتم'].includes(c.outcome)).length;
  let h=`<div class="grid"><div class="stat"><b>${tc.length}</b><span>مكالمات النهارده</span></div><div class="stat"><b>${ans}</b><span>اتردّ عليها</span></div><div class="stat"><b>${S.calls.length}</b><span>كل المكالمات</span></div><div class="stat"><b>${S.calls.filter(c=>c.outcome==='مهتم').length}</b><span>مهتمين</span></div></div>`;
  h+=`<div class="chips" style="margin:12px 0"><button class="chip ${ui.callFilter==='الكل'?'on':''}" data-cf="الكل">الكل</button>${OUTCOMES.map(o=>`<button class="chip ${ui.callFilter===o[0]?'on':''}" data-cf="${o[0]}">${o[1]}</button>`).join('')}</div>`;
  h+=cs.length?cs.slice(0,200).map(c=>{const l=lead(c.leadId);return `<div class="card"><div class="row sp"><div class="name">${esc(l?l.name:'(محذوف)')}</div><span class="tag">${esc(c.outcome)}</span></div><div class="mut" style="font-size:12px">${fmtTs(c.ts)}</div>${c.note?`<div class="note">${esc(c.note)}</div>`:''}</div>`}).join(''):'<div class="empty">لسه مفيش مكالمات متسجلة. من كارت العميل دوس "سجّل مكالمة".</div>';
  return h}
const ccOf=id=>S.cc.find(c=>c.id===id);
function ccTag(s){const cls=s==='مهتم'?'good':(s==='مش مهتم'||s==='رقم غلط')?'late':'';return `<span class="tag ${cls}">${esc(s)}</span>`}
