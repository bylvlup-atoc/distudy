/* Оқушы кабинеті: басты бет, сабақтар, слайд көрсету, тест, үй жұмысы, нәтиже, профиль */
(function(){
'use strict';
const DS=window.DS,{$,$$,esc,ic}=DS;
const L=DS.LET;
const notFound=()=>DS.view(`<div class="page"><div class="card empty">${ic('search')}<h3>Табылмады</h3><p><a class="b" href="#/lessons">Сабақтар тізіміне</a></p></div></div>`);
const head=(t,p,right='')=>`<div class="ph row sp rv"><div><h1>${t}</h1>${p?`<p>${p}</p>`:''}</div>${right}</div>`;
const codeBtn=(c='soft')=>`<button class="btn ${c}" data-act="code">${ic('key')}Код енгізу</button>`;

/* ---------- код енгізу ---------- */
DS.ACT.code=()=>DS.modal(`<h3>Активация коды</h3><p class="mut" style="margin:0 0 18px">Мұғалімнен алған кодты енгізіңіз. Код бір не бірнеше курсты ашады.</p>
 <form data-form="redeem"><div class="fld"><input class="inp" name="code" placeholder="NAT-XXXXXX" autocomplete="off" autocapitalize="characters" spellcheck="false" style="text-transform:uppercase;letter-spacing:.05em" required></div>
 <div class="row" style="justify-content:flex-end"><button type="button" class="btn ghost" data-act="close">Бас тарту</button><button class="btn" type="submit">Белсендіру</button></div></form>`);
DS.ACT.redeem=async f=>{
 const code=f.code.value.trim();if(!code)return;const b=f.querySelector('[type=submit]');DS.btnBusy(b,true);
 try{const r=await DS.redeem(code);DS.closeModal();DS.toast('Ашылды: '+r.map(c=>DS.CS[c]).join(', '));DS.resolve()}
 catch(e){DS.btnBusy(b,false);throw e}};

/* ---------- басты бет ---------- */
DS.route(/^\/dashboard$/,async()=>{
 const p=DS.S.profile,own=DS.CK.filter(c=>DS.ent(c)),all=own.flatMap(c=>DS.courseMods(c));
 const done=all.filter(DS.isDone).length,pct=DS.pct(done,all.length);
 const att=DS.S.att.filter(a=>a.total);const avg=att.length?Math.round(att.reduce((s,a)=>s+100*a.score/a.total,0)/att.length):null;
 const last=[...DS.S.prog.values()].sort((a,b)=>new Date(b.updated_at)-new Date(a.updated_at))[0];const lm=last&&DS.byId.get(last.module_id);
 const h=new Date().getHours(),hi=h<5?'Қайырлы түн':h<12?'Қайырлы таң':h<18?'Қайырлы күн':'Қайырлы кеш';
 const cards=DS.CK.map((c,i)=>{const e=DS.ent(c),ms=DS.courseMods(c);if(!ms.length)return'';const d=ms.filter(DS.isDone).length,pc=DS.pct(d,ms.length);
  return`<div class="card rv" style="--i:${i+2};display:flex;flex-direction:column;gap:12px"><div class="row sp"><span class="pill ${e?'':'gray'}">${e?(e.mode==='guided'?'Мұғалім басқарады':'Толық ашық'):'Жабық'}</span>${e?`<span class="xs mut">${d}/${ms.length}</span>`:ic('lock','mut')}</div>
  <h3 style="font-size:20px">${DS.CN[c]}</h3>${e?`<div class="bar"><i data-w="${pc}"></i></div><a class="btn soft sm" href="#/lessons/${c}">Ашу ${ic('right')}</a>`:`<p class="mut sm" style="margin:0">Бұл курсты ашу үшін мұғалімнен код алыңыз.</p>${codeBtn('ghost sm')}`}</div>`}).join('');
 DS.view(`<div class="page">${head(`${hi}, ${esc(p.full_name.split(' ')[0])}!`,'Бүгін қайдан жалғастырамыз?',codeBtn())}
 <div class="stats">${[[done,'Аяқталған модуль',''],[own.length,'Ашық курс',''],[avg==null?'—':avg,'Тесттің орташа %',''],[att.length,'Тапсырылған тест','']].map((s,i)=>`<div class="card stat rv" style="--i:${i}"><div class="v" ${typeof s[0]==='number'?`data-count="${s[0]}"`:''}>${s[0]}</div><div class="l">${s[1]}</div></div>`).join('')}</div>
 <div class="cols"><div>
  ${lm&&DS.canOpen(lm)?`<div class="card tint rv" style="--i:4;margin-bottom:20px"><div class="kicker">Жалғастыру</div><h3 style="font-size:22px;margin:6px 0 4px">${esc(lm.k==='mock'?lm.t:lm.s+' · '+lm.t)}</h3><div class="bar" style="margin:12px 0 16px"><i data-w="${DS.modPct(lm)}"></i></div><a class="btn" href="#/lesson/${lm.id}">Жалғастыру ${ic('right')}</a></div>`:''}
  <div class="grid4" style="gap:16px;grid-template-columns:repeat(auto-fit,minmax(240px,1fr))">${cards}</div></div>
  <div class="card rv" style="--i:5;text-align:center;align-self:start"><div class="kicker" style="margin-bottom:14px">Жалпы прогресс</div><div style="display:grid;place-items:center"><div class="ring" data-ring="${pct}"><div>${pct}%</div></div></div><p class="mut sm" style="margin:14px 0 0">${all.length?`${all.length} модульдің ${done}-і аяқталды`:'Курс ашылғаннан кейін көрінеді'}</p></div></div></div>`);
 DS.badge();
},'student');

/* ---------- сабақтар ---------- */
DS.route(/^\/lessons(?:\/(nat|bio|onat|obio|mock))?$/,async c=>{
 const own=DS.CK.filter(x=>DS.ent(x)||DS.S.profile.role==='teacher'),mock=DS.mockMods();
 if(!c)c=own[0]||'nat';
 const tabs=DS.CK.map(x=>`<button class="${x===c?'a':''}" data-act="tab" data-c="${x}">${DS.CS[x]}${DS.ent(x)||DS.S.profile.role==='teacher'?'':' 🔒'}</button>`).join('')+(mock.length?`<button class="${c==='mock'?'a':''}" data-act="tab" data-c="mock">Айлық тест</button>`:'');
 let body='';
 if(c==='mock'){body=`<div class="card list">${mock.map(m=>modRow(m,0)).join('')}</div>`}
 else if(!DS.ent(c)&&DS.S.profile.role!=='teacher'){body=`<div class="card empty">${ic('lock')}<h3>${DS.CN[c]}</h3><p>Курс жабық. Мұғалімнен код алып, енгізіңіз.</p>${codeBtn()}</div>`}
 else{const e=DS.ent(c);let n=0;body=(e&&e.mode==='guided'?`<div class="card tint flat sm rv" style="margin-bottom:8px;padding:14px 18px">${ic('shield','')} <span class="b">Мұғалім сабақтарды кезекпен ашады.</span> Жабық сабақтар ашылғанда осы жерде көрінеді.</div>`:'')+DS.courseSecs(c).map(s=>`<div class="sech">${esc(s.t)}</div><div class="card list rv" style="padding:8px 14px">${s.m.map(m=>modRow(m,++n)).join('')}</div>`).join('')}
 DS.view(`<div class="page">${head('Сабақтар','Модульді таңдап, презентацияны қарап, тестті орындаңыз.')}<div class="tabs rv" style="--i:1">${tabs}</div>${body}</div>`);
});
DS.ACT.tab=b=>DS.go('/lessons/'+b.dataset.c);
function modRow(m,n){
 const ok=DS.canOpen(m),d=DS.isDone(m),p=DS.S.prog.get(m.id),pc=DS.modPct(m);
 const st=!ok?`<span class="pill gray">${ic('lock')} ${DS.lockReason(m)}</span>`:d?`<span class="pill">${ic('check')} Аяқталды</span>`:pc?`<span class="pill warn">${pc}%</span>`:'<span class="pill gray">Жаңа</span>';
 const sc=p&&p.best_total?`<span class="xs mut"> · тест ${p.best_score}/${p.best_total}</span>`:'';
 return`<div class="li ${ok?'click':''}" ${ok?`onclick="location.hash='#/lesson/${m.id}'"`:''}><span class="num ${d?'done':!ok?'lock':''}">${d?ic('check'):!ok?ic('lock'):esc(m.s)}</span><div class="grow"><div class="b" style="${ok?'':'color:#8FAA9C'}">${esc(m.t)}</div><div class="xs mut">${m.nc} слайд${m.nt?' · '+m.nt+' сұрақ':''}${sc}</div></div>${st}</div>`}

/* ---------- сабақ беті ---------- */
let SV=null;
DS.route(/^\/lesson\/(\d+)(?:\/(slides|test|notes))?$/,async(id,tab)=>{
 const m=DS.byId.get(+id);if(!m)return notFound();
 if(!DS.canOpen(m))return DS.view(`<div class="page"><div class="card empty">${ic('lock')}<h3>${esc(m.t)}</h3><p>${DS.lockReason(m)}.</p><a class="btn soft" href="#/lessons">Сабақтар тізімі</a></div></div>`);
 tab=tab||'slides';if(tab==='test'&&!m.nt)tab='slides';
 const isT=DS.S.profile.role==='teacher',nm=m.k==='mock'||m.mt;
 const tabs=`<div class="tabs"><button class="${tab==='slides'?'a':''}" data-act="go" data-p="/lesson/${m.id}">Слайдтар</button>${m.nt?`<button class="${tab==='test'?'a':''}" data-act="go" data-p="/lesson/${m.id}/test">Тест · ${m.nt}</button>`:''}${isT?'':`<button class="${tab==='notes'?'a':''}" data-act="go" data-p="/lesson/${m.id}/notes">Жазбаларым</button>`}</div>`;
 const top=`<div class="ph rv"><a class="b sm" href="#/lessons/${nm?'mock':m.k}" style="color:var(--mut)">← Сабақтар</a><h1 style="margin-top:8px;font-size:clamp(24px,3vw,32px)">${esc(m.s&&m.k!=='mock'?m.s+' · '+m.t:m.t)}</h1></div>`;
 if(tab==='notes')return notesView(m,top,tabs);
 if(tab==='test')return testView(m,top,tabs);
 DS.view(`<div class="page" style="max-width:980px">${top}${tabs}<div class="slide"><div class="sk" style="aspect-ratio:16/9;border-radius:0"></div></div></div>`,{keep:true});
 await DS.pack(m);slidesView(m,top,tabs);
});
DS.ACT.go=b=>DS.go(b.dataset.p);

function slidesView(m,top,tabs){
 const p=DS.S.prog.get(m.id);let i=p&&p.viewed&&p.viewed<m.nc?p.viewed-1:0;
 DS.view(`<div class="page" style="max-width:980px">${top}${tabs}<div class="slide"><img id="si" alt="Слайд" draggable="false"><button class="zb" data-act="zoomS">${ic('expand')} Үлкейту</button></div>
 <div class="nav2"><button class="btn ghost" id="sp" data-act="sl" data-d="-1" aria-label="Алдыңғы">${ic('left')}</button><div class="grow"><div class="bar"><i id="sb"></i></div></div><b id="sc" class="sm" style="min-width:64px;text-align:center;font-variant-numeric:tabular-nums"></b><button class="btn" id="sn" data-act="sl" data-d="1" aria-label="Келесі">${ic('right')}</button></div>
 <p class="mut xs tc" style="margin-top:14px">Көшу үшін ← → пернелерін немесе сырғытуды қолданыңыз</p>
 ${m.nt?`<div class="card tint flat row sp" id="tn" style="margin-top:22px"><div><div class="b">Тақырыпты бекітуге дайынсың ба?</div><div class="sm mut">${m.nt} сұрақтан тұратын тест</div></div><a class="btn" href="#/lesson/${m.id}/test">Тестке өту ${ic('right')}</a></div>`:''}</div>`,{keep:true});
 const img=$('#si'),sv=DS.debounce(()=>DS.saveProgress(m,{viewed:i+1}).then(()=>DS.badge()).catch(()=>{}),900);
 const paint=()=>{img.src=m.u[i];$('#sc').textContent=(i+1)+' / '+m.nc;$('#sb').style.width=((i+1)/m.nc*100)+'%';$('#sp').disabled=i===0;$('#sn').disabled=i===m.nc-1;if(m.u[i+1]){const x=new Image();x.src=m.u[i+1]}};
 const step=d=>{const n=Math.min(m.nc-1,Math.max(0,i+d));if(n===i)return;i=n;paint();sv()};
 SV={step,get src(){return m.u[i]}};
 DS.ACT.sl=b=>step(+b.dataset.d);DS.ACT.zoomS=()=>DS.zoom(m.u[i]);
 const kd=e=>{if(/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return;if(e.key==='ArrowRight'||e.key===' '){e.preventDefault();step(1)}else if(e.key==='ArrowLeft'){step(-1)}};
 let x0=null;const ts=e=>{x0=e.touches[0].clientX},te=e=>{if(x0==null)return;const dx=e.changedTouches[0].clientX-x0;if(Math.abs(dx)>50)step(dx<0?1:-1);x0=null};
 document.addEventListener('keydown',kd);img.addEventListener('touchstart',ts,{passive:true});img.addEventListener('touchend',te,{passive:true});
 img.onclick=()=>DS.zoom(m.u[i]);DS.clean=()=>{document.removeEventListener('keydown',kd);SV=null};
 paint();if(!p||!p.viewed)sv();
}

/* ---------- тест ---------- */
const kmulti=k=>k.length>1;
function qHTML(m,mode,S,key){ // mode: run | review
 return m.keys.map((k,q)=>{const n=kmulti(k)?6:4,sel=S[q]||[];
  return`<div class="q rv" style="--i:${Math.min(q,8)}"><div class="row sp" style="margin-bottom:10px"><b>${q+1}-сұрақ</b>${kmulti(k)?'<span class="pill warn">Бірнеше жауап</span>':''}</div><img src="${m.u[m.nc+q]}" alt="Сұрақ ${q+1}" draggable="false" data-act="zoom">
  <div class="ans">${Array.from({length:n},(_,j)=>{const l=L[j];let c='ab';if(mode==='run'){if(sel.includes(l))c+=' s'}else{const right=k.includes(l);if(sel.includes(l))c+=right?' ok':' bad';else if(right)c+=' miss'}
   return`<button class="${c}" ${mode==='run'?`data-act="pick" data-q="${q}" data-l="${l}"`:'disabled'} aria-label="${l}">${l}</button>`}).join('')}</div>
  ${mode==='review'&&sel.join('')!==k?`<p class="sm mut" style="margin:10px 0 0">Дұрыс жауап: <b style="color:var(--g700)">${k.split('').join(', ')}</b></p>`:''}</div>`}).join('')}
const score=(m,S)=>m.keys.reduce((s,k,i)=>s+(((S[i]||[]).slice().sort().join(''))===k?1:0),0);

async function testView(m,top,tabs){
 if(m.mt||m.k==='mock')return mockView(m,top,tabs);
 await DS.pack(m);const S=m.keys.map(()=>[]);const best=DS.S.prog.get(m.id);let done=false;
 const draw=()=>DS.view(`<div class="page" style="max-width:820px">${top}${tabs}${best&&best.best_total?`<div class="card tint flat sm" style="margin-bottom:18px;padding:14px 18px">Үздік нәтижең: <b>${best.best_score} / ${best.best_total}</b> · Өту шегі: ${Math.ceil(m.nt*DS.PASS)} / ${m.nt}</div>`:''}<div id="qs">${qHTML(m,'run',S)}</div>
  <div class="row sp" style="margin-top:8px"><span class="mut sm" id="qc"></span><button class="btn lg" data-act="fin">Аяқтау және тексеру</button></div></div>`,{keep:true});
 const cnt=()=>{const a=S.filter(x=>x.length).length;const e=$('#qc');if(e)e.textContent='Жауап берілді: '+a+' / '+m.nt};
 DS.ACT.pick=b=>{const q=+b.dataset.q,l=b.dataset.l,multi=kmulti(m.keys[q]);let s=S[q];
  if(multi)s=S[q]=s.includes(l)?s.filter(x=>x!==l):[...s,l];else s=S[q]=s[0]===l?[]:[l];
  $$('.ab',b.parentElement).forEach(x=>x.classList.toggle('s',s.includes(x.dataset.l)));cnt()};
 DS.ACT.fin=async b=>{if(done)return;const un=S.filter(x=>!x.length).length;
  if(un&&!await DS.confirm('Жауап берілмеген сұрақтар бар',un+' сұраққа жауап берілмеді. Тексеруге жіберейік пе?','Иә, тексеру'))return;
  done=true;const sc=score(m,S),pass=sc/m.nt>=DS.PASS;DS.btnBusy(b,true);
  try{
   if(DS.S.profile.role!=='teacher'){
    const row=await DS.run(DS.sb.from('test_attempts').insert({user_id:DS.S.profile.id,module_id:m.id,kind:'module',score:sc,total:m.nt,answers:S}).select('id,module_id,kind,score,total,created_at').single());
    DS.S.att.unshift(row);const pr=DS.S.prog.get(m.id)||{};const better=!pr.best_total||sc/m.nt>=pr.best_score/pr.best_total;
    await DS.saveProgress(m,{viewed:pr.viewed||0,attempts:(pr.attempts||0)+1,...(better?{best_score:sc,best_total:m.nt}:{})})}
  }catch(e){done=false;DS.btnBusy(b,false);throw e}
  DS.view(`<div class="page" style="max-width:820px">${top}${tabs}<div class="res ${pass?'p':'f'}"><div class="kicker">${pass?'Жарайсың!':'Тағы бір рет көрейік'}</div><div class="big">${sc} / ${m.nt}</div><p style="margin:6px 0 16px">${pass?'Тест сәтті тапсырылды.':'Өту шегіне жету үшін кемінде '+Math.ceil(m.nt*DS.PASS)+' дұрыс жауап керек.'} Төменде қателерді талдап шық.</p><div class="row"><button class="btn" data-act="retry">Қайта тапсыру</button><a class="btn ghost" href="#/lessons/${m.k}">Сабақтар</a></div></div>${qHTML(m,'review',S)}</div>`);DS.badge()};
 DS.ACT.retry=()=>DS.resolve();
 draw();cnt();
}

/* ---------- айлық сынақ тест (таймер сервер жағында) ---------- */
async function mockView(m,top,tabs){
 await DS.pack(m);const uid=DS.S.profile.id;
 const[att,ses]=await Promise.all([DS.run(DS.sb.from('test_attempts').select('*').eq('user_id',uid).eq('module_id',m.id).eq('kind','mock').maybeSingle()),DS.run(DS.sb.from('mock_sessions').select('*').eq('user_id',uid).eq('module_id',m.id).maybeSingle())]);
 const mins=m.mins||30,need=Math.ceil(m.nt*DS.PASS);
 if(att){const S=att.answers||m.keys.map(()=>[]);return DS.view(`<div class="page" style="max-width:820px">${top}${tabs}<div class="res ${att.score/att.total>=DS.PASS?'p':'f'}"><div class="kicker">Тапсырылды · ${DS.fmt(att.created_at)}</div><div class="big">${att.score} / ${att.total}</div><p style="margin:6px 0 0">${att.late?'Уақыт біткеннен кейін жіберілді: мұғалім ескереді. ':''}Тест бір рет тапсырылады.</p></div>${qHTML(m,'review',S)}</div>`)}
 const start=async()=>{const r=await DS.run(DS.sb.rpc('start_mock',{p_module:m.id,p_mins:mins}));run(new Date(r.ends_at)-new Date(r.now))};
 DS.ACT.mstart=async b=>{DS.btnBusy(b,true);try{await start()}catch(e){DS.btnBusy(b,false);throw e}};
 if(!ses)return DS.view(`<div class="page" style="max-width:820px">${top}${tabs}<div class="card"><h3 style="font-size:22px;margin-bottom:12px">Айлық сынақ тест</h3><ul class="mut" style="line-height:1.9;padding-left:20px;margin:0 0 20px"><li>Сұрақ саны: <b>${m.nt}</b></li><li>Уақыты: <b>${mins} минут</b>. Бастағаннан кейін таймер тоқтамайды, бетті жапсаңыз да.</li><li>Тест <b>бір рет</b> тапсырылады.</li><li>Өту шегі: <b>${need} / ${m.nt}</b> (60 %).</li></ul><button class="btn lg" data-act="mstart">Тестті бастау</button></div></div>`);
 run(new Date(ses.ends_at)-Date.now());
 function run(remain){
  const end=Date.now()+remain,key='ds_mock_'+uid+'_'+m.id;let S;try{S=JSON.parse(localStorage.getItem(key))}catch(e){}if(!Array.isArray(S)||S.length!==m.nt)S=m.keys.map(()=>[]);let fin=false,iv;
  DS.view(`<div class="page" style="max-width:820px">${top}<div class="timer" id="tm"><span>${ic('clock')} Қалған уақыт</span><b id="tt">--:--</b><button class="btn wht sm" data-act="mfin">Аяқтау</button></div><div id="qs">${qHTML(m,'run',S)}</div></div>`,{keep:true});
  DS.ACT.pick=b=>{const q=+b.dataset.q,l=b.dataset.l,multi=kmulti(m.keys[q]);let s=S[q];if(multi)s=S[q]=s.includes(l)?s.filter(x=>x!==l):[...s,l];else s=S[q]=s[0]===l?[]:[l];
   $$('.ab',b.parentElement).forEach(x=>x.classList.toggle('s',s.includes(x.dataset.l)));try{localStorage.setItem(key,JSON.stringify(S))}catch(e){}};
  const submit=async auto=>{if(fin)return;fin=true;clearInterval(iv);const sc=score(m,S);
   try{await DS.run(DS.sb.rpc('submit_mock',{p_module:m.id,p_answers:S,p_score:sc,p_total:m.nt}));try{localStorage.removeItem(key)}catch(e){}
    await DS.saveProgress(m,{viewed:m.nc,best_score:sc,best_total:m.nt,attempts:1});if(auto)DS.toast('Уақыт бітті. Тест жіберілді');DS.resolve()}
   catch(e){fin=false;iv=setInterval(tick,500);throw e}};
  DS.ACT.mfin=async()=>{const un=S.filter(x=>!x.length).length;if(await DS.confirm('Тестті аяқтау','Аяқтағаннан кейін өзгерту мүмкін емес.'+(un?' Жауапсыз сұрақ: '+un+'.':''),'Аяқтау'))submit(false)};
  const tick=()=>{const r=Math.max(0,end-Date.now()),mm=Math.floor(r/60000),ss=Math.floor(r%60000/1000);const t=$('#tt');if(!t)return clearInterval(iv);t.textContent=String(mm).padStart(2,'0')+':'+String(ss).padStart(2,'0');$('#tm').classList.toggle('low',r<120000);if(r<=0)submit(true).catch(e=>DS.toast(DS.errMsg(e),true))};
  iv=setInterval(tick,500);tick();DS.clean=()=>clearInterval(iv)}
}

/* ---------- жазбалар ---------- */
async function notesView(m,top,tabs){
 const uid=DS.S.profile.id,n=await DS.run(DS.sb.from('notes').select('body,updated_at').eq('user_id',uid).eq('module_id',m.id).maybeSingle());
 DS.view(`<div class="page" style="max-width:820px">${top}${tabs}<div class="card"><div class="fld" style="margin:0"><label for="nb">Осы тақырып бойынша жеке жазбаларың</label><textarea class="txa" id="nb" style="min-height:260px" placeholder="Маңызды терминдер, сұрақтар, формулалар…" maxlength="8000">${esc(n?n.body:'')}</textarea><span class="hint" id="ns">${n?'Соңғы сақтау: '+DS.fmt(n.updated_at):'Автоматты түрде сақталады'}</span></div></div></div>`,{keep:true});
 const sv=DS.debounce(async()=>{try{await DS.run(DS.sb.from('notes').upsert({user_id:uid,module_id:m.id,body:$('#nb').value,updated_at:new Date().toISOString()},{onConflict:'user_id,module_id'}));$('#ns').textContent='Сақталды ✓'}catch(e){$('#ns').textContent='Сақталмады: '+DS.errMsg(e)}},900);
 $('#nb').addEventListener('input',()=>{$('#ns').textContent='Сақталуда…';sv()});
}

/* ---------- үй жұмысы ---------- */
const stPill=s=>!s?'<span class="pill gray">Тапсырылмаған</span>':s.status==='graded'?`<span class="pill">${ic('check')} Бағаланды</span>`:s.status==='returned'?'<span class="pill warn">Қайта орындау керек</span>':'<span class="pill dark">Тексерілуде</span>';
DS.route(/^\/homework$/,async()=>{
 const uid=DS.S.profile.id;
 const[as,subs]=await Promise.all([DS.run(DS.sb.from('assignments').select('*').order('created_at',{ascending:false})),DS.run(DS.sb.from('submissions').select('*').eq('user_id',uid))]);
 const sm=new Map(subs.map(s=>[s.assignment_id,s]));DS.HW={as,sm};
 DS.view(`<div class="page" style="max-width:860px">${head('Үй жұмысы','Мұғалім берген тапсырмалар мен бағаларың.')}${as.length?as.map((a,i)=>{const s=sm.get(a.id),late=a.due_at&&new Date(a.due_at)<new Date()&&(!s||s.status==='returned');
 return`<div class="card rv" style="--i:${Math.min(i,6)};margin-bottom:16px"><div class="row sp"><div class="row" style="gap:8px">${stPill(s)}${late?'<span class="pill bad">Мерзімі өтті</span>':''}${a.module_id&&DS.byId.get(a.module_id)?`<span class="pill gray">${esc(DS.byId.get(a.module_id).s)}</span>`:''}</div><span class="xs mut">${a.due_at?'Мерзімі: '+DS.fmt(a.due_at):'Мерзімсіз'}</span></div>
 <h3 style="font-size:21px;margin:12px 0 6px">${esc(a.title)}</h3>${a.description?`<p class="mut" style="margin:0 0 12px;white-space:pre-wrap">${esc(a.description)}</p>`:''}
 ${s&&s.status==='graded'?`<div class="card tint flat" style="padding:16px 18px;margin-bottom:12px"><div class="row sp"><b>Бағаң</b><b style="font-size:22px;color:var(--g700)">${s.score} / ${a.max_score}</b></div>${s.feedback?`<p class="sm" style="margin:8px 0 0;white-space:pre-wrap">${esc(s.feedback)}</p>`:''}</div>`:''}
 ${s&&s.status==='returned'&&s.feedback?`<div class="card flat sm" style="background:#FFF3DC;border:0;margin-bottom:12px;white-space:pre-wrap"><b>Мұғалім пікірі:</b> ${esc(s.feedback)}</div>`:''}
 ${!s||s.status!=='graded'?`<button class="btn ${s?'soft':''}" data-act="hw" data-id="${a.id}">${ic('up')}${s?'Жауапты өзгерту':'Жауап жіберу'}</button>`:''}</div>`}).join(''):`<div class="card empty">${ic('clip')}<h3>Әзірге тапсырма жоқ</h3><p>Мұғалім жаңа тапсырма бергенде осында көрінеді.</p></div>`}</div>`);
},'student');
DS.ACT.hw=b=>{const a=DS.HW.as.find(x=>x.id===b.dataset.id),s=DS.HW.sm.get(a.id);
 DS.modal(`<h3>${esc(a.title)}</h3><p class="mut sm" style="margin:0 0 18px">Жауабыңды жазыңыз немесе сурет/PDF тіркеңіз (8 МБ-қа дейін).</p><form data-form="hwsend" data-id="${a.id}">
 <div class="fld"><label>Жауап</label><textarea class="txa" name="body" maxlength="6000" placeholder="Жауабың…">${esc(s?s.body:'')}</textarea></div>
 <div class="fld"><label>Файл (міндетті емес)</label><input class="inp" type="file" name="file" accept="image/jpeg,image/png,image/webp,application/pdf">${s&&s.file_path?'<span class="hint">Бұрын файл жүктелген. Жаңасын таңдасаңыз, ауыстырылады.</span>':''}</div>
 <div class="row" style="justify-content:flex-end"><button type="button" class="btn ghost" data-act="close">Бас тарту</button><button class="btn" type="submit">Жіберу</button></div></form>`)};
DS.ACT.hwsend=async f=>{
 const id=f.dataset.id,uid=DS.S.profile.id,body=f.body.value.trim(),file=f.file.files[0],old=DS.HW.sm.get(id);
 if(!body&&!file&&!(old&&old.file_path))return DS.toast('Жауап жазыңыз немесе файл тіркеңіз',true);
 if(file&&file.size>8*1024*1024)return DS.toast('Файл 8 МБ-тан үлкен',true);
 const b=f.querySelector('[type=submit]');DS.btnBusy(b,true);
 try{let path=old?old.file_path:null;
  if(file){const ext=(file.name.split('.').pop()||'bin').toLowerCase().replace(/[^a-z0-9]/g,'').slice(0,5);path=uid+'/'+id+'-'+Date.now()+'.'+ext;
   await DS.run(DS.sb.storage.from('homework').upload(path,file,{contentType:file.type,upsert:false}))}
  await DS.run(DS.sb.from('submissions').upsert({assignment_id:id,user_id:uid,body,file_path:path,status:'submitted',score:null,graded_at:null,submitted_at:new Date().toISOString()},{onConflict:'assignment_id,user_id'}));
  DS.closeModal();DS.toast('Жауап жіберілді');DS.resolve()}catch(e){DS.btnBusy(b,false);throw e}};

/* ---------- нәтижелер ---------- */
DS.route(/^\/results$/,async()=>{
 const a=DS.S.att,subs=await DS.run(DS.sb.from('submissions').select('score,assignment_id,status').eq('user_id',DS.S.profile.id).eq('status','graded'));
 const last=a.slice(0,10).reverse();
 DS.view(`<div class="page">${head('Нәтижелер','Барлық тест әрекеттерің мен үй жұмысының бағалары.')}
 ${last.length?`<div class="card rv" style="--i:1;margin-bottom:20px"><div class="kicker">Соңғы тесттер, %</div><div class="bars" style="margin-top:22px">${last.map(x=>{const p=DS.pct(x.score,x.total);return`<div style="height:${Math.max(p,4)}%;animation-delay:${Math.random()*.3}s" title="${p}%"><span>${p}</span></div>`}).join('')}</div></div>`:''}
 <div class="card rv" style="--i:2">${a.length?`<div class="scroll-x"><table class="tbl"><thead><tr><th>Сабақ</th><th>Түрі</th><th>Нәтиже</th><th>Күні</th></tr></thead><tbody>${a.map(x=>{const m=DS.byId.get(x.module_id),p=DS.pct(x.score,x.total);return`<tr><td class="b">${esc(m?m.t:'#'+x.module_id)}</td><td>${x.kind==='mock'?'<span class="pill dark">Айлық</span>':'<span class="pill gray">Модуль</span>'}</td><td><span class="pill ${p>=60?'':'warn'}">${x.score} / ${x.total} · ${p}%</span></td><td class="mut">${DS.fmt(x.created_at)}</td></tr>`}).join('')}</tbody></table></div>`:`<div class="empty">${ic('chart')}<h3>Әзірге тест тапсырылған жоқ</h3><p>Сабақтағы тестті орындап көр.</p><a class="btn soft" href="#/lessons">Сабақтарға өту</a></div>`}</div>
 ${subs.length?`<p class="mut sm" style="margin-top:18px">Бағаланған үй жұмысы: <b>${subs.length}</b></p>`:''}</div>`);
},'student');

/* ---------- профиль (оқушы мен мұғалімге ортақ) ---------- */
DS.route(/^\/profile$/,async()=>{
 const p=DS.S.profile,own=DS.CK.filter(c=>DS.ent(c));
 DS.view(`<div class="page" style="max-width:720px">${head('Профиль','Жеке деректер мен қауіпсіздік.')}
 <div class="card rv" style="--i:1;margin-bottom:20px"><div class="row" style="gap:16px;margin-bottom:20px"><span class="av" style="width:60px;height:60px;font-size:22px">${esc(DS.initials(p.full_name))}</span><div><h3 style="font-size:22px">${esc(p.full_name)}</h3><div class="mut sm">@${esc(p.login)} · ${p.role==='teacher'?'Мұғалім':p.grade+'-сынып'}</div></div></div>
  <form data-form="saveprof"><div class="two"><div class="fld"><label>Аты-жөні</label><input class="inp" name="full_name" value="${esc(p.full_name)}" maxlength="80" required></div>${p.role==='teacher'?'':`<div class="fld"><label>Сынып</label><select class="sel" name="grade">${[5,6,7,8,9,10,11].map(g=>`<option ${g===p.grade?'selected':''}>${g}</option>`).join('')}</select></div>`}</div><button class="btn" type="submit">Сақтау</button></form></div>
 <div class="card rv" style="--i:2;margin-bottom:20px"><h3 style="font-size:19px;margin-bottom:14px">Құпиясөзді өзгерту</h3><form data-form="savepw"><div class="two"><div class="fld"><label>Жаңа құпиясөз</label><input class="inp" type="password" name="p1" autocomplete="new-password" minlength="8" required></div><div class="fld"><label>Қайталаңыз</label><input class="inp" type="password" name="p2" autocomplete="new-password" required></div></div><button class="btn soft" type="submit">Өзгерту</button></form></div>
 ${p.role==='student'?`<div class="card rv" style="--i:3;margin-bottom:20px"><div class="row sp"><div><h3 style="font-size:19px">Курстарым</h3><p class="mut sm" style="margin:4px 0 0">${own.length?own.map(c=>DS.CS[c]).join(' · '):'Әзірге ашық курс жоқ'}</p></div>${codeBtn()}</div></div>`:''}
 <button class="btn danger" data-act="logout">${ic('out')}Жүйеден шығу</button></div>`);
});
DS.ACT.saveprof=async f=>{const p=DS.S.profile,u={full_name:f.full_name.value.trim().replace(/\s+/g,' ')};if(u.full_name.length<2)return DS.toast('Аты-жөні тым қысқа',true);if(f.grade)u.grade=+f.grade.value;
 await DS.run(DS.sb.from('profiles').update(u).eq('id',p.id));Object.assign(p,u);DS.shell=null;DS.toast('Сақталды');DS.resolve()};
DS.ACT.savepw=async f=>{if(f.p1.value.length<8)return DS.toast('Құпиясөз кемінде 8 таңба',true);if(f.p1.value!==f.p2.value)return DS.toast('Құпиясөздер сәйкес емес',true);
 const b=f.querySelector('[type=submit]');DS.btnBusy(b,true);try{await DS.run(DS.sb.auth.updateUser({password:f.p1.value}));f.reset();DS.toast('Құпиясөз өзгертілді')}finally{DS.btnBusy(b,false)}};
})();
