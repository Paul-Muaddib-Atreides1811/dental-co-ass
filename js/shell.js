'use strict';
/* Opening screen and small page helpers that run before the app. */
(function () {
  /* Opening screen: the full logo animation plays on the first open of the day; later opens
     show it only while data loads. Tap to skip once the app is ready. */
  var sp = document.getElementById('splash');
  var reduce = false;
  try { reduce = matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { /* old browser */ }
  var day = new Date().toDateString(), first = true;
  try { first = localStorage.getItem('koasgigi:splashDay') !== day; localStorage.setItem('koasgigi:splashDay', day); } catch (e) { /* storage blocked */ }
  var t0 = Date.now(), minMs = reduce ? 600 : first ? 4400 : 1600, ready = false, gone = false;
  try { if (/^en/i.test(localStorage.getItem('koasgigi:lang') || navigator.language || '')) document.getElementById('splashmsg').textContent = 'Loading…'; } catch (e) { /* default text */ }
  function hide() {
    if (gone || !sp) return;
    gone = true;
    sp.classList.add('out');
    setTimeout(function () { if (sp && sp.parentNode) sp.parentNode.removeChild(sp); }, 500);
  }
  window.splashReady = function () {
    if (ready) return;
    ready = true;
    setTimeout(hide, Math.max(0, minMs - (Date.now() - t0)));
  };
  if (sp) {
    sp.addEventListener('click', function () { if (ready) hide(); });
    setTimeout(function () { if (!ready && sp) sp.classList.add('wait'); }, 4600);
    // never trap anyone behind the opening screen
    setTimeout(function () { window.splashReady(); }, 20000);
  }

  /* Label stacked-table cells with their column header so tables read as cards on phones. */
  function label() {
    var tbs = document.querySelectorAll('table.stk');
    for (var k = 0; k < tbs.length; k++) {
      var tb = tbs[k];
      var hs = Array.prototype.map.call(tb.querySelectorAll('thead th'), function (h) { return h.textContent.trim(); });
      var rows = tb.querySelectorAll('tbody tr');
      for (var r = 0; r < rows.length; r++) {
        var cells = rows[r].children;
        for (var i = 0; i < cells.length; i++) if (hs[i] && cells[i].getAttribute('data-l') !== hs[i]) cells[i].setAttribute('data-l', hs[i]);
      }
    }
  }
  var pending = false;
  new MutationObserver(function () {
    if (pending) return; pending = true;
    requestAnimationFrame(function () { pending = false; label(); });
  }).observe(document.documentElement, { childList: true, subtree: true });
})();
