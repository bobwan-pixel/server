const { sql, ensureSchema, passwordHash, send, createSession } = require('../_lib/auth');
module.exports = async (req, res) => {
  if (req.method !== 'POST') return send(res,405,{error:'Method not allowed'});
  try {
    await ensureSchema();
    const { name, email, password } = req.body || {};
    const displayName = String(name || '').trim().slice(0,24);
    const normalizedEmail = String(email || '').trim().toLowerCase();
    if (displayName.length < 2) return send(res,400,{error:'Nama minimal 2 karakter.'});
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail) || normalizedEmail.length > 254) return send(res,400,{error:'Format email belum benar.'});
    if (typeof password !== 'string' || password.length < 10 || password.length > 128) return send(res,400,{error:'Password harus 10–128 karakter.'});
    const { hash } = passwordHash(password);
    const rows = await sql`INSERT INTO levelup_users (email,display_name,password_hash) VALUES (${normalizedEmail},${displayName},${hash}) ON CONFLICT (email) DO NOTHING RETURNING id,email,display_name`;
    if (!rows.length) return send(res,409,{error:'Email ini sudah terdaftar. Coba login.'});
    await sql`INSERT INTO levelup_player_data (user_id,payload) VALUES (${rows[0].id},${JSON.stringify({name:displayName,quests:[],xp:0,streak:0,lastDone:'',doneDays:[]})}::jsonb)`;
    await createSession(res, rows[0].id);
    return send(res,201,{user:{id:rows[0].id,email:rows[0].email,name:rows[0].display_name},state:{name:displayName,quests:[],xp:0,streak:0,lastDone:'',doneDays:[]}});
  } catch (err) { console.error('register failed',err); return send(res,500,{error:'Akun belum bisa dibuat. Coba lagi nanti.'}); }
};
