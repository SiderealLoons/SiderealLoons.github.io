/*
  Sidereal Loons screenshot gallery. Turns each .sl-gallery (a list of
  <figure class="sl-slide" data-platform="mac|ipad|iphone">) into a slideshow
  with platform buttons, previous/next, arrow keys and a full-size view.
  Without this script the figures are simply shown one after another.

  On a page that exists in English and Spanish (it has .sl-lang-switch), it also
  offers the other language in a small bar when the browser prefers it, and
  remembers the visitor's choice. The choice, and that the bar was closed, are
  kept in the browser's localStorage only (the privacy policy says so). No
  cookies, no requests. It never moves anyone to another page by itself.
*/
(function () {
  'use strict';
  document.documentElement.classList.add('sl-js');
  // The few words the script adds itself, in the page's language.
  var spanish = document.documentElement.lang === 'es';
  var words = spanish
    ? { dialog: 'Captura a tamaño completo', close: 'Cerrar la imagen a tamaño completo', of: ' de ' }
    : { dialog: 'Full-size screenshot', close: 'Close full-size image', of: ' of ' };

  function setupLightbox() {
    var box = document.createElement('div');
    box.className = 'sl-lightbox';
    box.hidden = true;
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-modal', 'true');
    box.setAttribute('aria-label', words.dialog);
    box.innerHTML = '<button type="button" class="sl-lightbox-close">&times;</button><img alt="">';
    box.querySelector('button').setAttribute('aria-label', words.close);
    document.body.appendChild(box);
    var img = box.querySelector('img');
    var closeButton = box.querySelector('button');
    var lastFocused = null;

    function close() {
      box.hidden = true;
      img.removeAttribute('src');
      if (lastFocused) { lastFocused.focus(); }
    }
    closeButton.addEventListener('click', close);
    box.addEventListener('click', function (e) { if (e.target === box) { close(); } });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !box.hidden) { close(); }
    });
    return function open(trigger, src, alt) {
      lastFocused = trigger;
      img.src = src;
      img.alt = alt;
      box.hidden = false;
      closeButton.focus();
    };
  }

  function setupGallery(root, openLightbox) {
    var slides = Array.prototype.slice.call(root.querySelectorAll('.sl-slide'));
    var status = root.querySelector('.sl-gallery-status');
    var buttons = Array.prototype.slice.call(root.querySelectorAll('.sl-gallery-filter button'));
    var visible = slides;
    var index = 0;

    function show(i) {
      slides.forEach(function (s) { s.classList.remove('active'); });
      if (!visible.length) { return; }
      index = (i + visible.length) % visible.length;
      visible[index].classList.add('active');
      if (status) { status.textContent = (index + 1) + words.of + visible.length; }
    }

    function filter(platform) {
      visible = slides.filter(function (s) {
        return platform === 'all' || s.getAttribute('data-platform') === platform;
      });
      buttons.forEach(function (b) {
        b.setAttribute('aria-pressed', b.getAttribute('data-platform') === platform ? 'true' : 'false');
      });
      show(0);
    }

    buttons.forEach(function (b) {
      b.addEventListener('click', function () { filter(b.getAttribute('data-platform')); });
    });
    var prev = root.querySelector('.sl-nav-prev');
    var next = root.querySelector('.sl-nav-next');
    if (prev) { prev.addEventListener('click', function () { show(index - 1); }); }
    if (next) { next.addEventListener('click', function () { show(index + 1); }); }
    root.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') { show(index - 1); }
      if (e.key === 'ArrowRight') { show(index + 1); }
    });
    root.querySelectorAll('.sl-zoom').forEach(function (z) {
      z.addEventListener('click', function () {
        var im = z.querySelector('img');
        openLightbox(z, z.getAttribute('data-full') || im.src, im.alt);
      });
    });
    filter(buttons.length ? buttons[0].getAttribute('data-platform') : 'all');
  }

  // Language: 'sl-language' holds 'en' or 'es' once the visitor picks one; 'sl-language-bar' is 'closed' once the
  // bar is closed. Storage can be turned off in the browser, so every use is guarded.
  var store = {
    get: function (key) { try { return window.localStorage.getItem(key); } catch (e) { return null; } },
    set: function (key, value) { try { window.localStorage.setItem(key, value); } catch (e) { /* not kept */ } }
  };

  // The first of the browser's languages that the site has, or English.
  function preferredLanguage() {
    var list = navigator.languages || [navigator.language || ''];
    for (var i = 0; i < list.length; i++) {
      var code = String(list[i]).toLowerCase().split('-')[0];
      if (code === 'en' || code === 'es') { return code; }
    }
    return 'en';
  }

  // Menu items of bilingual pages carry both addresses: follow the saved choice.
  function followSavedChoice() {
    var chosen = store.get('sl-language');
    if (chosen !== 'en' && chosen !== 'es') { return; }
    document.querySelectorAll('a[data-href-' + chosen + ']').forEach(function (a) {
      a.setAttribute('href', a.getAttribute('data-href-' + chosen));
    });
  }

  function setupLanguage() {
    var switcher = document.querySelector('.sl-lang-switch');
    if (!switcher) { return; }
    switcher.querySelectorAll('a[data-lang]').forEach(function (a) {
      a.addEventListener('click', function () { store.set('sl-language', a.getAttribute('data-lang')); });
    });
    var pageLanguage = document.documentElement.lang === 'es' ? 'es' : 'en';
    var other = pageLanguage === 'es' ? 'en' : 'es';
    if (store.get('sl-language') || store.get('sl-language-bar') === 'closed') { return; }
    if (preferredLanguage() !== other) { return; }
    var target = switcher.querySelector('a[data-lang="' + other + '"]');
    if (!target) { return; }
    // The bar speaks the language it offers.
    var text = other === 'es'
      ? { say: 'Esta página también está en español.', link: 'Leer en español', close: 'Cerrar', region: 'Idioma' }
      : { say: 'This page is also in English.', link: 'Read in English', close: 'Close', region: 'Language' };
    var bar = document.createElement('div');
    bar.className = 'sl-lang-bar';
    bar.lang = other;
    bar.setAttribute('role', 'region');
    bar.setAttribute('aria-label', text.region);
    var p = document.createElement('p');
    p.appendChild(document.createTextNode(text.say + ' '));
    var link = document.createElement('a');
    link.href = target.getAttribute('href');
    link.hreflang = other;
    link.textContent = text.link;
    link.addEventListener('click', function () { store.set('sl-language', other); });
    p.appendChild(link);
    var close = document.createElement('button');
    close.type = 'button';
    close.className = 'sl-lang-bar-close';
    close.setAttribute('aria-label', text.close);
    close.innerHTML = '&times;';
    close.addEventListener('click', function () {
      store.set('sl-language-bar', 'closed');
      bar.remove();
      switcher.querySelector('a').focus();
    });
    bar.appendChild(p);
    bar.appendChild(close);
    switcher.parentNode.insertBefore(bar, switcher);
  }

  // The Menu button of narrow screens: shows and hides the links.
  function setupMenuButton() {
    var menu = document.getElementById('menu');
    var button = menu && menu.querySelector('.sl-menu-toggle');
    if (!button) { return; }
    function set(open) {
      menu.classList.toggle('sl-menu-open', open);
      button.setAttribute('aria-expanded', open ? 'true' : 'false');
    }
    button.addEventListener('click', function () { set(!menu.classList.contains('sl-menu-open')); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && menu.classList.contains('sl-menu-open')) { set(false); button.focus(); }
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    setupMenuButton();
    followSavedChoice();
    setupLanguage();
    var galleries = document.querySelectorAll('.sl-gallery');
    if (!galleries.length) { return; }
    var openLightbox = setupLightbox();
    galleries.forEach(function (g) { setupGallery(g, openLightbox); });
  });
})();
