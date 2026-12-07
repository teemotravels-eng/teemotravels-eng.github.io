(function(){'use strict';
const root=document.querySelector('[data-dog-finder]');if(!root)return;
const data=JSON.parse(document.getElementById('dog-data').textContent),countries=data.destinations;
const form=root.querySelector('form'),from=form.elements.from,to=form.elements.to,result=root.querySelector('#dog-result'),empty=root.querySelector('#dog-empty'),error=root.querySelector('#dog-error');
const norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]/g,'');
const index=new Map();countries.forEach(c=>[c.name,c.id,...c.aliases].forEach(a=>index.set(norm(a),c)));[['USA','United States'],['US','United States'],['UK','United Kingdom'],['UAE','United Arab Emirates'],['Turkey','Türkiye']].forEach(([a,b])=>{const c=index.get(norm(b));if(c)index.set(norm(a),c);});
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const find=v=>index.get(norm(v));const isUS=c=>c.id==='united-states';
const isGB=c=>['united-kingdom','scotland','wales'].includes(c.id);
const passportOrigins=new Set([...data.euMembers,'Andorra','Switzerland','Faroe Islands','Gibraltar','Greenland','Iceland','Liechtenstein','Monaco','Norway','Northern Ireland']);
const fmt=iso=>new Date(iso+'T12:00:00Z').toLocaleDateString('en-US',{year:'numeric',month:'short',day:'numeric',timeZone:'UTC'});
function section(title,html,open){return '<details class="tt-section"'+(open?' open':'')+'><summary>'+title+'</summary><div>'+html+'</div></details>';}
function sourceList(c){return '<ul class="tt-sources">'+c.sources.map(s=>'<li><a href="'+esc(s.url)+'" target="_blank" rel="noopener">'+esc(s.title)+'</a></li>').join('')+'</ul>';}
function travelAlerts(a,b){const alerts=[];const f=form.elements;
 if(f.age.value!=='adult')alerts.push('This checklist is not a puppy clearance. Minimum ages and rabies waiting periods can prevent travel. Ask the destination authority to confirm your dog’s eligibility before booking.');
 if(!f.accompanied.checked)alerts.push('Your dog is not traveling with you. Unaccompanied or ownership-transfer travel may use a different import category, certificate, permit, and arrival process. The accompanied-pet summary is not a complete checklist for this trip.');
 if(f.history.checked)alerts.push('Your dog has visited another country recently. Give your veterinarian the full travel history, not just today’s departure country. Residency, rabies-risk, and vaccination-origin rules can change the route.');
 if(f.transit.checked)alerts.push('You have a connection or transit stop. Check the transit authority and operating airline, including whether the dog clears customs or leaves the airport. A transit declaration or permit may be needed.');
 if(b.scope==='eu-framework'){
  const sameEU=passportOrigins.has(a.name);
  const listed=data.euTiterExemptOrigins.includes(a.name);
  if(sameEU)alerts.push('An eligible EU or recognized pet passport can be used on this route. The departure country alone does not prove that your dog has a valid passport. Check its identification and rabies records, the destination’s dog treatment, and any recent travel outside this framework.');
  else if(listed)alerts.push('The selected departure place is on the European Commission’s blood-test exemption list. Check that your dog and route qualify, especially if there has been unlisted-country transit or recent travel.');
  else alerts.push('The selected departure place is not in the exemption list used by this tool. A rabies antibody blood test and its waiting period can be required. Confirm the origin and transit category before choosing the final certificate date.');
 }
 return alerts;
}
function render(a,b,push){
 const originRestricted=b.scope==='us-origin'||b.scope==='gb-origin';
 const originMatches=b.scope==='us-origin'?isUS(a):b.scope==='gb-origin'?isGB(a):true;
 const originLabel=b.scope==='gb-origin'?'Great Britain':'U.S.';
 const applicable=b.review==='reviewed-summary'&&originMatches;
 const alerts=travelAlerts(a,b);
 if(b.scope==='global-overview')alerts.unshift('This is a country overview, not a completed check of every departure route. Confirm the conditions for a dog departing '+a.name+' before using it as a complete travel checklist.');
 if(b.scope==='eu-framework'&&['united-kingdom','scotland','wales','channel-islands','isle-of-man'].includes(a.id))alerts.push('An EU pet passport issued to an owner resident in Great Britain, the Channel Islands, or the Isle of Man is not valid for travel from those places into the EU. Check the current health-certificate route or an applicable re-entry exception.');
 if(b.review!=='reviewed-summary')alerts.unshift('This destination is listed, but its requirements are still being researched. No entry decision, deadline, or exemption has been verified for your route.');
 let facts=b.facts,steps=b.steps,first=b.first;
 if(b.scope==='eu-framework'){
  const passportRoute=passportOrigins.has(a.name),listed=passportRoute||data.euTiterExemptOrigins.includes(a.name);
  facts=b.facts.map(f=>{
   if(f[0]==='Rabies blood test'&&listed)return ['Rabies blood test','Normally exempt for this selected origin','Confirm that the dog’s recent residence and transit do not change the exemption. Existing test evidence can matter for re-entry after travel elsewhere.'];
   if(f[0]==='Health certificate'&&passportRoute)return ['Travel document','Eligible EU or recognized pet passport','Check that the document is valid for this dog and route. An accepted continuing health certificate can also apply; ask the authority if the dog has no eligible passport.'];
   if(f[0]==='Entry point'&&passportRoute)return ['Border documents','Use the applicable passport or re-entry process','The ordinary third-country traveler-entry-point requirement does not apply to direct travel within this framework. A route through another country needs checking.'];
   return f;
  });
  first=passportRoute?'Check the dog’s eligible passport or continuing travel certificate, current rabies protection, and any destination-specific tapeworm treatment.':listed?'Check the microchip and rabies records, then arrange the current entry certificate or confirm an eligible passport/re-entry exception.':'Check the rabies blood-test sequence and waiting period before choosing the final certificate date.';
  if(passportRoute)steps=[['Check the travel document','Match the dog’s chip to an eligible passport or accepted continuing certificate. Ask the authority about any missing or invalid document.'],['Check continuous rabies protection','Review the primary-course wait and every subsequent booster date with the veterinarian.'],['Arrange any destination-specific dog treatment','Finland, Ireland, Malta, and Northern Ireland have tapeworm conditions. Check the exact route and any exemption before relying on it.'],['Carry the dog’s complete records','Check transit outside this framework, national breed rules, and the operating airline separately.']];
 }
 let html='<p class="tt-route">'+esc(a.name)+' <span aria-hidden="true">→</span> '+esc(b.name)+'</p><h2 tabindex="-1">Your dog’s trip to '+esc(b.name)+'</h2><p class="tt-meta"><span class="tt-badge'+(!applicable?' pending':'')+'">'+(applicable?(b.scope==='eu-framework'?'EU framework summary':b.scope==='global-overview'?'Government-source overview':originLabel+'-departure summary'):'Route needs confirmation')+'</span>'+(b.checked?'<span>Sources checked '+fmt(b.checked)+'</span>':'<span>Requirements not yet verified</span>')+'</p>';
 html+='<p>'+esc(originRestricted&&!originMatches?'We have not verified '+b.name+'’s dog-entry requirements for a dog departing '+a.name+'. The linked authority needs to confirm the applicable conditions before this trip can have a reliable checklist.':b.summary)+'</p>';
 if(alerts.length)html+='<div class="tt-notice">'+alerts.map(t=>'<p>'+esc(t)+'</p>').join('')+'</div>';
 html+='<div class="tt-start"><p class="eyebrow">Start with this</p><p>'+esc(applicable?first:'Obtain the destination authority’s written conditions for a dog traveling from '+a.name+'. Share them with your veterinarian before booking the trip.')+'</p></div>';
 const factCards='<div class="tt-facts">'+facts.map(f=>'<div class="tt-fact"><span>'+esc(f[0])+'</span><strong>'+esc(f[1])+'</strong><small>'+esc(f[2])+'</small></div>').join('')+'</div>';
 const orderedSteps='<ol>'+steps.map(s=>'<li><strong>'+esc(s[0])+'</strong><p>'+esc(s[1])+'</p></li>').join('')+'</ol>';
 if(originRestricted&&!originMatches)html+=section(originLabel+'-departure background — not verified for this route','<p>'+esc(b.summary)+'</p>'+factCards+'<h3>Steps on the '+esc(originLabel)+'-departure route</h3>'+orderedSteps,false);
 else {html+=factCards;html+=section('What to do, in order',orderedSteps,true);}
 let departure=a.exit?'<p>'+esc(a.exit.summary)+'</p><ol>'+a.exit.steps.map(s=>'<li><strong>'+esc(s[0])+'</strong><p>'+esc(s[1])+'</p></li>').join('')+'</ol><p>'+esc(a.exit.note)+'</p>'+sourceList(a.exit)+'<p class="tt-help">Export sources checked '+esc(fmt(a.exit.checked))+'.</p>':'<p>'+esc('Check '+a.name+'’s export process with its animal-health authority. The destination’s entry rules do not tell you how to obtain the departure-country export endorsement. Plan the return journey separately.')+'</p>';
 if(isUS(b)&&!isUS(a))departure+='<p><a href="https://www.cdc.gov/importation/dogs/index.html" target="_blank" rel="noopener">Check the CDC rules for entering or returning to the United States</a>.</p>';
 html+=section('Leaving '+esc(a.name),departure,false);
 html+=section('Flights, carriers, and connections','<p>'+esc(data.notices.airline)+'</p><p>Check each leg with the airline that actually operates it. An approval on an earlier trip is not a reservation or carrier approval for this one.</p>',false);
 html+=section('What could change this checklist','<p>'+esc(b.watch)+'</p><p>Tell the authority if this is a puppy, a restricted breed or mix, more than five pets, a sale or adoption, an unaccompanied shipment, or a dog with recent travel in another country. Those details can change the process.</p>',false);
 if(b.personal)html+='<aside class="tt-tips"><p class="eyebrow">Josh’s experience · separate from the rules</p><p>'+esc(b.personal)+'</p><a href="'+esc(root.dataset.dogArticle)+'">Read our dog-travel story</a></aside>';
 html+=section('Official sources and documents',sourceList(b)+'<p class="tt-help">These are the official sources behind the summary. Airline policies are identified separately and do not replace entry requirements. The current source documents take priority if their conditions change.</p>',false);
 html+='<div class="tt-actions">'+(b.review==='reviewed-summary'||b.publicConfirmation?'<a class="btn" href="'+esc(root.dataset.countryBase+b.id+'/')+'">'+(b.publicConfirmation?'Confirmation steps for ':'Full ')+esc(b.name)+(b.publicConfirmation?'':' guide')+' <span aria-hidden="true">↗</span></a>':'<a class="btn" href="'+esc(b.sources[0].url)+'" target="_blank" rel="noopener">Check the official guidance <span aria-hidden="true">↗</span></a>')+'<button class="btn secondary" type="button" data-print>Print checklist</button><button class="btn secondary" type="button" data-share>Copy trip link</button></div><p class="tt-status" role="status" id="dog-status"></p><p class="tt-disclaimer">'+esc(data.notices.independent)+'</p>';
 result.innerHTML=html;result.hidden=false;empty.hidden=true;
 result.querySelector('[data-print]').addEventListener('click',()=>window.print());
 result.querySelector('[data-share]').addEventListener('click',async()=>{const status=result.querySelector('#dog-status');try{await navigator.clipboard.writeText(location.href);status.textContent='Trip link copied.';}catch(e){status.textContent='Copy the address from your browser to share this trip.';}});
 if(push){const q=new URLSearchParams({from:a.id,to:b.id,age:form.elements.age.value});if(!form.elements.accompanied.checked)q.set('alone','1');if(form.elements.history.checked)q.set('history','1');if(form.elements.transit.checked)q.set('transit','1');history.replaceState(null,'','?'+q);result.querySelector('h2').focus({preventScroll:true});result.scrollIntoView({behavior:'smooth',block:'start'});}
}
form.addEventListener('submit',e=>{e.preventDefault();error.hidden=true;const a=find(from.value),b=find(to.value);if(!a||!b){error.textContent='Choose a departure and destination from the country list.';error.hidden=false;(!a?from:to).focus();return;}if(a.id===b.id){error.textContent='Choose a different destination. This tool covers cross-border travel; places with separate entry rules have their own entries.';error.hidden=false;to.focus();return;}from.value=a.name;to.value=b.name;render(a,b,true);});
form.addEventListener('input',()=>{if(!result.hidden){result.hidden=true;empty.hidden=false;empty.querySelector('[data-empty-note]').textContent='Your trip details changed. Select “Show my checklist” to refresh the result.';}});
root.querySelectorAll('[data-destination]').forEach(b=>b.addEventListener('click',()=>{to.value=b.dataset.destination;to.focus();}));
const search=document.querySelector('#country-filter');if(search)search.addEventListener('input',()=>{const q=norm(search.value);let count=0;document.querySelectorAll('[data-country-name]').forEach(a=>{const match=norm(a.dataset.countryName).includes(q);a.hidden=!match;if(match)count++;});document.querySelector('#country-count').textContent=count+' destinations';});
document.querySelectorAll('.tt-menu').forEach(m=>{m.addEventListener('keydown',e=>{if(e.key==='Escape'){m.open=false;m.querySelector('summary').focus();}});document.addEventListener('click',e=>{if(!m.contains(e.target))m.open=false;});});
const q=new URLSearchParams(location.search),a=find(q.get('from')||''),b=find(q.get('to')||'');if(a)from.value=a.name;if(b)to.value=b.name;if(a&&b){form.elements.age.value=['adult','puppy','unknown'].includes(q.get('age'))?q.get('age'):'adult';form.elements.accompanied.checked=q.get('alone')!=='1';form.elements.history.checked=q.get('history')==='1';form.elements.transit.checked=q.get('transit')==='1';render(a,b,false);}
})();
