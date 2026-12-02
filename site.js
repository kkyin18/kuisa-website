/*
  SHARED SCRIPT — used by every page. It does two things:
  1. Draws the header (logo + tabs + EN/한국어) where it is placed.
  2. Switches the page between English and Korean.

  HOW TO USE IT ON A PAGE
  - Put  data-page="..."  on <body>, using a name from TABS below,
    so the right tab shows as open.
  - Put  <script src="site.js"></script>  where the header should go.
  - Give the page its own  var KO = { ... }  for its own Korean text.
    Header text lives here in HEADER_KO, so pages don't need to repeat it.
*/

/* ---- Tabs: [page name, link, English, Korean, tab colour] ---- */
/* To add a page: add a line here. "#" means the page isn't made yet. */
var TABS = [
  ["home", "index.html", "Home", "홈", "#e9e7e1"],
  ["about", "about.html", "About", "소개", "#ffe55c"],
  ["announcements", "announcements.html", "Announcements", "공지 사항", "#ffc9da"],
  ["calendar", "calendar.html", "Calendar", "캘린더", "#dcc9f5"],
  ["clubs", "clubs.html", "Clubs", "소모임", "#f2786a"],
  ["gallery", "gallery.html", "Gallery", "갤러리", "#ffcf9e"],
  ["executives", "executives.html", "Executives", "운영진", "#c8ebc4"],
  ["guides", "guide.html", "Freshman Guide", "신입생 가이드", "#cfe3fa"],
];

var HEADER_KO = {
  "brand.sub": "고려대학교 국제학생 도우미",
  "nav.label": "주 메뉴",
};

/* ---- 1. Draw the header ---- */
(function () {
  var current = document.body.getAttribute("data-page");

  var tabs = TABS.map(function (t) {
    HEADER_KO["nav." + t[0]] = t[3];
    return (
      '<a class="tab" href="' + t[1] + '"' +
      (t[0] === current ? ' aria-current="page"' : "") +
      ' style="--tab-color: ' + t[4] + '"' +
      ' data-i18n="nav.' + t[0] + '">' + t[2] + "</a>"
    );
  }).join("");

  var header =
    '<header class="site-header"><div class="site-header-inner">' +
      '<a class="brand" href="index.html">' +
        '<img src="images/logo.png" alt="KUISA logo" />' +
        '<span class="brand-text">' +
          '<span class="brand-name">KUISA</span>' +
          '<span class="brand-sub" data-i18n="brand.sub">Korea University International Student Assistants</span>' +
        "</span>" +
      "</a>" +
      '<div class="header-right">' +
        '<nav class="tabs" aria-label="Main" data-i18n-aria="nav.label">' + tabs + "</nav>" +
        '<div class="lang-switch">' +
          '<a href="#en" class="lang-link" data-set-lang="en" lang="en" data-label="EN">EN</a>' +
          '<span aria-hidden="true">/</span>' +
          '<a href="#ko" class="lang-link" data-set-lang="ko" lang="ko" data-label="한국어">한국어</a>' +
        "</div>" +
      "</div>" +
    "</div></header>";

  document.currentScript.insertAdjacentHTML("beforebegin", header);

  // On phones the tabs scroll sideways: start with the open tab in view
  var nav = document.querySelector(".site-header .tabs");
  var open = nav && nav.querySelector('[aria-current="page"]');
  if (open && nav.scrollWidth > nav.clientWidth) {
    nav.scrollLeft = open.offsetLeft - (nav.clientWidth - open.offsetWidth) / 2;
  }
})();

