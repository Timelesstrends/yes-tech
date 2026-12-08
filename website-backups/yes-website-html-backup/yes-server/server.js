'use strict';
// YES Technology website API + admin dashboard. Config comes from environment variables (see .env.example).
const express=require('express'),helmet=require('helmet'),rate=require('express-rate-limit'),multer=require('multer'),nodemailer=require('nodemailer'),Database=require('better-sqlite3'),crypto=require('crypto'),net=require('net'),fs=require('fs'),path=require('path');
const E=process.env,DATA=E.DATA_DIR||path.join(__dirname,'data'),UP=path.join(DATA,'uploads');
const scrypt=(p,salt)=>crypto.scryptSync(p,salt,32).toString('hex');
if(process.argv[2]==='--hash'){const s=crypto.randomBytes(16).toString('hex');console.log(s+':'+scrypt(process.argv[3]||'',s));process.exit(0);}

fs.mkdirSync(UP,{recursive:true,mode:0o700});
const db=new Database(path.join(DATA,'yes.db'));
db.exec(`CREATE TABLE IF NOT EXISTS submissions(id INTEGER PRIMARY KEY,ref TEXT UNIQUE,kind TEXT,created TEXT,status TEXT DEFAULT 'new',name TEXT,whatsapp TEXT,email TEXT,data TEXT,wa_status TEXT,mail_status TEXT);
CREATE TABLE IF NOT EXISTS files(id INTEGER PRIMARY KEY,sub_id INTEGER,orig TEXT,stored TEXT,mime TEXT,size INTEGER);
CREATE TABLE IF NOT EXISTS audit(at TEXT,who TEXT,action TEXT,target TEXT);`);
const audit=(who,action,target)=>db.prepare('INSERT INTO audit VALUES(?,?,?,?)').run(new Date().toISOString(),who,action,target);
const SCAN=!!(E.CLAMD_SOCKET||E.CLAMD_HOST),PROD=E.NODE_ENV==='production';
if(!SCAN){if(PROD&&E.ALLOW_UNSCANNED!=='true'){console.error('Refusing to start: ClamAV is not configured (set CLAMD_SOCKET or CLAMD_HOST).');process.exit(1);}console.warn('WARNING: uploads are NOT virus-scanned.');}
// Retention in days per kind; RETENTION_DAYS is the fallback. A blank value means that kind is kept until deleted by hand.
const RET=Object.fromEntries(['book','apply','enquiry'].map(k=>[k,+(E['RETENTION_DAYS_'+k.toUpperCase()]||E.RETENTION_DAYS)||0]));
Object.entries(RET).forEach(([k,d])=>{if(!d)console.warn('WARNING: no retention period set for '+k+' records; they are kept until deleted.');});
function erase(where,...args){
  db.prepare(`SELECT stored FROM files WHERE sub_id IN (SELECT id FROM submissions WHERE ${where})`).all(...args).forEach(f=>fs.rmSync(path.join(UP,f.stored),{force:true}));
  db.prepare(`DELETE FROM files WHERE sub_id IN (SELECT id FROM submissions WHERE ${where})`).run(...args);
  return db.prepare(`DELETE FROM submissions WHERE ${where}`).run(...args).changes;
}

// ---- validation (mirrors the website forms) ----
const OPT={'b-svc':['Minor service','Major service','Diagnostics or fault-finding','Repair or maintenance','Inspection','Something else'],'b-time':['Morning','Afternoon','No preference'],
 'a-prog':['Automotive Motor Mechanic','Diesel Mechanic','Renewable Energy Workshop Assistant','Another College programme'],'a-type':['A South African citizen','A permanent resident','An international student'],
 'e-cat':['YES Technology College','Automotive Workshop','Engineering Services','Partnership or collaboration','Something else']};
const FIELDS={book:{'b-name':[2,80],'b-wa':0,'b-email':[0,120],'b-veh':[1,80],'b-svc':1,'b-date':1,'b-time':1,'b-notes':[0,500]},
 apply:{'a-name':[2,80],'a-wa':0,'a-email':[0,120],'a-prog':1,'a-type':1,'a-edu':[1,80],'a-notes':[0,500]},
 enquiry:{'e-name':[2,80],'e-contact':0,'e-cat':1,'e-msg':[10,1000]}};
