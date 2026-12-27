document.addEventListener('click',e=>{
  const t=e.target.closest('[data-tab],[data-st],[data-cf],[data-cs],[data-oc],[data-nx],[data-dv],[data-rp],[data-us],[data-egst2],[data-act],[data-close]');if(!t)return;
  if(t.dataset.egst2!==undefined){ui.egSt=t.dataset.egst2;ui.egLim=60;render();return}
  if(t.dataset.tab){ui.tab=t.dataset.tab;render();window.scrollTo(0,0);return}
  if(t.dataset.st){ui.st=t.dataset.st;render();return}
  if(t.dataset.cf){ui.callFilter=t.dataset.cf;render();return}
  if(t.dataset.cs){ui.ccSt=t.dataset.cs;render();return}
  if(t.dataset.dv){ui.dv=t.dataset.dv;render();return}
  if(t.dataset.rp){ui.rp=t.dataset.rp;render();return}
  if(t.dataset.us){ui.unSt=t.dataset.us;render();return}
  if(t.dataset.oc){callCtx.outcome=t.dataset.oc;document.querySelectorAll('#oc .chip').forEach(c=>c.classList.toggle('on',c===t));return}
  if(t.dataset.nx!==undefined&&t.closest('#nx')){callCtx.next=t.dataset.nx;document.getElementById('c_next').value=t.dataset.nx;document.querySelectorAll('#nx .chip').forEach(c=>c.classList.toggle('on',c===t));return}
  if(t.dataset.close&&!t.dataset.act){if(t.classList.contains('ov')&&e.target!==t)return;closeM();return}
  const id=t.dataset.id,a=t.dataset.act;
  switch(a){
  case'quickadd':leadForm();break;
  case'rapply':{ui.rf=v('rf');ui.rt=v('rt');render();break}
  case'repnew':repForm();break;
  case'repedit':repForm(S.reps.find(r=>r.id===id));break;
  case'saverep':{const date=v('r_date');if(!date){alert('اختار التاريخ');return}
    const o={date,numbers:v('r_numbers').replace(/\D/g,''),answered:v('r_answered').replace(/\D/g,''),noAnswer:v('r_noAnswer').replace(/\D/g,''),interested:v('r_interested').replace(/\D/g,'')};
    const ex=id?S.reps.find(r=>r.id===id):S.reps.find(r=>r.date===date);
    if(!ex&&S.reps.some(r=>r.date===date)){alert('اليوم ده متسجل قبل كده، عدّله من القايمة.');return}
    if(ex)Object.assign(ex,o);else S.reps.push(Object.assign({id:uid()},o));
    save();closeM();render();break}
  case'repdel':if(confirm('تحذف تسجيل اليوم ده؟')){S.reps=S.reps.filter(r=>r.id!==id);save();closeM();render()}break;
  case'editlead':leadForm(lead(id));break;
  case'savelead':{const o={name:v('f_name').trim(),phone:normPhone(v('f_phone')),project:v('f_project').trim(),budget:v('f_budget').replace(/\D/g,''),source:v('f_source').trim(),status:v('f_status'),next:v('f_next'),notes:v('f_notes')};
    if(!o.name&&!o.phone){alert('اكتب اسم أو رقم');return}
    if(id)Object.assign(lead(id),o);else S.leads.unshift(Object.assign({id:uid(),created:today(),last:''},o));save();closeM();render();break}
  case'dellead':if(confirm('تحذف العميل وكل مكالماته؟')){S.leads=S.leads.filter(l=>l.id!==id);S.calls=S.calls.filter(c=>c.leadId!==id);S.visits=S.visits.filter(x=>x.leadId!==id);save();closeM();render()}break;
  case'calllog':callForm(id);break;
  case'savecall':{const l=lead(callCtx.id);const nx=v('c_next');S.calls.push({id:uid(),leadId:l.id,ts:Date.now(),outcome:callCtx.outcome,note:v('c_note')});l.last=today();l.next=nx;
    const st=v('c_status');if(st)l.status=st;else if(l.status==='جديد')l.status=callCtx.outcome==='مهتم'?'مهتم':'اتصلت';
    if(callCtx.outcome==='مش مهتم'&&!st)l.status='مش مهتم';
    save();closeM();render();break}
  case'egnew':egForm();break;
  case'egedit':egForm(egOf(id));break;
  case'saveeg':{const o={name:v('g_name').trim(),phone:normPhone(v('g_phone')),project:v('g_project').trim(),channel:v('g_channel').trim(),stage:v('g_stage'),next:v('g_next'),comment:v('g_comment'),notes:v('g_notes')};
    if(!o.name&&!o.phone){alert('اكتب اسم أو رقم');return}
    if(/^eg\d+$/.test(String(id))){const cur=egOf(id);if(cur&&cur.stage!==o.stage)o.sd=today();egPatch(id,o)}
    else{const e=(S.egAdd||[]).find(x=>x.id===id);if(e)Object.assign(e,o);else S.egAdd.push(Object.assign({id:'x'+uid()},o));save()}
    closeM();render();break}
  case'egdel':if(confirm('تحذف الليد ده من القايمة؟')){if(/^eg\d+$/.test(String(id)))egPatch(id,{del:1});else{S.egAdd=(S.egAdd||[]).filter(x=>x.id!==id);save()}render()}break;
  case'egmore':ui.egLim=(ui.egLim||60)+60;render();break;
  case'egsort':ui.egSort=ui.egSort==='last'?'name':'last';render();break;
  case'egimport':{const n=EG_SEED.length;const dels=(S.eg||[]).filter(x=>x.del).length;if(!confirm('استيراد ليدز إنجاز من الملف المرفق ('+n+' ليد) من غير ما يمسح أي حاجة؟'))break;
    (S.eg||[]).forEach(x=>{if(x.del)delete x.del});save();render();
    alert('ملف إنجاز: '+n+' ليد.\nالموجود دلوقتي: '+egList().length+' ليد.\n'+(dels?'رجّعت '+dels+' ليد كان محذوف.':'مفيش ليدز محذوفة.'));break}
  case'ccnew':ccForm();break;
  case'ccedit':ccForm(ccOf(id));break;
  case'savecc':{const o={name:v('cc_name').trim(),phone:normPhone(v('cc_phone')),status:v('cc_status'),next:v('cc_next'),notes:v('cc_notes')};
    if(!o.name&&!o.phone){alert('اكتب اسم أو رقم');return}
    if(id)Object.assign(ccOf(id),o);else S.cc.unshift(Object.assign({id:uid(),created:today(),last:''},o));
    save();closeM();render();break}
  case'ccdel':if(confirm('تحذف الرقم ده وكل مكالماته؟')){S.cc=S.cc.filter(c=>c.id!==id);S.ccalls=S.ccalls.filter(c=>c.ccId!==id);save();closeM();render()}break;
  case'cccall':ccCallForm(id);break;
  case'savecccall':{const c=ccOf(callCtx.id);if(!c)return;
    S.ccalls.push({id:uid(),ccId:c.id,ts:Date.now(),outcome:callCtx.outcome,note:v('c_note')});
    c.last=today();c.next=v('c_next');
    const st=v('c_status');
    if(st)c.status=st;
    else if(callCtx.outcome==='مهتم')c.status='مهتم';
    else if(callCtx.outcome==='مش مهتم')c.status='مش مهتم';
    else if(callCtx.outcome==='رقم غلط')c.status='رقم غلط';
    else if(c.status==='جديد')c.status='اتصلت';
    save();closeM();render();break}
  case'ccbulk':modal(`<h2 style="margin-top:0">لصق أرقام كولد كول</h2><div class="mut" style="font-size:13px">كل سطر رقم، والاسم لو موجود. مثال:<br>أحمد محمد 01012345678<br>01122334455</div><label>الأرقام</label><textarea id="ccb_txt" style="min-height:180px"></textarea><div class="row" style="margin-top:12px"><button class="b gold" data-act="saveccbulk">إضافة</button><button class="b" data-close="1">إلغاء</button></div>`);break;
  case'saveccbulk':{let n=0,dup=0;const have=new Set(S.cc.map(c=>c.phone).concat(S.leads.map(l=>l.phone)));
    v('ccb_txt').split(/\n/).forEach(line=>{line=line.trim();if(!line)return;const m=line.replace(/[٠-٩]/g,c=>'٠١٢٣٤٥٦٧٨٩'.indexOf(c)).match(/(\+?\d[\d\s-]{7,})/);const ph=m?normPhone(m[1]):'';const name=line.replace(m?m[0]:'','').replace(/[,،:-]/g,' ').trim();if(!ph&&!name)return;if(ph&&have.has(ph)){dup++;return}have.add(ph);S.cc.push({id:uid(),created:today(),last:'',name,phone:ph,status:'جديد',next:'',notes:''});n++});
    save();closeM();render();alert('اتضاف '+n+' رقم'+(dup?' · '+dup+' رقم مكرر اتجاهل':''));break}
  case'cctolead':{const c=ccOf(id);if(!c)return;if(!confirm('تنقل '+(c.name||c.phone)+' للعملاء بكل مكالماته؟'))return;
    const lid=uid();
    S.leads.unshift({id:lid,created:today(),last:c.last||'',name:c.name,phone:c.phone,project:'',budget:'',source:'كولد كول',status:c.status==='مهتم'?'مهتم':'اتصلت',next:c.next||'',notes:c.notes});
    S.ccalls.filter(x=>x.ccId===c.id).forEach(x=>S.calls.push({id:uid(),leadId:lid,ts:x.ts,outcome:x.outcome,note:x.note}));
    S.ccalls=S.ccalls.filter(x=>x.ccId!==c.id);S.cc=S.cc.filter(x=>x.id!==c.id);
    save();render();break}
  case'unitnew':unitForm();break;
  case'unitedit':unitForm(S.units.find(u=>u.id===id));break;
  case'saveunit':{const o={project:v('u_project'),code:v('u_code').trim(),area:v('u_area'),price:v('u_price').replace(/[^\d.]/g,''),status:v('u_status'),dealId:v('u_deal'),notes:v('u_notes')};
    if(!o.code){alert('اكتب كود الوحدة');return}
    if(id)Object.assign(S.units.find(u=>u.id===id),o);else S.units.push(Object.assign({id:uid()},o));
    if(o.dealId){const d=S.deals.find(x=>x.id===o.dealId);if(d){d.unit=o.code;if(!d.project)d.project=o.project}}
    save();closeM();render();break}
  case'unitdel':if(confirm('تحذف الوحدة؟')){S.units=S.units.filter(u=>u.id!==id);save();closeM();render()}break;
  case'tasknew':taskForm(null,id);break;
  case'taskedit':taskForm(S.tasks.find(x=>x.id===id));break;
  case'savetask':{const o={title:v('t_title').trim(),leadId:v('t_lead'),due:v('t_due'),time:v('t_time'),note:v('t_note')};
    if(!o.title){alert('اكتب المهمة');return}if(!o.due)o.due=today();
    if(id)Object.assign(S.tasks.find(x=>x.id===id),o);else S.tasks.push(Object.assign({id:uid(),done:false,created:today()},o));
    save();closeM();render();break}
  case'taskdone':{const tk=S.tasks.find(x=>x.id===id);if(tk){tk.done=true;tk.doneAt=today();save();render()}break}
  case'tasksnooze':{const tk=S.tasks.find(x=>x.id===id);if(tk){const base=(tk.due&&tk.due>today())?tk.due:today();const dd=new Date(base+'T00:00:00');dd.setDate(dd.getDate()+1);tk.due=ymd(dd);save();render()}break}
  case'taskdel':if(confirm('تحذف المهمة؟')){S.tasks=S.tasks.filter(x=>x.id!==id);save();closeM();render()}break;
  case'dstage':{const d=S.deals.find(x=>x.id===id);if(!d)break;const i=DSTAGES.indexOf(dstage(d));const ni=i+Number(t.dataset.dir||1);if(ni<0||ni>=DSTAGES.length)break;d.stage=DSTAGES[ni];save();render();break}
  case'visitnew':visitForm(id);break;
  case'savevisit':{S.visits.push({id:uid(),leadId:id,date:v('v_date'),time:v('v_time'),place:v('v_place'),note:v('v_note'),done:false});const l=lead(id);if(['جديد','اتصلت','مهتم'].includes(l.status))l.status='معاينة';l.next=v('v_date');save();closeM();render();break}
  case'visitdone':S.visits.find(x=>x.id===id).done=true;save();render();break;
  case'visitdel':if(confirm('تحذف المعاينة؟')){S.visits=S.visits.filter(x=>x.id!==id);save();render()}break;
  case'dealnew':dealForm();break;
  case'dealedit':dealForm(S.deals.find(d=>d.id===id));break;
  case'savedeal':{const o={leadId:v('d_lead'),project:v('d_project'),unit:v('d_unit'),value:v('d_value').replace(/[^\d.]/g,''),pct:v('d_pct'),date:v('d_date'),stage:v('d_stage')};if(id)Object.assign(S.deals.find(d=>d.id===id),o);else S.deals.push(Object.assign({id:uid(),paid:false},o));if(o.leadId){const l=lead(o.leadId);if(l&&!['تم البيع'].includes(l.status)){l.status='تم البيع';l.next=''}}save();closeM();render();break}
  case'dealpaid':{const d=S.deals.find(d=>d.id===id);d.paid=!d.paid;save();render();break}
  case'dealdel':if(confirm('تحذف الصفقة؟')){S.deals=S.deals.filter(d=>d.id!==id);save();render()}break;
  case'projnew':projForm();break;
  case'projedit':projForm(S.projects.find(p=>p.id===id));break;
  case'saveproj':{const o={name:v('p_name'),area:v('p_area'),price:v('p_price'),notes:v('p_notes')};if(!o.name){alert('اكتب اسم المشروع');return}if(id)Object.assign(S.projects.find(p=>p.id===id),o);else S.projects.push(Object.assign({id:uid()},o));save();closeM();render();break}
  case'projdel':if(confirm('تحذف المشروع؟')){S.projects=S.projects.filter(p=>p.id!==id);save();render()}break;
  case'bulk':modal(`<h2 style="margin-top:0">لصق أرقام كتير</h2><div class="mut" style="font-size:13px">كل سطر عميل: الاسم والرقم (بأي ترتيب). مثال:<br>أحمد محمد 01012345678<br>01122334455</div><label>المصدر (اختياري)</label><input id="b_src"><label>الأرقام</label><textarea id="b_txt" style="min-height:180px"></textarea><div class="row" style="margin-top:12px"><button class="b gold" data-act="savebulk">إضافة</button><button class="b" data-close="1">إلغاء</button></div>`);break;
  case'savebulk':{const src=v('b_src');let n=0,dup=0;const have=new Set(S.leads.map(l=>l.phone));
    v('b_txt').split(/\n/).forEach(line=>{line=line.trim();if(!line)return;const m=line.replace(/[٠-٩]/g,c=>'٠١٢٣٤٥٦٧٨٩'.indexOf(c)).match(/(\+?\d[\d\s-]{7,})/);const ph=m?normPhone(m[1]):'';const name=line.replace(m?m[0]:'','').replace(/[,،:-]/g,' ').trim();if(!ph&&!name)return;if(ph&&have.has(ph)){dup++;return}have.add(ph);S.leads.push({id:uid(),created:today(),last:'',name,phone:ph,project:'',budget:'',source:src,status:'جديد',next:'',notes:''});n++});
    save();closeM();render();alert('اتضاف '+n+' عميل'+(dup?' · '+dup+' رقم مكرر اتجاهل':''));break}
  case'export':{const b=new Blob([JSON.stringify(S)],{type:'application/json'});const u=URL.createObjectURL(b);const x=document.createElement('a');x.href=u;x.download='re-crm-'+today()+'.json';document.body.appendChild(x);x.click();x.remove();break}
  case'import':modal(`<h2 style="margin-top:0">استرجاع نسخة</h2><input type="file" id="imp" accept=".json,application/json"><div class="mut" style="font-size:13px;margin-top:8px">هيستبدل كل البيانات الحالية.</div><div class="row" style="margin-top:12px"><button class="b" data-close="1">إلغاء</button></div>`);document.getElementById('imp').onchange=ev=>{const f=ev.target.files[0];if(!f)return;f.text().then(tx=>{try{const d=JSON.parse(tx);if(!d.leads)throw 0;if(confirm('استبدال البيانات الحالية؟')){COLS.forEach(c=>S[c]=d[c]||[]);save();closeM();render()}}catch(_){alert('الملف مش نسخة صحيحة')}})};break;
  case'csv':{const rows=[['الاسم','الرقم','المشروع','الميزانية','المصدر','الحالة','المتابعة','ملاحظات']].concat(S.leads.map(l=>[l.name,l.phone,l.project,l.budget,l.source,l.status,l.next,l.notes]));const csv='\ufeff'+rows.map(r=>r.map(c=>'"'+String(c==null?'':c).replace(/"/g,'""')+'"').join(',')).join('\n');const u=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));const x=document.createElement('a');x.href=u;x.download='clients-'+today()+'.csv';document.body.appendChild(x);x.click();x.remove();break}
  case'unlock':doUnlock(t.dataset.first==='1');break;
  case'nosync':localStorage.setItem(PKEY,'off');cryptoKey=null;hideLock();setSy('');break;
  case'syncnow':sync();break;
  case'lockreset':if(confirm('ده هيمسح البيانات المتشفرة القديمة من السحابة ويستبدلها بالموجود على الجهاز ده بكلمة سر جديدة. متأكد؟')){hideLock();window._reset=1;showLock('اكتب كلمة سر جديدة',true)}break;
  case'logout':(async()=>{if(!confirm('هيمسح البيانات من الجهاز ده (هتفضل محفوظة في السحابة). متأكد؟'))return;if(cryptoKey){await sync()}if(dirty&&!confirm('فيه تغييرات ماتزامنتش لسه. تمسح برضو؟'))return;localStorage.removeItem(KEY);localStorage.removeItem(PKEY);location.reload()})();break;
  case'wipe':if(confirm('تمسح كل البيانات نهائي؟')&&confirm('متأكد؟ مفيش رجوع')){COLS.forEach(c=>S[c]=[]);save();render()}break;
  }
});
boot();
