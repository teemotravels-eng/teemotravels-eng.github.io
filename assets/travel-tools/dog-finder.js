(function(){'use strict';
const root=document.querySelector('[data-dog-finder]');if(!root)return;
const data=JSON.parse(document.getElementById('dog-data').textContent),countries=data.destinations;
const form=root.querySelector('form'),from=form.elements.from,to=form.elements.to,result=root.querySelector('#dog-result'),empty=root.querySelector('#dog-empty'),error=root.querySelector('#dog-error');
const norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]/g,'');
const index=new Map();countries.forEach(c=>[c.name,c.id,...c.aliases].forEach(a=>index.set(norm(a),c)));[['USA','United States'],['US','United States'],['UK','United Kingdom'],['UAE','United Arab Emirates'],['Turkey','Türkiye']].forEach(([a,b])=>{const c=index.get(norm(b));if(c)index.set(norm(a),c);});
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const find=v=>index.get(norm(v));const isUS=c=>c.id==='united-states';
const fmt=iso=>new Date(iso+'T12:00:00Z').toLocaleDateString('en-US',{year:'numeric',month:'short',day:'numeric',timeZone:'UTC'});
function section(title,html,open){return '<details class="tt-section"'+(open?' open':'')+'><summary>'+title+'</summary><div>'+html+'</div></details>';}
function sourceList(c){return '<ul class="tt-sources">'+c.sources.map(s=>'<li><a href="'+esc(s.url)+'" target="_blank" rel="noopener">'+esc(s.title)+'</a></li>').join('')+'</ul>';}
function travelAlerts(a,b){const alerts=[];const f=form.elements;
 if(f.age.value!=='adult')alerts.push('This checklist is not a puppy clearance. Minimum ages and rabies waiting periods can prevent travel. Ask the destination authority to confirm your dog’s eligibility before booking.');
 if(!f.accompanied.checked)alerts.push('Your dog is not traveling with you. Unaccompanied or ownership-transfer travel may use a different import category, certificate, permit, and arrival process. The accompanied-pet summary is not a complete checklist for this trip.');
 if(f.history.checked)alerts.push('Your dog has visited another country recently. Give your veterinarian the full travel history, not just today’s departure country. Residency, rabies-risk, and vaccination-origin rules can change the route.');
 if(f.transit.checked)alerts.push('You have a connection or transit stop. Check the transit authority and operating airline, including whether the dog clears customs or leaves the airport. A transit declaration or permit may be needed.');
 if(b.scope==='eu-framework'){
  const sameEU=data.euMembers.includes(a.name);
  const listed=data.euTiterExemptOrigins.includes(a.name);
  if(sameEU)alerts.push('This is travel between EU countries. Use the valid EU pet-passport route and check the destination’s treatment and national conditions; the third-country health-certificate process below is not the normal document route for this selection.');
  else if(listed)alerts.push('The selected departure place is on the European Commission’s blood-test exemption list. Check that your dog and route qualify, especially if there has been unlisted-country transit or recent travel.');
  else alerts.push('The selected departure place is not in the exemption list used by this tool. A rabies antibody blood test and its waiting period can be required. Confirm the origin and transit category before choosing the final certificate date.');
 }
 return alerts;
}
function render(a,b,push){
 const applicable=b.review==='reviewed-summary'&&(b.scope==='eu-framework'||b.scope==='global-overview'||isUS(a));
 const alerts=travelAlerts(a,b);if(b.scope==='us-origin'&&!isUS(a))alerts.unshift('The detailed summary below was checked for dogs leaving the United States. You selected '+a.name+'. It is background information, not a verified checklist for your route. Ask '+b.name+'’s animal-health authority for the conditions that apply to this departure country.');
 if(b.review!=='reviewed-summary')alerts.unshift('This destination is listed, but its requirements are still being researched. No entry decision, deadline, or exemption has been verified for your route.');
 let facts=b.facts;
 let html='<p class="tt-route">'+esc(a.name)+' <span aria-hidden="true">→</span> '+esc(b.name)+'</p><h2 tabindex="-1">Your dog’s trip to '+esc(b.name)+'</h2><p class="tt-meta"><span class="tt-badge'+(!applicable?' pending':'')+'">'+(applicable?(b.scope==='eu-framework'?'EU framework summary':b.scope==='global-overview'?'Government-source overview':'U.S.-departure summary'):'Route needs confirmation')+'</span>'+(b.checked?'<span>Sources checked '+fmt(b.checked)+'</span>':'<span>Requirements not yet verified</span>')+'</p>';
 html+='<p>'+esc(b.scope==='us-origin'&&!isUS(a)?'We have not verified '+b.name+'’s dog-entry requirements for a dog departing '+a.name+'. The linked authority needs to confirm the applicable conditions before this trip can have a reliable checklist.':b.summary)+'</p>';
 if(alerts.length)html+='<div class="tt-notice">'+alerts.map(t=>'<p>'+esc(t)+'</p>').join('')+'</div>';
 html+='<div class="tt-start"><p class="eyebrow">Start with this</p><p>'+esc(applicable?b.first:'Obtain the destination authority’s written conditions for a dog traveling from '+a.name+'. Share them with your veterinarian before booking the trip.')+'</p></div>';
 const factCards='<div class="tt-facts">'+facts.map(f=>'<div class="tt-fact"><span>'+esc(f[0])+'</span><strong>'+esc(f[1])+'</strong><small>'+esc(f[2])+'</small></div>').join('')+'</div>';
 const orderedSteps='<ol>'+b.steps.map(s=>'<li><strong>'+esc(s[0])+'</strong><p>'+esc(s[1])+'</p></li>').join('')+'</ol>';
 if(b.scope==='us-origin'&&!isUS(a))html+=section('U.S.-departure background — not verified for this route','<p>'+esc(b.summary)+'</p>'+factCards+'<h3>Steps on the U.S.-departure route</h3>'+orderedSteps,false);
 else {html+=factCards;html+=section('What to do, in order',orderedSteps,true);}
 html+=section('Leaving '+esc(a.name)+' and coming back','<p>'+esc(isUS(a)?'For a U.S. departure, work with a USDA-accredited veterinarian. Plan the return before leaving: CDC requirements depend on where your dog has been during the previous six months and where the rabies vaccination was given. Some U.S.-vaccination paperwork must be completed before departure.':'Check '+a.name+'’s export process with its animal-health authority. The destination’s entry rules do not tell you how to obtain the departure-country export endorsement. Plan the return journey separately.')+'</p><p>'+esc(data.notices.exit)+'</p><p><a href="https://www.cdc.gov/importation/dogs/index.html" target="_blank" rel="noopener">Check the CDC rules if entering or returning to the United States</a>.</p>',false);
 html+=section('Flights, carriers, and connections','<p>'+esc(data.notices.airline)+'</p><p>Check each leg with the airline that actually operates it. An approval on an earlier trip is not a reservation or carrier approval for this one.</p>',false);
 html+=section('What could change this checklist','<p>'+esc(b.watch)+'</p><p>Tell the authority if this is a puppy, a restricted breed or mix, more than five pets, a sale or adoption, an unaccompanied shipment, or a dog with recent travel in another country. Those details can change the process.</p>',false);
 if(b.personal)html+='<aside class="tt-tips"><p class="eyebrow">Josh’s experience · separate from the rules</p><p>'+esc(b.personal)+'</p><a href="'+esc(root.dataset.dogArticle)+'">Read our dog-travel story</a></aside>';
 html+=section('Official sources and documents',sourceList(b)+'<p class="tt-help">These links are the government documents behind the summary. The dates and conditions inside the current documents take priority if they change.</p>',false);
 html+='<div class="tt-actions">'+(b.review==='reviewed-summary'?'<a class="btn" href="'+esc(root.dataset.countryBase+b.id+'/')+'">Full '+esc(b.name)+' guide <span aria-hidden="true">↗</span></a>':'<a class="btn" href="'+esc(b.sources[0].url)+'" target="_blank" rel="noopener">Check the official guidance <span aria-hidden="true">↗</span></a>')+'<button class="btn secondary" type="button" data-print>Print checklist</button><button class="btn secondary" type="button" data-share>Copy trip link</button></div><p class="tt-status" role="status" id="dog-status"></p><p class="tt-disclaimer">'+esc(data.notices.independent)+'</p>';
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
