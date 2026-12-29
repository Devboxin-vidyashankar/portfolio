// Runs before first paint, so the page never flashes the wrong theme. An external file, because the CSP forbids inline scripts.
// First visit: the value of data-theme-default on <html>, "light" as shipped. Set it to "system" to follow the visitor's device instead.
(function () {
  var root = document.documentElement, saved = null;
  try { saved = localStorage.getItem("theme"); } catch (e) { /* storage blocked */ }
  var mode = saved === "light" || saved === "dark" ? saved : root.dataset.themeDefault;
  if (mode === "system") mode = matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  root.dataset.theme = mode === "dark" ? "dark" : "light";
})();
