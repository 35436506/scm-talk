(function () {
  'use strict';
  var slides = Array.prototype.slice.call(document.querySelectorAll('#stage > section'));
  var stage = document.getElementById('stage');
  var isPresenter = /[?&]presenter\b/.test(location.search);
  var channel = ('BroadcastChannel' in window) ? new BroadcastChannel('scm-talk-deck') : null;
  var idx = 0, frag = 0;

  if (isPresenter) document.body.classList.add('presenter');

  function frags(k) { return slides[k] ? slides[k].querySelectorAll('.fragment') : []; }
  function notesOf(k) { var a = slides[k] && slides[k].querySelector('aside'); return a ? a.textContent.trim() : ''; }

  function fit() {
    var s = Math.min(window.innerWidth / 1920, window.innerHeight / 1080);
    stage.style.transform = 'scale(' + s + ')';
    var thumbs = document.querySelectorAll('.thumb');
    for (var t = 0; t < thumbs.length; t++) {
      var inner = thumbs[t].querySelector('.inner');
      if (inner) inner.style.transform = 'scale(' + (thumbs[t].clientWidth / 1920) + ')';
    }
  }

  function cloneInto(box, k, shown) {
    box.innerHTML = '';
    if (!slides[k]) return false;
    var c = slides[k].cloneNode(true);
    c.classList.add('active');
    var fr = c.querySelectorAll('.fragment');
    for (var n = 0; n < fr.length; n++) fr[n].classList.toggle('visible', n < shown);
    box.appendChild(c);
    return true;
  }

  function render() {
    for (var k = 0; k < slides.length; k++) slides[k].classList.toggle('active', k === idx);
    var fr = frags(idx);
    for (var n = 0; n < fr.length; n++) fr[n].classList.toggle('visible', n < frag);
    document.getElementById('progress').style.width = ((idx + 1) / slides.length * 100) + '%';
    document.getElementById('notes').textContent = (idx + 1) + '/' + slides.length + ' · ' + notesOf(idx);
    if (!isPresenter && history.replaceState) history.replaceState(null, '', '#' + (idx + 1));
    if (isPresenter) {
      cloneInto(document.querySelector('#p-cur .inner'), idx, frag);
      var hasNext = cloneInto(document.querySelector('#p-next .inner'), idx + 1, 0);
      document.getElementById('p-end').style.display = hasNext ? 'none' : 'flex';
      document.getElementById('p-count').textContent = 'Slide ' + (idx + 1) + '/' + slides.length;
      document.getElementById('p-notes').textContent = notesOf(idx) || '(Không có ghi chú)';
      fit();
    }
  }

  function go(k, f, silent) {
    idx = Math.max(0, Math.min(slides.length - 1, k));
    frag = Math.max(0, Math.min(frags(idx).length, f));
    render();
    if (!silent && channel) channel.postMessage({ idx: idx, frag: frag });
  }
  function next() {
    if (frag < frags(idx).length) go(idx, frag + 1);
    else if (idx < slides.length - 1) go(idx + 1, 0);
  }
  function prev() {
    if (frag > 0) go(idx, frag - 1);
    else if (idx > 0) go(idx - 1, frags(idx - 1).length);
  }

  if (channel) channel.onmessage = function (e) {
    if (e.data && e.data.ask) { channel.postMessage({ idx: idx, frag: frag }); return; }
    if (e.data && typeof e.data.idx === 'number') go(e.data.idx, e.data.frag, true);
  };

  function toggleFull() {
    if (!document.fullscreenElement) { if (document.documentElement.requestFullscreen) document.documentElement.requestFullscreen(); }
    else if (document.exitFullscreen) document.exitFullscreen();
  }
  function openPresenter() {
    var url = location.pathname + '?presenter#' + (idx + 1);
    window.open(url, 'scm-presenter', 'width=1280,height=820');
  }

  document.addEventListener('keydown', function (e) {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    switch (e.key) {
      case 'ArrowRight': case 'ArrowDown': case 'PageDown': case ' ': case 'Enter': e.preventDefault(); next(); break;
      case 'ArrowLeft': case 'ArrowUp': case 'PageUp': case 'Backspace': e.preventDefault(); prev(); break;
      case 'Home': go(0, 0); break;
      case 'End': go(slides.length - 1, 0); break;
      case 'f': case 'F': toggleFull(); break;
      case 'n': case 'N': if (!isPresenter) document.body.classList.toggle('show-notes'); break;
      case 'p': case 'P': if (!isPresenter) openPresenter(); break;
    }
  });

  if (!isPresenter) {
    document.getElementById('viewport').addEventListener('click', function (e) {
      if (e.clientX < window.innerWidth * 0.25) prev(); else next();
    });
    var x0 = null;
    document.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    document.addEventListener('touchend', function (e) {
      if (x0 === null) return;
      var dx = e.changedTouches[0].clientX - x0; x0 = null;
      if (Math.abs(dx) > 40) { if (dx < 0) next(); else prev(); }
    }, { passive: true });
    document.body.classList.add('show-hint');
    setTimeout(function () { document.body.classList.remove('show-hint'); }, 4000);
  } else {
    var t0 = Date.now();
    function tick() {
      var s = Math.floor((Date.now() - t0) / 1000);
      document.getElementById('p-timer').textContent = Math.floor(s / 60) + ':' + ('0' + (s % 60)).slice(-2);
      var d = new Date();
      document.getElementById('p-time').textContent = ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2);
    }
    setInterval(tick, 1000); tick();
    document.getElementById('p-reset').onclick = function () { t0 = Date.now(); tick(); };
    document.getElementById('p-prev').onclick = prev;
    document.getElementById('p-nextbtn').onclick = next;
    document.getElementById('p-cur').onclick = next;
  }

  window.addEventListener('resize', fit);
  var start = parseInt((location.hash || '').replace('#', ''), 10);
  go(isNaN(start) ? 0 : start - 1, 0, true);
  fit();
  if (isPresenter && channel) channel.postMessage({ ask: true });
})();
