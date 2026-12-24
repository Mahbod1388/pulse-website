// Fills the public profile from the data the server put on the page.
(function () {
  var r = document.getElementById('root'), raw = r && r.getAttribute('data-p');
  if (!raw) return;
  try { PulseProfile.render(r, JSON.parse(raw)); } catch (e) {}
})();
