/* Мұғалім кабинеті: шолу, оқушылар, қолжетімділік, үй жұмысы, нәтижелер */
(function(){
'use strict';
const DS=window.DS,{$,$$,esc,ic}=DS,T='teacher';
const head=(t,p,right='')=>`<div class="ph row sp rv"><div><h1>${t}</h1>${p?`<p>${p}</p>`:''}</div>${right}</div>`;
const sb=()=>DS.sb;
let ST=[];
const loadStudents=async()=>{ST=await DS.run(sb().rpc('teacher_overview'));return ST};
const stud=id=>ST.find(s=>s.id===id);
const crs=a=>(a||[]).map(c=>`<span class="pill gray" style="padding:2px 9px;font-size:12px">${DS.CS[c]}</span>`).join(' ')||'<span class="mut xs">—</span>';
const active=s=>s.last_seen&&Date.now()-new Date(s.last_seen)<7*864e5;

/* ---------- шолу ---------- */
DS.route(/^\/t\/overview$/,async()=>{
 const[st,subs]=await Promise.all([loadStudents(),DS.run(sb().from('submissions').select('id,user_id,assignment_id,submitted_at,status').eq('status','submitted').order('submitted_at',{ascending:false}).limit(8))]);
 const as=await DS.run(sb().from('assignments').select('id,title'));const am=new Map(as.map(a=>[a.id,a.title]));
 const act=st.filter(active).length,sc=st.filter(s=>s.avg_pct!=null),avg=sc.length?Math.round(sc.reduce((a,s)=>a+Number(s.avg_pct),0)/sc.length):null;
 const idle=st.filter(s=>!active(s)).slice(0,6),top=[...sc].sort((a,b)=>b.avg_pct-a.avg_pct).slice(0,5);
 DS.view(`<div class="page">${head('Шолу','Оқушылардың бүгінгі жағдайы.',`<a class="btn" href="#/t/homework">${ic('plus')}Тапсырма беру</a>`)}
 <div class="stats">${[[st.length,'Оқушы'],[act,'Соңғы 7 күнде белсенді'],[avg==null?'—':avg,'Орташа нәтиже, %'],[subs.length,'Тексеруді күтуде']].map((s,i)=>`<div class="card stat rv" style="--i:${i}"><div class="v" ${typeof s[0]==='number'?`data-count="${s[0]}"`:''}>${s[0]}</div><div class="l">${s[1]}</div></div>`).join('')}</div>
 <div class="cols"><div class="card rv" style="--i:4"><div class="row sp" style="margin-bottom:6px"><h3 style="font-size:19px">Тексеруді күтетін жұмыстар</h3><a class="btn ghost sm" href="#/t/homework">Барлығы</a></div>
  ${subs.length?`<div class="list">${subs.map(x=>{const s=stud(x.user_id);return`<div class="li click" onclick="location.hash='#/t/hw/${x.assignment_id}'"><span class="av">${esc(DS.initials(s?s.full_name:'?'))}</span><div class="grow"><div class="b">${esc(s?s.full_name:'—')}</div><div class="xs mut">${esc(am.get(x.assignment_id)||'')}</div></div><span class="xs mut">${DS.rel(x.submitted_at)}</span></div>`}).join('')}</div>`:`<div class="empty" style="padding:30px">${ic('check')}<p>Барлық жұмыс тексерілген</p></div>`}</div>
 <div style="display:flex;flex-direction:column;gap:20px"><div class="card rv" style="--i:5"><h3 style="font-size:19px;margin-bottom:6px">Үздік нәтиже</h3>${top.length?`<div class="list">${top.map((s,i)=>`<div class="li click" onclick="location.hash='#/t/student/${s.id}'"><span class="num">${i+1}</span><div class="grow b">${esc(s.full_name)}</div><span class="pill">${s.avg_pct}%</span></div>`).join('')}</div>`:'<p class="mut sm">Әзірге тест нәтижесі жоқ</p>'}</div>
 <div class="card rv" style="--i:6"><h3 style="font-size:19px;margin-bottom:6px">Назар аудару керек</h3>${idle.length?`<div class="list">${idle.map(s=>`<div class="li click" onclick="location.hash='#/t/student/${s.id}'"><div class="grow"><div class="b">${esc(s.full_name)}</div><div class="xs mut">Соңғы кіру: ${DS.rel(s.last_seen)}</div></div></div>`).join('')}</div>`:'<p class="mut sm">Барлығы белсенді</p>'}</div></div></div></div>`);
},T);

/* ---------- оқушылар ---------- */
DS.route(/^\/t\/students$/,async()=>{
 await loadStudents();
 DS.view(`<div class="page">${head('Оқушылар',`Барлығы: ${ST.length}`)}<div class="card rv" style="--i:1"><div class="row" style="margin-bottom:16px"><input class="inp grow" id="fq" placeholder="Аты немесе логин бойынша іздеу" style="max-width:360px"><select class="sel" id="fg" style="width:auto"><option value="">Барлық сынып</option>${[5,6,7,8,9,10,11].map(g=>`<option>${g}</option>`).join('')}</select><select class="sel" id="fc" style="width:auto"><option value="">Барлық курс</option>${DS.CK.map(c=>`<option value="${c}">${DS.CS[c]}</option>`).join('')}<option value="none">Курсы жоқ</option></select><select class="sel" id="fs" style="width:auto"><option value="">Барлық көз</option><option value="daiyndal">Daiyndal</option><option value="self">DiStudy</option></select></div><div class="scroll-x" id="tb"></div></div></div>`);
 const paint=()=>{const q=$('#fq').value.trim().toLowerCase(),g=$('#fg').value,c=$('#fc').value,so=$('#fs').value;
  const r=ST.filter(s=>(!so||(so==='daiyndal'?s.source==='daiyndal':s.source!=='daiyndal'))&&(!q||s.full_name.toLowerCase().includes(q)||s.login.includes(q))&&(!g||String(s.grade)===g)&&(!c||(c==='none'?!s.courses.length:s.courses.includes(c))));
  $('#tb').innerHTML=r.length?`<table class="tbl"><thead><tr><th>Оқушы</th><th>Сынып</th><th>Курстар</th><th>Аяқталған</th><th>Орташа</th><th>Соңғы кіру</th></tr></thead><tbody>${r.map(s=>`<tr class="click" onclick="location.hash='#/t/student/${s.id}'"><td><div class="row" style="gap:12px;flex-wrap:nowrap"><span class="av">${esc(DS.initials(s.full_name))}</span><div><div class="b">${esc(s.full_name)}${s.source==='daiyndal'?' <span class="pill gray" style="padding:1px 8px;font-size:11px">Daiyndal</span>':''}</div><div class="xs mut">@${esc(s.login)}</div></div></div></td><td>${s.grade||'—'}</td><td>${crs(s.courses)}</td><td>${s.modules_done}</td><td>${s.avg_pct==null?'—':`<span class="pill ${s.avg_pct>=60?'':'warn'}">${s.avg_pct}%</span>`}</td><td class="mut sm">${DS.rel(s.last_seen)}${s.pending_hw>0?` <span class="pill warn" style="margin-left:6px">${s.pending_hw}</span>`:''}</td></tr>`).join('')}</tbody></table>`:`<div class="empty">${ic('users')}<p>Ештеңе табылмады</p></div>`};
 ['fq','fg','fc','fs'].forEach(i=>$('#'+i).addEventListener('input',paint));paint();
},T);

/* ---------- әкімші: мұғалімдер және Daiyndal оқушылары ---------- */
DS.route(/^\/t\/admin$/,async()=>{
 if(!DS.S.profile.is_admin)return DS.go('/t/overview');
 const[staff,,def]=await Promise.all([DS.run(sb().rpc('admin_staff')),loadStudents(),DS.run(sb().rpc('admin_get_default'))]);
 const dy=ST.filter(s=>s.source==='daiyndal'),me=DS.S.profile.id;
 const rp=r=>({admin:'<span class="pill">Әкімші</span>',teacher:'<span class="pill gray">Мұғалім</span>'}[r]);
 const row=u=>{const adm=u.is_admin,self=u.id===me;return`<div class="li"><span class="av">${esc(DS.initials(u.full_name))}</span><div class="grow"><div class="b">${esc(u.full_name)} ${rp(adm?'admin':'teacher')}${self?' <span class="xs mut">(сіз)</span>':''}</div><div class="xs mut">@${esc(u.login)}${u.last_seen?' · '+DS.rel(u.last_seen):''}</div></div>${self?'':`<div class="row" style="gap:8px">${adm?'':`<button class="btn soft sm" data-act="setrole" data-id="${u.id}" data-r="admin">Әкімші ету</button>`}<button class="btn ghost sm" data-act="setrole" data-id="${u.id}" data-r="${adm?'teacher':'student'}">${adm?'Әкімшіліктен алу':'Мұғалімдіктен алу'}</button></div>`}</div>`};
 DS.view(`<div class="page">${head('Әкімші','Мұғалімдерді басқару және Daiyndal оқушыларының қолжетімділігі.')}
 <div class="cols"><div class="card rv" style="--i:1"><h3 style="font-size:19px;margin-bottom:6px">Мұғалімдер мен әкімшілер</h3><div class="list">${staff.map(row).join('')||'<p class="mut sm">Әзірге ешкім жоқ</p>'}</div></div>
 <div class="card rv" style="--i:2"><h3 style="font-size:19px;margin-bottom:6px">Жаңа мұғалім тағайындау</h3><p class="mut sm" style="margin-bottom:12px">Оқушыны іздеп, мұғалім етіп тағайындаңыз. Ол келесі кіргенде мұғалім кабинетін көреді.</p>
  <input class="inp" id="aq" placeholder="Аты немесе логин бойынша іздеу"><div class="list" id="ar" style="margin-top:10px"></div></div></div>
 <div class="card rv" style="--i:3;margin-top:20px"><div class="row sp" style="margin-bottom:4px"><div><h3 style="font-size:19px">Daiyndal оқушылары</h3><p class="mut sm">Daiyndal сайтынан өткен оқушылар: <b>${dy.length}</b></p></div></div>
  <div class="two" style="margin-top:14px"><div><div class="b sm" style="margin-bottom:8px">Жаңа оқушыларға әдепкі</div><select class="sel" id="adef"><option value="all" ${def==='all'?'selected':''}>Бәрі ашық: барлық курс бірден ашылады</option><option value="none" ${def==='none'?'selected':''}>Жабық: мұғалім қолмен ашады</option></select></div></div>
  <div class="tbl-wrap scroll-x" style="margin-top:18px"><table class="tbl"><thead><tr><th>Курс</th><th>Ашық оқушы саны</th><th style="text-align:right">Барлық Daiyndal оқушысына</th></tr></thead><tbody>${DS.CK.map(c=>`<tr><td class="b">${DS.CN[c]}</td><td>${dy.filter(s=>s.courses.includes(c)).length} / ${dy.length}</td><td style="text-align:right"><button class="btn soft sm" data-act="bulk" data-c="${c}" data-o="1">Ашу</button> <button class="btn ghost sm" data-act="bulk" data-c="${c}" data-o="0">Жабу</button></td></tr>`).join('')}</tbody></table></div>
  <p class="mut xs" style="margin-top:12px">Жеке оқушыға қолжетімділікті «Оқушылар» бөлімінде оқушы бетінен ашып-жабуға болады.</p></div></div>`);
 const fin=()=>{const q=$('#aq').value.trim().toLowerCase();const r=q.length<2?[]:ST.filter(s=>s.full_name.toLowerCase().includes(q)||s.login.includes(q)).slice(0,6);
  $('#ar').innerHTML=r.length?r.map(s=>`<div class="li"><span class="av">${esc(DS.initials(s.full_name))}</span><div class="grow"><div class="b">${esc(s.full_name)}</div><div class="xs mut">@${esc(s.login)}${s.source==='daiyndal'?' · Daiyndal':''}</div></div><button class="btn sm" data-act="setrole" data-id="${s.id}" data-r="teacher">Мұғалім ету</button></div>`).join(''):(q.length>=2?'<p class="mut sm">Ештеңе табылмады</p>':'');};
 $('#aq').addEventListener('input',fin);
 $('#adef').addEventListener('change',async e=>{try{await DS.run(sb().rpc('admin_set_default',{p_value:e.target.value}));DS.toast('Сақталды')}catch(x){DS.toast(DS.errMsg(x),true)}});
},T);
DS.ACT.setrole=async b=>{const r=b.dataset.r,t={admin:['Әкімші ету','Бұл адам барлық оқушыны, мұғалімдерді және қолжетімділікті басқара алады.','Әкімші ету'],teacher:['Мұғалім ету','Мұғалім кабинеті мен оқушыларды қадағалау құқығы беріледі.','Тағайындау'],student:['Мұғалімдіктен алу','Қолданушы қайтадан қарапайым оқушыға айналады.','Алу']}[r];
 if(!await DS.confirm(t[0],t[1],t[2],r==='student'))return;
 try{await DS.run(sb().rpc('admin_set_role',{p_id:b.dataset.id,p_role:r}));DS.toast('Орындалды');again()}catch(e){DS.toast(DS.errMsg(e),true)}};
DS.ACT.bulk=async b=>{const open=b.dataset.o==='1',c=b.dataset.c;
 if(!await DS.confirm(open?'Курсты ашу':'Курсты жабу',(open?'Барлық Daiyndal оқушысына ':'Барлық Daiyndal оқушысынан ')+DS.CN[c]+(open?' курсы ашылады.':' курсы жабылады. Прогресс сақталады.'),open?'Ашу':'Жабу',!open))return;
 try{await DS.run(sb().rpc('admin_bulk_access',{p_source:'daiyndal',p_course:c,p_open:open}));DS.toast(open?'Курс ашылды':'Курс жабылды');again()}catch(e){DS.toast(DS.errMsg(e),true)}};

/* ---------- оқушы беті ---------- */
DS.route(/^\/t\/student\/([0-9a-f-]{36})$/,async id=>{
 if(!ST.length)await loadStudents();const s=stud(id);if(!s)return DS.view(`<div class="page"><div class="card empty"><p>Оқушы табылмады</p><a class="btn soft" href="#/t/students">Тізімге</a></div></div>`);
 const[ents,grants,prog,att,subs]=await Promise.all([
  DS.run(sb().from('entitlements').select('*').eq('user_id',id)),DS.run(sb().from('module_grants').select('module_id').eq('user_id',id)),
  DS.run(sb().from('progress').select('*').eq('user_id',id)),DS.run(sb().from('test_attempts').select('*').eq('user_id',id).order('created_at',{ascending:false}).limit(100)),
  DS.run(sb().from('submissions').select('*').eq('user_id',id))]);
 const G=new Set(grants.map(g=>g.module_id)),P=new Map(prog.map(p=>[p.module_id,p])),E=new Map(ents.map(e=>[e.course,e]));
 DS.SD={id,G,P,E};
 const courseCard=c=>{const e=E.get(c),ms=DS.courseMods(c);if(!ms.length)return'';const done=ms.filter(m=>(P.get(m.id)||{}).done).length;
  return`<div class="card rv" style="margin-bottom:16px"><div class="row sp"><div><h3 style="font-size:20px">${DS.CN[c]}</h3><div class="mut sm">${e?`Аяқталған: ${done} / ${ms.length}`:'Курс ашылмаған'}</div></div>
  <div class="row">${e?`<label class="row sm" style="gap:10px;cursor:pointer"><span class="mut">Кезекпен ашу</span><span class="sw"><input type="checkbox" ${e.mode==='guided'?'checked':''} data-act="mode" data-c="${c}"><i></i></span></label>`:''}
  <button class="btn ${e?'danger':''} sm" data-act="${e?'revoke':'grant'}" data-c="${c}">${e?'Жабу':'Курсты ашу'}</button></div></div>
  ${e?`${e.mode==='guided'?`<div class="row" style="margin:14px 0 4px"><button class="btn soft sm" data-act="nextless" data-c="${c}">${ic('unlock')}Келесі сабақты ашу</button><span class="xs mut">Ашық: ${ms.filter(m=>G.has(m.id)||DS.first[c]===m.id).length} / ${ms.length}</span></div>`:''}
  <div class="list" style="margin-top:8px">${ms.map(m=>{const p=P.get(m.id),open=e.mode==='open'||G.has(m.id)||DS.first[c]===m.id,pc=p?(p.done?100:DS.pct(Math.min(p.viewed||0,m.nc),m.nc)):0;
   return`<div class="li" style="padding:10px 4px"><span class="num ${p&&p.done?'done':''}">${esc(m.s)}</span><div class="grow"><div class="sm b">${esc(m.t)}</div><div class="bar" style="height:5px;margin-top:6px;max-width:260px"><i data-w="${pc}"></i></div></div>
   <span class="xs mut" style="min-width:68px;text-align:right">${p&&p.best_total?p.best_score+'/'+p.best_total:pc?pc+'%':'—'}</span>
   ${e.mode==='guided'?`<label class="sw" title="${open?'Жабу':'Ашу'}"><input type="checkbox" ${open?'checked':''} ${DS.first[c]===m.id?'disabled':''} data-act="mgrant" data-m="${m.id}"><i></i></label>`:''}
   ${p?`<button class="btn ghost sm" style="padding:6px 10px" data-act="reset" data-m="${m.id}" title="Прогресті тазалау" aria-label="Прогресті тазалау">${ic('trash')}</button>`:''}</div>`}).join('')}</div>`:''}</div>`};
 DS.view(`<div class="page"><a class="b sm" href="#/t/students" style="color:var(--mut)">← Оқушылар</a>
 <div class="ph row sp rv" style="margin-top:10px"><div class="row" style="gap:16px"><span class="av" style="width:60px;height:60px;font-size:22px">${esc(DS.initials(s.full_name))}</span><div><h1 style="font-size:clamp(24px,3vw,32px)">${esc(s.full_name)}</h1><p>@${esc(s.login)} · ${s.grade||'—'}-сынып · Тіркелді: ${DS.fmt(s.created_at,false)} · Соңғы кіру: ${DS.rel(s.last_seen)}</p></div></div>${s.source=='daiyndal'?'':`<button class="btn ghost sm" data-act="resetpw" data-n="${esc(s.full_name)}">${ic('unlock')}Парольді ауыстыру</button>`}</div>
 <div class="stats"><div class="card stat"><div class="v">${s.modules_done}</div><div class="l">Аяқталған модуль</div></div><div class="card stat"><div class="v">${s.avg_pct==null?'—':s.avg_pct+'%'}</div><div class="l">Тесттің орташасы</div></div><div class="card stat"><div class="v">${att.length}</div><div class="l">Тест әрекеті</div></div><div class="card stat"><div class="v">${subs.filter(x=>x.status==='graded').length}/${subs.length}</div><div class="l">Бағаланған үй жұмысы</div></div></div>
 <div class="tabs"><button class="a" data-act="stab" data-t="c">Курстар мен сабақтар</button><button data-act="stab" data-t="t">Тест нәтижелері</button><button data-act="stab" data-t="h">Үй жұмысы</button></div>
 <div id="sc">${DS.CK.map(courseCard).join('')}</div>
 <div id="stt" class="hide"><div class="card">${att.length?`<div class="scroll-x"><table class="tbl"><thead><tr><th>Сабақ</th><th>Түрі</th><th>Нәтиже</th><th>Күні</th><th></th></tr></thead><tbody>${att.map(a=>{const m=DS.byId.get(a.module_id),p=DS.pct(a.score,a.total);return`<tr><td class="b">${esc(m?m.t:'#'+a.module_id)}</td><td>${a.kind==='mock'?'<span class="pill dark">Айлық</span>'+(a.late?' <span class="pill bad">Кеш</span>':''):'<span class="pill gray">Модуль</span>'}</td><td><span class="pill ${p>=60?'':'warn'}">${a.score}/${a.total} · ${p}%</span></td><td class="mut">${DS.fmt(a.created_at)}</td><td>${a.kind==='mock'?`<button class="btn ghost sm" data-act="delatt" data-a="${a.id}" data-m="${a.module_id}">Қайта тапсыруға рұқсат</button>`:''}</td></tr>`}).join('')}</tbody></table></div>`:'<div class="empty"><p>Әрекет жоқ</p></div>'}</div></div>
 <div id="sth" class="hide"><div class="card">${subs.length?`<div class="list">${subs.map(x=>`<div class="li click" onclick="location.hash='#/t/hw/${x.assignment_id}'"><div class="grow"><div class="sm b">Тапсырма</div><div class="xs mut">${DS.fmt(x.submitted_at)}</div></div>${x.status==='graded'?`<span class="pill">${x.score} балл</span>`:`<span class="pill dark">${x.status==='returned'?'Қайтарылған':'Тексерілуде'}</span>`}</div>`).join('')}</div>`:'<div class="empty"><p>Жауап жоқ</p></div>'}</div></div></div>`);
},T);
DS.ACT.resetpw=async b=>{if(!await DS.confirm('Парольді ауыстыру','Оқушыға жаңа уақытша пароль беріледі. Ескісі жұмыс істемейді.','Ауыстыру'))return;
 const A='abcdefghjkmnpqrstuvwxyz',N='23456789',pick=x=>x[crypto.getRandomValues(new Uint32Array(1))[0]%x.length];let pw='';for(let i=0;i<6;i++)pw+=pick(A);pw+=pick(N)+pick(N);
 const ss=(await sb().auth.getSession()).data.session;if(!ss)return DS.toast('Қайта кіріңіз',true);
 const r=await fetch('/api/reset-password',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+ss.access_token},body:JSON.stringify({user_id:DS.SD.id,password:pw})});
 const j=await r.json().catch(()=>({}));if(!r.ok)return DS.toast(j.error||'Қате',true);
 DS.modal(`<h3>Жаңа пароль</h3><p class="mut sm" style="margin:0 0 14px">${esc(b.dataset.n)} осы парольмен кіреді. Оқушыға жіберіңіз, бұл бет жабылған соң қайта көрсетілмейді.</p><div class="card tint flat tc" style="font-size:30px;font-weight:800;letter-spacing:.06em;user-select:all">${pw}</div><div class="row" style="margin-top:16px;justify-content:flex-end"><button class="btn soft" onclick="navigator.clipboard.writeText('${pw}');DS.toast('Көшірілді')">Көшіру</button><button class="btn" data-act="close">Жабу</button></div>`)};
