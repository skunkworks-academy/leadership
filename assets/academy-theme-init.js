/* Explicit Academy preference only; absent preference follows the OS. */
(function () {
  "use strict";
  var preference = "system";
  try {
    var saved = window.localStorage.getItem("swa-theme");
    if (saved === "light" || saved === "dark") preference = saved;
  } catch (_error) {
    // Browser storage may be unavailable; use the operating system preference.
  }
  document.documentElement.setAttribute("data-swa-theme", preference);
  if (preference === "system") document.documentElement.removeAttribute("data-theme");
  else document.documentElement.setAttribute("data-theme", preference);
})();
