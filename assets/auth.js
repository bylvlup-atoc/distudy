/* Басты бет, кіру/тіркелу, қабық және маршрутизатор */
(function(){
'use strict';
const DS=window.DS,{$,$$,esc,ic}=DS;
const DOM='@distudy.kz';
const toEmail=l=>String(l).trim().toLowerCase()+DOM;

/* ---------- байланыс ---------- */
const WA='77023610004',WA_T='+7 702 361 00 04',IG='karabayeva_diana';
const waUrl=t=>'https://wa.me/'+WA+(t?'?text='+encodeURIComponent(t):'');
const igUrl='https://instagram.com/'+IG;
const I_WA='<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.7.8-.8 1-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.7-1.4.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.4.8 3.2.6a2.8 2.8 0 0 0 1.8-1.3 2.3 2.3 0 0 0 .2-1.3c-.1-.1-.3-.2-.5-.3z"/></svg>';
const I_IG='<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/></svg>';
DS.contacts={WA,WA_T,IG,waUrl,igUrl,I_WA,I_IG};
const ext='target="_blank" rel="noopener"';

DS.mount=h=>{$('#root').innerHTML=h;DS.shell=null;DS.afterRender()};

/* ---------- лендинг ---------- */
DS.landing=()=>{
 const cc=[['nat','Жаратылыстану','6-сынып','Зерттеу әдістері, карта және Жер, заттар мен химия, энергия, тірі ағза және экожүйе.'],
 ['bio','Биология','7–8-сынып','Экожүйелер, тозаңдану мен ұрықтану, онтогенез. Жаңа тақырыптар үнемі қосылады.'],
 ['onat','Жаратылыстану олимпиада','5–6-сынып','Олимпиада сұрақтары, дұрыс жауап және түсіндірме, жеке тест модулі.'],
 ['obio','Биология олимпиада','Биологияның 7 бөлімі','Ботаника, зоология, генетика, экология және т.б. Сурет, кесте, график дәлелдері.']];
 const pc=[['НЗМ-ге дайындық','6-сынып → 7-сынып','НЗМ-ге түсу емтиханы форматындағы жаратылыстану тесттері, түсіндірмесімен.',0,'chart','assets/nis-logo.png'],
 ['ҰБТ: Биология','10–11-сынып','ҰБТ форматындағы тесттер, тақырыптық модульдер, сынақ ҰБТ және талдау.',1,'leaf'],
 ['Олимпиадаға дайындық','5–11-сынып','Облыстық және республикалық олимпиада есептері, мұғаліммен жеке жұмыс.',0,'spark'],
 ['Жеке сабақ','Онлайн · кез келген сынып','Түсінбеген тақырыпты мұғаліммен бірге жеке талдау. Уақытты WhatsApp арқылы келісеміз.',0,'users']];
 const ft=[['layers','Презентация мен тест','Әр тақырыпта оқулық негізіндегі слайдтар және НЗМ форматындағы тапсырмалар.'],
 ['chart','Прогресс көрінеді','Қай сабақ аяқталды, қай тестте қанша балл алдың — барлығы бір жерде.'],
 ['clip','Үй жұмысы онлайн','Тапсырманы алып, жауабыңды немесе суретін жіберіп, мұғалімнің бағасын көр.'],
 ['users','Мұғалім қасыңда','Мұғалім нәтижеңді қадағалап, келесі сабақты ашып, пікір жазады.'],
 ['shield','Жеке кабинет','Әр оқушының өз логині мен паролі бар. Деректер басқаға көрінбейді.'],
 ['spark','Кез келген құрылғыда','Телефонда, планшетте немесе компьютерде бірдей ыңғайлы ашылады.']];
 DS.mount(`<div class="view">
 <header class="nav"><div class="in">${DS.logo()}<nav class="lk"><a class="h" href="#courses" data-act="scroll">Курстар</a><a class="h" href="#how" data-act="scroll">Қалай жұмыс істейді</a><a class="h" href="#feat" data-act="scroll">Мүмкіндіктер</a><a class="h" href="#prep" data-act="scroll">ҰБТ · НЗМ</a><a class="h" href="#contact" data-act="scroll">Байланыс</a><a class="soc" href="${igUrl}" ${ext} aria-label="Instagram">${I_IG}</a><a class="soc wa" href="${waUrl('Сәлеметсіз бе! DiStudy туралы сұрағым бар.')}" ${ext} aria-label="WhatsApp">${I_WA}</a><a href="#/login" class="btn sm">Кіру</a></nav></div></header>
 <section class="hero"><div class="wrap"><span class="pill rv">Жаратылыстану · Биология · НЗМ · ҰБТ</span>
 <h1 class="rv" style="--i:1">Табиғатты<br><span style="white-space:nowrap">қадам-қадаммен</span> меңгер</h1>
 <p class="rv" style="--i:2">Әр модульде сапалы презентация мен тест. Оқулық материалы, суреттер және НЗМ/ҰБТ форматындағы сұрақтар бір жерде.</p>
 <div class="row rv" style="--i:3;justify-content:center"><a class="btn lg" href="#/register">Тіркелу</a><a class="btn lg ghost" href="#/login">Кіру</a><a class="btn lg wa" href="${waUrl('Сәлеметсіз бе! DiStudy курстары туралы білгім келеді.')}" ${ext}>${I_WA}WhatsApp</a></div>
 <div class="mock rv" style="--i:4"><div class="dots"><i></i><i></i><i></i></div><div class="scr"><div class="sb"><div class="b mut xs" style="padding:4px 12px;letter-spacing:.06em">ЖАРАТЫЛЫСТАНУ</div><div class="a">§19 Молекула мен атом</div><div>§20 Қарапайым және күрделі заттар</div><div>§21 Қайнау температурасы</div></div>
 <div class="ct"><div class="kicker">Мысал сұрақ · Биология</div><h3 style="font-size:23px;margin:8px 0 18px;max-width:520px">Қоректік тізбекте бір деңгейден келесіге энергияның қанша бөлігі өтеді?</h3><div id="dq">${['1 %','10 %','50 %','90 %'].map((t,i)=>`<span class="q-opt" data-act="demo" data-i="${i}"><b>${'ABCD'[i]}</b>${t}</span>`).join('')}</div><p id="dn" class="mut sm" style="min-height:22px;margin:10px 0 0">Жауапты таңдап көр</p></div></div></div></div></section>
 <section class="sec" id="courses"><div class="wrap"><h2 class="on-scroll">Курстар</h2><p class="lead on-scroll">Әр курс бөлек ашылады. Керегін таңдап, оқуды бастаңыз.</p><div class="grid4">${cc.map((c,i)=>`<div class="cc on-scroll" style="transition-delay:${i*70}ms"><div class="ico">${ic(i%2?'leaf':'book')}</div><div class="kicker">${c[2]}</div><h3>${c[1]}</h3><p>${c[3]}</p></div>`).join('')}</div></div></section>
 <section class="sec" id="prep" style="padding-top:0"><div class="wrap"><h2 class="on-scroll">Емтиханға дайындық</h2><p class="lead on-scroll">НЗМ-ге түсу және ҰБТ-ға дайындық. Орынды WhatsApp арқылы алдын ала брондаңыз.</p><div class="grid4">${pc.map((c,i)=>`<div class="cc on-scroll" style="transition-delay:${i*70}ms">${c[5]?`<img class="plogo" src="${c[5]}" alt="Назарбаев Зияткерлік мектептері" width="96" height="103" loading="lazy">`:`<div class="ico">${ic(c[4])}</div>`}<div class="kicker">${c[1]}${c[3]?' <span class="pill warn" style="margin-left:6px">Жақында</span>':''}</div><h3>${c[0]}</h3><p>${c[2]}</p><a class="btn sm wa" style="margin-top:18px" href="${waUrl('Сәлеметсіз бе! «'+c[0]+'» курсына жазылғым келеді.')}" ${ext}>${I_WA}WhatsApp арқылы жазылу</a></div>`).join('')}</div></div></section>
 <section class="sec" id="how" style="background:var(--g50)"><div class="wrap"><h2 class="on-scroll">Қалай жұмыс істейді</h2><p class="lead on-scroll">Үш қадам: оқы, тапсыр, алға жыл.</p><div class="steps">${[['01','Тіркел','Логин мен пароль ойлап тап. Профиль бірден ашылады.'],['02','Кодты енгізу','Мұғалімнен алған активация кодын енгіз, курс ашылады.'],['03','Оқы және тапсыр','Слайдтарды қара, тестті орында, үй жұмысын жібер.']].map((s,i)=>`<div class="on-scroll" style="transition-delay:${i*90}ms"><div class="n">${s[0]}</div><h3>${s[1]}</h3><p>${s[2]}</p></div>`).join('')}</div></div></section>
 <section class="sec" id="feat"><div class="wrap"><h2 class="on-scroll">Бәрі бір платформада</h2><p class="lead on-scroll">Оқушыға ыңғайлы, мұғалімге түсінікті.</p><div class="feat">${ft.map((f,i)=>`<div class="card flat on-scroll" style="transition-delay:${(i%3)*80}ms"><span class="num">${ic(f[0])}</span><h3>${f[1]}</h3><p>${f[2]}</p></div>`).join('')}</div></div></section>
 <section class="sec" id="contact" style="padding-top:0"><div class="wrap"><h2 class="on-scroll">Байланыс</h2><p class="lead on-scroll">Сұрағыңыз болса, жазыңыз. Әдетте бір күн ішінде жауап береміз.</p><div class="ctc">
 <a class="cc on-scroll" href="${waUrl('Сәлеметсіз бе! DiStudy туралы сұрағым бар.')}" ${ext}><div class="ico wa">${I_WA}</div><div class="kicker">WhatsApp</div><h3>${WA_T}</h3><p>Басыңыз, чат бірден ашылады.</p></a>
 <a class="cc on-scroll" style="transition-delay:70ms" href="${igUrl}" ${ext}><div class="ico ig">${I_IG}</div><div class="kicker">Instagram</div><h3>@${IG}</h3><p>Жаңалықтар, пайдалы посттар мен нәтижелер.</p></a>
 </div></div></section>
 <section class="sec" style="padding-top:0"><div class="wrap"><div class="cta on-scroll"><h2>Бастауға дайынсың ба?</h2><p>Бір минутта тіркеліп, оқуды баста.</p><a class="btn wht lg" href="#/register">Тегін тіркелу</a></div><div class="foot"><span>© ${new Date().getFullYear()} DiStudy · Жаратылыстану мен Биология</span><span><a href="${igUrl}" ${ext}>Instagram: @${IG}</a> · <a href="${waUrl()}" ${ext}>WhatsApp: ${WA_T}</a></span></div></div></section>
 <a class="fab" href="${waUrl('Сәлеметсіз бе! DiStudy туралы сұрағым бар.')}" ${ext} aria-label="WhatsApp-қа жазу">${I_WA}</a></div>`);
};
DS.ACT.demo=b=>{$$('#dq .q-opt').forEach(x=>x.classList.remove('ok','bad'));const ok=b.dataset.i==='1';b.classList.add(ok?'ok':'bad');$('#dn').textContent=ok?'Дұрыс! Қалғаны тіршілікке жұмсалып, жылу болып шығады (10 % ережесі).':'Қате. Қайта байқап көр.'};
DS.ACT.scroll=(b,e)=>{const t=$(b.getAttribute('href'));if(t)t.scrollIntoView({behavior:'smooth'})};

/* ---------- кіру / тіркелу ---------- */
const side=(t,p)=>`<div class="art">${DS.logo()}<div><h2>${t}</h2><p>${p}</p></div><div class="xs" style="display:flex;gap:14px;flex-wrap:wrap"><a style="color:#7FBFA0" href="${igUrl}" ${ext}>Instagram: @${IG}</a><a style="color:#7FBFA0" href="${waUrl()}" ${ext}>WhatsApp: ${WA_T}</a></div></div>`;
DS.authView=mode=>{
 const reg=mode==='/register';
 DS.mount(`<div class="auth view">${side(reg?'Бір минутта тіркел де, оқуды баста':'Қайта оралғаныңа қуаныштымыз','Слайдтар, тесттер, үй жұмысы және нәтижелерің — бәрі жеке кабинетте.')}
 <div class="box"><form data-form="${reg?'register':'login'}" novalidate autocomplete="on">
 <h1>${reg?'Тіркелу':'Кіру'}</h1><p class="mut" style="margin:0 0 26px">${reg?'Өз логиніңді және құпиясөзіңді ойлап тап.':'Логиніңді және құпиясөзіңді енгіз.'}</p>
 ${reg?`<div class="fld"><label for="fn">Аты-жөні</label><input class="inp" id="fn" name="full_name" autocomplete="name" placeholder="Мысалы, Айдана Серікова" maxlength="80" required></div>`:''}
 <div class="fld"><label for="lg">Логин</label><input class="inp" id="lg" name="login" autocomplete="username" autocapitalize="none" spellcheck="false" placeholder="aidana.s" maxlength="24" required>${reg?'<span class="hint">3–24 таңба: латын әріптері, сандар, нүкте, сызықша</span>':''}</div>
 ${reg?`<div class="fld"><label for="gr">Сынып</label><select class="sel" id="gr" name="grade" required><option value="">Таңдаңыз</option>${[5,6,7,8,9,10,11].map(g=>`<option>${g}</option>`).join('')}</select></div>`:''}
 <div class="fld"><label for="pw">Құпиясөз</label><input class="inp" id="pw" name="password" type="password" autocomplete="${reg?'new-password':'current-password'}" placeholder="${reg?'Кемінде 8 таңба':'••••••••'}" required>${reg?'<div class="meter"><i id="mt"></i></div>':''}</div>
 ${reg?`<div class="fld"><label for="pw2">Құпиясөзді қайталаңыз</label><input class="inp" id="pw2" name="password2" type="password" autocomplete="new-password" required></div>`:''}
 <div class="err sm" id="ferr" style="color:var(--bad);min-height:20px;margin-bottom:8px" role="alert"></div>
 <button class="btn lg" type="submit" style="width:100%">${reg?'Тіркелу':'Кіру'}</button>
 <p class="alt">${reg?'Тіркелгіңіз бар ма? <a href="#/login">Кіру</a>':'Тіркелмегенсіз бе? <a href="#/register">Тіркелу</a>'}</p><p class="alt" style="margin-top:8px"><a href="#/" style="color:var(--mut);font-weight:500">← Басты бетке</a></p></form></div></div>`);
 if(reg)$('#pw').addEventListener('input',e=>{const v=e.target.value;let s=0;if(v.length>=8)s++;if(v.length>=12)s++;if(/[A-ZА-Я]/.test(v)&&/[a-zа-я]/.test(v))s++;if(/\d/.test(v))s++;if(/[^\w]/.test(v))s++;const m=$('#mt');m.style.width=Math.min(100,s*22)+'%';m.style.background=s<2?'#E0A030':s<4?'#34C77B':'#14795A'});
 setTimeout(()=>($(reg?'#fn':'#lg')||{}).focus&&$(reg?'#fn':'#lg').focus(),60);
};
const ferr=t=>{const e=$('#ferr');if(e)e.textContent=t||''};
DS.ACT.login=async f=>{
 const login=f.login.value.trim().toLowerCase(),pw=f.password.value;ferr();
 if(!login||!pw)return ferr('Логин мен құпиясөзді енгізіңіз');
 const b=f.querySelector('[type=submit]');DS.btnBusy(b,true);
 const{error}=await DS.sb.auth.signInWithPassword({email:toEmail(login),password:pw});
 DS.btnBusy(b,false);if(error)return ferr(DS.errMsg(error));
};
DS.ACT.register=async f=>{
 const name=f.full_name.value.trim().replace(/\s+/g,' '),login=f.login.value.trim().toLowerCase(),grade=f.grade.value,pw=f.password.value;ferr();
 if(name.length<2)return ferr('Аты-жөніңізді толық жазыңыз');
 if(!/^[a-z0-9._-]{3,24}$/.test(login))return ferr('Логин: 3–24 таңба, тек латын әріптері, сан, нүкте, сызықша');
 if(!grade)return ferr('Сыныбыңызды таңдаңыз');
 if(pw.length<8)return ferr('Құпиясөз кемінде 8 таңба болсын');
 if(pw!==f.password2.value)return ferr('Құпиясөздер сәйкес емес');
 const b=f.querySelector('[type=submit]');DS.btnBusy(b,true);
 const{data,error}=await DS.sb.auth.signUp({email:toEmail(login),password:pw,options:{data:{full_name:name,login,grade:+grade}}});
 DS.btnBusy(b,false);if(error)return ferr(DS.errMsg(error));
 if(!data.session)return ferr('Тіркелу сәтті, бірақ жүйе растауды талап етіп тұр. Әкімшіге хабарласыңыз (Supabase: Confirm email өшірілуі керек).');
 DS.toast('Қош келдіңіз, '+name.split(' ')[0]+'!');
};

/* ---------- қосымша қабығы ---------- */
DS.navFor=(role,adm)=>role==='teacher'?
 [['/t/overview','home','Шолу'],['/t/students','users','Оқушылар'],['/t/homework','clip','Үй жұмысы',  'hw'],['/t/results','chart','Нәтижелер'],...(adm?[['/t/admin','shield','Әкімші']]:[]),['/lessons','book','Сабақтар'],['/profile','user','Профиль']]:
 [['/dashboard','home','Басты бет'],['/lessons','book','Сабақтар'],['/homework','clip','Үй жұмысы','hw'],['/results','chart','Нәтижелер'],['/profile','user','Профиль']];
DS.ensureShell=()=>{
 const p=DS.S.profile;if(DS.shell===p.id){DS.markNav();return}
 DS.mount(`<div class="app"><aside class="side" id="side">${DS.logo()}${DS.navFor(p.role,p.is_admin).map(n=>`<a class="nl" href="#${n[0]}" data-nav="${n[0]}">${ic(n[1])}<span>${n[2]}</span>${n[3]?'<span class="bg hide" id="bg-hw"></span>':''}</a>`).join('')}
 <div class="me"><span class="av">${esc(DS.initials(p.full_name))}</span><div class="grow"><div class="b sm" style="line-height:1.25;overflow:hidden;text-overflow:ellipsis">${esc(p.full_name)}</div><div class="xs mut">${p.role==='teacher'?(p.is_admin?'Әкімші':'Мұғалім'):(p.grade?p.grade+'-сынып':'Оқушы')}</div></div><button class="btn ghost sm" style="padding:8px" data-act="logout" aria-label="Шығу" title="Шығу">${ic('out')}</button></div></aside>
 <div class="scrim" id="scrim" data-act="menu"></div>
 <div><div class="top">${DS.logo()}<button class="ham" data-act="menu" aria-label="Мәзір">${ic('menu')}</button></div><main class="main"><div id="view"></div></main></div></div>`);
 DS.shell=p.id;DS.markNav();
};
DS.markNav=()=>{const path=location.hash.slice(1);$$('[data-nav]').forEach(a=>{const k=a.dataset.nav;a.classList.toggle('a',path===k||path.startsWith(k+'/')||(k==='/lessons'&&path.startsWith('/lesson/')))});
 $('#side')&&$('#side').classList.remove('on');$('#scrim')&&$('#scrim').classList.remove('on')};
DS.ACT.menu=()=>{$('#side').classList.toggle('on');$('#scrim').classList.toggle('on')};
DS.ACT.logout=async()=>{await DS.sb.auth.signOut();DS.S={};DS.go('/login')};
DS.setBadge=n=>{const b=$('#bg-hw');if(b){b.textContent=n;b.classList.toggle('hide',!n)}};

/* ---------- Daiyndal-дан бір батырмамен кіру ---------- */
DS.sso=async path=>{
 const t=new URLSearchParams(path.split('?')[1]||'').get('t')||'';
 DS.mount(`<div class="auth"><div class="box" style="grid-column:1/-1"><div style="max-width:420px;text-align:center">${DS.logo()}<h1 style="font-size:26px;margin:24px 0 8px">Кіріп жатырмыз…</h1><p class="mut">Daiyndal тіркелгісі тексерілуде</p></div></div></div>`);
 DS.ssoDone=true;
 try{
  const r=await fetch('/api/sso',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({t})});
  const j=await r.json().catch(()=>({}));
  if(!r.ok||!j.access_token)throw new Error(j.error||'Кіру мүмкін болмады');
  const{data,error}=await DS.sb.auth.setSession({access_token:j.access_token,refresh_token:j.refresh_token});
  if(error)throw error;
  if(data&&data.session&&DS.S.profile&&DS.S.profile.id===data.session.user.id){DS.ssoDone=false;DS.ssoBusy=false;history.replaceState(null,'','#/');return DS.resolve()}
 }catch(e){
  DS.ssoDone=false;DS.ssoBusy=false;
  DS.mount(`<div class="auth"><div class="box" style="grid-column:1/-1"><div style="max-width:420px;text-align:center">${DS.logo()}<h1 style="font-size:26px;margin:24px 0 8px">Кіру мүмкін болмады</h1><p class="mut">${esc(e.message||'Қате')}</p><a class="btn" href="#/login" onclick="history.replaceState(null,'','#/login')">Логинмен кіру</a></div></div></div>`);
 }
};

/* ---------- маршрутизатор ---------- */
DS.resolve=async()=>{
 const path=(location.hash||'#/').slice(1)||'/',u=DS.S.profile;
 if(path.startsWith('/sso')){
  if(DS.ssoDone&&u){DS.ssoDone=false;DS.ssoBusy=false;history.replaceState(null,'','#/');return DS.resolve()}
  if(!DS.ssoBusy&&DS.sb){DS.ssoBusy=true;return DS.sso(path)}
  return;
 }
 if(!u){if(path==='/login'||path==='/register')return DS.authView(path);if(path==='/')return DS.landing();return DS.go('/login')}
 if(['/','/login','/register'].includes(path))return DS.go(u.role==='teacher'?'/t/overview':'/dashboard');
 DS.ensureShell();
 for(const r of DS.ROUTES){const m=path.match(r.re);if(!m)continue;
  if(r.role&&r.role!==u.role){return DS.go(u.role==='teacher'?'/t/overview':'/dashboard')}
  DS.clean&&DS.clean();DS.clean=null;DS.view(DS.skeleton(),{keep:true});
  try{await r.fn(...m.slice(1))}catch(e){console.error(e);DS.view(`<div class="page"><div class="card empty">${ic('x')}<h3>Қате пайда болды</h3><p>${esc(DS.errMsg(e))}</p><button class="btn soft" onclick="location.reload()">Қайта жүктеу</button></div></div>`)}
  return}
 DS.view(`<div class="page"><div class="card empty">${ic('search')}<h3>Бет табылмады</h3><p><a class="b" href="#/">Басты бетке өту</a></p></div></div>`);
};
})();