DS.ACT.stab=b=>{$$('.tabs button').forEach(x=>x.classList.toggle('a',x===b));$('#sc').classList.toggle('hide',b.dataset.t!=='c');$('#stt').classList.toggle('hide',b.dataset.t!=='t');$('#sth').classList.toggle('hide',b.dataset.t!=='h')};
const again=()=>DS.view&&DS.resolve();
DS.ACT.grant=async b=>{await DS.run(sb().from('entitlements').insert({user_id:DS.SD.id,course:b.dataset.c,mode:'guided',source:'teacher'}));DS.toast('Курс ашылды');again()};
DS.ACT.revoke=async b=>{if(!await DS.confirm('Курсты жабу','Оқушының осы курсқа қолжетімділігі жабылады. Прогресс сақталады.','Жабу',true))return;
 await DS.run(sb().from('entitlements').delete().eq('user_id',DS.SD.id).eq('course',b.dataset.c));DS.toast('Курс жабылды');again()};
DS.ACT.mode=async b=>{const guided=b.checked;await DS.run(sb().from('entitlements').update({mode:guided?'guided':'open'}).eq('user_id',DS.SD.id).eq('course',b.dataset.c));DS.toast(guided?'Сабақтар кезекпен ашылады':'Барлық сабақ ашық');again()};
DS.ACT.mgrant=async b=>{const m=+b.dataset.m;if(b.checked)await DS.run(sb().from('module_grants').insert({user_id:DS.SD.id,module_id:m,granted_by:DS.S.profile.id}));else await DS.run(sb().from('module_grants').delete().eq('user_id',DS.SD.id).eq('module_id',m));DS.toast(b.checked?'Сабақ ашылды':'Сабақ жабылды')};
DS.ACT.nextless=async b=>{const c=b.dataset.c,{G}=DS.SD,nx=DS.courseMods(c).find(m=>!G.has(m.id)&&DS.first[c]!==m.id);if(!nx)return DS.toast('Барлық сабақ ашық');
 await DS.run(sb().from('module_grants').insert({user_id:DS.SD.id,module_id:nx.id,granted_by:DS.S.profile.id}));DS.toast('Ашылды: '+nx.s+' '+nx.t);again()};
