/* Runs in <head> before the page is drawn: applies the saved theme so a dark page never flashes light. */
(function () {
  try {
    var t = localStorage.getItem("macrobite-lab:theme");
    if (t === "light" || t === "dark") document.documentElement.setAttribute("data-theme", t);
  } catch (e) {}
})();
