/* DiStudy · ортақ құралдар */
(function(){
'use strict';
const DS=window.DS={cfg:window.DISTUDY_CONFIG||{},CK:['nat','bio','onat','obio'],
 CN:{nat:'Жаратылыстану · 6-сынып',bio:'Биология · 7–8-сынып',onat:'Жаратылыстану олимпиада',obio:'Биология олимпиада',mock:'Айлық сынақ тест'},
 CS:{nat:'Жаратылыстану',bio:'Биология',onat:'Жаратылыстану олимпиада',obio:'Биология олимпиада'},
 PASS:.6,LET:'ABCDEF',S:{},ACT:{},ROUTES:[]};
DS.$=(s,r=document)=>r.querySelector(s);DS.$$=(s,r=document)=>[...r.querySelectorAll(s)];
DS.esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const P={
 home:'<path d="M3 11l9-8 9 8"/><path d="M5 9.5V20h14V9.5"/>',book:'<path d="M4 5a2 2 0 012-2h13v16H6a2 2 0 00-2 2z"/><path d="M4 19V5"/><path d="M9 7h6"/>',
 clip:'<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V3h6v1"/><path d="M9 11h6M9 15h4"/>',chart:'<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
 user:'<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-7 8-7s8 3 8 7"/>',users:'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6"/><path d="M16 4.6a3.5 3.5 0 010 6.8M18 14.3c2.2.6 3.5 2.4 3.5 5.2"/>',
 out:'<path d="M10 4H5a1 1 0 00-1 1v14a1 1 0 001 1h5"/><path d="M15 8l4 4-4 4M19 12H9"/>',menu:'<path d="M4 7h16M4 12h16M4 17h16"/>',check:'<path d="M5 12.5l4.5 4.5L19 7.5"/>',
 lock:'<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 018 0v3"/>',unlock:'<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 017.5-2"/>',
 right:'<path d="M5 12h14M13 6l6 6-6 6"/>',left:'<path d="M19 12H5M11 6l-6 6 6 6"/>',expand:'<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
 search:'<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',plus:'<path d="M12 5v14M5 12h14"/>',trash:'<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
 up:'<path d="M12 16V4M6 10l6-6 6 6M4 20h16"/>',file:'<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4"/>',clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
 key:'<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M16 7l3 3"/>',leaf:'<path d="M5 19c0-8 5-13 14-14 0 8-4 13-14 14z"/><path d="M5 19c3-4 6-7 9-10"/>',
 award:'<circle cx="12" cy="9" r="6"/><path d="M8.5 14L7 21l5-3 5 3-1.5-7"/>',x:'<path d="M6 6l12 12M18 6L6 18"/>',eye:'<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
 shield:'<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/>',spark:'<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5L18 18M18 6l-2.5 2.5M8.5 15.5L6 18"/>',
 edit:'<path d="M4 20h4L19 9l-4-4L4 16z"/>',bell:'<path d="M6 16V11a6 6 0 0112 0v5l2 2H4z"/><path d="M10 21h4"/>',layers:'<path d="M12 3l9 5-9 5-9-5z"/><path d="M3 13l9 5 9-5"/>'};
DS.ic=(n,c='')=>`<svg class="ic ${c}" viewBox="0 0 24 24" aria-hidden="true">${P[n]||''}</svg>`;
DS.logo=()=>`<a class="logo" href="#/"><span class="mk"><svg viewBox="0 0 24 24" aria-hidden="true">${P.leaf}</svg></span><span>Di<b>Study</b></span></a>`;

const MON=['қаңтар','ақпан','наурыз','сәуір','мамыр','маусым','шілде','тамыз','қыркүйек','қазан','қараша','желтоқсан'];
DS.fmt=(d,t=true)=>{if(!d)return'—';d=new Date(d);return d.getDate()+' '+MON[d.getMonth()]+(t?', '+String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0'):'')};
DS.rel=d=>{if(!d)return'әлі кірмеген';const s=(Date.now()-new Date(d))/1000;if(s<90)return'қазір';if(s<3600)return Math.round(s/60)+' мин бұрын';if(s<86400)return Math.round(s/3600)+' сағ бұрын';if(s<86400*30)return Math.round(s/86400)+' күн бұрын';return DS.fmt(d,false)};
DS.initials=n=>(n||'?').trim().split(/\s+/).slice(0,2).map(x=>x[0]).join('').toUpperCase();
DS.pct=(a,b)=>b?Math.round(100*a/b):0;
DS.debounce=(f,ms)=>{let t;return(...a)=>{clearTimeout(t);t=setTimeout(()=>f(...a),ms)}};

DS.toast=(t,bad)=>{let w=DS.$('#toasts');const e=document.createElement('div');e.className='toast'+(bad?' bad':'');e.textContent=t;w.appendChild(e);setTimeout(()=>{e.style.transition='opacity .4s';e.style.opacity=0;setTimeout(()=>e.remove(),400)},bad?4200:2600)};
DS.modal=h=>{const m=DS.$('#modal');m.innerHTML=`<div class="box" role="dialog" aria-modal="true">${h}</div>`;m.classList.add('on');const f=m.querySelector('input,textarea,select');if(f&&!/iPhone|iPad|Android/.test(navigator.userAgent))f.focus()};
DS.closeModal=()=>{const m=DS.$('#modal');m.classList.remove('on');m.innerHTML=''};
DS.confirm=(title,text,ok='Иә',danger)=>new Promise(r=>{DS.modal(`<h3>${DS.esc(title)}</h3><p class="mut">${DS.esc(text)}</p><div class="row" style="margin-top:22px;justify-content:flex-end"><button class="btn ghost" data-act="no">Жоқ</button><button class="btn ${danger?'danger':''}" data-act="yes">${DS.esc(ok)}</button></div>`);
 const m=DS.$('#modal');const h=e=>{const b=e.target.closest('[data-act]');if(!b)return;const a=b.dataset.act;if(a=='yes'||a=='no'||a=='close'){m.removeEventListener('click',h,true);DS.closeModal();r(a=='yes')}};m.addEventListener('click',h,true)});

DS.errMsg=e=>{const m=String((e&&(e.message||e.error_description))||e||'');
 const T=[[/Invalid login credentials/i,'Логин немесе пароль дұрыс емес'],[/already registered|already been registered|duplicate key.*login|profiles_login_key/i,'Бұл логин бос емес, басқасын таңдаңыз'],
 [/Password should be at least/i,'Пароль тым қысқа'],[/rate limit|too many/i,'Тым көп әрекет. Біраз күтіп, қайталаңыз'],[/Failed to fetch|NetworkError|Load failed/i,'Интернет байланысы жоқ немесе сервер қолжетімсіз'],
 [/JWT|expired/i,'Сессия аяқталды. Қайта кіріңіз'],[/row-level security|permission denied/i,'Бұл әрекетке рұқсат жоқ'],[/Email signups are disabled/i,'Тіркелу өшірулі. Supabase баптауын тексеріңіз'],[/Signups not allowed/i,'Тіркелуге рұқсат жоқ']];
 for(const[r,t]of T)if(r.test(m))return t;return m.replace(/^error:\s*/i,'')||'Қате пайда болды'};
DS.run=async(p)=>{const r=await p;if(r&&r.error)throw r.error;return r.data};
DS.btnBusy=(b,on)=>{if(!b)return;if(on){b.dataset.t=b.innerHTML;b.innerHTML='<span class="spin"></span>';b.disabled=true}else{b.innerHTML=b.dataset.t||b.innerHTML;b.disabled=false}};

/* бағыттау */
DS.route=(re,fn,role)=>DS.ROUTES.push({re,fn,role});
DS.go=p=>{if(location.hash==='#'+p)DS.resolve();else location.hash=p};
DS.view=(html,opts={})=>{const v=DS.$('#view');v.innerHTML=html;v.classList.remove('view');void v.offsetWidth;v.classList.add('view');if(!opts.keep)scrollTo(0,0);DS.afterRender()};
DS.afterRender=()=>{requestAnimationFrame(()=>{DS.$$('[data-ring]').forEach(e=>e.style.setProperty('--p',e.dataset.ring));DS.$$('.bar i[data-w]').forEach(e=>e.style.width=e.dataset.w+'%');
 DS.$$('[data-count]').forEach(e=>{const to=+e.dataset.count,t0=performance.now();const f=t=>{const k=Math.min(1,(t-t0)/800),v=Math.round(to*(1-Math.pow(1-k,3)));e.textContent=v+(e.dataset.sfx||'');if(k<1)requestAnimationFrame(f)};requestAnimationFrame(f)});
 const io='IntersectionObserver'in window?new IntersectionObserver(es=>es.forEach(x=>{if(x.isIntersecting){x.target.classList.add('in');io.unobserve(x.target)}}),{threshold:.12}):null;DS.$$('.on-scroll').forEach(e=>io?io.observe(e):e.classList.add('in'))})};
DS.skeleton=(n=3)=>`<div class="page">${'<div class="sk" style="height:28px;width:38%;margin-bottom:18px"></div>'}${Array.from({length:n},()=>'<div class="sk" style="height:84px;margin-bottom:12px"></div>').join('')}</div>`;

/* оқиғаларды ортақ өңдеу: data-act="name" */
document.addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(!b)return;const a=b.dataset.act;if(a==='close'){DS.closeModal();return}const f=DS.ACT[a];if(f){e.preventDefault();Promise.resolve(f(b,e)).catch(x=>{console.error(x);DS.btnBusy(b,false);DS.toast(DS.errMsg(x),true)})}});
document.addEventListener('submit',e=>{const f=e.target.closest('[data-form]');if(!f)return;e.preventDefault();const h=DS.ACT[f.dataset.form];if(h)Promise.resolve(h(f,e)).catch(x=>{console.error(x);DS.btnBusy(f.querySelector('[type=submit]'),false);DS.toast(DS.errMsg(x),true)})});
document.addEventListener('contextmenu',e=>{if(e.target.closest('.slide,.q,.lb'))e.preventDefault()});
document.addEventListener('dragstart',e=>{if(e.target.tagName==='IMG')e.preventDefault()});
document.addEventListener('keydown',e=>{const k=(e.key||'').toLowerCase();if((e.ctrlKey||e.metaKey)&&(k==='s'||k==='p')&&DS.$('.slide'))e.preventDefault();if(e.key==='Escape'){DS.$('#lb').classList.remove('on');DS.closeModal()}});
DS.zoom=src=>{const l=DS.$('#lb');DS.$('img',l).src=src;l.classList.add('on')};
DS.ACT.zoom=b=>DS.zoom(b.currentSrc||b.src||b.dataset.src);
})();
