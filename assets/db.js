/* Деректер қабаты: Supabase клиенті, курстар құрылымы, слайд пакеттері, қолжетімділік */
(function(){
'use strict';
const DS=window.DS,{$,esc}=DS;
DS.S={profile:null,ents:[],grants:new Set(),prog:new Map(),att:[]};

DS.loadData=async()=>{
 if(DS.D)return DS.D;
 const r=await fetch('data.json',{cache:'no-cache'});if(!r.ok)throw new Error('data.json жүктелмеді ('+r.status+')');
 const d=await r.json();DS.D=d;DS.mods=[];d.secs.forEach(s=>s.m.forEach(m=>{if(!m._n){const a=m.k;m.k=m.s;m.s=a;m._n=1}m.sec=s.t;DS.mods.push(m)}));DS.byId=new Map(DS.mods.map(m=>[m.id,m]));
 DS.first={};DS.CK.forEach(c=>{const f=DS.mods.find(m=>m.k===c&&!m.mt);if(f)DS.first[c]=f.id});
 return d};
DS.courseSecs=c=>DS.D.secs.map(s=>({t:s.t,m:s.m.filter(m=>m.k===c&&!m.mt)})).filter(s=>s.m.length);
DS.courseMods=c=>DS.mods.filter(m=>m.k===c&&!m.mt);
DS.mockMods=()=>DS.mods.filter(m=>m.mt||m.k==='mock');

/* слайд пакеті: бір файл ішінде тізбектелген webp, көлемдері m.sz */
DS.pack=m=>{
 if(m._p)return m._p;
 m._p=fetch('p/'+m.id+'.webp').then(r=>{if(!r.ok)throw new Error('Слайдтар жүктелмеді ('+r.status+')');return r.arrayBuffer()}).then(b=>{
  const need=m.sz.reduce((a,z)=>a+z,0);if(b.byteLength<need)throw new Error('Файл толық жүктелмеді. Бетті жаңартып көріңіз');
  let o=0;m.u=m.sz.map(z=>{const u=URL.createObjectURL(new Blob([b.slice(o,o+z)],{type:'image/webp'}));o+=z;return u})}).catch(e=>{m._p=null;throw e});
 return m._p};

/* қолжетімділік */
DS.ent=c=>DS.S.ents.find(e=>e.course===c);
DS.canOpen=m=>{
 if(DS.S.profile.role==='teacher')return true;
 if(m.k==='mock'||m.mt)return DS.S.ents.length>0;
 const e=DS.ent(m.k);if(!e)return false;
 if(e.mode==='open')return true;
 return DS.S.grants.has(m.id)||DS.first[m.k]===m.id};
DS.lockReason=m=>{if(m.k==='mock'||m.mt)return'Курсқа код енгізіңіз';return DS.ent(m.k)?'Мұғалім ашады':'Курсқа код керек'};

/* оқушының деректерін жүктеу */
DS.loadMine=async()=>{
 const sb=DS.sb,u=DS.S.profile.id;
 const[e,g,p,a]=await Promise.all([
  DS.run(sb.from('entitlements').select('*').eq('user_id',u)),
  DS.run(sb.from('module_grants').select('module_id').eq('user_id',u)),
  DS.run(sb.from('progress').select('*').eq('user_id',u)),
  DS.run(sb.from('test_attempts').select('id,module_id,kind,score,total,created_at').eq('user_id',u).order('created_at',{ascending:false}).limit(300))]);
 DS.S.ents=e||[];DS.S.grants=new Set((g||[]).map(x=>x.module_id));DS.S.prog=new Map((p||[]).map(x=>[x.module_id,x]));DS.S.att=a||[]};
DS.isDone=m=>{const p=DS.S.prog.get(m.id);return !!(p&&p.done)};
DS.modPct=m=>{const p=DS.S.prog.get(m.id);if(!p)return 0;if(p.done)return 100;return DS.pct(Math.min(p.viewed||0,m.nc),m.nc)};

DS.saveProgress=async(m,patch)=>{
 if(DS.S.profile.role==='teacher')return;
 const cur=DS.S.prog.get(m.id)||{user_id:DS.S.profile.id,module_id:m.id,viewed:0,total:m.nc,done:false,best_score:null,best_total:null,attempts:0};
 const row={...cur,...patch,total:m.nc,updated_at:new Date().toISOString()};
 if(patch.viewed!=null)row.viewed=Math.max(cur.viewed||0,patch.viewed);
 const slidesOK=row.viewed>=m.nc,testOK=!m.nt||(row.best_total&&row.best_score/row.best_total>=DS.PASS);
 row.done=!!(slidesOK&&testOK);
 DS.S.prog.set(m.id,row);
 await DS.run(DS.sb.from('progress').upsert({user_id:row.user_id,module_id:row.module_id,viewed:row.viewed,total:row.total,done:row.done,best_score:row.best_score,best_total:row.best_total,attempts:row.attempts,updated_at:row.updated_at},{onConflict:'user_id,module_id'}))};

DS.touch=()=>{const p=DS.S.profile;if(!p)return;DS.sb.from('profiles').update({last_seen:new Date().toISOString()}).eq('id',p.id).then(()=>{})};
DS.redeem=async code=>{const r=await DS.run(DS.sb.rpc('redeem_code',{p_code:code}));await DS.loadMine();return r};

DS.badge=async()=>{
 try{const p=DS.S.profile;let n=0;
  if(p.role==='teacher'){const r=await DS.sb.from('submissions').select('id',{count:'exact',head:true}).eq('status','submitted');n=r.count||0}
  else{const[a,s]=await Promise.all([DS.run(DS.sb.from('assignments').select('id')),DS.run(DS.sb.from('submissions').select('assignment_id,status').eq('user_id',p.id))]);
   const m=new Map((s||[]).map(x=>[x.assignment_id,x.status]));n=(a||[]).filter(x=>!m.has(x.id)||m.get(x.id)==='returned').length}
  DS.setBadge(n)}catch(e){}};

/* ---------- іске қосу ---------- */
DS.boot=async()=>{
 const c=DS.cfg;
 window.addEventListener('hashchange',()=>DS.resolve());
 if(!c.SUPABASE_URL||!c.SUPABASE_ANON_KEY||!window.supabase){
  DS.noBackend=true;
  const p=(location.hash||'#/').slice(1);
  if(p==='/'||p==='')return DS.landing();
  return DS.mount(`<div class="auth"><div class="art">${DS.logo()}<div><h2>Платформа әлі байланыстырылмаған</h2><p>Supabase баптауы толтырылмаған.</p></div><div></div></div><div class="box"><div style="max-width:420px"><h1 style="font-size:28px;margin-bottom:10px">Дерекқорды қосу керек</h1><p class="mut">Администратор <b>assets/config.js</b> файлына Supabase URL мен anon кілтін енгізіп, сайтты қайта жариялауы тиіс. Нұсқаулық: <b>SETUP.md</b>.</p><a class="btn" href="#/" style="margin-top:14px">Басты бет</a></div></div></div>`);
 }
 DS.sb=window.supabase.createClient(c.SUPABASE_URL,c.SUPABASE_ANON_KEY,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:false}});
 let last=null;
 const apply=async session=>{
  try{
   if(!session){DS.S={profile:null,ents:[],grants:new Set(),prog:new Map(),att:[]};DS.shell=null;last=null;return DS.resolve()}
   if(last===session.user.id&&DS.S.profile)return;
   const prof=await DS.run(DS.sb.from('profiles').select('*').eq('id',session.user.id).maybeSingle());
   if(!prof){await DS.sb.auth.signOut();DS.toast('Профиль табылмады. Қайта тіркеліңіз',true);return}
   DS.S.profile=prof;last=prof.id;
   await DS.loadData();if(prof.role==='student')await DS.loadMine();
   DS.touch();DS.shell=null;await DS.resolve();DS.badge();
  }catch(e){console.error(e);DS.mount(`<div class="auth"><div class="box" style="grid-column:1/-1"><div style="max-width:420px;text-align:center"><h1 style="font-size:26px">Жүктеу қатесі</h1><p class="mut">${esc(DS.errMsg(e))}</p><button class="btn" onclick="location.reload()">Қайта жүктеу</button> <button class="btn ghost" data-act="logout">Шығу</button></div></div></div>`)}
 };
 DS.sb.auth.onAuthStateChange((ev,session)=>{if(ev==='TOKEN_REFRESHED'||ev==='INITIAL_SESSION')return;setTimeout(()=>apply(session),0)});
 const{data:{session}}=await DS.sb.auth.getSession();
 DS.loadData().catch(()=>{});
 await apply(session);
};
})();