DS.ACT.reset=async b=>{const m=+b.dataset.m;if(!await DS.confirm('Прогресті тазалау','Осы модульдің прогресі мен тест нәтижелері өшеді.','Тазалау',true))return;
 await DS.run(sb().from('test_attempts').delete().eq('user_id',DS.SD.id).eq('module_id',m));await DS.run(sb().from('progress').delete().eq('user_id',DS.SD.id).eq('module_id',m));await DS.run(sb().from('mock_sessions').delete().eq('user_id',DS.SD.id).eq('module_id',m));DS.toast('Тазаланды');again()};
DS.ACT.delatt=async b=>{if(!await DS.confirm('Қайта тапсыруға рұқсат','Айлық тесттің нәтижесі өшіріліп, оқушы қайта тапсыра алады.','Рұқсат беру'))return;
 await DS.run(sb().from('test_attempts').delete().eq('id',b.dataset.a));await DS.run(sb().from('progress').delete().eq('user_id',DS.SD.id).eq('module_id',+b.dataset.m));DS.toast('Рұқсат берілді');again()};

/* ---------- үй жұмысы ---------- */
DS.route(/^\/t\/homework$/,async()=>{
 const[as,subs]=await Promise.all([DS.run(sb().from('assignments').select('*').order('created_at',{ascending:false})),DS.run(sb().from('submissions').select('assignment_id,status'))]);
 DS.view(`<div class="page" style="max-width:900px">${head('Үй жұмысы','Тапсырма беріңіз және жауаптарды тексеріңіз.',`<button class="btn" data-act="newhw">${ic('plus')}Жаңа тапсырма</button>`)}
 ${as.length?as.map((a,i)=>{const ss=subs.filter(s=>s.assignment_id===a.id),pend=ss.filter(s=>s.status==='submitted').length;
  return`<div class="card rv" style="--i:${Math.min(i,6)};margin-bottom:14px"><div class="row sp"><div class="grow" style="cursor:pointer" onclick="location.hash='#/t/hw/${a.id}'"><div class="row" style="gap:8px;margin-bottom:8px">${a.course?`<span class="pill gray">${DS.CS[a.course]}</span>`:''}${a.target_grade?`<span class="pill gray">${a.target_grade}-сынып</span>`:''}${pend?`<span class="pill warn">${pend} тексерілмеген</span>`:''}</div><h3 style="font-size:20px">${esc(a.title)}</h3><div class="mut sm" style="margin-top:4px">Жауап: ${ss.length} · ${a.due_at?'Мерзімі: '+DS.fmt(a.due_at):'Мерзімсіз'} · ${a.max_score} балл</div></div>
  <div class="row"><a class="btn soft sm" href="#/t/hw/${a.id}">Ашу</a><button class="btn danger sm" data-act="delhw" data-id="${a.id}" aria-label="Жою">${ic('trash')}</button></div></div></div>`}).join(''):`<div class="card empty">${ic('clip')}<h3>Тапсырма әлі берілмеген</h3><button class="btn" data-act="newhw">${ic('plus')}Жаңа тапсырма</button></div>`}</div>`);
},T);
DS.ACT.newhw=()=>DS.modal(`<h3>Жаңа тапсырма</h3><form data-form="savehw" style="margin-top:16px"><div class="fld"><label>Атауы</label><input class="inp" name="title" maxlength="140" required></div><div class="fld"><label>Сипаттамасы</label><textarea class="txa" name="description" maxlength="4000" placeholder="Не істеу керек?"></textarea></div>
 <div class="two"><div class="fld"><label>Курс</label><select class="sel" name="course"><option value="">Барлығы</option>${DS.CK.map(c=>`<option value="${c}">${DS.CS[c]}</option>`).join('')}</select></div><div class="fld"><label>Сынып</label><select class="sel" name="grade"><option value="">Барлығы</option>${[5,6,7,8,9,10,11].map(g=>`<option>${g}</option>`).join('')}</select></div></div>
 <div class="two"><div class="fld"><label>Мерзімі</label><input class="inp" type="datetime-local" name="due"></div><div class="fld"><label>Максимал балл</label><input class="inp" type="number" name="max" value="10" min="1" max="100"></div></div>
 <div class="row" style="justify-content:flex-end"><button type="button" class="btn ghost" data-act="close">Бас тарту</button><button class="btn" type="submit">Жариялау</button></div></form>`);
