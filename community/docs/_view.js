/* Open association records inside the centered viewer, not as a raw page. */
(function(){
  if (window.top !== window) return;
  var file = (location.pathname.split('/').pop() || '').split('?')[0];
  if (!file || file.charAt(0) === '_') return;
  location.replace('../view.html?d=' + encodeURIComponent(file));
})();
