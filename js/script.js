/* ============================================================
   SBS SCRAP WALA — script.js
   Slider (swipe / arrow / dots / auto-slide), map aur
   "Abhi Open Hai" wala live text — sab code isi file me hai.
   Design badalna ho to assets/css/style.css kholein,
   photo badalni ho to assets/img/ folder me photo replace karein.
   ============================================================ */

document.getElementById('yr').textContent = new Date().getFullYear();

/* ---------- Location map ----------
   Interactive map page ke andar hi load hota hai. Agar kisi device /
   browser me woh na chale, to khaali safed box ki jagah map ki photo
   (assets/img/sbs-scrap-wala-map-vastrapur-ahmedabad.png) dikh jati hai —
   uspar tap karne se
   Google Maps khul jata hai. */
(function(){
  var el = document.getElementById('shopMap');
  var fallback = document.getElementById('mapFallback');
  if (!el || !fallback) return;
  /* Map ki photo pehle paint se hi dikhti hai; interactive map taiyaar
     hone par hi uski jagah leta hai — blank box kabhi nahi dikhta. */
  var shown = true;
  function showFallback(){
    shown = true;
    el.hidden = true;
    fallback.hidden = false;
  }
  function hideFallback(){
    shown = false;
    el.hidden = false;
    fallback.hidden = true;
  }
  if (!window.MapHelpers || typeof MapHelpers.mountMap !== 'function') {
    showFallback();
    return;
  }
  var places = [{
    label: 'SBS Scrap Wala',
    venue: 'SBS Scrap Wala',
    address: 'Nehru Park, Vastrapur',
    locality: 'Ahmedabad',
    region: 'Gujarat',
    lat: 23.0364897,
    lng: 72.5246165
  }];
  var dark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  try {
    MapHelpers.mountMap(el, { places: places, baseStyle: dark ? 'dark' : 'light' }, showFallback);
  } catch (err) {
    showFallback();
    return;
  }
  /* Safety check: kuch seconds me map ka canvas na bane to photo dikhao,
     aur canvas baad me aa jaye to photo hata do. Blank box kabhi nahi. */
  var waited = 0, canvasSeen = 0;
  var check = setInterval(function(){
    waited += 500;
    var canvas = el.querySelector('canvas');
    if (canvas && canvas.width > 0 && !el.hidden) {
      canvasSeen += 500;
      /* Canvas banne ke baad tiles paint hone ka thoda time do,
         phir photo hatao. Fatal error aaye to onUnavailable
         photo wapas dikha dega. */
      if (canvasSeen >= 1500) {
        if (shown) hideFallback();
        clearInterval(check);
      }
    } else if (waited >= 20000) {
      clearInterval(check);
    }
  }, 500);
})();
// Shop is open 24 hours, so status is always open — show today's day name for a live feel.
(function(){
  var days = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
  var el = document.getElementById('openStatus');
  if (el) el.textContent = 'Abhi Open Hai — Aaj ' + days[new Date().getDay()] + ', 24 Ghante Khula';
})();

/* ---------- Hero photo slider ----------
   Right-to-left slide: swipe / drag karein, arrow ya dot dabayein,
   ya photo apne aap har 4 second me aage badhegi (haath lagate hi ruk jayegi). */
(function(){
  var root = document.getElementById('heroSlider');
  if (!root) return;
  root.classList.add('js-ready');
  var viewport = document.getElementById('sliderViewport');
  var track = document.getElementById('sliderTrack');
  var slides = track.children;
  var total = slides.length;
  var titleEl = document.getElementById('slideTitle');
  var subEl = document.getElementById('slideSub');
  var countEl = document.getElementById('slideCount');
  var dotsWrap = document.getElementById('slideDots');
  var index = 0, timer = null, resumeTimer = null;
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var dots = [];

  for (var i = 0; i < total; i++) {
    (function(n){
      var d = document.createElement('button');
      d.type = 'button';
      d.setAttribute('aria-label', 'Photo ' + (n + 1) + ' dikhayein');
      d.addEventListener('click', function(){ goTo(n); pauseThenResume(); });
      dotsWrap.appendChild(d);
      dots.push(d);
    })(i);
  }

  function render(){
    track.style.transform = 'translateX(' + (-index * 100) + '%)';
    titleEl.textContent = slides[index].getAttribute('data-title');
    subEl.textContent = slides[index].getAttribute('data-sub');
    countEl.textContent = (index + 1) + ' / ' + total;
    for (var i = 0; i < total; i++) {
      dots[i].className = i === index ? 'active' : '';
      dots[i].setAttribute('aria-current', i === index ? 'true' : 'false');
      slides[i].setAttribute('aria-hidden', i === index ? 'false' : 'true');
    }
  }
  function goTo(n){ index = ((n % total) + total) % total; render(); }
  function next(){ goTo(index + 1); }
  function prev(){ goTo(index - 1); }

  function startAuto(){
    stopAuto();
    if (reduceMotion || document.hidden) return;
    timer = setInterval(next, 4000);
  }
  function stopAuto(){ if (timer) { clearInterval(timer); timer = null; } }
  function pauseThenResume(){
    stopAuto();
    clearTimeout(resumeTimer);
    resumeTimer = setTimeout(startAuto, 8000);
  }

  document.getElementById('slideNext').addEventListener('click', function(){ next(); pauseThenResume(); });
  document.getElementById('slidePrev').addEventListener('click', function(){ prev(); pauseThenResume(); });
  root.addEventListener('mouseenter', stopAuto);
  root.addEventListener('mouseleave', startAuto);
  root.addEventListener('focusin', stopAuto);
  root.addEventListener('focusout', startAuto);
  document.addEventListener('visibilitychange', function(){
    if (document.hidden) stopAuto(); else startAuto();
  });
  root.addEventListener('keydown', function(e){
    if (e.key === 'ArrowRight') { next(); pauseThenResume(); }
    else if (e.key === 'ArrowLeft') { prev(); pauseThenResume(); }
  });

  /* Swipe / drag — ungli ya mouse ko right se left ghumayein */
  var startX = null, startY = null, deltaX = 0, dragging = false;
  viewport.addEventListener('pointerdown', function(e){
    startX = e.clientX; startY = e.clientY; deltaX = 0; dragging = true;
    track.classList.add('dragging');
    stopAuto(); clearTimeout(resumeTimer);
    try { viewport.setPointerCapture(e.pointerId); } catch (err) {}
  });
  viewport.addEventListener('pointermove', function(e){
    if (!dragging || startX === null) return;
    deltaX = e.clientX - startX;
    var deltaY = e.clientY - startY;
    if (Math.abs(deltaY) > Math.abs(deltaX) && Math.abs(deltaX) < 8) return;
    track.style.transform = 'translateX(calc(' + (-index * 100) + '% + ' + deltaX + 'px))';
  });
  function endDrag(){
    if (!dragging) return;
    dragging = false; startX = null;
    track.classList.remove('dragging');
    var threshold = Math.min(60, viewport.clientWidth * 0.18);
    if (deltaX <= -threshold) next();
    else if (deltaX >= threshold) prev();
    else render();
    deltaX = 0;
    pauseThenResume();
  }
  viewport.addEventListener('pointerup', endDrag);
  viewport.addEventListener('pointercancel', endDrag);

  render();
  startAuto();
})();
