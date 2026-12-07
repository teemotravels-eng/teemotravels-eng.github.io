(function(){'use strict';
const base=new URL('.',document.currentScript.src);let health=null;
window.BLN_MAINTENANCE=function(root){const result=root.querySelector('#dog-result');if(!result)return;
 const apply=()=>{if(!health||result.hidden||result.querySelector('[data-source-health]'))return;const to=new URLSearchParams(location.search).get('to'),row=health.destinations?.[to];if(!row)return;const changed=row.changedSources||0,unavailable=row.unavailableSources||0;if(!changed&&!unavailable)return;const box=document.createElement('p');box.className='tt-notice';box.dataset.sourceHealth='1';box.textContent=changed?'A linked source has changed since the saved monitoring baseline. The summary needs an editorial recheck; use the current official instructions before scheduling the veterinary work.':'An automated check could not reach one or more linked sources. That can be a site restriction or a temporary outage. Confirm the current conditions directly; this is not proof that the rule changed.';result.querySelector('.tt-coverage')?.append(box);};
 new MutationObserver(apply).observe(result,{childList:true});fetch(new URL('source-health.json',base),{credentials:'omit',cache:'no-cache'}).then(r=>r.ok?r.json():null).then(d=>{health=d;apply();}).catch(()=>{});
};
})();
