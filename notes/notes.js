// Keep an existing form mounted so reopening it preserves unfinished answers.
function loadFrame(frame, url) {
  if (frame.getAttribute('src') === url) return;
  frame.setAttribute('aria-busy','true');
  const finish = () => {
    clearTimeout(timer);
    frame.removeAttribute('aria-busy');
    frame.removeEventListener('load',finish);
  };
  const timer = setTimeout(finish,12000);
  frame.addEventListener('load',finish);
  frame.src = url;
}

(() => {
  const dialog = document.getElementById('guide-dialog');
  if (!dialog || typeof dialog.showModal !== 'function') return;
  const frame = dialog.querySelector('[data-guide-frame]');
  const originalForm = dialog.querySelector('[data-guide-direct]').href;
  // Keep the original funnel step, including its next-page configuration.
  document.addEventListener('click', event => {
    const link = event.target.closest('a[href]');
    if (!link || link.href !== originalForm || link.hasAttribute('data-guide-direct')) return;
    if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
    event.preventDefault();
    dialog.showModal();
    loadFrame(frame, originalForm + '#form-builder');
  });
  dialog.querySelector('[data-guide-close]').addEventListener('click', () => dialog.close());
})();


(() => {
 const menu=document.querySelector('.mobile-nav');
 const service=document.querySelector('#agent-dialog');
 const serviceTitles={styling:'Free styling consultation',appraisal:'Request an appraisal',buyer:'Your buying brief',contact:'Leave Ben an enquiry'};
 const target=document.querySelector('#guide-contents');
 function expandGuide() {
   if(target && location.hash==='#guide-contents') target.open=true;
 }
 expandGuide();
 window.addEventListener('hashchange',expandGuide);
 document.addEventListener('click',event=>{
   const anchor=event.target.closest('a[href]');
   if(!menu.contains(event.target)||anchor) menu.open=false;
   if(!anchor || event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button!==0) return;
   if(target && anchor.hash==='#guide-contents') target.open=true;
   const intent=anchor.dataset.agentForm;
   if(!Object.hasOwn(serviceTitles,intent)||typeof service.showModal!=='function') return;
   event.preventDefault();
   document.querySelector('#agent-dialog-title').textContent=serviceTitles[intent];
   document.querySelector('#direct-service').href=anchor.href;
   const frame=service.querySelector('iframe');
   frame.title=serviceTitles[intent];
   loadFrame(frame,anchor.href);
   service.showModal();
 });
 window.addEventListener('keydown',event=>{
   if(event.key==='Escape' && menu.open){menu.open=false;menu.querySelector('summary').focus()}
 });
 document.querySelector('[data-close-service]').addEventListener('click',()=>service.close());
})();

// The standalone Mac preview retains its descriptive home file name.
if (location.protocol === 'file:') {
  for (const a of document.querySelectorAll('a[href^="../index.html"]')) {
    a.href = '../Ben%20Colman%20-%20Smart%20Seller%20Mock-up.html' + a.hash;
  }
}
const chapters = [...document.querySelectorAll('.copy section')];
if (chapters.length) {
  const rail = matchMedia('(min-width: 881px)');
  const jumps = [...document.querySelectorAll('.rail nav a')];
  let current = -1;
  let frame = 0;
  function showChapter() {
    frame = 0;
    const limit = 96; // Below the anchor offset, above the next short section.
    let active = -1;
    for (const section of chapters) {
      if (section.getBoundingClientRect().top > limit) break;
      active++;
    }
    if (active === current) return;
    jumps[current]?.removeAttribute('aria-current');
    jumps[active]?.setAttribute('aria-current','location');
    current = active;
  }
  function schedule() {
    if (!frame) frame = requestAnimationFrame(showChapter);
  }
  function trackIfVisible() {
    if (rail.matches) {
      addEventListener('scroll',schedule,{passive:true});
      addEventListener('resize',schedule);
      schedule();
    } else {
      removeEventListener('scroll',schedule);
      removeEventListener('resize',schedule);
      cancelAnimationFrame(frame);
      frame = 0;
    }
  }
  rail.addEventListener('change',trackIfVisible);
  trackIfVisible();
}
const library = document.querySelector('.archive');
if (library) {
  const search = library.querySelector('input');
  const topics = [...library.querySelectorAll('[data-topic]')];
  const cards = [...library.querySelectorAll('[data-category]')];
  const empty = library.querySelector('.empty');
  const output = library.querySelector('output');
  const query = new URLSearchParams(location.search);
  let topic = topics.some(t => t.dataset.topic === query.get('topic')) ? query.get('topic') : 'all';
  search.value = query.get('q') || '';
  const normalise = value => value.toLowerCase().replace(/['’‘]/g, '');
  const entries = cards.map(item => [item, normalise(item.textContent + ' ' + item.dataset.search)]);
  function filter() {
    const terms = normalise(search.value).trim().split(/\s+/);
    let count = 0;
    topics.forEach(t => t.setAttribute('aria-pressed', t.dataset.topic === topic));
    for (const [item,text] of entries) {
      const hidden = (topic !== 'all' && item.dataset.category !== topic) || !terms.every(t => text.includes(t));
      if (item.hidden !== hidden) item.hidden = hidden;
      if (!hidden) count++;
    }
    empty.hidden = count !== 0;
    output.textContent = count === 1 ? '1 article' : count + ' articles';
    if (location.protocol !== 'file:') {
      const url = new URL(location);
      if (topic === 'all') url.searchParams.delete('topic'); else url.searchParams.set('topic',topic);
      if (search.value.trim()) url.searchParams.set('q',search.value.trim()); else url.searchParams.delete('q');
      if (url.href !== location.href) history.replaceState(null,'',url);
    }
  }
  topics.forEach(t => t.addEventListener('click',()=>{topic=t.dataset.topic;filter()}));
  search.addEventListener('input',filter);
  search.addEventListener('keydown',event => {
    if (event.key !== 'Enter' || event.isComposing) return;
    event.preventDefault();
    search.blur();
    library.querySelector('.topics-control').scrollIntoView({block:'start'});
  });
  empty.querySelector('button').addEventListener('click',()=>{topic='all';search.value='';filter();search.focus()});
  filter();
  library.querySelector('.find').hidden = library.querySelector('.topics-control').hidden = false;
}