/* ---- Every tab is the same size, in both languages ---- */
/* Measures the English tabs off-screen and gives every tab the widest width. */
function matchTabWidths() {
  var nav = document.querySelector(".site-header .tabs");
  if (!nav) return;
  var tabs = nav.querySelectorAll(".tab");
  tabs.forEach(function (t) { t.style.width = ""; t.style.flex = ""; });

  var probe = nav.cloneNode(true);
  probe.setAttribute("lang", "en");
  probe.setAttribute("aria-hidden", "true");
  probe.style.cssText = "position:absolute;left:-9999px;top:0;visibility:hidden;flex-wrap:nowrap;overflow:visible";
  // Measure in the English font (the Korean page uses Pretendard)
  probe.style.fontFamily = '"DM Sans", "Pretendard Variable", system-ui, sans-serif';
  // English labels, none open (so every page gets the same width)
  probe.querySelectorAll(".tab").forEach(function (t, i) {
    t.textContent = TABS[i][2];
    t.removeAttribute("aria-current");
  });
  nav.parentNode.appendChild(probe);
  var widest = 0;
  probe.querySelectorAll(".tab").forEach(function (t) {
    widest = Math.max(widest, t.getBoundingClientRect().width);
  });
  probe.remove();

  tabs.forEach(function (t) {
    t.style.width = widest + "px";
    t.style.flex = "none";
  });
  centreOpenTab(nav);
}
// Phones: keep the open tab in the middle of the sideways-scrolling row
function centreOpenTab(nav) {
  nav.classList.toggle("scrolls", nav.scrollWidth > nav.clientWidth + 1);
  var open = nav.querySelector('[aria-current="page"]');
  if (open && nav.scrollWidth > nav.clientWidth) {
    nav.scrollLeft = open.offsetLeft - (nav.clientWidth - open.offsetWidth) / 2;
  }
}
var tabResizeTimer;
window.addEventListener("resize", function () {
  clearTimeout(tabResizeTimer);
  tabResizeTimer = setTimeout(matchTabWidths, 150);
});
if (document.fonts && document.fonts.ready) document.fonts.ready.then(matchTabWidths);

/* ---- 2. English / Korean switch ---- */
/* Runs once the whole page (and its own KO list) has loaded. */
document.addEventListener("DOMContentLoaded", function () {
  var KO = window.KO || {};
  for (var k in HEADER_KO) if (!(k in KO)) KO[k] = HEADER_KO[k];

  var textEls = document.querySelectorAll("[data-i18n]");
  var ariaEls = document.querySelectorAll("[data-i18n-aria]");
  var enTitle = document.title;

  // Remember the English that is written in the page
  textEls.forEach(function (el) { el._en = el.textContent; });
  ariaEls.forEach(function (el) { el._en = el.getAttribute("aria-label"); });

  function setLang(lang) {
    if (lang !== "ko") lang = "en";
    var ko = lang === "ko";
    textEls.forEach(function (el) {
      var k = el.getAttribute("data-i18n");
      el.textContent = ko && k in KO ? KO[k] : el._en;
    });
    ariaEls.forEach(function (el) {
      var k = el.getAttribute("data-i18n-aria");
      el.setAttribute("aria-label", ko && k in KO ? KO[k] : el._en);
    });
    document.querySelectorAll("[data-set-lang]").forEach(function (a) {
      if (a.getAttribute("data-set-lang") === lang) a.setAttribute("aria-current", "true");
      else a.removeAttribute("aria-current");
    });
    document.documentElement.lang = lang;
    document.title = ko && KO["page.title"] ? KO["page.title"] : enTitle;
    try { localStorage.setItem("kuisa-lang", lang); } catch (e) {}
    // Pages that draw content with JavaScript (e.g. announcements)
    // listen for this and redraw in the new language.
    matchTabWidths();
    window.KUISA_LANG = lang;
    document.dispatchEvent(new CustomEvent("kuisa-lang", { detail: lang }));
  }

  document.addEventListener("click", function (e) {
    var link = e.target.closest("[data-set-lang]");
    if (!link) return;
    e.preventDefault();
    var lang = link.getAttribute("data-set-lang");
    setLang(lang);
    history.replaceState(null, "", "#" + lang);
  });

  var start = location.hash.slice(1);
  if (start !== "en" && start !== "ko") {
    try { start = localStorage.getItem("kuisa-lang"); } catch (e) { start = null; }
  }
  if (!start) {
    start = (navigator.language || "").toLowerCase().indexOf("ko") === 0 ? "ko" : "en";
  }
  setLang(start);
});
