// Sets light or dark before the page is drawn. "auto" follows the phone.
(function () {
  var m = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
  function apply() {
    var t = 'auto';
    try { t = localStorage.getItem('ih-theme') || 'auto'; } catch (e) {}
    document.documentElement.setAttribute('data-theme', t === 'dark' || (t === 'auto' && m && m.matches) ? 'dark' : 'light');
  }
  window.ihTheme = apply; apply();
  if (m) { if (m.addEventListener) m.addEventListener('change', apply); else if (m.addListener) m.addListener(apply); }
})();
