/* The public demonstration uses the approved packet. Published UUID links use live records. */
(async function () {
  const params = new URLSearchParams(location.search);
  const live = params.get('live') === '1' || /^[0-9a-f]{8}-[0-9a-f-]{27}$/i.test(params.get('id') || '');
  function load(src, type) {
    return new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = src;
      if (type) script.type = type;
      script.onload = resolve;
      script.onerror = reject;
      document.head.append(script);
    });
  }
  try {
    if (live) { await load('assets/published-rfps.js', 'module'); return; }
    const note = document.createElement('div');
    note.className = 'preview-note';
    note.textContent = '';
    note.hidden = true;
    const published = document.createElement('a');
    published.href = 'rfps.html?live=1';
    published.textContent = 'Published requests';
    note.append(published);
    document.getElementById('workflow').before(note);
    await load('workflows.js');
    await load('workflow-model.js');
    window.startHoaPreview();
  } catch {
    document.getElementById('workflow').textContent = 'Please refresh to load requests for proposal.';
  }
})();
