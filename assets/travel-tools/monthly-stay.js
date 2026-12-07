(function(){'use strict';
document.querySelectorAll('[data-airbnb-search]').forEach(form=>{
const start=form.elements.checkin,end=form.elements.checkout,note=form.querySelector('[data-stay-note]'),error=form.querySelector('[data-stay-error]');
const iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
start.min=iso(new Date());
function update(event){if(start.value){const d=new Date(start.value+'T12:00:00');d.setDate(d.getDate()+28);end.min=iso(d);if(!end.value||(event.target===start&&end.value<end.min))end.value=iso(d);}const nights=start.value&&end.value?Math.round((new Date(end.value+'T12:00:00Z')-new Date(start.value+'T12:00:00Z'))/86400000):0;note.textContent=nights>=28?nights+' nights · Airbnb treats stays of at least 28 nights as monthly stays.':nights>0?nights+' nights · Choose at least 28 nights for a monthly stay.':'Choose dates for a stay of at least 28 nights.';error.hidden=true;}
start.addEventListener('change',update);end.addEventListener('change',update);
form.addEventListener('submit',e=>{e.preventDefault();error.hidden=true;const destination=form.elements.destination.value.trim();const nights=Math.round((new Date(end.value+'T12:00:00Z')-new Date(start.value+'T12:00:00Z'))/86400000);if(!destination||!start.value||!end.value||!Number.isFinite(nights)||nights<28||start.value<iso(new Date())){error.textContent='Enter a destination and future dates for at least 28 nights.';error.hidden=false;return;}const url=new URL('https://www.airbnb.com/s/'+encodeURIComponent(destination)+'/homes');url.search=new URLSearchParams({checkin:start.value,checkout:end.value,adults:form.elements.adults.value,children:form.elements.children.value,pets:form.elements.dog.checked?'1':'0',query:destination}).toString();window.open(url.href,'_blank','noopener,noreferrer');});
});
})();
