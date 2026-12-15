/* Басты бет, кіру/тіркелу, қабық және маршрутизатор */
(function(){
'use strict';
const DS=window.DS,{$,$$,esc,ic}=DS;
const DOM='@distudy.kz';
const toEmail=l=>String(l).trim().toLowerCase()+DOM;

DS.mount=h=>{$('#root').innerHTML=h;DS.shell=null;DS.afterRender()};

/* ---------- лендинг ---------- */
DS.landing=()=>{
 const cc=[['nat','Жаратылыстану','6-сынып','Зерттеу әдістері, карта және Жер, заттар мен химия, энергия, тірі ағза және экожүйе.'],
 ['bio','Биология','7–8-сынып','Экожүйелер, тозаңдану мен ұрықтану, онтогенез. Жаңа тақырыптар үнемі қосылады.'],
 ['onat','Жаратылыстану олимпиада','5–6-сынып','Олимпиада сұрақтары, дұрыс жауап және түсіндірме, жеке тест модулі.'],
 ['obio','Биология олимпиада','Биологияның 7 бөлімі','Ботаника, зоология, генетика, экология және т.б. Сурет, кесте, график дәлелдері.']];
 const ft=[['layers','Презентация мен тест','Әр тақырыпта оқулық негізіндегі слайдтар және НЗМ форматындағы тапсырмалар.'],
 ['chart','Прогресс көрінеді','Қай сабақ аяқталды, қай тестте қанша балл алдың — барлығы бір жерде.'],
 ['clip','Үй жұмысы онлайн','Тапсырманы алып, жауабыңды немесе суретін жіберіп, мұғалімнің бағасын көр.'],
 ['users','Мұғалім қасыңда','Мұғалім нәтижеңді қадағалап, келесі сабақты ашып, пікір жазады.'],
 ['shield','Жеке кабинет','Әр оқушының өз логині мен паролі бар. Деректер басқаға көрінбейді.'],
 ['spark','Кез келген құрылғыда','Телефонда, планшетте немесе компьютерде бірдей ыңғайлы ашылады.']];
 DS.mount(`<div class="view">
 <header class="nav"><div class="in">${DS.logo()}<nav class="lk"><a class="h" href="#courses" data-act="scroll">Курстар</a><a class="h" href="#how" data-act="scroll">Қалай жұмыс істейді</a><a class="h" href="#feat" data-act="scroll">Мүмкіндіктер</a><a href="#/login" class="btn sm">Кіру</a></nav></div></header>
 <section class="hero"><div class="wrap"><span class="pill rv">6-сынып Жаратылыстану · 7–8-сынып Биология</span>
 <h1 class="rv" style="--i:1">Табиғатты<br><span style="white-space:nowrap">қадам-қадаммен</span> меңгер</h1>
 <p class="rv" style="--i:2">Әр модульде сапалы презентация мен тест. Оқулық материалы, суреттер және НЗМ/ҰБТ форматындағы сұрақтар бір жерде.</p>
 <div class="row rv" style="--i:3;justify-content:center"><a class="btn lg" href="#/register">Тіркелу</a><a class="btn lg ghost" href="#/login">Кіру</a></div>
 <div class="mock rv" style="--i:4"><div class="dots"><i></i><i></i><i></i></div><div class="scr"><div class="sb"><div class="b mut xs" style="padding:4px 12px;letter-spacing:.06em">ЖАРАТЫЛЫСТАНУ</div><div class="a">§19 Молекула мен атом</div><div>§20 Қарапайым және күрделі заттар</div><div>§21 Қайнау температурасы</div></div>
 <div class="ct"><div class="kicker">Мысал сұрақ · Биология</div><h3 style="font-size:23px;margin:8px 0 18px;max-width:520px">Қоректік тізбекте бір деңгейден келесіге энергияның қанша бөлігі өтеді?</h3><div id="dq">${['1 %','10 %','50 %','90 %'].map((t,i)=>`<span class="q-opt" data-act="demo" data-i="${i}"><b>${'ABCD'[i]}</b>${t}</span>`).join('')}</div><p id="dn" class="mut sm" style="min-height:22px;margin:10px 0 0">Жауапты таңдап көр</p></div></div></div></div></section>
 <section class="sec" id="courses"><div class="wrap"><h2 class="on-scroll">Төрт курс</h2><p class="lead on-scroll">Әр курс бөлек ашылады. Керегін таңдап, оқуды бастаңыз.</p><div class="grid4">${cc.map((c,i)=>`<div class="cc on-scroll" style="transition-delay:${i*70}ms"><div class="ico">${ic(i%2?'leaf':'book')}</div><div class="kicker">${c[2]}</div><h3>${c[1]}</h3><p>${c[3]}</p></div>`).join('')}</div></div></section>
 <section class="sec" id="how" style="background:var(--g50)"><div class="wrap"><h2 class="on-scroll">Қалай жұмыс істейді</h2><p class="lead on-scroll">Үш қадам: оқы, тапсыр, алға жыл.</p><div class="steps">${[['01','Тіркел','Логин мен пароль ойлап тап. Профиль бірден ашылады.'],['02','Кодты енгізу','Мұғалімнен алған активация кодын енгіз, курс ашылады.'],['03','Оқы және тапсыр','Слайдтарды қара, тестті орында, үй жұмысын жібер.']].map((s,i)=>`<div class="on-scroll" style="transition-delay:${i*90}ms"><div class="n">${s[0]}</div><h3>${s[1]}</h3><p>${s[2]}</p></div>`).join('')}</div></div></section>
 <section class="sec" id="feat"><div class="wrap"><h2 class="on-scroll">Бәрі бір платформада</h2><p class="lead on-scroll">Оқушыға ыңғайлы, мұғалімге түсінікті.</p><div class="feat">${ft.map((f,i)=>`<div class="card flat on-scroll" style="transition-delay:${(i%3)*80}ms"><span class="num">${ic(f[0])}</span><h3>${f[1]}</h3><p>${f[2]}</p></div>`).join('')}</div></div></section>
 <section class="sec" style="padding-top:0"><div class="wrap"><div class="cta on-scroll"><h2>Бастауға дайынсың ба?</h2><p>Бір минутта тіркеліп, оқуды баста.</p><a class="btn wht lg" href="#/register">Тегін тіркелу</a></div><div class="foot"><span>© ${new Date().getFullYear()} DiStudy · Жаратылыстану мен Биология</span><span>Автор: @karabayeva_diana</span></div></div></section></div>`);
};
DS.ACT.demo=b=>{$$('#dq .q-opt').forEach(x=>x.classList.remove('ok','bad'));const ok=b.dataset.i==='1';b.classList.add(ok?'ok':'bad');$('#dn').textContent=ok?'Дұрыс! Қалғаны тіршілікке жұмсалып, жылу болып шығады (10 % ережесі).':'Қате. Қайта байқап көр.'};
DS.ACT.scroll=(b,e)=>{const t=$(b.getAttribute('href'));if(t)t.scrollIntoView({behavior:'smooth'})};

/* ---------- кіру / тіркелу ---------- */
const side=(t,p)=>`<div class="art">${DS.logo()}<div><h2>${t}</h2><p>${p}</p></div><div class="xs" style="color:#7FBFA0">@karabayeva_diana</div></div>`;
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
DS.navFor=role=>role==='teacher'?
 [['/t/overview','home','Шолу'],['/t/students','users','Оқушылар'],['/t/homework','clip','Үй жұмысы',  'hw'],['/t/results','chart','Нәтижелер'],['/lessons','book','Сабақтар'],['/profile','user','Профиль']]:
 [['/dashboard','home','Басты бет'],['/lessons','book','Сабақтар'],['/homework','clip','Үй жұмысы','hw'],['/results','chart','Нәтижелер'],['/profile','user','Профиль']];
DS.ensureShell=()=>{
 const p=DS.S.profile;if(DS.shell===p.id){DS.markNav();return}
 DS.mount(`<div class="app"><aside class="side" id="side">${DS.logo()}${DS.navFor(p.role).map(n=>`<a class="nl" href="#${n[0]}" data-nav="${n[0]}">${ic(n[1])}<span>${n[2]}</span>${n[3]?'<span class="bg hide" id="bg-hw"></span>':''}</a>`).join('')}
 <div class="me"><span class="av">${esc(DS.initials(p.full_name))}</span><div class="grow"><div class="b sm" style="line-height:1.25;overflow:hidden;text-overflow:ellipsis">${esc(p.full_name)}</div><div class="xs mut">${p.role==='teacher'?'Мұғалім':p.grade+'-сынып'}</div></div><button class="btn ghost sm" style="padding:8px" data-act="logout" aria-label="Шығу" title="Шығу">${ic('out')}</button></div></aside>
 <div class="scrim" id="scrim" data-act="menu"></div>
 <div><div class="top">${DS.logo()}<button class="ham" data-act="menu" aria-label="Мәзір">${ic('menu')}</button></div><main class="main"><div id="view"></div></main></div></div>`);
 DS.shell=p.id;DS.markNav();
};
DS.markNav=()=>{const path=location.hash.slice(1);$$('[data-nav]').forEach(a=>{const k=a.dataset.nav;a.classList.toggle('a',path===k||path.startsWith(k+'/')||(k==='/lessons'&&path.startsWith('/lesson/')))});
 $('#side')&&$('#side').classList.remove('on');$('#scrim')&&$('#scrim').classList.remove('on')};
DS.ACT.menu=()=>{$('#side').classList.toggle('on');$('#scrim').classList.toggle('on')};
DS.ACT.logout=async()=>{await DS.sb.auth.signOut();DS.S={};DS.go('/login')};
DS.setBadge=n=>{const b=$('#bg-hw');if(b){b.textContent=n;b.classList.toggle('hide',!n)}};

/* ---------- маршрутизатор ---------- */
DS.resolve=async()=>{
 const path=(location.hash||'#/').slice(1)||'/',u=DS.S.profile;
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
