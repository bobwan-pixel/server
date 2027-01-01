const { sql, ensureSchema, currentUser, clearCookie, send } = require('../_lib/auth');
module.exports = async (req,res) => {
  if (req.method !== 'POST') return send(res,405,{error:'Method not allowed'});
  try {
    await ensureSchema();
    const token = (req.headers.cookie || '').split(';').map(x=>x.trim()).find(x=>x.startsWith('lu365_session='));
    if (token) {
      const raw = decodeURIComponent(token.slice('lu365_session='.length));
      const crypto = require('node:crypto');
      const digest = crypto.createHash('sha256').update(raw).digest('hex');
      await sql`DELETE FROM levelup_sessions WHERE token_hash=${digest}`;
    }
    clearCookie(res);
    return send(res,200,{ok:true});
  } catch (err) { console.error('logout failed',err); clearCookie(res); return send(res,200,{ok:true}); }
};
