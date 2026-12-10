const ALLOWED={
  "01-ccrs-2006.html": {
    "t": "Master Declaration of CC&Rs",
    "k": "GOVERNING DOCUMENT"
  },
  "02-amendment-2011.html": {
    "t": "First Amendment",
    "k": "GOVERNING DOCUMENT",
    "date": "2011-03-12"
  },
  "05-bylaws-2019.html": {
    "t": "Restated Bylaws",
    "k": "GOVERNING DOCUMENT",
    "date": "2019-02-12"
  },
  "06-articles-2006.html": {
    "t": "Articles of Incorporation",
    "k": "GOVERNING DOCUMENT",
    "date": "2006-05-22"
  },
  "07-design-guidelines-2019.html": {
    "t": "Design Guidelines",
    "k": "ARCHITECTURAL CONTROL",
    "date": "2019-06-01"
  },
  "08-rules-2024.html": {
    "t": "Community Rules",
    "k": "ASSOCIATION RECORD",
    "date": "2024-04-02"
  },
  "09-acc-appeal-2019.html": {
    "t": "ACC Notice and Appeal Procedure",
    "k": "ARCHITECTURAL CONTROL",
    "date": "2019-06-01"
  },
  "10-nominations-2026.html": {
    "t": "Certified Nomination List",
    "k": "2026 ELECTION",
    "date": "2026-12-02"
  },
  "11-agenda-2026-12-02.html": {
    "t": "Board Agenda — 2 December 2026",
    "k": "BOARD MEETING",
    "date": "2026-12-02"
  },
  "12-minutes-2026-11-04.html": {
    "t": "Board Minutes — 4 November 2026",
    "k": "BOARD MEETING",
    "date": "2026-11-04"
  },
  "13-minutes-annual-2026-02-10.html": {
    "t": "Annual Meeting Minutes — 10 February 2026",
    "k": "ANNUAL MEETING",
    "date": "2026-02-10"
  },
  "14-newsletter-2026-11.html": {
    "t": "Fall 2026 Newsletter",
    "k": "NEWSLETTER",
    "date": "2026-11-12"
  },
  "15-budget-2026.html": {
    "t": "2026 Adopted Budget",
    "k": "FINANCIALS",
    "date": "2025-12-02"
  },
  "16-landscape-rfp-2026.html": {
    "t": "Landscape RFP 2027–2029",
    "k": "REQUEST FOR PROPOSALS",
    "date": "2026-11-04"
  },
  "17-candidate-statements-2026.html": {
    "t": "Candidate Statements",
    "k": "2026 ELECTION",
    "date": "2026-12-02"
  },
  "18-reserve-study-2023.html": {
    "t": "Reserve Study Summary",
    "k": "FINANCIALS",
    "date": "2023-09-15"
  },
  "19-plat-2004.html": {
    "t": "Willow Bend Plat",
    "k": "GOVERNING DOCUMENT",
    "date": "2004-06"
  },
  "20-balance-2025-11.html": {
    "t": "Statement of Financial Position",
    "k": "FINANCIALS",
    "date": "2025-11-30"
  },
  "21-proxy-2026.html": {
    "t": "Election Proxy",
    "k": "2026 ELECTION",
    "date": "2026-12-02"
  },
  "22-survey-results-2026.html": {
    "t": "Meeting-Time Survey",
    "k": "SURVEY",
    "date": "2026-12-02"
  },
  "INDEX.html": {
    "t": "Document Packet Index",
    "k": "ASSOCIATION RECORD"
  }
};
const $=id=>document.getElementById(id);let generation=0,pdf,observer,loadingTask;
async function renderPdf(bytes,run){
 const asset='/community/assets/pdfjs/';
 const lib=await import(asset+'pdf.mjs');if(run!==generation)return;
 lib.GlobalWorkerOptions.workerSrc=asset+'pdf.worker.mjs';
 loadingTask=lib.getDocument({data:bytes,cMapUrl:asset+'cmaps/',cMapPacked:true,standardFontDataUrl:asset+'standard_fonts/',wasmUrl:asset+'wasm/',isEvalSupported:false});
 const doc=await loadingTask.promise;if(run!==generation)return;pdf=doc;
 const select=$('page-number');select.replaceChildren();$('page-total').textContent='of '+doc.numPages;$('reader-tools').hidden=false;
 const render=async container=>{
  if(container.dataset.rendering||run!==generation)return;container.dataset.rendering='1';
  try{const page=await doc.getPage(Number(container.dataset.page));if(run!==generation)return;
   const base=page.getViewport({scale:1}),width=Math.min(container.clientWidth||800,1200),viewport=page.getViewport({scale:width/base.width});
   const canvas=document.createElement('canvas'),ratio=Math.min(devicePixelRatio||1,2);canvas.width=Math.ceil(viewport.width*ratio);canvas.height=Math.ceil(viewport.height*ratio);canvas.style.width='100%';canvas.style.height='auto';canvas.setAttribute('aria-label','Page '+container.dataset.page);canvas.setAttribute('role','img');
   await page.render({canvasContext:canvas.getContext('2d'),viewport,transform:[ratio,0,0,ratio,0,0]}).promise;if(run!==generation)return;container.replaceChildren(canvas);container.dataset.rendered='1';
   const content=await page.getTextContent();if(run!==generation)return;const text=document.createElement('span');text.className='reader-transcript';text.textContent=content.items.map(item=>item.str||'').join(' ');container.append(text);
  }catch{if(run===generation){container.textContent='Page could not be displayed. Download the original to read this page.';delete container.dataset.rendering;}}
 };
 observer=new IntersectionObserver(entries=>{for(const entry of entries)if(entry.isIntersecting)render(entry.target);},{root:$('pdf-pages'),rootMargin:'800px 0px'});
 for(let n=1;n<=doc.numPages;n++){if(run!==generation)return;const page=await doc.getPage(n),v=page.getViewport({scale:1}),section=document.createElement('section');section.className='pdf-page';section.id='pdf-page-'+n;section.dataset.page=String(n);section.style.aspectRatio=v.width+'/'+v.height;section.setAttribute('aria-label','Page '+n+' of '+doc.numPages);section.textContent='Loading page '+n+'…';$('pdf-pages').append(section);select.add(new Option(String(n),String(n)));observer.observe(section);if(n===1)await render(section);}
 if(run===generation)$('document-status').textContent=doc.numPages+' pages · Scroll to read the complete document.';
}