DS.ACT.savehw=async f=>{const b=f.querySelector('[type=submit]');DS.btnBusy(b,true);
 try{await DS.run(sb().from('assignments').insert({title:f.title.value.trim(),description:f.description.value.trim(),course:f.course.value||null,target_grade:f.grade.value?+f.grade.value:null,due_at:f.due.value?new Date(f.due.value).toISOString():null,max_score:+f.max.value||10,created_by:DS.S.profile.id}));
  DS.closeModal();DS.toast('Тапсырма жарияланды');DS.resolve()}catch(e){DS.btnBusy(b,false);throw e}};
DS.ACT.delhw=async b=>{if(!await DS.confirm('Тапсырманы жою','Барлық жауаптар мен бағалар да өшеді. Қайтару мүмкін емес.','Жою',true))return;await DS.run(sb().from('assignments').delete().eq('id',b.dataset.id));DS.toast('Жойылды');DS.resolve()};

DS.route(/^\/t\/hw\/([0-9a-f-]{36})$/,async id=>{
 if(!ST.length)await loadStudents();
 const[a,subs]=await Promise.all([DS.run(sb().from('assignments').select('*').eq('id',id).maybeSingle()),DS.run(sb().from('submissions').select('*').eq('assignment_id',id).order('submitted_at',{ascending:false}))]);
 if(!a)return DS.view(`<div class="page"><div class="card empty"><p>Тапсырма табылмады</p><a class="btn soft" href="#/t/homework">Артқа</a></div></div>`);
 DS.HWD={a,subs};const sm=new Map(subs.map(s=>[s.user_id,s]));
 const aud=ST.filter(s=>(!a.target_grade||s.grade===a.target_grade)&&(!a.course||s.courses.includes(a.course))),miss=aud.filter(s=>!sm.has(s.id));
 DS.view(`<div class="page" style="max-width:900px"><a class="b sm" href="#/t/homework" style="color:var(--mut)">← Тапсырмалар</a><div class="ph rv" style="margin-top:10px"><h1 style="font-size:clamp(24px,3vw,32px)">${esc(a.title)}</h1><p style="white-space:pre-wrap">${esc(a.description||'')}</p></div>
 <div class="card rv" style="--i:1;margin-bottom:18px"><h3 style="font-size:19px;margin-bottom:6px">Жауаптар · ${subs.length}</h3>${subs.length?`<div class="list">${subs.map(x=>{const s=stud(x.user_id);return`<div class="li click" data-act="grade" data-s="${x.id}"><span class="av">${esc(DS.initials(s?s.full_name:'?'))}</span><div class="grow"><div class="b">${esc(s?s.full_name:'—')}</div><div class="xs mut">${DS.fmt(x.submitted_at)}${x.file_path?' · файл тіркелген':''}</div></div>${x.status==='graded'?`<span class="pill">${x.score} / ${a.max_score}</span>`:x.status==='returned'?'<span class="pill warn">Қайтарылған</span>':'<span class="pill dark">Тексеру керек</span>'}</div>`}).join('')}</div>`:'<p class="mut">Әзірге жауап жоқ</p>'}</div>
 ${miss.length?`<div class="card rv" style="--i:2"><h3 style="font-size:19px;margin-bottom:10px">Тапсырмаған оқушылар · ${miss.length}</h3><div class="row" style="gap:8px">${miss.map(s=>`<a class="pill gray" href="#/t/student/${s.id}">${esc(s.full_name)}</a>`).join('')}</div></div>`:''}</div>`);
},T);
DS.ACT.grade=async b=>{const{a,subs}=DS.HWD,x=subs.find(s=>s.id===b.dataset.s),s=stud(x.user_id);let link='';
 if(x.file_path){try{const r=await DS.run(sb().storage.from('homework').createSignedUrl(x.file_path,900));link=`<a class="btn soft sm" href="${esc(r.signedUrl)}" target="_blank" rel="noopener">${ic('file')}Тіркелген файлды ашу</a>`}catch(e){link='<span class="mut sm">Файл ашылмады</span>'}}
 DS.modal(`<h3>${esc(s?s.full_name:'Оқушы')}</h3><p class="mut sm" style="margin:0 0 14px">${DS.fmt(x.submitted_at)}</p><div class="card tint flat sm" style="white-space:pre-wrap;margin-bottom:12px;min-height:60px">${esc(x.body||'(мәтінсіз)')}</div>${link}
 <form data-form="dograde" data-s="${x.id}" style="margin-top:16px"><div class="fld"><label>Баға (0–${a.max_score})</label><input class="inp" type="number" name="score" min="0" max="${a.max_score}" value="${x.score==null?'':x.score}"></div><div class="fld"><label>Пікір</label><textarea class="txa" name="fb" maxlength="2000" style="min-height:90px">${esc(x.feedback||'')}</textarea></div>
 <div class="row sp"><button type="button" class="btn ghost" data-act="retgrade">Қайта орындауға қайтару</button><button class="btn" type="submit">Бағалау</button></div></form>`)};
