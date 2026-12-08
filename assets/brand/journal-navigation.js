function prepareJournal() {
  const one = (s, root=document) => root.querySelector(s);
  const el = (tag, text, cls) => {const n=document.createElement(tag); if(text)n.textContent=text; if(cls)n.className=cls; return n};
  function link(text, href) {const a=el('a',text); a.href=href; return a}
  const home=one('.bl-journal');
  if(home){
    const stories=one('.bl-index',home), tools=one('.bln-planning',home);
    if(stories && tools){
      tools.before(stories);
      const nav=el('nav',null,'journal-desktop'); nav.setAttribute('aria-label','Explore the journal');
      nav.append(link('Travel guides','#'+stories.id),link('Planning tools','#'+tools.id));
      one('.bln-menu',home)?.before(nav);
      const cards=one('.bln-tool-cards',tools);
      if(cards){
        const old=one('.bln-rental',cards);
        const card=old?.closest('.bln-tool-card') || old;
        if(card){const h=el('h3','Find a monthly stay');card.replaceChildren(h,el('p','Choose your dates, guests and pet preferences before searching Airbnb.'),link('Search monthly stays →','/monthly-stay-search/'));card.className='bln-tool-card'}
        const long=cards.querySelector('a[href*="travel-advisory-map"]')?.parentElement;
        const p=long?.closest('.bln-tool-card')?.querySelector('p');if(p)p.textContent='Check the advisory level and regional warnings for your destination.';
      }
    }
  }
  const by=one('.pub-article .byline');
  if(by){
    const addJump=(id,text)=>{if(one('#'+id)){const a=link(text,'#'+id);a.className='journal-jump';by.after(a)}};
    addJump('compare-countries','Compare the five countries ↓');
    addJump('my-checklist-before-booking-an-airbnb-for-a-month','Go to the booking checklist ↓');
    if(one('#where-can-i-buy-groceries')){
      const d=el('details',null,'journal-topics');d.append(el('summary','Jump to a topic'));
      const topics=[['where-can-i-buy-groceries','Where can I buy groceries?'],['how-will-you-get-connected','How do I get connected?'],['how-do-i-get-a-feel-for-the-neighborhood','How do I get to know the neighborhood?'],['where-can-you-take-your-dog','Where can I walk my dog?'],['try-one-round-trip-youll-want-to-make-again','Which local route should I try first?']];
      for(const [id,t] of topics){const h=one('#'+id);if(!h)continue;h.textContent=t;document.querySelectorAll('a[href="#'+id+'"]').forEach(a=>a.textContent=t);d.append(link(t,'#'+id))}by.after(d)
    }
  }
  const intro=one('.tt-country-intro'),quick=one('.tt-quick');
  if(intro && quick){
    const slug=location.pathname.split('/').filter(Boolean).pop();
    const titles={argentina:'Which travel document will you use?',canada:'Are you traveling with your dog?',chile:'Plan the paperwork in date order',ecuador:'Mainland Ecuador or the Galápagos?',japan:'Which procedure fits your dog’s residence history?'};
    if(titles[slug]){
      one('h1',intro).after(quick);one('h2',quick).textContent=titles[slug];
      if(slug==='ecuador'){const p=el('p','The checklist below covers mainland Ecuador. Before planning island travel, check the '); const target=[...document.querySelectorAll('h3,summary')].find(h=>/gal.pagos/i.test(h.textContent));if(target){target.id='island-rules';p.append(link('separate Galápagos guidance','#island-rules'),'.')}else{p.append(link('official sources for the islands','#sources'),'.')}one('h2',quick).after(p)}
      if(slug==='chile'){const timeline=one('#preparation');if(timeline){intro.after(timeline);one('h2',quick).after(link('See the preparation timeline ↓','#preparation'));const doc=link('Check the document requirements','#documents');timeline.append(doc)}}
    }
  }
  const directory=one('.tt-directory');if(directory){const grid=one('.tt-directory-grid',directory);if(grid)one('h1',directory).after(grid)}
  const map=one('[data-advisory-map]');if(map){
    const canvas=one('.advisory-canvas',map),legend=one('.advisory-legend',map),svg=one('.advisory-world',map);
    if(svg && legend)svg.after(legend);
    const mapPanel=one('[data-map-disclosure]',map);if(mapPanel)mapPanel.open=true;
    const controls=one('.advisory-map-controls',map);
    if(controls){const group=el('details',null,'journal-pan');group.append(el('summary','Pan map'));for(const b of controls.querySelectorAll('[data-pan]'))group.append(b);controls.append(group)}
    const result=one('[data-advisory-result]',map);if(result && !one('[data-map-reset]:not([disabled])',map) && result.textContent.includes('The country’s level is a starting point.'))result.replaceChildren(el('p','Select a destination to see its advisory level and regional warnings.'));
  }
  function rental(){const form=one('[data-airbnb-search]'),dog=form?.querySelector('.bln-dog'),extra=form?.querySelector('.bln-extra-guests'),count=form?.querySelector('[data-pet-count]');if(!extra||!dog||!count)return;extra.before(dog,count);one('summary',extra).textContent='Traveling with an infant?';const hint=one('p',extra);if(hint)hint.textContent='Infants are under 2. Children are ages 2–12.'}
  if(document.readyState==='complete')rental();else window.addEventListener('load',rental,{once:true});
}
if(document.readyState==='complete')prepareJournal();else window.addEventListener('load',prepareJournal,{once:true});