const waNumber=v=>{v=String(v||'').replace(/[\s()-]/g,'');return /^(\+27|0)[1-9][0-9]{8}$/.test(v)?'27'+v.slice(-9):null;};
function clean(kind,b){
  const d={};
  for(const[k,rule]of Object.entries(FIELDS[kind])){
    let v=String(b[k]??'').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g,'').trim();
    if(k.endsWith('-wa')){const n=waNumber(v);if(!n)return{err:'Invalid WhatsApp number'};v=n;}
    else if(OPT[k]){if(!OPT[k].includes(v))return{err:'Invalid choice'};}
    else if(k==='b-date'){const t=Date.parse(v+'T00:00:00Z'),now=Date.now();if(!/^\d{4}-\d\d-\d\d$/.test(v)||!(t>now&&t<now+91*864e5))return{err:'Invalid date'};}
    else if(k==='e-contact'){if(!(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)||waNumber(v)))return{err:'Invalid contact'};}
    else if(k.endsWith('-email')){if(v&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v))return{err:'Invalid email'};}
    else if(v.length<rule[0]||v.length>rule[1]||(k==='e-msg'&&/https?:\/\/|www\./i.test(v)))return{err:'Invalid '+k};
    d[k]=v;
  }
  return{d};
}
const MAGIC=[['application/pdf',[0x25,0x50,0x44,0x46]],['image/jpeg',[0xff,0xd8,0xff]],['image/png',[0x89,0x50,0x4e,0x47]]];
function sniff(fp){const b=Buffer.alloc(4),fd=fs.openSync(fp,'r');fs.readSync(fd,b,0,4,0);fs.closeSync(fd);const m=MAGIC.find(x=>x[1].every((v,i)=>b[i]===v));return m&&m[0];}

// ---- ClamAV (clamd INSTREAM protocol) ----
function clamScan(fp){
  return new Promise((resolve,reject)=>{
    const s=E.CLAMD_SOCKET?net.connect(E.CLAMD_SOCKET):net.connect(+E.CLAMD_PORT||3310,E.CLAMD_HOST);let out='';
    s.setTimeout(30000,()=>{s.destroy();reject(new Error('scan timeout'));});
    s.on('error',reject);s.on('data',d=>out+=d);
    s.on('close',()=>{const r=out.replace(/\0/g,'').trim();/: OK$/.test(r)?resolve(true):/FOUND$/.test(r)?resolve(false):reject(new Error('scanner said: '+r.slice(0,80)));});
    s.write('zINSTREAM\0');
    const rs=fs.createReadStream(fp,{highWaterMark:65536});
    rs.on('data',c=>{const n=Buffer.alloc(4);n.writeUInt32BE(c.length);s.write(n);s.write(c);});
    rs.on('end',()=>s.end(Buffer.alloc(4)));rs.on('error',reject);
  });
}

// ---- notifications ----
let tx;
async function sendMail(to,subject,text){
  if(!E.SMTP_HOST){console.log('[mail dry-run]',to,subject);return'dry-run';}
  tx=tx||nodemailer.createTransport({host:E.SMTP_HOST,port:+E.SMTP_PORT||587,secure:E.SMTP_SECURE==='true',auth:{user:E.SMTP_USER,pass:E.SMTP_PASS}});
  await tx.sendMail({from:E.MAIL_FROM,to,subject,text});return'ok';
}
async function sendWA(to,template,params){
  if(!E.WA_TOKEN){console.log('[whatsapp dry-run]',to,template,params);return'dry-run';}
  const r=await fetch(`https://graph.facebook.com/${E.WA_API_VERSION||'v21.0'}/${E.WA_PHONE_ID}/messages`,{method:'POST',signal:AbortSignal.timeout(10000),
    headers:{Authorization:'Bearer '+E.WA_TOKEN,'Content-Type':'application/json'},
    body:JSON.stringify({messaging_product:'whatsapp',to,type:'template',template:{name:template,language:{code:E.WA_LANG||'en'},components:[{type:'body',parameters:params.map(text=>({type:'text',text}))}]}})});
  if(!r.ok)throw new Error('WhatsApp API '+r.status+' '+((await r.json().catch(()=>({}))).error?.message||''));
  return'ok';
}
async function notify(id,kind,ref,d){
  const p={book:'b-',apply:'a-',enquiry:'e-'}[kind],name=d[p+'name'],run=async f=>{try{return await f();}catch(e){return('failed: '+e.message).slice(0,160);}};
  const to=kind==='apply'?E.ADMISSIONS_EMAIL:(kind==='book'||d['e-cat']==='Automotive Workshop')?(E.WORKSHOP_EMAIL||E.ADMISSIONS_EMAIL):E.ADMISSIONS_EMAIL;
  const what={book:'workshop appointment request',apply:'application',enquiry:'enquiry ('+d['e-cat']+')'}[kind];
  const ms=await run(()=>sendMail(to,`New ${what} ${ref}`,`${name} sent ${kind==='apply'?'a registration form':'a request'}. Reference ${ref}.\nOpen the admin dashboard to read the details${kind==='apply'?' and uploaded documents':''}.`));
  const ws=kind==='enquiry'?'n/a':await run(()=>sendWA(d[p+'wa'],kind==='book'?(E.WA_TEMPLATE_BOOK||'yes_booking_received'):(E.WA_TEMPLATE_APPLY||'yes_application_received'),[name,ref]));
  db.prepare('UPDATE submissions SET mail_status=?,wa_status=? WHERE id=?').run(ms,ws,id);
}

