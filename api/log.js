import { createClient } from '@supabase/supabase-js';

export default async function handler(req, res) {
  const supabase = createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_KEY
  );

  const ip = (req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'Unknown';
  const ua = req.headers['user-agent'] || 'Unknown';
  let device = 'Unknown', model = 'Unknown', country = 'Unknown';

  if (/Android/i.test(ua)) { device = 'Android'; model = 'Android'; }
  else if (/iPhone|iPad/i.test(ua)) { device = 'iOS'; model = 'iPhone'; }
  else if (/Windows/i.test(ua)) { device = 'Windows'; model = 'PC'; }
  else if (/Mac/i.test(ua)) { device = 'Mac'; model = 'Mac'; }

  try {
    const r = await fetch(`https://ipapi.co/${ip}/json/`);
    const j = await r.json();
    country = j.country_name || 'Unknown';
  } catch(e) {}

  await supabase.from('visits').insert([{ ip, country, device, model, date: new Date().toISOString() }]);

  res.setHeader('Content-Type', 'image/gif');
  res.setHeader('Cache-Control', 'no-store');
  res.send(Buffer.from('R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7', 'base64'));
}
