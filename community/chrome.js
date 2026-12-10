/* Shared chrome: back button, MENU glass panel, burger. */
(function(){
  // The back button sits in the title band, opposite the heading.
  var path = location.pathname;
  var isHome = /\/(index\.html)?$/.test(path) || /newsite$/.test(path);
  var inner = document.querySelector('.pagehead .in');
  if (inner && !isHome && !inner.querySelector('.backbtn')) {
    var back = document.createElement('a');
    back.className = 'backbtn';
    back.setAttribute('aria-label', 'Back');
    back.href = '#';
    back.innerHTML = '\u2190 BACK';
    back.addEventListener('click', function(e){
      e.preventDefault();
      if (history.length > 1) history.back(); else location.href = 'index.html';
    });
    inner.appendChild(back);
    inner.classList.add('has-back');
  }
})();
(function(){
  // The page band carries a small eyebrow above the title (63e / 63f / 63g).
  var head = document.querySelector('.pagehead .in h1');
  if (head && !document.querySelector('.pagehead .eyebrow')) {
    var eb = document.createElement('div');
    eb.className = 'eyebrow';
    eb.textContent = (head.textContent || '').trim().toUpperCase();
    head.parentNode.insertBefore(eb, head);
  }
})();
(function(){
  // One shared footer on every community page. The HTML already on each page
  // remains a useful no-script fallback; this is the canonical rendered view.
  document.querySelectorAll('.foot').forEach(function(foot){
    foot.classList.add('hoa-foot');
    foot.setAttribute('role', 'contentinfo');
    foot.innerHTML =
      '<div class="footer-primary">' +
        '<div class="footer-identity"><a class="footer-brand" href="index.html">WILLOW BEND <span class="hoa-silver">HOA</span></a><div class="footer-owner-note">&copy; 2026 WILLOW BEND HOA<br><span>This site is for Willow Bend owners.</span></div></div>' +
        '<div class="footer-columns">' +
          '<section class="footer-column" aria-labelledby="footer-management">' +
            '<div class="footer-label" id="footer-management">MANAGEMENT</div>' +
            '<address>Westgate Property Management<br>' +
              '980 W State Street, Suite 210<br>' +
              'Boise, ID 83702</address>' +
          '</section>' +
        '</div>' +
      '</div>';
  });
})();
(function(){
  document.querySelectorAll('.brand').forEach(function(el){
    if (el.querySelector('.hoa-silver')) return;
    el.innerHTML = String(el.innerHTML).replace(/HOA\s*$/, '<span class="hoa-silver">HOA</span>');
  });
})();
(function(){
  var page=location.pathname.split('/').pop();
  function link(url,label){return '<a href="'+url+'"'+(page===url?' aria-current="page"':'')+'>'+label+'</a>';}
  function group(label,items){return '<details class="hoa-nav-group"><summary>'+label+'</summary><div class="hoa-nav-options">'+items.map(function(item){return link(item[0],item[1]);}).join('')+'</div></details>';}
  var governance=[['governance.html','Governing Documents'],['meetings.html','Minutes'],['finances.html','Financials']];
  var portals=[['rfps.html','RFPs'],['surveys.html','Voting &amp; Surveys'],['election.html','Elections']];
  var roles=[['login.html?signin=1&role=board','Board Member'],['login.html?signin=1&role=owner','Owner'],['login.html?signin=1&role=management','Property Manager']];
  function primary(){return link('about.html','About')+group('Governance',governance)+link('calendar.html','Calendar')+link('reservations.html','Reservations')+link('current.html','News &amp; Notices')+group('Portals',portals);}
  document.querySelectorAll('.navr').forEach(function(nav){nav.classList.add('consolidated-nav');nav.innerHTML=primary()+group('Sign in',roles);nav.setAttribute('aria-label','Main navigation');});
  var wrap=document.createElement('div');wrap.className='menu consolidated-menu';wrap.setAttribute('role','dialog');wrap.setAttribute('aria-modal','true');wrap.setAttribute('aria-label','Website menu');
  wrap.innerHTML='<div class="menu-panel"><div class="menu-top"><a class="menu-brand" href="index.html">WILLOW BEND HOA</a><button class="menu-close" id="wb-menu-close" aria-label="Close menu">×</button></div><nav aria-label="Mobile navigation">'+primary()+'<div class="menu-roles"><p class="menu-role-label">SIGN IN</p>'+roles.map(function(item){return link(item[0],item[1]);}).join('')+'</div></nav></div>';
  document.body.appendChild(wrap);var burger=document.getElementById('burger'),oldOverflow='';
  function close(){wrap.classList.remove('open');document.body.style.overflow=oldOverflow;if(burger){burger.setAttribute('aria-expanded','false');burger.focus();}}
  if(burger){burger.setAttribute('aria-expanded','false');burger.addEventListener('click',function(){oldOverflow=document.body.style.overflow;wrap.classList.add('open');document.body.style.overflow='hidden';burger.setAttribute('aria-expanded','true');wrap.querySelector('.menu-close').focus();});}
  wrap.querySelector('.menu-close').addEventListener('click',close);
  document.addEventListener('keydown',function(e){if(e.key==='Escape'){document.querySelectorAll('.hoa-nav-group[open]').forEach(function(d){d.open=false;});if(wrap.classList.contains('open'))close();}if(e.key==='Tab'&&wrap.classList.contains('open')){var items=Array.from(wrap.querySelectorAll('a,button,summary')).filter(function(n){return n.getClientRects().length;});var first=items[0],last=items[items.length-1];if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}}});
  document.querySelectorAll('.hoa-nav-group').forEach(function(d){d.addEventListener('toggle',function(){if(d.open)d.parentElement.querySelectorAll(':scope > .hoa-nav-group').forEach(function(other){if(other!==d)other.open=false;});});});
  document.addEventListener('click',function(e){document.querySelectorAll('.consolidated-nav .hoa-nav-group[open]').forEach(function(d){if(!d.contains(e.target))d.open=false;});});
})();

