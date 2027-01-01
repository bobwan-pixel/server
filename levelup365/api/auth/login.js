const { sql, ensureSchema, verifyPassword, send, createSession } = require('../_lib/auth');
module.exports = async (req, res) => {
  if (req.method !== 'POST') return send(res,405,{error:'Method not allowed'});
  try {
    await ensureSchema();
    const email = String((req.body || {}).email || '').trim().toLowerCase();
    const password = (req.body || {}).password;
    if (!email || typeof password !== 'string') return send(res,400,{error:'Email dan password wajib diisi.'});
    const rows = await sql`SELECT id,email,display_name,password_hash FROM levelup_users WHERE email=${email} LIMIT 1`;
    if (!rows.length || !verifyPassword(password,rows[0].password_hash)) return send(res,401,{error:'Email atau password salah.'});
    await createSession(res,rows[0].id);
    const playerRows = await sql`SELECT payload FROM levelup_player_data WHERE user_id=${rows[0].id} LIMIT 1`;
    const state = playerRows[0]?.payload || {name:rows[0].display_name,quests:[],xp:0,streak:0,lastDone:'',doneDays:[]};
    return send(res,200,{user:{id:rows[0].id,email:rows[0].email,name:rows[0].display_name},state});
  } catch (err) { console.error('login failed',err); return send(res,500,{error:'Login belum bisa diproses. Coba lagi.'}); }
};