// ---- app ----
const app=express();app.set('trust proxy',+E.TRUST_PROXY||0);app.use(helmet());
const ORIGINS=(E.ALLOWED_ORIGINS||'').split(',').map(s=>s.trim()).filter(Boolean);
app.use('/api',(req,res,next)=>{
  const o=req.get('origin');
  if(o&&!ORIGINS.includes(o))return res.status(403).json({error:'Origin not allowed'});
  if(o)res.set({'Access-Control-Allow-Origin':o,Vary:'Origin','Access-Control-Allow-Methods':'POST','Access-Control-Allow-Headers':'Content-Type'});
  req.method==='OPTIONS'?res.sendStatus(204):next();
});
const up=multer({storage:multer.diskStorage({destination:UP,filename:(q,f,cb)=>cb(null,crypto.randomBytes(16).toString('hex'))}),
  limits:{fileSize:5*1024*1024,files:6,fields:20,fieldSize:2000},fileFilter:(q,f,cb)=>cb(null,/\.(pdf|jpe?g|png)$/i.test(f.originalname))
}).fields([{name:'a-file',maxCount:1},{name:'a-docs',maxCount:5}]);
const submitLimit=rate({windowMs:36e5,limit:+E.SUBMIT_LIMIT||8,standardHeaders:true,legacyHeaders:false});
const ALPHA='ABCDEFGHJKMNPQRSTUVWXYZ23456789';
app.post('/api/:kind(book|apply|enquiry)',submitLimit,(req,res)=>up(req,res,async err=>{
  const fm=req.files||{},files=[].concat(...Object.values(fm));
  const bad=(m,c)=>{files.forEach(f=>fs.rm(f.path,()=>{}));return res.status(c||400).json({error:m});};
  if(err)return bad('Invalid upload');
  const kind=req.params.kind,b=req.body||{},age=Date.now()-Number(b.shownAt);
  if(!(age>4000&&age<864e5))return bad('Please try again');
  if(b.consent!=='yes')return bad('Consent is required');
  const r=clean(kind,b);if(r.err)return bad(r.err);
  if(kind!=='apply'&&files.length)return bad('Unexpected files');
  if(kind==='apply'&&(fm['a-file']||[]).length!==1)return bad('The registration form is required');
  for(const f of files){
    f.mime=sniff(f.path);if(!f.mime)return bad('Only PDF, JPG or PNG files are accepted');fs.chmodSync(f.path,0o600);
    if(SCAN){let clean;try{clean=await clamScan(f.path);}catch(e){console.error('scan failed:',e.message);return bad('We could not check your files right now. Please try again later.',503);}
      if(!clean){audit('system','infected-upload',req.ip);return bad('A file failed our security check. Please scan your device and try again.');}}
  }
  const ref='YES-'+Array.from(crypto.randomBytes(6),x=>ALPHA[x%ALPHA.length]).join(''),d=r.d,p={book:'b-',apply:'a-',enquiry:'e-'}[kind];
  const id=db.transaction(()=>{
    const i=db.prepare('INSERT INTO submissions(ref,kind,created,name,whatsapp,email,data) VALUES(?,?,?,?,?,?,?)').run(ref,kind,new Date().toISOString(),d[p+'name'],d[p+'wa']||null,d[p+'email']||d[p+'contact']||null,JSON.stringify(d)).lastInsertRowid;
    files.forEach(f=>db.prepare('INSERT INTO files(sub_id,orig,stored,mime,size) VALUES(?,?,?,?,?)').run(i,f.originalname.slice(0,120),path.basename(f.path),f.mime,f.size));
    return i;
  })();
  res.status(201).json({ref});
  notify(id,kind,ref,d).catch(e=>console.error('notify',e.message));
}));

// ---- admin ----
const ip4=s=>s.split('.').reduce((a,o)=>(a<<8)+(+o),0)>>>0;
const NETS=(E.ADMIN_ALLOWED_IPS||'').split(',').map(s=>s.trim()).filter(Boolean).map(c=>{const[a,m='32']=c.split('/');return{a:ip4(a),mask:+m?(~0<<(32-m))>>>0:0};});
if(!NETS.length&&E.ADMIN_ALLOW_ANY!=='true')console.warn('WARNING: ADMIN_ALLOWED_IPS is empty, so the admin site is blocked for everyone.');
const office=req=>{const ip=(req.ip||'').replace(/^::ffff:/,'');if(!/^\d+\.\d+\.\d+\.\d+$/.test(ip))return false;const n=ip4(ip);return NETS.some(x=>((n&x.mask)>>>0)===((x.a&x.mask)>>>0));};
app.use('/admin',(req,res,next)=>E.ADMIN_ALLOW_ANY==='true'||office(req)?next():res.sendStatus(404));
const sess=new Map(),cookies=h=>Object.fromEntries((h||'').split(';').map(c=>c.trim().split('=')).filter(a=>a[0]));
const auth=(req,res,next)=>{const sid=cookies(req.headers.cookie).sid,s=sid&&sess.get(sid);
  if(!s||s.exp<Date.now()){sess.delete(sid);return res.status(401).json({error:'login'});}req.user=s.user;next();};
