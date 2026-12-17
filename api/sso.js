/* Daiyndal сайтынан DiStudy-ге бір батырмамен кіру.
   Daiyndal қол қойған қысқа мерзімді токенді тексереді, оқушыға DiStudy тіркелгісін
   (жоқ болса) жасайды және сессия токендерін қайтарады.

   Vercel → Settings → Environment Variables:
     SSO_SECRET                 Daiyndal-дағы DISTUDY_SSO_SECRET-пен БІРДЕЙ құпия жол
     SUPABASE_URL               https://xxxx.supabase.co
     SUPABASE_ANON_KEY          anon (publishable) кілт
     SUPABASE_SERVICE_ROLE_KEY  service_role кілті (тек осы жерде, браузерге ЕШҚАШАН берілмейді)
*/
const crypto = require('crypto');

const COURSES = ['nat', 'bio', 'onat', 'obio'];
const MAX_AGE = 120; // секунд

const hmac = (secret, msg) => crypto.createHmac('sha256', secret).update(msg).digest('hex');
const safeEq = (a, b) => {
  const x = Buffer.from(String(a)), y = Buffer.from(String(b));
  return x.length === y.length && crypto.timingSafeEqual(x, y);
};
const b64uDecode = s => Buffer.from(s.replace(/-/g, '+').replace(/_/g, '/'), 'base64').toString('utf8');

function verifyToken(t, secret) {
  if (typeof t !== 'string' || t.length > 2000) return null;
  const dot = t.lastIndexOf('.');
  if (dot < 1) return null;
  const body = t.slice(0, dot), sig = t.slice(dot + 1);
  if (!safeEq(sig, hmac(secret, body))) return null;
  let p;
  try { p = JSON.parse(b64uDecode(body)); } catch { return null; }
  const now = Math.floor(Date.now() / 1000);
  if (!p || p.v !== 1 || typeof p.sid !== 'string' || !/^[0-9a-f-]{36}$/i.test(p.sid)) return null;
  if (typeof p.exp !== 'number' || p.exp < now || p.exp > now + MAX_AGE + 30) return null;
  return p;
}

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') { res.setHeader('Allow', 'POST'); return res.status(405).json({ error: 'Method not allowed' }); }

  const SECRET = process.env.SSO_SECRET;
  const URL_ = (process.env.SUPABASE_URL || '').replace(/\/$/, '');
  const SRK = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const ANON = process.env.SUPABASE_ANON_KEY || SRK;
  if (!SECRET || !URL_ || !SRK) return res.status(500).json({ error: 'SSO баптауы толық емес' });

  let body = req.body;
  if (typeof body === 'string') { try { body = JSON.parse(body); } catch { body = {}; } }
  const p = verifyToken(body && body.t, SECRET);
  if (!p) return res.status(401).json({ error: 'Сілтеме жарамсыз немесе мерзімі өтті. Daiyndal-дан қайта өтіңіз.' });

  const sid = p.sid.toLowerCase();
  const login = 'dy' + sid.replace(/-/g, '').slice(0, 12);
  const email = login + '@distudy.kz';
  const password = hmac(SECRET, 'pw:' + sid).slice(0, 40);
  const name = String(p.n || '').replace(/\s+/g, ' ').trim().slice(0, 80);
  const fullName = name.length >= 2 ? name : 'Оқушы ' + login.slice(-4);
  const gradeN = Number(p.g);
  const grade = Number.isInteger(gradeN) && gradeN >= 1 && gradeN <= 11 ? gradeN : null;

  const rest = (path, init = {}) => fetch(URL_ + path, {
    ...init,
    headers: { apikey: SRK, Authorization: 'Bearer ' + SRK, 'Content-Type': 'application/json', ...(init.headers || {}) },
  });
  const signIn = () => fetch(URL_ + '/auth/v1/token?grant_type=password', {
    method: 'POST', headers: { apikey: ANON, 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });

  try {
    let r = await signIn();
    if (r.status === 400) {
      // Тіркелгі жоқ: жасаймыз
      const c = await rest('/auth/v1/admin/users', {
        method: 'POST',
        body: JSON.stringify({ email, password, email_confirm: true, user_metadata: { login, full_name: fullName, grade, source: 'daiyndal' } }),
      });
      if (!c.ok && c.status !== 422) throw new Error('create ' + c.status);
      const created = c.ok ? await c.json() : null;
      if (created && created.id) {
        await rest('/rest/v1/profiles?id=eq.' + created.id, {
          method: 'PATCH', headers: { Prefer: 'return=minimal' },
          body: JSON.stringify({ source: 'daiyndal', ext_id: sid }),
        });
        let mode = 'all';
        try {
          const s = await (await rest('/rest/v1/app_settings?key=eq.daiyndal_default&select=value')).json();
          if (Array.isArray(s) && s[0] && s[0].value) mode = s[0].value;
        } catch { /* әдепкі: all */ }
        if (mode === 'all') {
          await rest('/rest/v1/entitlements', {
            method: 'POST', headers: { Prefer: 'resolution=ignore-duplicates,return=minimal' },
            body: JSON.stringify(COURSES.map(course => ({ user_id: created.id, course, mode: 'open', source: 'daiyndal' }))),
          });
        }
      }
      r = await signIn();
    }
    if (!r.ok) throw new Error('signin ' + r.status);
    const s = await r.json();

    // Аты/сыныбы Daiyndal-да өзгерсе, жаңартып отырамыз (рөл мен қолжетімділікке тимейміз)
    if (s.user && s.user.id) {
      rest('/rest/v1/profiles?id=eq.' + s.user.id, {
        method: 'PATCH', headers: { Prefer: 'return=minimal' },
        body: JSON.stringify({ full_name: fullName, grade }),
      }).catch(() => {});
    }
    return res.status(200).json({ access_token: s.access_token, refresh_token: s.refresh_token });
  } catch (e) {
    console.error('sso error', e && e.message);
    return res.status(502).json({ error: 'Кіру кезінде қате шықты. Кейінірек қайталаңыз.' });
  }
};
