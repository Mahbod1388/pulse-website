// Draws the signature bars on a public profile. The page itself is built on the server.
(function () {
  var c = document.getElementById('sig');
  if (c && window.PulseWave) PulseWave.signature(c, c.getAttribute('data-s') || '');
})();
