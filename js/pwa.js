'use strict';
/* Installed app: register the offline worker. Nothing here talks to any server. */
(function () {
  if (!('serviceWorker' in navigator) || location.protocol === 'file:') return;
  addEventListener('load', function () {
    navigator.serviceWorker.register('sw.js').catch(function () { /* app still works online */ });
  });
})();
