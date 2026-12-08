(function(){'use strict';
var L={'b-name':'Name','b-wa':'WhatsApp','b-email':'Email','b-veh':'Vehicle','b-svc':'Service','b-date':'Preferred date','b-time':'Preferred time','b-notes':'Notes',
 'a-name':'Full name','a-wa':'WhatsApp','a-email':'Email','a-prog':'Programme','a-type':'Applying as','a-edu':'Highest grade or qualification','a-notes':'Notes','e-name':'Name','e-contact':'Email or phone','e-cat':'About','e-msg':'Message'};
var K={book:'Workshop booking',apply:'Application',enquiry:'Enquiry'},$=function(i){return document.getElementById(i);},cur=null,timer;
function el(t,x,c){var e=document.createElement(t);if(x!=null)e.textContent=x;if(c)e.className=c;return e;}
function api(p,body){var o={credentials:'same-origin',headers:{'X-Requested-With':'yes-admin'}};
 if(body){o.method='POST';o.headers['Content-Type']='application/json';o.body=JSON.stringify(body);}
 return fetch(p,o).then(function(r){if(r.status===401&&p.indexOf('/login')<0){show(false);throw new Error('login');}return r.json().then(function(j){if(!r.ok)throw new Error(j.error||'Request failed');return j;});});}
function show(on){$('login').hidden=on;$('app').hidden=!on;$('out').hidden=!on;if(on){load();clearInterval(timer);timer=setInterval(load,60000);}else clearInterval(timer);}
function msg(s){return !s?'pending':s==='n/a'?'not used':s==='ok'?'sent':s==='dry-run'?'not sent (test mode)':'failed';}
function load(){
 var q='kind='+encodeURIComponent($('fk').value)+'&status='+encodeURIComponent($('fs').value)+'&q='+encodeURIComponent($('fq').value.trim());
 api('/admin/api/submissions?'+q).then(function(rows){
  var b=$('rows');b.textContent='';$('cnt').textContent=rows.length+' submission'+(rows.length===1?'':'s');
  rows.forEach(function(r){var tr=el('tr');
   tr.appendChild(el('td',new Date(r.created).toLocaleString('en-ZA')));tr.appendChild(el('td',K[r.kind]));tr.appendChild(el('td',r.name));tr.appendChild(el('td',r.whatsapp?'+'+r.whatsapp:(r.email||'')));tr.appendChild(el('td',r.status));
   var m=el('td','WhatsApp: '+msg(r.wa_status)+' / Email: '+msg(r.mail_status));if(/failed/.test((r.wa_status||'')+(r.mail_status||'')))m.className='bad';tr.appendChild(m);
   var c=el('td'),bt=el('button','Open');bt.setAttribute('aria-label','Open '+r.ref+' for '+r.name);bt.onclick=function(){open(r.id);};c.appendChild(bt);tr.appendChild(c);b.appendChild(tr);});
 }).catch(function(){});
}
function open(id){
 api('/admin/api/submissions/'+id).then(function(r){
  cur=r.id;$('dt').textContent=K[r.kind]+' '+r.ref;$('de').textContent='';
  var d=$('dd');d.textContent='';var add=function(k,v){d.appendChild(el('dt',k));d.appendChild(el('dd',v));};
  add('Received',new Date(r.created).toLocaleString('en-ZA'));
  Object.keys(r.data).forEach(function(k){add(L[k]||k,k.slice(-3)==='-wa'?'+'+r.data[k]:r.data[k]||'(not given)');});
  add('WhatsApp message',r.wa_status||'pending');add('Admissions email',r.mail_status||'pending');
  var f=$('fl');f.textContent='';if(r.files.length)f.appendChild(el('h3','Uploaded files'));
  r.files.forEach(function(x){var a=el('a',x.orig+' ('+Math.ceil(x.size/1024)+' KB)');a.href='/admin/files/'+x.id;a.style.display='block';f.appendChild(a);});
  $('st').value=r.status;$('dlg').showModal();
 }).catch(function(e){if(e.message!=='login')alert(e.message);});
}
$('login').onsubmit=function(e){e.preventDefault();$('lerr').textContent='';
 api('/admin/api/login',{user:$('u').value,pass:$('pw').value}).then(function(){$('pw').value='';show(true);}).catch(function(x){$('lerr').textContent=x.message;});};
$('out').onclick=function(){api('/admin/api/logout',{}).then(function(){show(false);});};
$('sv').onclick=function(){api('/admin/api/submissions/'+cur+'/status',{status:$('st').value}).then(function(){$('dlg').close();load();}).catch(function(e){$('de').textContent=e.message;});};
$('dx').onclick=function(){if(confirm('Delete this submission and its files permanently? This cannot be undone.'))api('/admin/api/submissions/'+cur+'/delete',{}).then(function(){$('dlg').close();load();}).catch(function(e){$('de').textContent=e.message;});};
$('cl').onclick=function(){$('dlg').close();};
['fk','fs'].forEach(function(i){$(i).onchange=load;});$('rf').onclick=load;
var t;$('fq').oninput=function(){clearTimeout(t);t=setTimeout(load,300);};
api('/admin/api/me').then(function(){show(true);}).catch(function(){show(false);});
})();
