(function(){'use strict';
const key='bln-trip-v2',days=86400000;
const clean=v=>String(v||'').slice(0,200);
const date=s=>/^\d{4}-\d{2}-\d{2}$/.test(s||'')?new Date(s+'T12:00:00Z'):null;
const iso=d=>d.toISOString().slice(0,10);
const shift=(s,n)=>{const d=date(s);if(!d)return '';d.setUTCDate(d.getUTCDate()+n);return iso(d);};
const month=(s,n)=>{const d=date(s);if(!d)return '';const day=d.getUTCDate();d.setUTCDate(1);d.setUTCMonth(d.getUTCMonth()+n);const max=new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth()+1,0)).getUTCDate();d.setUTCDate(Math.min(day,max));return iso(d);};
const label=s=>date(s)?.toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric',timeZone:'UTC'})||'';
const today=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');};
function read(){try{const s=JSON.parse(sessionStorage.getItem(key)||'{}');return s&&typeof s==='object'?s:{};}catch{return {};}}
function save(p){const next={...read(),...p};try{sessionStorage.setItem(key,JSON.stringify(next));}catch{}return next;}
function link(path,extra={}){const t=read(),u=new URL(path,location.origin);if(t.to)u.searchParams.set('country',t.to);if(t.date)u.searchParams.set('date',t.date);if(t.dog)u.searchParams.set('dog','1');Object.entries(extra).forEach(([k,v])=>{if(v)u.searchParams.set(k,clean(v));});return u.href;}
function text(tag,value,cls){const e=document.createElement(tag);if(value)e.textContent=value;if(cls)e.className=cls;return e;}
function autocomplete(input,getItems,onPick){
 if(input.dataset.autocompleteReady)return;input.dataset.autocompleteReady='1';input.removeAttribute('list');
 const wrap=text('div','','tt-autocomplete');input.parentNode.insertBefore(wrap,input);wrap.append(input);
 const list=text('ul','','tt-suggestions');list.id='bln-options-'+Math.random().toString(36).slice(2,9);list.setAttribute('role','listbox');list.hidden=true;wrap.append(list);
 input.setAttribute('role','combobox');input.setAttribute('aria-label',input.closest('label')?.querySelector('span')?.textContent||input.getAttribute('aria-label')||'Search a place');input.setAttribute('aria-autocomplete','list');input.setAttribute('aria-controls',list.id);input.setAttribute('aria-expanded','false');input.setAttribute('autocomplete','off');
 let items=[],active=-1,version=0,picking=false;
 const close=()=>{version++;list.hidden=true;input.setAttribute('aria-expanded','false');input.removeAttribute('aria-activedescendant');active=-1;};
 const choose=i=>{if(!items[i])return;const chosen=items[i];input.value=chosen.value;close();picking=true;onPick?.(chosen);input.dispatchEvent(new Event('input',{bubbles:true}));input.dispatchEvent(new Event('change',{bubbles:true}));picking=false;};
 async function show(){if(picking)return;const v=++version;items=await getItems(input.value);if(v!==version)return;list.replaceChildren();active=-1;if(!items.length){close();return;}items.slice(0,8).forEach((item,i)=>{const li=text('li',item.label);li.id=list.id+'-'+i;li.setAttribute('role','option');li.setAttribute('aria-selected','false');li.addEventListener('pointerdown',e=>{e.preventDefault();choose(i);});list.append(li);});list.hidden=false;input.setAttribute('aria-expanded','true');}
 input.addEventListener('input',show);input.addEventListener('focus',show);input.addEventListener('blur',()=>setTimeout(close,150));
 input.addEventListener('keydown',e=>{if(e.key==='Escape'){close();return;}if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();if(list.hidden){show();return;}active=(active+(e.key==='ArrowDown'?1:-1)+list.children.length)%list.children.length;[...list.children].forEach((li,i)=>li.setAttribute('aria-selected',String(i===active)));input.setAttribute('aria-activedescendant',list.children[active].id);list.children[active].scrollIntoView({block:'nearest'});}else if(e.key==='Enter'&&!list.hidden&&active>=0){e.preventDefault();e.stopImmediatePropagation();choose(active);}});
 return {close,refresh:show};
}
function timeline(a,b,travel,context={}){
 const rows=[{id:'confirm',title:'Confirm the conditions for this route',when:'Start now',detail:'Use the linked authority’s current instructions, including origin, recent travel, breed, age and transit. A sourced overview is not entry approval.'}];
 const supported=b.review==='reviewed-summary'&&(b.scope==='us-origin'?a.id==='united-states':b.scope==='gb-origin'?['united-kingdom','scotland','wales'].includes(a.id):b.scope==='eu-framework'||b.scope==='all-origins');
 if(!supported||context.uncertain){rows.push({id:'dates',title:'Get the missing conditions in writing',when:'Before scheduling the final certificate',detail:'We cannot calculate a reliable veterinary schedule from this route’s current evidence. Ask for the permit, certificate, vaccination, test, treatment and inspection timing.'});}
 else if(b.id==='thailand'&&a.id==='united-states'){
  rows.push({id:'permit',title:'Apply for the Thai import permit',when:'Before the final certificate',detail:'Confirm the application lead time and arrival station with the Thai authority. No processing-time guarantee is calculated.'});
  rows.push({id:'vaccines',title:'Have the veterinarian check the listed vaccinations',when:travel?'At least 21 days before departure: '+label(shift(travel,-21)):'At least 21 days before departure',detail:'This is a planning checkpoint, not an instruction to repeat valid vaccinations. Check the existing records and the separate leptospirosis vaccine-or-test condition.'});
  rows.push({id:'exam',title:'Arrange the final examination, certificate and endorsement',when:travel?label(shift(travel,-10))+'–'+label(travel):'Within 10 days before departure',detail:'The posted certificate has a 10-day examination/validity window. Confirm the exact appointment, endorsement and actual flight date with the veterinarian.'});
 }else if(b.scope==='eu-framework'){
  rows.push({id:'chip-rabies',title:'Check identification and continuous rabies protection',when:'Before choosing the certificate appointment',detail:'Have the veterinarian apply the chip/vaccination sequence, primary-course waiting period, booster history and the dog’s actual origin/transit category.'});
  const passport=context.passportOrigins?.has(a.name),listed=context.exemptOrigins?.includes(a.name);
  if(!passport&&!listed)rows.push({id:'blood-test',title:'Plan the rabies blood test and waiting period',when:'Months ahead; have the veterinarian calculate the dates',detail:'Do not count backwards mechanically: the sample date, vaccination sequence, laboratory result and any re-entry exception determine when travel is possible.'});
  rows.push({id:'travel-document',title:passport?'Check the eligible passport or accepted continuing certificate':'Confirm the current entry certificate or eligible re-entry document',when:'Confirm the applicable document window with the veterinarian',detail:'The tool does not assume that departure from a passport country proves the dog has an eligible passport.'});
  if(['finland','ireland','malta','northern-ireland'].includes(b.id))rows.push({id:'worm-treatment',title:'Confirm the dog’s tapeworm treatment window',when:'Before booking the treatment appointment',detail:'The actual route and any exemption must be checked before calculating a treatment deadline.'});
 }else rows.push({id:'vet-schedule',title:'Agree the vaccination, test and certificate schedule',when:'Use the timing in the sourced checklist',detail:'The individual veterinary record and permit can change the dates. This tool does not infer deadlines from general prose.'});
 rows.push({id:'export',title:'Arrange departure-country documents',when:'Before departure',detail:a.exit?a.exit.summary:'The local export procedure is not fully documented here. Ask the departure-country animal-health authority which examination, certificate, endorsement and appointment are needed.'});
 rows.push({id:'airline',title:'Confirm every operating airline and connection',when:'Before a non-refundable booking',detail:'Reserve the dog’s place and confirm the carrier, weight, breed, transit and arrival arrangements separately from country entry.'});
 rows.push({id:'originals',title:'Pack originals and recheck the journey',when:travel?'Travel date: '+label(travel):'Before leaving',detail:'Carry the final documents and approvals. Recheck the official sources and plan the return or onward journey separately.'});return rows;
}
function tasks(container,rows,key){
 let state={};try{state=JSON.parse(localStorage.getItem('bln-checklist-v2:'+key)||'{}');}catch{}
 const status=text('p','','tt-task-status');status.setAttribute('role','status');const list=text('ol','','tt-task-list');
 const update=()=>{const n=list.querySelectorAll('input:checked').length;status.textContent=n+' of '+rows.length+' preparation tasks marked complete. Your ticks are saved on this device; they do not verify entry eligibility.';};
 rows.forEach(r=>{const li=text('li'),lab=text('label','','tt-task-title'),box=document.createElement('input');box.type='checkbox';box.checked=!!state[r.id];box.setAttribute('aria-label','Mark complete: '+r.title);lab.append(box,text('strong',r.title));li.append(lab,text('p',r.when,'tt-task-when'),text('p',r.detail));box.addEventListener('change',()=>{state[r.id]=box.checked;try{localStorage.setItem('bln-checklist-v2:'+key,JSON.stringify(state));}catch{status.textContent='This browser could not save your ticks. Print or copy the trip link before leaving.';return;}update();});list.append(li);});
 container.append(status,list);const reset=text('button','Reset task ticks','btn secondary');reset.type='button';reset.addEventListener('click',()=>{state={};list.querySelectorAll('input').forEach(b=>b.checked=false);try{localStorage.removeItem('bln-checklist-v2:'+key);}catch{}update();});container.append(reset);update();
}
function freshness(container,c){
 const age=c.checked?Math.floor((new Date(today()+'T12:00:00Z')-date(c.checked))/days):Infinity;
 if(age>30){container.append(text('p',Number.isFinite(age)?'This summary was last reviewed '+label(c.checked)+'. It is due for an editorial recheck. Confirm the linked current instructions before using its timing.':'Current requirements have not been verified. The linked sources are starting points for confirmation.','tt-notice'));}
}
window.BLN={read,save,link,autocomplete,timeline,tasks,freshness,today,shift,month,label};
})();
