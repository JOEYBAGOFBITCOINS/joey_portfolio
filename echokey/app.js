'use strict';
const $ = id => document.getElementById(id);
const paths = {
 grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
 orbit:'M12 2a10 10 0 1 0 10 10M15 4a9 9 0 0 1 5 5M17 12a5 5 0 1 0-5 5M10.7 12a1.3 1.3 0 1 0 2.6 0 1.3 1.3 0 1 0-2.6 0M17 4a2 2 0 1 0 4 0 2 2 0 1 0-4 0M15 16a2 2 0 1 0 4 0 2 2 0 1 0-4 0',
 history:'M3 5v5h5M3 10a9 9 0 1 1 1 7M12 7v5l3 2',
 help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3 3 0 1 1 4 2.8q-1 .5-1 2M12 17h.01',
 send:'M21 3 3 10l8 3 3 8 7-18ZM11 13 21 3',
 reset:'M3 5v5h5M3 10a9 9 0 1 1 1 7',
 info:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 11v5M12 7h.01',
 play:'M6 4q0-2 2-1l13 8q1.5 1 0 2L8 21q-2 1-2-1Z',
 pulse:'M1 12h5l4-10 4 20 4-10h5',
 doc:'M14 2H5a1 1 0 0 0-1 1v18q0 1 1 1h14q1 0 1-1V8l-6-6v6h6M8 12h8M8 16h6',
 finger:'M3 10a9 9 0 0 1 15-6M21 13v-2q0-2-1-4M2 15l1-2M5 18q1-2 1-7a6 6 0 1 1 12 0q0 5 2 7M8 21q1-3 1-10a3 3 0 0 1 6 0q0 6 2 9M12 11q0 7-1 11M14 19l.5 3',
 arrow:'M4 12h16m-6-6 6 6-6 6', out:'M5 19 19 5M6 5h13v13',
 layers:'m2 7 10-5 10 5-10 5ZM2 12l10 5 10-5M2 17l10 5 10-5',
 download:'M12 3v12M7 10l5 5 5-5M3 15v6h18v-6',
 lock:'M5 10h14q1 0 1 1v9q0 1-1 1H5q-1 0-1-1v-9q0-1 1-1ZM7 10V7a5 5 0 1 1 10 0v3m-5 4v3',
 book:'M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5Q16 3 12 6v14',
 x:'M6 6l12 12M6 18 18 6', down:'m6 9 6 6 6-6', next:'m9 6 6 6-6 6',
 wallet:'M20 8V4L4 5q-1 0-1 2v12q0 1 1 1h17V8H5Q3 8 3 6m18 6h-5v4h5',
 shield:'M12 2 3 6v6q0 6 9 10 9-4 9-10V6ZM8 12l3 3 5-6',
 flask:'M8 3h8M10 3v6L3.5 19q-1 2 1 2h15q2 0 1-2L14 9V3M7 14h10',
 check:'m4 12 5 5L20 6',clock:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 6v6l4 2',
 stop:'M12 2 3 6v6q0 6 9 10 9-4 9-10V6ZM9 9l6 6m0-6-6 6',
 inbox:'M3 13l3-9h12l3 9v7H3Zm0 0h5l2 3h4l2-3h5'
};
function icon(name){
 return `<svg aria-hidden="true" viewBox="0 0 24 24" fill="${name==='play'?'currentColor':'none'}" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[name]}"/></svg>`;
}
document.querySelectorAll('[data-i]').forEach(i=>i.outerHTML=icon(i.dataset.i));
const coins={
 btc:['#ff9817','<text x="12" y="18" font-size="17" text-anchor="middle" font-weight="bold" font-family="Arial,sans-serif" transform="rotate(14 12 12)">₿</text>'],
 eth:['#617af3','<path d="M12 2 6 12l6 3.5 6-3.5Z M6 13l6 9 6-9-6 4Z"/><path fill="#aebeff" d="M12 2v13.5l6-3.5Zm0 15v5l6-9Z"/>'],
 bnb:['#f5bd0a','<path d="M3 12l2-2 2 2-2 2zm3-3 6-6 6 6-2 2-4-4-4 4zm0 6 2-2 4 4 4-4 2 2-6 6zm11-3 2-2 2 2-2 2zm-8 0 3-3 3 3-3 3z"/>'],
 avax:['#ee4145','<path d="M4 17 11 5q1-2 2 0l2 4-5 9H5q-1 0-1-1Zm9 0 3-5q.5-1 1 0l3 5q.5 1-1 1h-5q-1.5 0-1-1Z"/>']
};
function coin(id){
 const [color,mark]=coins[id];
 return `<svg class="coin" aria-hidden="true" viewBox="0 0 24 24" fill="white"><circle cx="12" cy="12" r="12" fill="${color}"/>${mark}</svg>`;
}
const scenarios={
 standard:['Normal transfer','Match both channels within five minutes.'],
 changed:['Recipient changed','Compare the original and altered recipients.'],
 expired:['Expired code','Start past the five-minute deadline.'],
 missing:['Missing approval','See what happens without channel 2.']
};
const rules={
 hybrid:['Hybrid','P-521 + SHRINCS'],
 p521:['P-521','Conventional signature'],
 shrincs:['SHRINCS','Post-quantum signature'],
 echo:['EchoKey only','Split-signal approval without Waystone']
};
const labels={legacy:'secp256k1',p521:'P-521',shrincs:'SHRINCS'};
const defaultLabels=mode=>mode==='hybrid'?['p521','shrincs']:mode==='echo'?[]:[mode];
const modeName=mode=>mode==='echo'?'EchoKey only':'Waystone · '+rules[mode][0];
const network=id=>EQ.chains.find(c=>c.id===id);
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const stat=(i,label,value,cls='')=>`<div class="stat"><span>${i?icon(i):''}${label}</span><small class="${cls}">${esc(value)}</small></div>`;
let chain,recipient,mode,scenario='standard',run,outcome,timer,offered;
let labMode='hybrid',labLabels=defaultLabels(labMode);
let historyRows=[];
function navigate(){
 const page=['activity','waystone','vault'].includes(location.hash.slice(1))?location.hash.slice(1):'simulator';
 for(const s of document.querySelectorAll('main section')) s.hidden=s.id!==page;
 for(const a of document.querySelectorAll('nav a')){
  if(a.hash==='#'+page) a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');
 }
 document.title='EchoKey Quantum · '+$(page).querySelector('h1').textContent;
 if(dialog.open) dialog.close();
 hideOptions();
 window.scrollTo(0,0);
}
window.addEventListener('hashchange',navigate);
function hideOptions(){
 document.querySelectorAll('.options').forEach(menu=>{menu.hidden=true;menu.previousElementSibling.setAttribute('aria-expanded','false')});
}
document.addEventListener('click',e=>{if(!e.target.closest('.picker')) hideOptions()});
document.addEventListener('focusin',e=>{if(!e.target.closest('.picker'))hideOptions()});
function picker(id,title,button,items,value,choose,disabled=false){
 const box=$(id);
 box.innerHTML=`<button type="button" class="field" aria-label="${title}" aria-expanded="false" ${disabled?'disabled':''}><span>${button}</span>${disabled?'':icon('down')}</button><div class="options" hidden></div>`;
 const [toggle,menu]=box.children;
 for(const [key,[name,desc]] of Object.entries(items)){
  const b=document.createElement('button');
  b.type='button';
  b.innerHTML=`<span>${name}<small>${desc}</small></span>${key===value?icon('check'):''}`;
  b.onclick=()=>{hideOptions();choose(key);$(id).firstElementChild.focus()};
  menu.append(b);
 }
 toggle.onclick=()=>{
  const show=menu.hidden;
  hideOptions();
  if(show){
   menu.hidden=false;
   toggle.setAttribute('aria-expanded','true');
   const rect=toggle.getBoundingClientRect();
   menu.classList.toggle('above',rect.bottom+menu.offsetHeight>innerHeight && rect.top>menu.offsetHeight);
  }
 };
 box.onkeydown=e=>{
  if(e.key==='Escape'){hideOptions();toggle.focus()}
  if(['ArrowDown','ArrowUp'].includes(e.key)){
   e.preventDefault();
   if(menu.hidden) toggle.click();
   const all=[...menu.children],i=all.indexOf(document.activeElement);
   all[(i+(e.key==='ArrowDown'?1:-1)+all.length)%all.length].focus();
  }
 };
 box.onfocusout=e=>{if(e.relatedTarget&&!box.contains(e.relatedTarget)){menu.hidden=true;toggle.setAttribute('aria-expanded','false')}};
}
function setChain(id){
 chain=network(id);
 recipient=chain.recipient;
 mode=id==='btc'?'hybrid':'echo';
 offered=defaultLabels(mode);
 $('amount').value=chain.amount;
 $('unit').textContent=chain.symbol;
 $('error').textContent='';
 for(const b of $('networks').children)b.setAttribute('aria-pressed',b.dataset.chain===id);
 fields();
}
function fields(){
 const to=Object.fromEntries(EQ.chains.map(c=>[c.recipient,[c.recipient,'Demo recipient · '+chain.name]]));
 picker('recipients','Recipient, '+recipient,icon('wallet')+recipient+'<span class="muted">Demo wallet</span>',to,recipient,k=>{recipient=k;fields()});
 let selected=mode==='echo'?'EchoKey only':'EchoKey + Waystone <span class="chip">'+rules[mode][0]+'</span>';
 if(chain.id!=='btc')selected+=' <span class="muted">Split signal</span>';
 picker('modes','Protection mode, '+modeName(mode),icon('shield')+selected,rules,mode,k=>{mode=k;offered=defaultLabels(mode);fields()},chain.id!=='btc');
 scenarioMenu();
 monitor();
}
function scenarioMenu(){
 picker('scenarios','Scenario, '+scenarios[scenario][0],icon('flask')+'<span class="muted">Scenario</span>'+scenarios[scenario][0],scenarios,scenario,k=>{scenario=k;if(outcome)reset();else scenarioMenu()},!!run&&!outcome);
}
for(const c of EQ.chains){
 const b=document.createElement('button');
 b.type='button'; b.title=c.name; b.className='network';b.dataset.chain=c.id;
 b.setAttribute('aria-label',c.name+' '+c.symbol);
 b.innerHTML=coin(c.id)+c.symbol;
 b.onclick=()=>{if(c!==chain)setChain(c.id)};
 $('networks').append(b);
}
function reset(full=false){
 clearInterval(timer);run=null;outcome=null;
 $('formTitle').textContent='New transfer';
 $('compose').hidden=false;$('review').hidden=true;
 if(full){scenario='standard';setChain('btc')}else fields();
}
$('reset').onclick=()=>reset(true);
$('amount').oninput=()=>{$('error').textContent=''};
function monitor(){
 const state=!run?'standby':!outcome?'waiting':outcome.ok?'approved':'blocked';
 $('monitor').dataset.state=state;
 $('state').innerHTML='<b></b>'+({standby:'Standby',waiting:'In review',approved:'Approved',blocked:'Blocked'})[state];
 const reason=outcome?.status;
 const passed=outcome?.ok||reason==='policy';
 const one=!run?['Awaiting request']:reason==='changed'?['Recipient changed','bad']:['Received','good'];
 const two=!run?['Awaiting code']:!outcome&&scenario==='missing'?['Missing','bad']:!outcome&&scenario==='expired'?['Expired','bad']:passed?['Verified','good']:outcome?['Blocked','bad']:['Pending','active'];
 const policy=mode==='echo'?['Off']:!run?[mode==='hybrid'?'Hybrid · P-521 + SHRINCS':rules[mode][0],'purple']:outcome?.ok?[rules[mode][0]+' passed','good']:reason==='policy'?['Policy failed','bad']:[outcome?'Skipped':'Pending'];
 $('signals').innerHTML=stat('doc','Transfer request',...one)+stat('finger','Second signal',...two)+stat('layers','Waystone policy',...policy);
}
function checks(selected){
 return Object.entries(labels).map(([key,name])=>`<label class="check"><input type="checkbox" value="${key}" ${selected.includes(key)?'checked':''}>${name}</label>`).join('');
}
const checked=root=>[...root.querySelectorAll('input:checked')].map(c=>c.value);
function details(r){
 return stat('','Network',network(r.chain).name)+stat('','Amount',r.amount+' '+network(r.chain).symbol)+stat('','Demo fee',r.fee+' '+network(r.chain).symbol)+stat('','Recipient',r.recipient)+(r.recipient===r.presentedRecipient?'':stat('','Presented recipient',r.presentedRecipient,'bad'))+stat('','Protection',modeName(r.mode));
}
$('compose').onsubmit=e=>{
 e.preventDefault();
 try {run=EQ.start({chain:chain.id,amount:$('amount').value,recipient,mode,scenario})}
 catch(err){ $('error').textContent=err.message;$('amount').focus();return }
 $('compose').hidden=true;$('review').hidden=false;
 $('formTitle').textContent='Review transfer';
 monitor();scenarioMenu();
 const available=['standard','changed'].includes(scenario);
 const subhead={changed:'The recipient changed between channels. Check both names below.',standard:'Compare the request with the simulated second channel.',expired:'This simulated code was issued five minutes ago. Its window has closed.',missing:'No second signal arrived. Test whether the request can proceed.'};
 $('review').innerHTML=`<p>${subhead[scenario]}</p>${details(run)}
 <div class="code"><div class="bar"><span>Channel 2 · Demo code</span><span id="timer"></span></div><div class="bar"><strong>${scenario==='missing'?'—':run.code}</strong>${available?'<button class="textlink" id="use">Use code</button>':''}</div></div>
 <form id="confirm" style="display:block;margin:0" autocomplete="off">
 ${available?'<label for="pin">Approval code</label><div class="field"><input id="pin" placeholder="Enter 6 digits" inputmode="numeric" maxlength="6" aria-describedby="codeError"></div>':''}
 <p class="error" role="alert" id="codeError"></p>
 ${mode!=='echo'&&available?'<h3>Simulated signatures</h3><div class="supplied">'+checks(offered)+'</div>':''}
 <button class="primary">${icon('shield')}${available?'Verify transfer':'Check request'}</button>
 </form><button class="textlink" id="cancel">Cancel simulation</button>`;
 if(available) $('use').onclick=()=>{$('pin').value=run.code;$('codeError').textContent='';$('pin').focus()};
 $('confirm').onsubmit=ev=>{ev.preventDefault();finish()};
 $('cancel').onclick=()=>reset();
 function tick(){
  const seconds=Math.max(0,Math.ceil((run.expiresAt-Date.now())/1000));
  $('timer').textContent=seconds?`${Math.floor(seconds/60)}:${String(seconds%60).padStart(2,'0')} left`:'Expired';
  if(!seconds&&scenario!=='expired') finish();
 }
 timer=setInterval(tick,500);tick();
 $('formTitle').scrollIntoView({block:'nearest'});
};
function finish(){
 if(!run||outcome)return;
 const supplied=checked($('review'));
 const result=EQ.verify(run,$('pin')?.value||'',Date.now(),supplied);
 if(result.status==='incorrect'){$('codeError').textContent=result.reason;$('pin').select();return}
 clearInterval(timer);outcome=result;
 const {code,...safe}=run;
 const record={...safe,...result,time:Date.now(),supplied};
 historyRows.unshift(record);
 historyRows=historyRows.slice(0,100);

 monitor();scenarioMenu();log();
 $('formTitle').textContent='Simulation result';
 $('review').innerHTML=`<div class="result ${result.ok?'good':'bad'}" role="status">${icon(result.ok?'shield':'stop')}<h3>${result.ok?'Transfer approved':'Transfer blocked'}</h3><p>${esc(result.reason)} No funds moved.</p></div>${details(run)}
 <button class="primary" id="again">New simulation ${icon('arrow')}</button><button class="textlink" id="receipt">View details</button>`;
 $('again').onclick=()=>reset();
 $('receipt').onclick=()=>receipt(record);
 if(!$('simulator').hidden)$('formTitle').scrollIntoView({block:'nearest'});
}
// Single-path policy comparison using labels only.
function lab(){
 $('policies').innerHTML='';
 for(const key of ['p521','shrincs','hybrid']){
  const b=document.createElement('button');
  b.className='field';
  b.setAttribute('aria-pressed',key===labMode);
  b.innerHTML='<span>'+rules[key][0]+'</span><small>'+rules[key][1]+'</small>';
  b.onclick=()=>{labMode=key;lab();$('policies').children[['p521','shrincs','hybrid'].indexOf(key)].focus()};
  $('policies').append(b);
 }
 $('supply').innerHTML=checks(labLabels);
 $('supply').onchange=()=>{labLabels=checked($('supply'));compare()};
 compare();
}
function compare(){
 const ok=EQ.policy(labMode,labLabels);
 const missing=defaultLabels(labMode).filter(x=>!labLabels.includes(x)).map(x=>labels[x]);
 $('policyResult').innerHTML=`<div class="${ok?'good':'bad'}">${icon(ok?'shield':'stop')}<h3>${ok?'Policy satisfied':'Policy blocked'}</h3></div>
 <p>${ok?'All required labels are present.':'Missing '+missing.join(' and ')+'.'} ${labMode==='hybrid'?'This policy needs P-521 and SHRINCS together.':'This policy requires '+rules[labMode][0]+'.'} EchoKey approval is a separate step.</p>
 <p>Try the selected labels in a new normal Bitcoin simulation. This replaces any pending request.</p>`;
}
$('apply').onclick=()=>{
 reset(true);
 mode=labMode; offered=[...labLabels];
 fields();location.hash='simulator';
};
const dialog=document.querySelector('dialog');
function show(title,content){
 $('modalTitle').textContent=title;
 $('content').innerHTML=content;
 dialog.showModal();
}
$('close').onclick=()=>dialog.close();
dialog.onclick=e=>{const b=dialog.getBoundingClientRect(); if(e.target===dialog && (e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom))dialog.close()};
$('guide').onclick=$('help').onclick=()=>show('How it works',`
 <h3>1. Build a demo transfer</h3><p>Select a network, enter an amount and choose a fictional recipient. The scenario menu also lets you try a changed recipient, a missing approval or an expired code.</p>
 <h3>2. Confirm with a code</h3><p>One channel sends the transfer request. The other provides a one-time code for that request. This demo shows both on one screen. Check the recipient and amount, then select Use code and Verify transfer.</p>
 <h3>3. Try an extra Bitcoin check</h3><p>Waystone is a proposed Bitcoin upgrade. In Hybrid mode, uncheck one signature to see why the code alone can’t approve the transfer. <a href="#waystone">Explore Waystone Lab</a>.</p>
 <h3>Demo only</h3><p>Amounts and fees are fictional. The simulator uses codes. The Vault tab runs a local contract with disposable signing keys. No real wallets or live network connections are involved. Activity clears on reload.</p>`);
