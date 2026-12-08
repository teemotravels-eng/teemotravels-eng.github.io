function prepareJournal() {
  const one = (s, root=document) => root.querySelector(s);
  const el = (tag, text, cls) => {const n=document.createElement(tag); if(text)n.textContent=text; if(cls)n.className=cls; return n};
  function link(text, href) {const a=el('a',text); a.href=href; return a}
  const home=one('.bl-journal');
  if(home){
    const stories=one('.bl-index',home), tools=one('.bln-planning',home);
    if(stories && tools){
      if (!stories.classList.contains('edition-front')) tools.before(stories);
      const nav=el('nav',null,'journal-desktop'); nav.setAttribute('aria-label','Explore the journal');
      nav.append(link('Travel guides','#'+stories.id),link('Travel tools','#'+tools.id));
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
  if(by && !by.closest('.edition-opening')){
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
  if(intro && quick && !intro.closest('.edition-country')){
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

// Editorial layouts reuse the published text, photographs and destination links.
function arrangeEditorialPages() {
  const find = (selector, root = document) => root.querySelector(selector);
  const make = (tag, cls, text) => Object.assign(document.createElement(tag), {className: cls, textContent: text || ''});
  const stories = find('.bl-index');
  if (stories && find('.bl-feature-carousel')) {
    const carousel = find('.bl-feature-carousel');
    carousel.replaceWith(stories);
    stories.classList.add('edition-front');
    const title = find('h2', stories); title.textContent = 'The travel journal';
    const lead = find('img', stories); lead.loading = 'eager'; lead.fetchPriority = 'high';
  }

  const article = find('.pub-article .byline')?.closest('article') || find('.pub-article main');
  if (article && !find('.edition-opening',article)) {
    const cover = find('.cover, .week-cover',article), copy = find('.byline',cover).parentElement;
    copy.className='cover-copy';
    const intro = find('.intro-copy',article), head = make('header','edition-opening');
    const picture = make('div','edition-opening-art');
    function photograph(selector) {
      const original = find(selector,article);
      if (original) {const img = original.cloneNode();img.loading='eager';img.fetchPriority='high';picture.append(img)}
    }
    function tool(text,href,target){
      const a=make('a','edition-tool',text);a.href=href;target?.after(a);
    }
    if (find('#compare-countries',article)) {
      head.classList.add('edition-dog');
      photograph('.cover-scene img, .cover img, .week-cover img');
      const favorite = [...intro.querySelectorAll('p')].find(p=>p.textContent.includes('Sacred Valley'));
      if(favorite)copy.append(favorite);
      const table=find('#compare-countries').closest('section');
      if(table){table.classList.add('edition-comparison');head.after(table);picture.append(table)}
      tool('Check dog entry requirements by country →','/dog-travel/',find('#booking-checks'));
    } else if (find('.receipts',article)) {
      head.classList.add('edition-stay');
      const receiptList=make('div','edition-ledger');
      const caption=make('h2','','How the checkout total changed');receiptList.append(caption);
      for(const figure of article.querySelectorAll('.receipts figure')){
        const row=make('p','');const fields=figure.querySelector('figcaption').textContent.split('·');
        row.append(make('span','',fields[0].trim()),make('strong','',fields.slice(1).join('·').trim()));receiptList.append(row)
      }
      picture.append(receiptList);
      const receiptDetails=find('.receipts')?.closest('details');
      if(receiptDetails){receiptDetails.id='checkout-examples';const a=make('a','','View the checkout screens ↓');a.href='#checkout-examples';a.onclick=()=>{receiptDetails.open=true};receiptList.append(a);tool('Try your dates in the monthly-stay search →','/monthly-stay-search/',receiptDetails)}
    } else {
      head.classList.add('edition-week');
      photograph('.cover-scene img, .week-cover img');
      const scene=[...article.querySelectorAll('p')].find(p=>p.textContent.includes('nearly every other door') && p.textContent.includes('Charlie'));
      if(scene){copy.append(scene);const topics=find('.journal-topics',copy);if(topics)copy.append(topics)}
    }
    cover.before(head);head.append(copy,picture);cover.remove();
  }

  const country=find('.tt-country-main');
  if(country && !country.hasAttribute('data-edition-ready')){
    const slug=location.pathname.split('/').filter(Boolean).pop();
    country.classList.add('edition-country','edition-'+slug);
    const quick=find('.tt-quick',country);
    if(slug==='japan'){const paths=make('div','edition-procedures');const procedures=['procedure-other','procedure-designated'].map(id=>document.getElementById(id));if(procedures.every(Boolean)){quick.after(paths);paths.append(...procedures)}}
    if(slug==='ecuador'){const title=find('#island-rules');const panel=title?.closest('details,article');if(panel && !panel.contains(quick)){quick.after(panel);panel.classList.add('edition-islands')}}
    if(slug==='argentina'){const topics=[...country.querySelectorAll('.tt-topic')].filter(t=>/certificate do I need|passport/i.test(t.querySelector('h3')?.textContent||''));if(topics.length){const paths=make('div','edition-procedures');quick.after(paths);paths.append(...topics)}}
  }
  const search=find('main.tt-wrap .bln-rental');
  if(search){
    const checkout=search.querySelector('[name=checkout]');
    const label=checkout?.closest('label');
    const note=search.querySelector('[data-stay-note]');
    if(label && note){
      const field=document.createElement('div');
      field.className='bln-checkout-field';
      label.before(field);
      field.append(label,note);
      note.id='monthly-checkout-note';
      checkout.setAttribute('aria-describedby',note.id);
      if(!checkout.value)note.textContent='Checkout defaults to 28 nights after check-in.';
    }
  }
  if(search){const main=search.closest('main');main.classList.add('edition-rental');const info=find('.tt-top',main);const group=make('div','edition-booking');info.before(group);group.append(info,search)}
  const map=find('[data-advisory-map]');
  if(map){map.classList.add('edition-map');const status=find('[data-advisory-status]',map),layout=find('.advisory-layout',map);if(status && layout)layout.after(status)}
}
if(document.readyState==='complete')arrangeEditorialPages();else window.addEventListener('load',arrangeEditorialPages,{once:true});
function activateTravelContext() {
  for(const menu of document.querySelectorAll('.tt-menu nav')) {
    if(menu.querySelector('a[href$="#travel-tools"]')) {
      for(const a of menu.querySelectorAll('a')) if(['/dog-travel/','/travel-advisory-map/','/monthly-stay-search/'].includes(new URL(a.href).pathname)) a.remove();
    }
  }
  const key = 'bln-trip-v2';
  const read = () => {try {return JSON.parse(sessionStorage.getItem(key)) || {}} catch {return {}}};
  const country = location.pathname.match(/\/dog-travel\/(argentina|canada|chile|ecuador|japan)\/?(?:index\.html)?$/i)?.[1];
  if (country) {
    const name = country[0].toUpperCase() + country.slice(1);
    const state = read();
    if (state.to !== name) {
      state.to = name;
      if (state.rental) state.rental.destination = name;
      try {sessionStorage.setItem(key, JSON.stringify(state))} catch {}
    }
    const quick = document.querySelector('.tt-quick');
    if (quick && !document.querySelector('main a[href*="/travel-advisory-map/"]')) {
      const advisory = document.createElement('a');
      advisory.className = 'edition-tool';
      advisory.href = '/travel-advisory-map/';
      advisory.textContent = 'Check the travel advisory for ' + name + ' →';
      quick.append(advisory);
    }
    for (const link of document.querySelectorAll('a[href]')) {
      const url = new URL(link.href, location.href);
      if (/^\/(travel-advisory-map|monthly-stay-search)\/$/.test(url.pathname)) {
        url.searchParams.set('country',name);
        if (typeof state.dog === 'boolean') url.searchParams.set('dog',state.dog?'1':'0');
        link.href = url.href;
      }
    }
  }
  const directory = document.querySelector('[data-country-directory]');
  if (directory) {
    const search = directory.querySelector('input[type=search]');
    const empty = directory.querySelector('[data-directory-empty]');
    if (search && empty) {
      function suggest() {
        empty.textContent = 'There isn’t a published entry guide for that destination yet.';
        if (/^per[uú]$/i.test(search.value.trim())) {
          const a = document.createElement('a');
          a.href = location.hostname.endsWith('github.io') ? '/samples/dog-friendly-vacations-abroad.html#peru' : '/dog-friendly-vacations-abroad/#peru';
          a.textContent = 'Read about our trips to Peru with Teemo →';
          empty.append(' ',a);
        }
      }
      search.addEventListener('input',suggest);
      if (!search.value && read().to) {search.value=read().to;search.dispatchEvent(new Event('input'))}
      suggest();
    }
  }
}
if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',activateTravelContext,{once:true});
else activateTravelContext();

function enableJournalLinkTargets(){
  function update(anchor){
    if(!anchor.hasAttribute('href')) return;
    const url=new URL(anchor.href,location.href);
    if(!['http:','https:'].includes(url.protocol)) return;
    const jump=url.hash && url.origin===location.origin && url.pathname===location.pathname && url.search===location.search;
    if(jump){if(anchor.target==='_blank')anchor.removeAttribute('target');return}
    anchor.target='_blank';
    anchor.relList.add('noopener');
  }
  function scan(root){
    if(root instanceof HTMLAnchorElement)update(root);
    root.querySelectorAll?.('a[href]').forEach(a=>{if(a instanceof HTMLAnchorElement)update(a)});
  }
  scan(document);
  new MutationObserver(records=>{
    for(const record of records){
      if(record.type==='attributes'){if(record.target instanceof HTMLAnchorElement)update(record.target)}
      else record.addedNodes.forEach(scan);
    }
  }).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['href']});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',enableJournalLinkTargets,{once:true});
else enableJournalLinkTargets();
function startHomepageTools(){
  const tools=document.querySelector('.bln-mini-tools');
  if(!tools)return;
  const dog=tools.querySelector('form[action="/dog-travel/"]');
  dog.addEventListener('submit',()=>{
    const country=dog.elements.country.value;
    dog.action=country?'/dog-travel/'+encodeURIComponent(country.toLowerCase())+'/':'/dog-travel/';
  });
  const stay=tools.querySelector('[name=date]');
  const today=new Date();
  stay.min=[today.getFullYear(),String(today.getMonth()+1).padStart(2,'0'),String(today.getDate()).padStart(2,'0')].join('-');
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',startHomepageTools,{once:true});
else startHomepageTools();