function goPage(number){const n=Math.max(1,Math.min(pdf?.numPages||1,number));$('page-number').value=String(n);const page=$('pdf-page-'+n),panel=$('pdf-pages');if(page)panel.scrollTop+=page.getBoundingClientRect().top-panel.getBoundingClientRect().top-6;}
$('page-number').addEventListener('change',event=>goPage(Number(event.target.value)));
$('previous-page').addEventListener('click',()=>goPage(Number($('page-number').value)-1));
$('next-page').addEventListener('click',()=>goPage(Number($('page-number').value)+1));

const params=new URLSearchParams(location.search),raw=params.get('d')||'INDEX.html';
function returnPage(){for(const candidate of [params.get('return'),document.referrer]){try{if(!candidate)continue;const u=new URL(candidate,location.href);if(u.origin===location.origin&&/^\/community\/[a-z-]+\.html$/.test(u.pathname)&&!/(?:view|document|login)\.html$/.test(u.pathname))return u.pathname+u.search+u.hash;}catch{}}return '/community/governance.html';}
for(const link of document.querySelectorAll('.reader-navigation a'))link.href=returnPage();
document.addEventListener('keydown',e=>{if(e.key==='Escape')location.assign(returnPage());});
async function refresh(){const info=ALLOWED[raw];if(!info){$('document-status').textContent='Choose a document from the website.';return;}
 $('document-title').textContent=info.t;document.title=info.t+' — Willow Bend HOA';$('document-meta').textContent=info.k+' · Demonstration';
 if(info.date){$('document-date').hidden=false;$('document-date').dateTime=info.date;$('document-date').textContent=info.date.length===10?new Date(info.date+'T12:00:00Z').toLocaleDateString('en-US',{timeZone:'UTC',month:'long',day:'numeric',year:'numeric'}):info.date;}
 if(raw==='INDEX.html'){const f=document.createElement('iframe');f.title='Document packet index';f.src='docs/INDEX.html';f.style.cssText='border:0;width:100%;height:100%;background:white';$('pdf-pages').replaceChildren(f);$('document-status').textContent='Choose a document from the packet.';return;}
 const url='docs/'+raw.replace(/\.html$/i,'.pdf');$('download-link').href=url;$('download-link').download=raw.replace(/\.html$/i,'.pdf');$('download-link').hidden=false;
 try{observer?.disconnect();loadingTask?.destroy();$('pdf-pages').replaceChildren();$('prepare-download').hidden=true;const response=await fetch(url);if(!response.ok)throw Error('download');await renderPdf(new Uint8Array(await response.arrayBuffer()),++generation);}catch{$('document-status').textContent='The document could not be loaded. Please try again.';$('prepare-download').hidden=false;}}
 $('prepare-download').addEventListener('click',refresh);refresh();
