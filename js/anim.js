/* Md Wealth Resource: motion layer
 * - Lenis smooth scroll, driven by the GSAP ticker and synced to ScrollTrigger
 * - Headings (h1, h2) reveal word by word with GSAP + ScrollTrigger
 * - Cards fade up with Motion (staggered) and lift softly on hover
 * Everything is skipped when the visitor prefers reduced motion
 * (the <head> script then never adds the "anim" class, so nothing is hidden).
 */
(function () {
  var root = document.documentElement;
  if (!root.classList.contains('anim')) return;

  var unhide = function () { root.classList.remove('anim'); };
  if (!window.gsap || !window.ScrollTrigger || !window.Lenis || !window.Motion) { unhide(); return; }

  try {
    var gsap = window.gsap, ScrollTrigger = window.ScrollTrigger, M = window.Motion;
    gsap.registerPlugin(ScrollTrigger);

    var EASE = [0.22, 1, 0.36, 1];          // soft ease-out for Motion

    /* ---------- 1. Lenis + ScrollTrigger ---------- */
    var lenis = new window.Lenis({ lerp: 0.1, smoothWheel: true }); // touch keeps native scrolling
    window.mdwLenis = lenis;
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
    gsap.ticker.lagSmoothing(0);

    // Target is measured from the real scroll position, minus the CSS scroll-padding-top (sticky header)
    window.mdwScrollTo = function (el) {
      var pad = parseFloat(getComputedStyle(root).scrollPaddingTop) || 0;
      lenis.scrollTo(Math.round(el.getBoundingClientRect().top + window.scrollY - pad), { duration: 1.1 });
    };

    // In-page links (#kereta, #tempah ...) glide with Lenis instead of jumping
    document.addEventListener('click', function (e) {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return;
      var a = e.target.closest('a[href^="#"]');
      if (!a) return;
      var id = a.getAttribute('href').slice(1);
      var target = id ? document.getElementById(id) : null;
      if (!id) { e.preventDefault(); lenis.scrollTo(0); return; }
      if (!target) return;
      e.preventDefault();
      if (history.pushState) history.pushState(null, '', '#' + id);
      window.mdwScrollTo(target);
    });

    /* ---------- 2. Headings, word by word ---------- */
    function splitWords(el) {
      var walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), nodes = [], n;
      while ((n = walker.nextNode())) nodes.push(n);
      nodes.forEach(function (node) {
        var parts = node.textContent.split(/(\s+)/), frag = document.createDocumentFragment();
        parts.forEach(function (p) {
          if (!p) return;
          if (/^\s+$/.test(p)) { frag.appendChild(document.createTextNode(p)); return; }
          var w = document.createElement('span'); w.className = 'w'; w.textContent = p;
          frag.appendChild(w);
        });
        node.parentNode.replaceChild(frag, node);
      });
      return el.querySelectorAll('.w');
    }

    // Words inside gradient text (hero "Tempahan pantas.") each get the parent's
    // gradient, positioned so the colours stay exactly where they were.
    function keepGradient(words) {
      words.forEach(function (w) {
        var p = w.parentElement, cs = getComputedStyle(p);
        if (cs.webkitBackgroundClip !== 'text' && cs.backgroundClip !== 'text') return;
        var pr = p.getBoundingClientRect(), wr = w.getBoundingClientRect();
        w.style.backgroundImage = cs.backgroundImage;
        w.style.backgroundSize = pr.width + 'px ' + pr.height + 'px';
        w.style.backgroundPosition = (pr.left - wr.left) + 'px ' + (pr.top - wr.top) + 'px';
        w.style.webkitBackgroundClip = 'text'; w.style.backgroundClip = 'text';
        w.style.color = 'transparent';
      });
    }

    document.querySelectorAll('main h1, main h2').forEach(function (h) {
      var original = h.innerHTML;
      h.setAttribute('aria-label', h.textContent.replace(/\s+/g, ' ').trim());
      var words = splitWords(h);
      words.forEach(function (w) { w.setAttribute('aria-hidden', 'true'); });
      gsap.set(words, { opacity: 0, y: 18 });
      h.classList.add('split');
      gsap.to(words, {
        opacity: 1, y: 0, duration: 0.6, ease: 'power3.out', stagger: 0.06,
        scrollTrigger: { trigger: h, start: 'top 88%', once: true },
        onStart: function () { keepGradient(words); },
        onComplete: function () { h.innerHTML = original; h.removeAttribute('aria-label'); } // back to plain markup
      });
    });

    /* ---------- 3. Cards: entrance + hover (Motion) ---------- */
    var queue = [], queued = false;
    function flush() {
      queued = false;
      var batch = queue.splice(0).sort(function (a, b) {
        var ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect();
        return (ra.top - rb.top) || (ra.left - rb.left);
      });
      batch.forEach(function (el, i) {
        M.animate(el, { opacity: [0, 1], y: [24, 0] }, { duration: 0.6, delay: Math.min(i, 5) * 0.08, ease: EASE })
          .then(function () { el.classList.add('m-in'); el.style.opacity = ''; });
      });
    }
    document.querySelectorAll('.m-card').forEach(function (el) {
      M.inView(el, function () {
        queue.push(el);
        if (!queued) { queued = true; requestAnimationFrame(flush); }
      }, { amount: 0.15, margin: '0px 0px -40px 0px' }); // returns nothing, so it plays once
    });

    // Hover: lift a little, shadow grows wider and softer
    var SOFT = 'rgba(6, 38, 84, 0.05) 0px 2px 6px 0px, rgba(6, 38, 84, 0.22) 0px 26px 50px -22px';
    var NONE = 'rgba(6, 38, 84, 0) 0px 0px 0px 0px';
    function twoLayers(v) {
      var l = (!v || v === 'none') ? [] : v.split(/,(?![^(]*\))/).map(function (s) { return s.trim(); });
      while (l.length < 2) l.push(NONE);
      return l.slice(0, 2).join(', ');
    }
    var finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
    function bindHover(el) {
      if (!finePointer || el.dataset.mh) return;
      el.dataset.mh = '1';
      el.classList.add('m-hover');
      var rest = twoLayers(getComputedStyle(el).boxShadow);
      el.style.boxShadow = rest;
      M.hover(el, function () {
        M.animate(el, { y: -6, boxShadow: SOFT }, { duration: 0.4, ease: EASE });
        return function () { M.animate(el, { y: 0, boxShadow: rest }, { duration: 0.45, ease: EASE }); };
      });
    }
    document.querySelectorAll('.m-hover').forEach(bindHover);

    // Cards redrawn by search / category filter keep their CSS pop-in and get the same hover
    var grid = document.getElementById('cars');
    if (grid) new MutationObserver(function () { grid.querySelectorAll('.car').forEach(bindHover); })
      .observe(grid, { childList: true });

    // Layout can settle after fonts and lazy images load
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { ScrollTrigger.refresh(); });
    window.addEventListener('load', function () { ScrollTrigger.refresh(); });
  } catch (err) {
    unhide();
    document.querySelectorAll('main .w').forEach(function (w) { w.style.opacity = 1; w.style.transform = 'none'; });
    if (window.console) console.warn('Motion layer disabled:', err);
  }
})();