$('explain').onclick=()=>show('Protection modes',`
 <h3>EchoKey only</h3><p>Match a transfer with a five-minute approval code. All four networks support this simulation.</p>
 <h3>EchoKey + Waystone</h3><p>For Bitcoin, add a proposed spending policy after approval. Choose P-521, SHRINCS or a hybrid requiring both. These are simulated rules. No signatures are generated or verified.</p>
 <p><a href="#waystone">Compare policies in Waystone Lab</a></p>`);
function receipt(record){
 const date=new Date(record.time).toLocaleString();
 show('Simulation details',stat('','Reference',record.id)+stat('','Completed',date)+stat('','Scenario',scenarios[record.scenario][0])+details(record)+
 (record.mode==='echo'?'':stat('','Signature labels',record.supplied.map(x=>labels[x]).join(', ')||'None'))+
 stat('','Outcome',record.ok?'Approved':'Blocked',record.ok?'good':'bad')+'<p>'+esc(record.reason)+'</p><p>Simulation only. No transaction was broadcast.</p>');
}
function filtered(){
 const f=$('filter').value;
 return historyRows.filter(r=>f==='all'||(f==='approved')===r.ok);
}
function log(){
 for(const id of ['recent','all']){
  const entries=id==='recent'?historyRows.slice(0,3):filtered();
  const target=$(id);
  target.innerHTML=entries.length?'':'<div class="empty">'+icon('inbox')+(historyRows.length?'No results for this filter.':'Your completed simulations will appear here.')+'</div>';
  for(const r of entries){
   const n=network(r.chain);
   const b=document.createElement('button');
   b.className='entry';
   b.innerHTML=`<span class="coinname">${coin(n.id)}${n.symbol}</span><span>${esc(r.amount)} ${n.symbol}</span><span>${esc(r.recipient)}</span><span class="muted">${new Date(r.time).toLocaleString(undefined,{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'})}</span><span class="${r.ok?'good':'bad'}">${r.ok?'Approved':'Blocked'}</span>${icon('next')}`;
   b.onclick=()=>receipt(r);
   target.append(b);
  }
 }
 $('export').disabled=!filtered().length;
 $('clearLog').hidden=!historyRows.length;
}
$('clearLog').onclick=()=>{
 show('Clear local activity?', '<p>This removes all completed simulations from this browser, including filtered results. Download a CSV first if you need a copy.</p><div class="inline" style="margin-top:20px"><button class="secondary" id="keep">Cancel</button><button class="secondary bad" id="remove">Clear activity</button></div>');
 $('keep').onclick=()=>dialog.close();
 $('remove').onclick=()=>{

  historyRows=[];log();dialog.close();
 };
};
$('filter').onchange=log;
$('export').onclick=()=>{
 const records=[['Demo ID','UTC','Network','Amount','Currency','Demo fee','Recipient','Presented recipient','Scenario','Mode','Labels','Outcome','Reason']];
 for(const r of filtered()){
  const n=network(r.chain);
  records.push([r.id,new Date(r.time).toISOString(),n.name,r.amount,n.symbol,r.fee,r.recipient,r.presentedRecipient,scenarios[r.scenario][0],modeName(r.mode),r.supplied.map(x=>labels[x]).join(' + '),r.status,r.reason]);
 }
 function csvCell(value){
  let s=String(value);
  if(/^[\s]*[=+@-]/.test(s)) s="'"+s;
  return '"'+s.replaceAll('"','""')+'"';
 }
 const blob=new Blob([records.map(row=>row.map(csvCell).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'});
 const a=document.createElement('a');
 a.href=URL.createObjectURL(blob);a.download='echokey-simulations.csv';a.click();
 setTimeout(()=>URL.revokeObjectURL(a.href),1000);
};
setChain('btc');lab();log();navigate();

const examples={
 owner:'Someone with the owner key can request a withdrawal. Try releasing it without the second approval.',
 normal:'The owner requests payment and the service checks the registered device’s signature.',
 changed:'After approval, the service tries to pay a different address. The contract compares the details.',
 device:'A different device signs the request. The service checks the signature against the registered key.'
};
let selectedTrial='owner';
const choices=[...document.querySelectorAll('[data-trial]')];
function selectTrial(value){
 selectedTrial=value;
 for(const b of choices)b.setAttribute('aria-pressed',b.dataset.trial===value);
 $('verdict').innerHTML=icon('lock')+'<h3>Ready to test</h3><p>'+examples[value]+'</p>';
}
selectTrial('owner');
for(const b of choices)b.onclick=()=>selectTrial(b.dataset.trial);
$('tryVault').onclick=async()=>{
 const panel=$('verdict');
 const buttons=[...choices,$('tryVault')];
 buttons.forEach(b=>b.disabled=true);
 panel.textContent='Running local contract…';
 try{
  const result=await window.echoTrial(selectedTrial);
  const messages={
   'second approval required':'The owner key can start a request, but only the approval service can release funds.',
   'details changed':'The contract rejected the changed recipient, even with a valid approval for the original payment.',
   'unrecognized device':'The approval service rejected the signature and never submitted the withdrawal.'
  };
  const blocked=!!result.reason;
  panel.innerHTML='<div class="'+(blocked?'bad':'good')+'">'+icon(blocked?'stop':'shield')+'<h3>'+(blocked?'Withdrawal blocked':'Withdrawal released')+'</h3></div><p>'+
    (blocked?esc(messages[result.reason]||result.reason):'The registered device signed the exact payment. The service verified it and released the test funds.')+'</p>'+
    stat('finger','ML-DSA signature',result.signature)+stat('wallet','Recipient received',result.paid+' test ETH')+stat('lock','Vault balance',result.remaining+' test ETH')+
    '<details><summary>Request fingerprint</summary><code>'+esc(result.hash)+'</code></details>';
 }catch(e){
  panel.textContent='Could not run the local Ethereum test. Reload in a current browser to retry.';
  console.error(e);
 }finally{
  buttons.forEach(b=>b.disabled=false);
  if(innerWidth<=840)panel.scrollIntoView({block:'nearest'});
 }
};
