/*
  Sidereal Loons screenshot gallery. Turns each .sl-gallery (a list of
  <figure class="sl-slide" data-platform="mac|ipad|iphone">) into a slideshow
  with platform buttons, previous/next, arrow keys and a full-size view.
  Without this script the figures are simply shown one after another.
  No cookies, no storage, no requests: it only shows and hides figures.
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

  document.addEventListener('DOMContentLoaded', function () {
    var galleries = document.querySelectorAll('.sl-gallery');
    if (!galleries.length) { return; }
    var openLightbox = setupLightbox();
    galleries.forEach(function (g) { setupGallery(g, openLightbox); });
  });
})();
