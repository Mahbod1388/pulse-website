// /mahbod or /@mahbod: send the visitor to the profile page.
(function () {
  var m = /^\/@?([a-z0-9_]{3,20})\/?$/i.exec(location.pathname);
  if (m) location.replace('/u/' + m[1].toLowerCase());
})();