const ajax=(req,res,next)=>req.get('x-requested-with')==='yes-admin'?next():res.sendStatus(403);
const A='/admin/api',json=express.json({limit:'10kb'});
app.post(A+'/login',rate({windowMs:9e5,limit:8,standardHeaders:true,legacyHeaders:false}),json,ajax,(req,res)=>{
  const{user,pass}=req.body||{},[salt,hash]=(E.ADMIN_PASS_HASH||':').split(':');let ok=false;
  try{ok=hash&&user===E.ADMIN_USER&&crypto.timingSafeEqual(Buffer.from(scrypt(String(pass),salt),'hex'),Buffer.from(hash,'hex'));}catch(e){}
  audit(String(user).slice(0,40),ok?'login':'login-failed',req.ip);
  if(!ok)return res.status(401).json({error:'Incorrect username or password'});
  const sid=crypto.randomBytes(32).toString('hex');sess.set(sid,{user,exp:Date.now()+8*36e5});
  res.cookie('sid',sid,{httpOnly:true,sameSite:'strict',secure:E.NODE_ENV==='production',maxAge:8*36e5}).json({ok:true});
});
app.post(A+'/logout',ajax,(req,res)=>{sess.delete(cookies(req.headers.cookie).sid);res.clearCookie('sid').json({ok:true});});
app.get(A+'/me',auth,(req,res)=>res.json({user:req.user}));
app.get(A+'/submissions',auth,(req,res)=>{
  const{kind='',status='',q=''}=req.query;
  res.json(db.prepare(`SELECT id,ref,kind,created,status,name,whatsapp,email,wa_status,mail_status FROM submissions WHERE (@kind='' OR kind=@kind) AND (@status='' OR status=@status) AND (@q='' OR name LIKE @q OR ref LIKE @q OR whatsapp LIKE @q) ORDER BY id DESC LIMIT 500`)
    .all({kind:String(kind),status:String(status),q:q?'%'+String(q)+'%':''}));
});
app.get(A+'/submissions/:id',auth,(req,res)=>{
  const r=db.prepare('SELECT * FROM submissions WHERE id=?').get(+req.params.id);if(!r)return res.sendStatus(404);
  r.data=JSON.parse(r.data);r.files=db.prepare('SELECT id,orig,mime,size FROM files WHERE sub_id=?').all(r.id);audit(req.user,'view',r.ref);res.json(r);
});
app.post(A+'/submissions/:id/status',auth,ajax,json,(req,res)=>{
  const s=req.body&&req.body.status;if(!['new','contacted','done','archived'].includes(s))return res.sendStatus(400);
  const i=db.prepare('UPDATE submissions SET status=? WHERE id=?').run(s,+req.params.id);if(!i.changes)return res.sendStatus(404);
  audit(req.user,'status:'+s,String(req.params.id));res.json({ok:true});
});
app.post(A+'/submissions/:id/delete',auth,ajax,(req,res)=>{
  const r=db.prepare('SELECT ref FROM submissions WHERE id=?').get(+req.params.id);if(!r)return res.sendStatus(404);
  erase('id=?',+req.params.id);audit(req.user,'delete',r.ref);res.json({ok:true});
});
app.get('/admin/files/:id',auth,(req,res)=>{
  const f=db.prepare('SELECT * FROM files WHERE id=?').get(+req.params.id);if(!f)return res.sendStatus(404);
  audit(req.user,'file',String(f.id));
  res.set({'Content-Type':f.mime,'Content-Disposition':`attachment; filename="upload-${f.id}.${{'application/pdf':'pdf','image/jpeg':'jpg','image/png':'png'}[f.mime]}"`,'X-Content-Type-Options':'nosniff','Cache-Control':'no-store'});
  res.sendFile(path.join(UP,f.stored));
});
app.use('/admin',express.static(path.join(__dirname,'admin')));

// ---- retention ----
const purge=()=>Object.entries(RET).forEach(([k,d])=>{if(!d)return;const n=erase('kind=? AND created<?',k,new Date(Date.now()-d*864e5).toISOString());if(n)audit('system','retention-purge',k+':'+n);});
purge();setInterval(purge,864e5);
app.listen(+E.PORT||3000,()=>console.log('YES server listening on '+(E.PORT||3000)));
