// When the DOM is ready, initialize tables
$(document).ready(function () {
  initializeSharedShell();
  initializePscLinks();
  if (initializeModernRanking()) return;
  if (IPSCDirectory.init()) return;
  if (initializeModernResults()) return;
  if (/^\/registration\/(register|matchView)\/\d+/.test(location.pathname)) { initializeModernSignup(); return; }
  if (!document.querySelector('#matchesFuture, #matchesPast')) { initializeBasicPage(); return; }
  removeStylesheets(["/registration/style/menubar.css"]);
  replaceDropdownWithNavbar();
  replaceLogout();
  initializeModernCalendar();
});

function loadScripts(urls) {
  urls.forEach(function (url) {
    const script = document.createElement("script");
    script.src = chrome.runtime.getURL(url);
    document.head.appendChild(script);
  });
}

function loadStylesheets(urls) {
  urls.forEach(function (url) {
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.type = "text/css";
    link.href = chrome.runtime.getURL(url);
    document.head.appendChild(link);
  });
}

function removeStylesheets(urls) {
  urls.forEach(function (url) {
    const links = document.querySelectorAll('link[rel="stylesheet"][href*="' + url + '"]');
    for (var i = 0; i < links.length; i++) {
      links[i].remove();
    }
  });
}
