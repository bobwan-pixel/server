const { sql, currentUser, send } = require('../_lib/auth');
module.exports = async (req,res) => {
  try {
    const user = await currentUser(req);
    if (!user) return send(res,401,{error:'Silakan login kembali.'});
    if (req.method === 'GET') {
      const rows = await sql`SELECT payload FROM levelup_player_data WHERE user_id=${user.id} LIMIT 1`;
      return send(res,200,{state:rows[0]?.payload || {}});
    }
    if (req.method === 'PUT') {
      const payload = req.body;
      if (!payload || typeof payload !== 'object' || Array.isArray(payload) || JSON.stringify(payload).length > 200000) return send(res,400,{error:'Data progress tidak valid atau terlalu besar.'});
      await sql`INSERT INTO levelup_player_data (user_id,payload,updated_at) VALUES (${user.id},${JSON.stringify(payload)}::jsonb,NOW()) ON CONFLICT (user_id) DO UPDATE SET payload=EXCLUDED.payload,updated_at=NOW()`;
      return send(res,200,{ok:true});
    }
    return send(res,405,{error:'Method not allowed'});
  } catch (err) { console.error('player state failed',err); return send(res,500,{error:'Progress gagal disimpan.'}); }
};
