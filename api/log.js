export default async function handler(req, res) {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_KEY;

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

  try {
    const response = await fetch(`${url}/rest/v1/visits`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'apikey': key,
        'Authorization': `Bearer ${key}`,
        'Prefer': 'return=minimal'
      },
      body: JSON.stringify({
        ip: ip,
        country: country,
        device: device,
        model: model,
        date: new Date().toISOString()
      })
    });
    console.log('Supabase status:', response.status);
    const text = await response.text();
    console.log('Supabase response:', text);
  } catch (err) {
    console.log('ERROR:', err.message);
  }

  try {
    const imgRes = await fetch('https://raw.githubusercontent.com/Broomran/Omran.no/main/love.jpg');
    const imgBuf = await imgRes.arrayBuffer();
    res.setHeader('Content-Type', 'image/jpeg');
    res.setHeader('Cache-Control', 'no-store');
    res.send(Buffer.from(imgBuf));
  } catch (e) {
    res.setHeader('Content-Type', 'image/gif');
    res.send(Buffer.from('R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7', 'base64'));
  }
}
