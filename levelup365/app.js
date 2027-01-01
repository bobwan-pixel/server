const KEY='levelup365_v2';
const $=s=>document.querySelector(s);
let state=load(),currentView='home',filter='all',authReady=false,cloudTimer=null,cloudSaving=Promise.resolve();
const authGate=$('#authGate');
function load(){try{return JSON.parse(localStorage.getItem(KEY))||{name:'',quests:[],xp:0,streak:0,lastDone:'',doneDays:[]}}catch{return{name:'',quests:[],xp:0,streak:0,lastDone:'',doneDays:[]}}}
function save(){localStorage.setItem(KEY,JSON.stringify(state));render();if(authReady){clearTimeout(cloudTimer);const snapshot=JSON.stringify(state);cloudTimer=setTimeout(()=>{cloudSaving=cloudSaving.then(()=>fetch('/api/player/state',{method:'PUT',headers:{'Content-Type':'application/json'},credentials:'same-origin',body:snapshot})).then(r=>{if(!r.ok)throw new Error('save')}).catch(()=>toast('Cloud save gagal. Cek koneksi.'))},450)}}
function keyDate(d=new Date()){return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')}
function esc(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function level(){return Math.floor(state.xp/100)+1}
function rank(){let l=level();return l>=25?'LEGEND':l>=15?'MASTER':l>=8?'VETERAN':l>=4?'RISING':'ROOKIE'}
function show(v){currentView=v;['dashboard','questsView','createView','aiView','profileView','welcome'].forEach(id=>$('#'+id).classList.add('hidden'));let map={home:'dashboard',quests:'questsView',create:'createView',ai:'aiView',profile:'profileView'};$('#'+map[v]).classList.remove('hidden');document.querySelectorAll('[data-view]').forEach(b=>b.classList.toggle('active',b.dataset.view===v));if(v==='home')renderHome();if(v==='quests')renderAll();if(v==='profile')renderProfile();window.scrollTo({top:0,behavior:'smooth'})}
function render(){if(!authReady){authGate.classList.remove('hidden');['welcome','dashboard','questsView','createView','aiView','profileView'].forEach(id=>$('#'+id).classList.add('hidden'));return}authGate.classList.add('hidden');if(!state.name){$('#welcome').classList.remove('hidden');['dashboard','questsView','createView','aiView','profileView'].forEach(id=>$('#'+id).classList.add('hidden'));return}$('#welcome').classList.add('hidden');renderHome();if(currentView==='quests')renderAll();if(currentView==='profile')renderProfile()}
function questHTML(q){return '<div class="quest '+(q.done?'done':'')+'"><button class="check" data-toggle="'+q.id+'" aria-label="Mark quest complete">'+(q.done?'✓':'')+'</button><div class="quest-info"><b>'+esc(q.title)+'</b><small>'+esc(q.area)+' · '+({daily:'DAILY',weekly:'WEEKLY',monthly:'MONTHLY',yearly:'YEARLY'}[q.period]||'DAILY')+'</small></div><span class="xp-pill">+'+q.xp+' XP</span></div>'}
function bindChecks(){document.querySelectorAll('[data-toggle]').forEach(b=>b.onclick=()=>toggle(b.dataset.toggle))}
function renderHome(){if(!state.name)return;const now=new Date();$('#todayLabel').textContent=now.toLocaleDateString('id-ID',{weekday:'short',day:'numeric',month:'short'}).toUpperCase();$('#topDate').textContent=now.toLocaleDateString('id-ID',{weekday:'long',day:'numeric',month:'long'}).toUpperCase();$('#greeting').innerHTML='Build a life<br>you <em>don\'t need<br>to escape from.</em>';$('#levelNum').textContent=String(level()).padStart(2,'0');$('#xpNum').textContent=state.xp;$('#rankName').textContent=rank();let pct=state.xp%100;$('#xpBar').style.width=pct+'%';$('#xpCurrent').textContent=pct+' / 100 XP';$('#xpNext').textContent=(100-pct)+' XP';$('#progressPercent').textContent=pct+'% TO NEXT LEVEL';const active=state.quests.filter(q=>!q.done),done=state.quests.filter(q=>q.done),daily=active.filter(q=>q.period==='daily').slice(0,5);$('#doneCount').textContent=done.length;$('#activeCount').textContent=active.length+' left';$('#sideQuestCount').textContent=active.length;$('#dailyBar').style.width=(state.quests.length?Math.min(100,done.length/state.quests.length*100):0)+'%';$('#streakCount').innerHTML=state.streak+' <small>days</small>';$('#sideName').textContent=state.name;$('#sideInitial').textContent=state.name.slice(0,1).toUpperCase();$('#sideLevel').textContent='Level '+level()+' · '+rank();$('#profileBtn').textContent=state.name.slice(0,1).toUpperCase();$('#todayQuests').innerHTML=daily.length?daily.map(questHTML).join(''):'<div class="quest empty"><div class="quest-info"><b>No daily quests yet.</b><small>Add a small mission to get started.</small></div></div>';bindChecks();['Karier','Keuangan','Kesehatan','Skill'].forEach(area=>{let all=state.quests.filter(q=>q.area===area),completed=all.filter(q=>q.done).length;$('#area'+area).style.width=(all.length?completed/all.length*100:0)+'%'});renderWeek();renderWins()}
function renderWeek(){const days=['M','T','W','T','F','S','S'],today=new Date(),monday=new Date(today);monday.setDate(today.getDate()-(today.getDay()+6)%7);let html='',count=0;for(let i=0;i<7;i++){let d=new Date(monday);d.setDate(monday.getDate()+i);let k=keyDate(d),done=(state.doneDays||[]).includes(k);if(done)count++;html+='<div class="day '+(done?'done ':'')+(k===keyDate()?'today':'')+'"><span>'+days[i]+'</span><i></i></div>'}$('#weekDays').innerHTML=html;$('#weekDone').textContent=count}
function renderWins(){let wins=state.quests.filter(q=>q.done).slice(0,3);$('#recentWins').innerHTML=wins.length?wins.map(q=>'<div class="recent-win"><span class="win-mark">✓</span><div><b>'+esc(q.title)+'</b><small>+'+q.xp+' XP · '+esc(q.area)+'</small></div></div>').join(''):'<p class="muted">Your wins will show up here.</p>'}
function renderAll(){let list=state.quests.filter(q=>filter==='all'||(filter==='done'?q.done:!q.done));$('#allQuests').innerHTML=list.length?list.map(questHTML).join(''):'<div class="quest empty"><div class="quest-info"><b>No quests here.</b><small>Build a mission and start moving.</small></div></div>';bindChecks();document.querySelectorAll('.filter').forEach(b=>b.classList.toggle('active',b.dataset.filter===filter))}
function renderProfile(){if(!state.name)return;$('#profileName').textContent=state.name;$('#bigAvatar').textContent=state.name.slice(0,1).toUpperCase();$('#profileRank').textContent=rank()+' · LEVEL '+level();$('#profileXp').textContent=state.xp;$('#profileDone').textContent=state.quests.filter(q=>q.done).length}
function toggle(id){let q=state.quests.find(x=>x.id===id);if(!q||q.done)return;q.done=true;state.xp+=q.xp;let today=keyDate();if(!(state.doneDays||[]).includes(today)){state.doneDays=state.doneDays||[];state.doneDays.push(today);if(state.lastDone){let prev=new Date(state.lastDone+'T12:00:00'),now=new Date(today+'T12:00:00'),diff=Math.round((now-prev)/86400000);state.streak=diff===1?state.streak+1:1}else state.streak=1;state.lastDone=today}save();toast('Mission complete · +'+q.xp+' XP')}
function addQuest(title,area,period,xp){if(!title.trim())return;state.quests.unshift({id:Date.now().toString(36)+Math.random().toString(36).slice(2,6),title:title.trim(),area,period,xp:Number(xp),done:false,created:keyDate()});save();toast('Added to your quest board');show('quests')}
function toast(msg){let t=$('#toast');t.textContent=msg;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),1900)}
$('#startForm').onsubmit=e=>{e.preventDefault();state.name=$('#playerName').value.trim();if(state.name){save();show('home')}};
$('#questForm').onsubmit=e=>{e.preventDefault();addQuest($('#questTitle').value,$('#questArea').value,$('#questPeriod').value,$('input[name="questXp"]:checked').value);e.target.reset()};
$('#quickAdd').onclick=$('#newQuest').onclick=()=>show('create');
document.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>show(b.dataset.view));
document.querySelectorAll('[data-area]').forEach(b=>b.onclick=()=>{$('#questArea').value=b.dataset.area;show('create')});
document.querySelectorAll('.filter').forEach(b=>b.onclick=()=>{filter=b.dataset.filter;renderAll()});
$('#profileBtn').onclick=$('#sideProfile').onclick=()=>show('profile');
function buildQuestPrompt(){const counts=['Karier','Keuangan','Kesehatan','Skill','Personal'].map(a=>a+': '+state.quests.filter(q=>q.area===a).length+' quest').join('\n');return \`Kamu adalah personal quest architect untuk LEVELUP 365. Susun quest yang konkret, realistis, bertahap, dan relevan. Jangan memberi motivasi kosong.

PROFIL PLAYER
- Nama: \${state.name||'Player'}
- Level: \${level()}
- Total XP: \${state.xp}
- Streak: \${state.streak} hari
- Quest saat ini: \${state.quests.length}
- Distribusi quest:
\${counts}

KONTEKS DAN TUJUAN PLAYER
[TULIS KONDISI SAAT INI, TUJUAN 3-12 BULAN, WAKTU LUANG, BATASAN, DAN PRIORITAS DI SINI]

ATURAN
1. Buat 8-12 quest yang saling mendukung, bukan tugas acak.
2. Kategori: Karier, Keuangan, Kesehatan, Skill, atau Personal.
3. Judul harus berupa tindakan spesifik dan bisa diverifikasi selesai.
4. Sesuaikan beban dengan kondisi player. Jangan mengarang data pribadi.
5. Campur daily, weekly, monthly, yearly. Jangan semua daily.
6. XP hanya 10, 20, 40, atau 60 sesuai usaha.
7. Hindari duplikasi dengan quest aktif dan jangan membuat jadwal yang bertabrakan.
8. Jangan memberi instruksi medis, investasi, atau hukum yang berisiko sebagai kepastian.
9. Output HANYA JSON valid tanpa Markdown fence atau penjelasan.

FORMAT
{
  "version": 1,
  "quests": [
    {
      "title": "Contoh tindakan spesifik",
      "area": "Skill",
      "period": "daily",
      "difficulty": "normal",
      "xp": 20,
      "description": "Hasil yang harus tercapai agar quest dianggap selesai"
    }
  ]
}
Nilai area: Karier, Keuangan, Kesehatan, Skill, Personal.
Nilai period: daily, weekly, monthly, yearly.
Pastikan JSON bisa diparse langsung.\`}
function csvRows(source){const rows=[];let row=[],cell='',quoted=false;for(let i=0;i<source.length;i++){const c=source[i];if(c==='"'&&quoted&&source[i+1]==='"'){cell+='"';i++}else if(c==='"'){quoted=!quoted}else if(c===','&&!quoted){row.push(cell);cell=''}else if((c==='\n'||c==='\r')&&!quoted){if(c==='\r'&&source[i+1]==='\n')i++;row.push(cell);if(row.some(v=>v.trim()))rows.push(row);row=[];cell=''}else cell+=c}row.push(cell);if(row.some(v=>v.trim()))rows.push(row);return rows}
function normalizeImported(items){if(!Array.isArray(items))throw new Error('File harus berisi array quest atau object dengan properti quests.');if(!items.length)throw new Error('Tidak ada quest yang ditemukan.');if(items.length>100)throw new Error('Maksimal 100 quest per file.');const areas=['Karier','Keuangan','Kesehatan','Skill','Personal'],periods=['daily','weekly','monthly','yearly'];return items.map((q,i)=>{if(!q||typeof q!=='object')throw new Error('Quest nomor '+(i+1)+' bukan object.');const title=String(q.title||q.name||'').trim(),area=String(q.area||q.category||'Skill').trim(),period=String(q.period||q.frequency||'daily').toLowerCase().trim(),xp=Number(q.xp!==undefined?q.xp:({easy:10,normal:20,hard:40,boss:60}[String(q.difficulty||'normal').toLowerCase()]||20));if(!title||title.length>100)throw new Error('Judul quest nomor '+(i+1)+' kosong atau lebih dari 100 karakter.');if(!areas.includes(area))throw new Error('Kategori quest nomor '+(i+1)+' tidak valid: '+area);if(!periods.includes(period))throw new Error('Periode quest nomor '+(i+1)+' tidak valid: '+period);if(![10,20,40,60].includes(xp))throw new Error('XP quest nomor '+(i+1)+' harus 10, 20, 40, atau 60.');return{title,area,period,xp,description:String(q.description||'').slice(0,300)}})}
function parseQuestFile(name,content){const ext=name.split('.').pop().toLowerCase();if(ext==='json'||content.trim().startsWith('{')||content.trim().startsWith('[')){const raw=content.replace(/^\uFEFF/,'').trim().replace(/^\x60{3}(?:json)?\s*/i,'').replace(/\x60{3}$/,'');const data=JSON.parse(raw);return normalizeImported(Array.isArray(data)?data:data.quests)}if(ext==='csv'){const rows=csvRows(content);if(rows.length<2)throw new Error('CSV perlu header dan minimal satu baris quest.');const headers=rows.shift().map(x=>x.trim().toLowerCase());return normalizeImported(rows.map(row=>Object.fromEntries(headers.map((h,i)=>[h,(row[i]||'').trim()]))))}const lines=content.split(/\r?\n/).map(x=>x.trim()).filter(Boolean).filter(x=>!x.startsWith('#'));if(!lines.length)throw new Error('File teks kosong.');return normalizeImported(lines.map(line=>{const parts=line.replace(/^[-*•]\s*/,'').split('|').map(x=>x.trim());return parts.length>=2?{title:parts[0],area:parts[1]||'Skill',period:parts[2]||'daily',xp:Number(parts[3]||20),description:parts[4]||''}:{title:parts[0],area:'Skill',period:'daily',xp:20}}))}
let pendingImported=[];
function renderImportPreview(){const box=$('#importPreview'),btn=$('#importQuestsBtn');if(!pendingImported.length){box.classList.add('hidden');btn.classList.add('hidden');return}box.classList.remove('hidden');btn.classList.remove('hidden');box.innerHTML='<div class="import-preview-head"><b>'+pendingImported.length+' quest siap diimpor</b><span>CEK DULU</span></div>'+pendingImported.map(q=>'<div class="import-preview-row"><div><b>'+esc(q.title)+'</b><small>'+esc(q.area)+' · '+q.period.toUpperCase()+(q.description?' · '+esc(q.description):'')+'</small></div><strong>+'+q.xp+' XP</strong></div>').join('')}
$('#questPrompt').value=buildQuestPrompt();
$('#refreshPromptBtn').onclick=()=>{$('#questPrompt').value=buildQuestPrompt();toast('Konteks akun diperbarui')};
$('#copyPromptBtn').onclick=async()=>{try{await navigator.clipboard.writeText($('#questPrompt').value);toast('Prompt berhasil disalin')}catch{$('#questPrompt').focus();$('#questPrompt').select();toast('Pilih Copy dari menu keyboard')}};
$('#questFile').onchange=async e=>{const file=e.target.files[0];pendingImported=[];renderImportPreview();if(!file)return;if(file.size>1024*1024){$('#importStatus').textContent='File terlalu besar. Maksimal 1 MB.';return}$('#fileDropTitle').textContent=file.name;try{pendingImported=parseQuestFile(file.name,await file.text());$('#importStatus').textContent='File berhasil dibaca. Periksa daftar quest sebelum impor.';renderImportPreview()}catch(err){$('#importStatus').textContent='Gagal membaca file: '+(err.message||'format tidak dikenali');pendingImported=[];renderImportPreview()}};
$('#importQuestsBtn').onclick=()=>{if(!pendingImported.length)return;const existing=new Set(state.quests.map(q=>q.title.trim().toLowerCase()));let added=0;pendingImported.forEach(q=>{if(existing.has(q.title.toLowerCase()))return;state.quests.unshift({id:Date.now().toString(36)+Math.random().toString(36).slice(2,8),title:q.title,area:q.area,period:q.period,xp:q.xp,description:q.description,done:false,created:keyDate()});existing.add(q.title.toLowerCase());added++});save();pendingImported=[];$('#questFile').value='';$('#fileDropTitle').textContent='Choose an AI result file';$('#importStatus').textContent=added+' quest berhasil ditambahkan'+(added===0?' (semua duplikat).':'.');renderImportPreview();toast(added+' quest masuk ke board');show('quests')};
const logoutBtn=document.createElement('button');logoutBtn.className='danger-button';logoutBtn.textContent='Logout';$('#profileView .settings-card').appendChild(logoutBtn);logoutBtn.onclick=async()=>{clearTimeout(cloudTimer);try{await cloudSaving;await fetch('/api/player/state',{method:'PUT',headers:{'Content-Type':'application/json'},credentials:'same-origin',body:JSON.stringify(state)});await fetch('/api/auth/logout',{method:'POST',credentials:'same-origin'});authReady=false;state=load();render();authTab('login');toast('Logout berhasil')}catch{toast('Logout gagal. Coba lagi.')}};
$('#resetBtn').onclick=()=>{if(confirm('Hapus semua progress akun ini? Tindakan ini tidak bisa dibatalkan.')){state={...state,name:state.name,quests:[],xp:0,streak:0,lastDone:'',doneDays:[]};save();toast('Progress akun direset')}};
const authMessage=$('#authMessage');
function authTab(tab){document.querySelectorAll('[data-auth-tab]').forEach(b=>b.classList.toggle('active',b.dataset.authTab===tab));$('#loginForm').classList.toggle('hidden',tab!=='login');$('#registerForm').classList.toggle('hidden',tab!=='register');authMessage.textContent=''}
document.querySelectorAll('[data-auth-tab]').forEach(b=>b.onclick=()=>authTab(b.dataset.authTab));
async function authRequest(url,data){authMessage.textContent='Memproses...';try{const r=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json'},credentials:'same-origin',body:JSON.stringify(data)});const out=await r.json();if(!r.ok)throw new Error(out.error||'Permintaan gagal.');return out}catch(e){authMessage.textContent=e.message;throw e}}
async function enterAccount(out){authReady=true;state=out.state||{name:out.user.name,quests:[],xp:0,streak:0,lastDone:'',doneDays:[]};state.name=out.user.name;localStorage.setItem(KEY,JSON.stringify(state));render();show('home')}
$('#loginForm').onsubmit=async e=>{e.preventDefault();try{const out=await authRequest('/api/auth/login',{email:$('#loginEmail').value,password:$('#loginPassword').value});const me=await fetch('/api/auth/me',{credentials:'same-origin'}).then(r=>r.json());await enterAccount(me)}catch{}};
$('#registerForm').onsubmit=async e=>{e.preventDefault();try{const name=$('#registerName').value.trim();await authRequest('/api/auth/register',{name,email:$('#registerEmail').value,password:$('#registerPassword').value});await enterAccount({user:{name},state:{name,quests:[],xp:0,streak:0,lastDone:'',doneDays:[]}})}catch{}};
async function bootAuth(){try{const r=await fetch('/api/auth/me',{credentials:'same-origin'});const out=await r.json();if(out.user){await enterAccount(out);return}}catch{}authReady=false;render()}

if('serviceWorker'in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
bootAuth();