const { sql, ensureSchema, currentUser, send } = require('../_lib/auth');
module.exports = async (req,res) => {
  if (req.method !== 'GET') return send(res,405,{error:'Method not allowed'});
  try {
    const user = await currentUser(req);
    if (!user) return send(res,200,{user:null});
    const rows = await sql`SELECT payload FROM levelup_player_data WHERE user_id=${user.id} LIMIT 1`;
    return send(res,200,{user:{id:user.id,email:user.email,name:user.display_name},state:rows[0]?.payload || {name:user.display_name,quests:[],xp:0,streak:0,lastDone:'',doneDays:[]}});
  } catch (err) { console.error('session lookup failed',err); return send(res,500,{error:'Gagal memuat akun.'}); }
};
