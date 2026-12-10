/* Dependency-free renderer for the approved packet's data-bound HTML.
   All records and submissions on these pages are local design demonstrations. */
(function(){
  'use strict';
  let model, category='', lastFocus='';
  const host=document.getElementById('workflow');
  const screenKeys={surveys:'isSurveys',fill:'isFill',rfpGrid:'isRfpGrid',rfpList:'isRfpList',rfpDetail:'isRfpDetail',elections:'isElections'};
  const get=(scope,key)=>key.trim().split('.').reduce((v,k)=>v==null?undefined:v[k],scope);
  const interpolate=(str,scope)=>str.replace(/\{\{\s*([^}]+?)\s*\}\}/g,(_,key)=>{const v=get(scope,key);return v==null?'':String(v);});
  function dialog(title,message){
    const back=document.querySelector('.dialog-close');back.textContent='←';
    back.setAttribute('aria-label',model.state.screen==='elections'?'Back to elections':model.state.screen==='fill'?'Back to survey':model.state.screen==='surveys'?'Back to surveys':'Back to proposals');
    document.getElementById('dialog-title').textContent=title;
    const content=document.getElementById('dialog-content');content.replaceChildren();
    const p=document.createElement('p');p.textContent=message;content.append(p);
    document.getElementById('preview-dialog').showModal();
  }
  function save(){try{sessionStorage.setItem('yourhoa-demo-survey',JSON.stringify({answers:model.state.answers,comment:model.state.comment||''}));return true;}catch{return false;}}
  window.HoaPreviewBase=class{
    setState(change){
      lastFocus=document.activeElement?.textContent?.trim()||'';
      const previous=this.state.screen;
      Object.assign(this.state,typeof change==='function'?change(this.state):change);
      if(this.state.screen==='rfpDetail'&&['rfpGrid','rfpList'].includes(previous))this.state.rfpReturn=previous;
      if(previous!==this.state.screen){
        const paths={surveys:'surveys.html',fill:'survey.html',rfpGrid:'rfps.html',rfpList:'rfps.html?view=list',rfpDetail:'rfp.html?id='+this.state.sel,elections:'election.html'};
        history.pushState({screen:this.state.screen,sel:this.state.sel,rfpReturn:this.state.rfpReturn},'',paths[this.state.screen]);
      }
      this.state.saved=save();
      render();
      if(previous!==this.state.screen) host.scrollIntoView({block:'start'});
      else if(lastFocus){const b=[...host.querySelectorAll('button')].find(b=>b.textContent.trim()===lastFocus);b?.focus({preventScroll:true});}
    }
  };
  function bind(node,scope){
    if(node.nodeType===3){node.textContent=interpolate(node.textContent,scope);return;}
    if(node.nodeType!==1)return;
    if(node.tagName==='SC-FOR'){
      const key=node.getAttribute('list').replace(/[{}]/g,'').trim();
      const items=get(scope,key)||[];const alias=node.getAttribute('as');
      for(const item of items){for(const child of [...node.childNodes]){const copy=child.cloneNode(true);node.before(copy);bind(copy,{...scope,[alias]:item});}}
      node.remove();return;
    }
    let el=node;
    const action=el.getAttribute('onclick');
    if(action){
      const callback=get(scope,action.replace(/[{}]/g,'').trim());
      const button=document.createElement('button');button.type='button';
      for(const attr of [...el.attributes])if(attr.name!=='onclick')button.setAttribute(attr.name,attr.value);
      button.append(...el.childNodes);el.replaceWith(button);el=button;
      if(typeof callback==='function')el.addEventListener('click',callback);
    }
    for(const attr of [...el.attributes]){
      if(attr.name.startsWith('on'))el.removeAttribute(attr.name);
      else el.setAttribute(attr.name,interpolate(attr.value,scope));
    }
    for(const child of [...el.childNodes])bind(child,scope);
  }
  function leaf(text){return [...host.querySelectorAll('div,span')].filter(e=>e.children.length===0&&e.textContent.trim()===text);}
  function buttonize(el,callback){const b=document.createElement('button');b.type='button';b.style.cssText=el.style.cssText;b.append(...el.childNodes);el.replaceWith(b);b.addEventListener('click',callback);return b;}
  function infoButtons(){
    leaf('View results').forEach((el,i)=>buttonize(el,()=>dialog(i===0?'Hardscape — results':'Pickleball — results',i===0?'The results report is being prepared.':'The results report is being prepared.')));
    leaf('Read the minutes →').forEach(el=>buttonize(el,()=>dialog('Election results','The certified results and minutes are being prepared.')));
    ['RFP packet (PDF)','Download the packet (PDF)','Map','Insurance requirements'].forEach(label=>leaf(label).forEach(el=>buttonize(el,()=>dialog(label,'The supporting document is being prepared.'))));
  }
  function formHTML(){return `<form class="preview-form" id="bid-form"><h2>Submit a bid</h2><p>Sealed until the close date. Competing bids are accessible to the Board and management.</p><div class="fields"><label class="wide">COMPANY<input name="company" placeholder="Company name" required maxlength="150"></label><label>CONTACT<input name="contact" placeholder="Name" required maxlength="150"></label><label>EMAIL<input name="email" type="email" placeholder="you@company.com" required></label><label>BID AMOUNT<input name="amount" type="number" min="0.01" step="0.01" placeholder="$0.00" required></label><label>START DATE<input name="start" type="date" required></label><label class="wide file-label">PROPOSAL · PDF<input name="proposal" type="file" accept="application/pdf,.pdf" required><span>Choose or drop a PDF · up to 10 MB</span></label><label class="wide">NOTES<textarea name="notes" placeholder="Anything the board should know…" maxlength="5000"></textarea></label></div><button type="submit">Submit bid</button><p>In the live workflow, you’ll receive an emailed receipt and can replace your bid until closing.</p><div id="bid-status" role="status"></div></form>`;}
  function setupBid(){
    const title=leaf('Submit a bid')[0];
    if(!title)return;
    const panel=title.parentElement;
    if(model.rfps()[model.state.sel].status==='AWARDED'){
      panel.innerHTML='<h2>Award decision</h2><p>Award: Valley Play · $354,000 · May 4, 2023.</p><h3>Bid documents</h3><p>Original contractor proposals are being collected for this archive. Bid amounts, the selected contractor and the award date await source verification.</p><p>Management and the Board review operational bids. Reviewed historical documents can accompany the published decision.</p>';
      return;
    }
    panel.innerHTML=formHTML();
    const form=panel.querySelector('form'),file=form.elements.proposal;
    file.addEventListener('change',()=>{file.setCustomValidity('');const f=file.files[0];if(f&&(!/\.pdf$/i.test(f.name)||f.size>10*1024*1024))file.setCustomValidity('Choose a PDF of 10 MB or smaller.');});
    form.addEventListener('submit',event=>{event.preventDefault();if(!form.reportValidity())return;document.getElementById('bid-status').className='inline-status';document.getElementById('bid-status').textContent='Your bid details are ready. Submission will be available when this request opens.';});
  }
  function setupSurvey(){
    const columns=host.querySelector('[style*="column-count"]');
    const cards=[...columns.children];columns.removeAttribute('style');columns.className='survey-columns';
    const left=document.createElement('div'),right=document.createElement('div');left.className=right.className='survey-column';
    cards.forEach((c,i)=>(i<3?left:right).append(c));columns.append(left,right);
    const defs=[...model.qDefs(),{id:'dues'}];
    cards.slice(0,6).forEach((card,i)=>{
      card.setAttribute('role','radiogroup');card.setAttribute('aria-label',i<5?defs[i].q:'Should the board keep dues at $285 a quarter in 2027?');
      const options=[...card.querySelectorAll('button')];options.forEach((b,j)=>{
        b.classList.add('survey-option');b.setAttribute('role','radio');b.setAttribute('aria-checked',String(model.state.answers[defs[i].id]===j));
        if(i===5)b.classList.add('dues-option');
        b.addEventListener('keydown',e=>{if(['ArrowDown','ArrowRight','ArrowUp','ArrowLeft'].includes(e.key)){e.preventDefault();const next=(j+(['ArrowDown','ArrowRight'].includes(e.key)?1:-1)+options.length)%options.length;model.setState(st=>({answers:{...st.answers,[defs[i].id]:next}}));const group=host.querySelectorAll('[role=radiogroup]')[i];group.querySelectorAll('button')[next].focus();}});
      });
    });
    const placeholder=leaf('Type your response…')[0];const textarea=document.createElement('textarea');textarea.setAttribute('aria-label','Anything else the board should know about meeting time?');textarea.placeholder='Type your response…';textarea.maxLength=5000;textarea.value=model.state.comment||'';textarea.style.cssText=placeholder.style.cssText;textarea.style.color='#1C1F24';placeholder.replaceWith(textarea);
    textarea.addEventListener('input',()=>{model.state.comment=textarea.value;model.state.saved=save();updateCount();});
    leaf('Submit responses').forEach(el=>buttonize(el,()=>{
      const missing=defs.findIndex(d=>model.state.answers[d.id]===undefined);
      if(missing>=0){dialog('Complete the survey','Please answer questions 1–6. Question 7 is optional.');document.getElementById('preview-dialog').addEventListener('close',()=>host.querySelectorAll('[role=radiogroup]')[missing].querySelector('button').focus(),{once:true});}
      else dialog('Responses saved on this device','Your answers are saved in this browser tab. Sign in to submit your response.');
    }));
    updateCount();
  }
  function updateCount(){
    const el=[...host.querySelectorAll('div')].find(e=>e.children.length===1&&e.firstElementChild.tagName==='BR'&&/of 7 answered/.test(e.textContent));
    if(el){el.setAttribute('role','status');el.textContent=Object.keys(model.state.answers).length+(model.state.comment?.trim()?1:0)+' of 7 answered';el.append(document.createElement('br'),document.createTextNode(model.state.saved===false?'Browser storage unavailable':'Saved in this browser tab'));}
  }
  function setupRfp(){
    const controls=document.createElement('nav');controls.className='view-controls';controls.setAttribute('aria-label','Proposal view');
    for(const [name,screen]of [['Cards','rfpGrid'],['List','rfpList']]){const b=document.createElement('button');b.textContent=name;b.setAttribute('aria-pressed',String(model.state.screen===screen));b.onclick=()=>{category='';model.setState({screen});};controls.append(b);}
    host.prepend(controls);
    if(model.state.screen==='rfpGrid'){
      host.querySelector('[style*="grid-template-columns:1fr 1fr 1fr"]')?.classList.add('rfp-cards');
      const categories=leaf('All proposals')[0]?.parentElement;
      if(categories)for(const el of [...categories.children]){const label=el.textContent.trim();const b=buttonize(el,()=>{category=label==='All proposals'?'':label;render();});b.setAttribute('aria-pressed',String((category||'All proposals')===label));if((category||'All proposals')===label)b.classList.add('category-active');}
      if(!filteredProposals().length){const p=document.createElement('p');p.className='empty-category';p.textContent='There are currently no proposals in this category.';categories.after(p);}
    }
    if(model.state.screen==='rfpList'){
      leaf('Submit a bid').forEach(el=>buttonize(el,()=>model.setState({screen:'rfpDetail'})));
      if(model.rfps()[model.state.sel].status==='AWARDED')leaf('Submit a bid').forEach(el=>el.textContent='View award');
    }
  }
  function filteredProposals(){const all=model.renderVals().proposals;if(!category)return all;const normalize=s=>s.toLowerCase().replace(/\s*\/\s*/g,' and ');return all.filter(p=>normalize(p.category)===normalize(category));}
  function render(){
    const resetButton=document.querySelector('.reset-sample');if(resetButton)resetButton.hidden=!['surveys','fill'].includes(model.state.screen);
    let vals=model.renderVals();if(model.state.screen==='rfpGrid')vals.proposals=filteredProposals();
    const template=document.createElement('template');template.innerHTML=window.hoaTemplates[screenKeys[model.state.screen]];
    for(const child of [...template.content.childNodes])bind(child,vals);
    host.replaceChildren(template.content);infoButtons();
    if(model.state.screen==='surveys')window.renderVotingHub?.(host);
    if(model.state.screen==='fill')setupSurvey();
    if(['rfpGrid','rfpList'].includes(model.state.screen))setupRfp();
    if(model.state.screen==='rfpDetail')setupBid();
    if(['fill','rfpDetail'].includes(model.state.screen)){
      const content=host.firstElementChild.firstElementChild;
      const arrow=document.createElement('button');arrow.type='button';arrow.className='workflow-back';arrow.textContent='←';
      arrow.setAttribute('aria-label',model.state.screen==='fill'?'Back to surveys':'Back to proposals');
      arrow.addEventListener('click',()=>model.setState({screen:model.state.screen==='fill'?'surveys':model.state.rfpReturn||'rfpGrid'}));
      content.children[0].after(arrow);
    }
    leaf('Submit Statement of Interest →').forEach(el=>buttonize(el,()=>{
      dialog('Candidate statement — preview','Prepare your candidate statement below.');const content=document.getElementById('dialog-content');const form=document.createElement('form');form.className='preview-form';form.innerHTML='<label>NAME<input required maxlength="150" name="name"></label><label>STATEMENT<textarea required maxlength="3000" name="statement"></textarea></label><button type="submit">Preview statement</button>';content.append(form);form.addEventListener('submit',e=>{e.preventDefault();const text=form.elements.statement.value;form.remove();const p=document.createElement('p');p.textContent=text;content.append(p);});
    }));
    const h1=host.querySelector('h1');document.title=(h1?.textContent||'Willow Bend')+' — Willow Bend';
  }
  window.startHoaPreview=()=>{
    model=new window.HoaPreviewModel();model.state.screen=document.body.dataset.screen;
    model.state.rfpReturn=history.state?.rfpReturn;
    if(model.state.screen==='rfpGrid'&&new URLSearchParams(location.search).get('view')==='list')model.state.screen='rfpList';
    const id=Number(new URLSearchParams(location.search).get('id'));if(Number.isInteger(id)&&id>=0&&id<model.rfps().length)model.state.sel=id;
    try{const saved=JSON.parse(sessionStorage.getItem('yourhoa-demo-survey'));if(saved&&saved.answers){const valid={};[...model.qDefs(),{id:'dues',opts:['Yes','No']}].forEach(d=>{const n=saved.answers[d.id];if(Number.isInteger(n)&&n>=0&&n<d.opts.length)valid[d.id]=n;});model.state.answers=valid;model.state.comment=typeof saved.comment==='string'?saved.comment.slice(0,5000):'';}}catch{/* A preview remains usable with blocked storage. */}
    document.querySelectorAll('.dialog-close,.dialog-done').forEach(b=>b.onclick=()=>document.getElementById('preview-dialog').close());
    const reset=document.createElement('button');reset.type='button';reset.textContent='Reset answers';reset.className='reset-sample';
    reset.addEventListener('click',()=>model.setState({answers:{courts:1,style:0},comment:''}));document.querySelector('.preview-note').append(' ',reset);
    history.replaceState({screen:model.state.screen,sel:model.state.sel,rfpReturn:model.state.rfpReturn},'');
    window.addEventListener('popstate',e=>{if(e.state?.screen){model.state.screen=e.state.screen;model.state.sel=e.state.sel||0;model.state.rfpReturn=e.state.rfpReturn;render();}});
    render();
  };
})();