(function(){if(!location.pathname.endsWith('/login.html'))return;var role=new URLSearchParams(location.search).get('role')||'owner';var label={owner:'Owner',board:'Board Member',management:'Property Manager'}[role]||'Owner';document.title=label+' Login — Willow Bend HOA';document.querySelector('#loginform .k').textContent=label.toUpperCase()+' LOGIN';if(role!=='owner'){document.querySelector('#loginform .sub').textContent=role==='board'?'Sign in to your Willow Bend board account.':'Sign in to manage your Willow Bend community.';document.querySelector('.reqq').textContent='Need access?';}})();

(function(){document.querySelectorAll('a[href*="signin=1&role="]').forEach(function(link){var item=document.createElement('span');item.className='hoa-role-coming';item.setAttribute('aria-disabled','true');var label=document.createElement('strong');label.textContent=link.textContent;var note=document.createElement('small');note.textContent='COMING SOON';item.append(label,note);link.replaceWith(item);});})();

(function(){function place(){document.querySelectorAll('.navr .hoa-nav-group').forEach(function(group){var panel=group.querySelector('.hoa-nav-children,.hoa-nav-options'),header=group.closest('.topbar,.top');if(panel&&header)panel.style.top=Math.max(0,header.getBoundingClientRect().bottom-group.getBoundingClientRect().top+6)+'px';});}document.querySelectorAll('.navr .hoa-nav-group').forEach(function(group){group.addEventListener('toggle',place);});window.addEventListener('resize',place);document.fonts?.ready.then(place);place();})();

(function(){if(!document.body.classList.contains('home-page'))return;for(const selector of ['.cellB','.cellD']){var cell=document.querySelector(selector);if(cell&&!cell.querySelector('.go')){var arrow=document.createElement('div');arrow.className='go';arrow.textContent='→';cell.append(arrow);}}})();