DS.ACT.retgrade=b=>{DS.RET=true;b.closest('form').requestSubmit()};
DS.ACT.dograde=async f=>{const{a}=DS.HWD,ret=!!DS.RET;DS.RET=false;const sc=f.score.value===''?null:+f.score.value;
 if(!ret&&(sc==null||sc<0||sc>a.max_score))return DS.toast('Бағаны 0–'+a.max_score+' аралығында енгізіңіз',true);
 await DS.run(sb().from('submissions').update({status:ret?'returned':'graded',score:ret?null:sc,feedback:f.fb.value.trim()||null,graded_at:new Date().toISOString()}).eq('id',f.dataset.s));
 DS.closeModal();DS.toast(ret?'Қайтарылды':'Баға қойылды');DS.resolve();DS.badge()};

/* ---------- нәтижелер ---------- */
DS.route(/^\/t\/results$/,async()=>{
 if(!ST.length)await loadStudents();
 const att=await DS.run(sb().from('test_attempts').select('*').order('created_at',{ascending:false}).limit(5000));DS.RES=att;
 const byM=new Map();att.forEach(a=>{const r=byM.get(a.module_id)||{n:0,sum:0,pass:0,u:new Set()};r.n++;r.sum+=100*a.score/a.total;if(a.score/a.total>=DS.PASS)r.pass++;r.u.add(a.user_id);byM.set(a.module_id,r)});
 const rows=[...byM.entries()].map(([id,r])=>({m:DS.byId.get(id),...r})).filter(x=>x.m).sort((a,b)=>a.m.id-b.m.id);
 DS.view(`<div class="page">${head('Нәтижелер','Модульдер бойынша жалпы көрсеткіштер.',`<button class="btn soft" data-act="csv">${ic('file')}CSV жүктеу</button>`)}
 <div class="card rv" style="--i:1;margin-bottom:20px">${rows.length?`<div class="scroll-x"><table class="tbl"><thead><tr><th>Модуль</th><th>Оқушы</th><th>Әрекет</th><th>Орташа</th><th>Өтті</th></tr></thead><tbody>${rows.map(r=>{const av=Math.round(r.sum/r.n);return`<tr><td><div class="b">${esc(r.m.t)}</div><div class="xs mut">${esc(DS.CS[r.m.k]||'Айлық тест')} · ${esc(r.m.s)}</div></td><td>${r.u.size}</td><td>${r.n}</td><td><div class="row" style="gap:10px;flex-wrap:nowrap"><div class="bar" style="width:90px"><i data-w="${av}"></i></div><b>${av}%</b></div></td><td>${DS.pct(r.pass,r.n)}%</td></tr>`}).join('')}</tbody></table></div>`:`<div class="empty">${ic('chart')}<p>Әзірге тест нәтижесі жоқ</p></div>`}</div>
 <div class="card rv" style="--i:2"><h3 style="font-size:19px;margin-bottom:6px">Соңғы әрекеттер</h3>${att.length?`<div class="scroll-x"><table class="tbl"><tbody>${att.slice(0,25).map(a=>{const s=stud(a.user_id),m=DS.byId.get(a.module_id),p=DS.pct(a.score,a.total);return`<tr class="click" onclick="location.hash='#/t/student/${a.user_id}'"><td class="b">${esc(s?s.full_name:'—')}</td><td class="mut">${esc(m?m.t:'')}</td><td><span class="pill ${p>=60?'':'warn'}">${a.score}/${a.total}</span></td><td class="mut sm">${DS.fmt(a.created_at)}</td></tr>`}).join('')}</tbody></table></div>`:'<p class="mut">—</p>'}</div></div>`);
},T);
DS.ACT.csv=()=>{const q=v=>'"'+String(v==null?'':v).replace(/"/g,'""')+'"';
 const L=[['Оқушы','Логин','Сынып','Модуль','Түрі','Ұпай','Барлығы','%','Күні'].map(q).join(',')];
 DS.RES.forEach(a=>{const s=stud(a.user_id),m=DS.byId.get(a.module_id);L.push([s&&s.full_name,s&&s.login,s&&s.grade,m&&m.t,a.kind,a.score,a.total,DS.pct(a.score,a.total),a.created_at].map(q).join(','))});
 const u=URL.createObjectURL(new Blob(['﻿'+L.join('\n')],{type:'text/csv;charset=utf-8'})),a=document.createElement('a');a.href=u;a.download='distudy-results.csv';a.click();setTimeout(()=>URL.revokeObjectURL(u),2000)};
})();
