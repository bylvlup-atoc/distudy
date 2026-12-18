/* Мұғалім оқушыға жаңа уақытша пароль қояды.
   Қажетті айнымалылар (api/sso.js-пен бірдей): SUPABASE_URL, SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY.
   Тек мұғалім/әкімші шақыра алады; тек оқушының паролін ауыстырады (Daiyndal оқушыларынікін емес). */
module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') { res.setHeader('Allow', 'POST'); return res.status(405).json({ error: 'Method not allowed' }); }
  const URL_ = (process.env.SUPABASE_URL || '').replace(/\/$/, '');
  const SRK = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const ANON = process.env.SUPABASE_ANON_KEY || SRK;
  if (!URL_ || !SRK) return res.status(500).json({ error: 'Сервер баптауы толық емес' });

  let body = req.body;
  if (typeof body === 'string') { try { body = JSON.parse(body); } catch { body = {}; } }
  const uid = body && body.user_id, pw = body && body.password;
  const token = (req.headers.authorization || '').replace(/^Bearer\s+/i, '');
  if (!token || !/^[0-9a-f-]{36}$/i.test(String(uid || ''))) return res.status(400).json({ error: 'Сұраныс дұрыс емес' });
  if (typeof pw !== 'string' || pw.length < 6 || pw.length > 72) return res.status(400).json({ error: 'Пароль 6–72 таңба болуы керек' });

  const srv = { apikey: SRK, Authorization: 'Bearer ' + SRK, 'Content-Type': 'application/json' };
  try {
    const me = await fetch(URL_ + '/auth/v1/user', { headers: { apikey: ANON, Authorization: 'Bearer ' + token } });
    if (!me.ok) return res.status(401).json({ error: 'Қайта кіріңіз' });
    const caller = await me.json();
    const cp = await (await fetch(`${URL_}/rest/v1/profiles?id=eq.${caller.id}&select=role`, { headers: srv })).json();
    if (!cp[0] || cp[0].role !== 'teacher') return res.status(403).json({ error: 'Рұқсат жоқ' });

    const tp = await (await fetch(`${URL_}/rest/v1/profiles?id=eq.${uid}&select=role,source`, { headers: srv })).json();
    if (!tp[0]) return res.status(404).json({ error: 'Оқушы табылмады' });
    if (tp[0].role !== 'student') return res.status(403).json({ error: 'Тек оқушының паролін ауыстыруға болады' });
    if (tp[0].source === 'daiyndal') return res.status(400).json({ error: 'Бұл оқушы Daiyndal арқылы парольсіз кіреді' });

    const r = await fetch(`${URL_}/auth/v1/admin/users/${uid}`, { method: 'PUT', headers: srv, body: JSON.stringify({ password: pw }) });
    if (!r.ok) return res.status(502).json({ error: 'Парольді ауыстыру сәтсіз болды' });
    return res.status(200).json({ ok: true });
  } catch (e) {
    return res.status(500).json({ error: 'Сервер қатесі' });
  }
};
