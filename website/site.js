/* ============================================================
   MUDLARK MEDIA — shared site chrome
   Renders masthead, primary nav, background pattern, and the
   simple footer into any page that provides the matching mount
   points. No build step: every page links this file and drops
   <div data-site-chrome="..."> where the chrome should appear.

     data-site-chrome="bg"      → fixed background pattern
     data-site-chrome="header"  → masthead + primary nav
     data-site-chrome="footer"  → footer: wordmark with social icons beneath, tagline
   ============================================================ */
(function () {
  'use strict';

  // Single source of truth for the primary navigation.
  var NAV = [
    { label: 'Articles', href: '/website/pages/articles.html' },
    { label: 'Papers',   href: '/website/pages/papers.html' },
    { label: 'Media',    href: '/website/pages/media.html' },
    { label: 'Ethos',    href: '/website/pages/ethos.html' }
  ];

  // How to reach the network: icons under the footer wordmark on every page.
  // Icon paths are from Simple Icons (CC0), drawn on a 24×24 grid.
  var SOCIAL = [
    { label: 'Substack', href: 'https://leomaestri.substack.com/',
      icon: 'M22.539 8.242H1.46V5.406h21.08v2.836zM1.46 10.812V24L12 18.11 22.54 24V10.812H1.46zM22.54 0H1.46v2.836h21.08V0z' },
    { label: 'Threads',  href: 'https://www.threads.com/@snowmason',
      icon: 'M12.186 24h-.007c-3.581-.024-6.334-1.205-8.184-3.509C2.35 18.44 1.5 15.586 1.472 12.01v-.017c.03-3.579.879-6.43 2.525-8.482C5.845 1.205 8.6.024 12.18 0h.014c2.746.02 5.043.725 6.826 2.098 1.677 1.29 2.858 3.13 3.509 5.467l-2.04.569c-1.104-3.96-3.898-5.984-8.304-6.015-2.91.022-5.11.936-6.54 2.717C4.307 6.504 3.616 8.914 3.589 12c.027 3.086.718 5.496 2.057 7.164 1.43 1.783 3.631 2.698 6.54 2.717 2.623-.02 4.358-.631 5.8-2.045 1.647-1.613 1.618-3.593 1.09-4.798-.31-.71-.873-1.3-1.634-1.75-.192 1.352-.622 2.446-1.284 3.272-.886 1.102-2.14 1.704-3.73 1.79-1.202.065-2.361-.218-3.259-.801-1.063-.689-1.685-1.74-1.752-2.964-.065-1.19.408-2.285 1.33-3.082.88-.76 2.119-1.207 3.583-1.291a13.853 13.853 0 0 1 3.02.142c-.126-.742-.375-1.332-.75-1.757-.513-.586-1.308-.883-2.359-.89h-.029c-.844 0-1.992.232-2.721 1.32L7.734 7.847c.98-1.454 2.568-2.256 4.478-2.256h.044c3.194.02 5.097 1.975 5.287 5.388.108.046.216.094.321.142 1.49.7 2.58 1.761 3.154 3.07.797 1.82.871 4.79-1.548 7.158-1.85 1.81-4.094 2.628-7.277 2.65Zm1.003-11.69c-.242 0-.487.007-.739.021-1.836.103-2.98.946-2.916 2.143.067 1.256 1.452 1.839 2.784 1.767 1.224-.065 2.818-.543 3.086-3.71a10.5 10.5 0 0 0-2.215-.221z' }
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
      return '<li><a href="' + s.href + '" rel="me noopener" target="_blank" aria-label="' + s.label + '" title="' + s.label + '">' +
        '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="' + s.icon + '"/></svg></a></li>';
    }).join('');
    mount.outerHTML =
      '<footer id="contact">' +
        '<div class="foot-inner">' +
          '<div class="foot-id">' +
            '<span class="foot-brand">Mudlark Media</span>' +
            (links ? '<ul class="foot-links" aria-label="Contact">' + links + '</ul>' : '') +
          '</div>' +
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
