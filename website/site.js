/* ============================================================
   MUDLARK MEDIA — shared site chrome
   Renders masthead, primary nav, background pattern, and the
   simple footer into any page that provides the matching mount
   points. No build step: every page links this file and drops
   <div data-site-chrome="..."> where the chrome should appear.

     data-site-chrome="bg"      → fixed background pattern
     data-site-chrome="header"  → masthead + primary nav
     data-site-chrome="footer"  → footer: brand, social links, tagline
   ============================================================ */
(function () {
  'use strict';

  // Single source of truth for the primary navigation.
  var NAV = [
    { label: 'Network Ethos', href: '/website/pages/ethos.html' },
    { label: 'Articles',      href: '/website/pages/articles.html' },
    { label: 'Media',         href: '/website/pages/media.html' }
  ];

  // How to reach the network: shown in the footer of every page.
  var SOCIAL = [
    { label: 'Substack', href: 'https://leomaestri.substack.com/' },
    { label: 'Threads',  href: 'https://www.threads.com/@snowmason' }
  ];

  var BRAND = 'MUDLARK MEDIA';
  var TAGLINE = 'Volunteer. Zero-fund. Public domain.';

  // Normalise a path to its bare page name for current-page matching.
  // "/website/pages/articles/foo.html" → matches the Articles section.
  function currentPath() {
    var p = location.pathname;
    // GitHub Pages may serve extensionless URLs; add .html for comparison.
    if (!/\.[a-z0-9]+$/i.test(p)) p += '.html';
    return p;
  }

  function sectionOf(href) {
    // "/website/pages/articles.html" → "articles"
    var m = href.match(/\/pages\/([^\/.]+)/);
    return m ? m[1] : href;
  }

  function isCurrent(item) {
    var here = currentPath();
    var hereSection = sectionOf(here);
    var itemSection = sectionOf(item.href);
    // Exact page, or any page inside the section's subtree
    // (e.g. /pages/articles/foo.html highlights "Articles";
    //  /pages/media/foo.html highlights "Media").
    if (here === item.href) return true;
    return hereSection === itemSection ||
           here.indexOf('/pages/' + itemSection + '/') !== -1;
  }

  function el(tag, attrs, html) {
    var e = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) { e.setAttribute(k, attrs[k]); });
    if (html != null) e.innerHTML = html;
    return e;
  }

  function renderBg(mount) {
    mount.outerHTML =
      '<svg class="bg-pattern" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">' +
        '<defs>' +
          '<pattern id="bg-pattern-tile" width="44" height="44" patternUnits="userSpaceOnUse">' +
            '<rect x="20.5" y="20.5" width="3" height="3" fill="currentColor"></rect>' +
          '</pattern>' +
        '</defs>' +
        '<rect width="100%" height="100%" fill="url(#bg-pattern-tile)"></rect>' +
      '</svg>';
  }

  function renderHeader(mount) {
    var links = NAV.map(function (item) {
      var cur = isCurrent(item) ? ' aria-current="page"' : '';
      return '<a href="' + item.href + '"' + cur + '>' + item.label + '</a>';
    }).join('\n    ');

    mount.outerHTML =
      '<header>' +
        '<div class="masthead-row">' +
          '<a href="/" class="brand" aria-label="Mudlark Media">' +
            '<span class="brand-name">' + BRAND + '</span>' +
          '</a>' +
        '</div>' +
        '<nav class="nav" aria-label="Primary">\n    ' + links + '\n  </nav>' +
      '</header>';
  }

  function renderFooter(mount) {
    var links = SOCIAL.map(function (s) {
      return '<li><a href="' + s.href + '" rel="me noopener" target="_blank">' + s.label + '</a></li>';
    }).join('');
    mount.outerHTML =
      '<footer id="contact">' +
        '<div class="foot-inner">' +
          '<span class="foot-brand">Mudlark Media</span>' +
          (links ? '<ul class="foot-links" aria-label="Contact">' + links + '</ul>' : '') +
          '<span class="foot-tag">' + TAGLINE + '</span>' +
        '</div>' +
      '</footer>';
  }

  function boot() {
    var bg = document.querySelector('[data-site-chrome="bg"]');
    var header = document.querySelector('[data-site-chrome="header"]');
    var footer = document.querySelector('[data-site-chrome="footer"]');
    if (bg) renderBg(bg);
    if (header) renderHeader(header);
    if (footer) renderFooter(footer);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
