// Project open / close transitions, shared by the homepage and every case-study page.
// Click a project → its cover lifts out of the card and expands to fill the screen with the title,
// then on the case-study page that same cover shrinks into the board while the page assembles around it.
(function () {
  if (window.__dkaTx) return; window.__dkaTx = true;
  var KEY = 'dka-open', EASE = 'cubic-bezier(.7,0,.2,1)', OUT = 'cubic-bezier(.22,1,.36,1)';
  var reduced = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var GREEN = '#b5e35a';

  function css(el, s) { el.style.cssText = s; return el; }
  function mk(tag, s, html) { var e = document.createElement(tag); if (s) css(e, s); if (html != null) e.innerHTML = html; return e; }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function slugOf(href) { var m = /project-([\w-]+)\.dc\.html/.exec(href || ''); return m && m[1]; }
  function info(slug) {
    var L = window.PROJECTS || [], i = -1;
    for (var k = 0; k < L.length; k++) if (L[k].slug === slug) { i = k; break; }
    var p = L[i] || {};
    return { slug: slug, num: pad(i + 1), total: pad(L.length || 9), title: p.title || '', kind: p.kind || 'Case study', cover: p.cover || '' };
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  // The full-screen "title card": cover image + number, title, kind and a loading line.
  function buildStage(d) {
    var wrap = mk('div', 'position:fixed;inset:0;z-index:2147483000;pointer-events:all;font-family:Geist,"Inter",system-ui,sans-serif;-webkit-font-smoothing:antialiased;');
    wrap.setAttribute('data-dka-tx', '');
    var back = mk('div', 'position:absolute;inset:0;background:#000;opacity:0;');
    var img = mk('div', 'position:absolute;left:0;top:0;width:100vw;height:100vh;overflow:hidden;border-radius:0;background:#111;will-change:transform,clip-path;');
    if (d.cover) img.appendChild(mk('img', 'width:100%;height:100%;object-fit:cover;display:block;')).src = d.cover;
    var shade = mk('div', 'position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,.35) 0%,rgba(0,0,0,.45) 40%,rgba(0,0,0,.9) 100%);');
    img.appendChild(shade);
    var txt = mk('div', 'position:absolute;left:clamp(20px,5vw,72px);right:clamp(20px,5vw,72px);bottom:clamp(28px,7vh,72px);display:flex;align-items:flex-end;justify-content:space-between;gap:24px;color:#fff;');
    var left = mk('div', 'display:flex;flex-direction:column;gap:14px;min-width:0;');
    var line = function (h, s) { var m = mk('div', 'overflow:hidden;padding-bottom:.08em;'); var i = mk('div', s, h); m.appendChild(i); left.appendChild(m); return i; };
    var l1 = line('Project ' + d.num + ' <span style="opacity:.45">/ ' + d.total + '</span>', 'font-family:"Geist Mono",ui-monospace,monospace;font-size:12px;letter-spacing:.18em;text-transform:uppercase;color:' + GREEN + ';');
    var l2 = line(esc(d.title), 'font-weight:500;font-size:clamp(38px,6.4vw,96px);line-height:.95;letter-spacing:-.045em;text-wrap:balance;');
    var l3 = line('<span style="display:inline-flex;padding:5px 12px;border-radius:999px;border:1px solid rgba(255,255,255,.35);">' + esc(d.kind) + '</span>', 'font-family:"Geist Mono",ui-monospace,monospace;font-size:11px;letter-spacing:.16em;text-transform:uppercase;color:rgba(255,255,255,.85);');
    var right = mk('div', 'flex:none;display:flex;flex-direction:column;align-items:flex-end;gap:10px;font-family:"Geist Mono",ui-monospace,monospace;font-size:11px;letter-spacing:.16em;text-transform:uppercase;color:rgba(255,255,255,.7);');
    var label = mk('span', '', 'Opening case study');
    var bar = mk('div', 'width:160px;height:2px;background:rgba(255,255,255,.2);border-radius:2px;overflow:hidden;');
    var fill = mk('div', 'height:100%;width:100%;background:' + GREEN + ';transform-origin:left;transform:scaleX(0);');
    bar.appendChild(fill); right.appendChild(label); right.appendChild(bar);
    txt.appendChild(left); txt.appendChild(right);
    wrap.appendChild(back); wrap.appendChild(img); wrap.appendChild(txt);
    return { wrap: wrap, back: back, img: img, shade: shade, lines: [l1, l2, l3], right: right, fill: fill, label: label };
  }

  // geometry keyframe: the image box moves/resizes (object-fit keeps the photo undistorted)
  function box(r, rad) { return { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px', borderRadius: rad + 'px' }; }
  function full() { return { left: '0px', top: '0px', width: innerWidth + 'px', height: innerHeight + 'px', borderRadius: '0px' }; }

  // ---------- leaving: the current page softly fades away, then the next page opens ----------
  function leave(href, saveOpen) {
    try { if (saveOpen) sessionStorage.setItem(KEY, JSON.stringify({ d: { slug: slugOf(href) }, t: Date.now() })); else sessionStorage.removeItem(KEY); } catch (e) {}
    if (reduced) { location.href = href; return; }
    var pre = mk('link'); pre.rel = 'prefetch'; pre.href = href; document.head.appendChild(pre);
    var veil = mk('div', 'position:fixed;inset:0;z-index:2147483000;background:#000;opacity:0;pointer-events:all;');
    veil.setAttribute('data-dka-tx', '');
    document.documentElement.appendChild(veil);
    var root = document.querySelector('[data-root]');
    if (root) root.animate([{ transform: 'none' }, { transform: 'translateY(-14px)' }], { duration: 480, easing: EASE, fill: 'forwards' });
    veil.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 480, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'forwards' }).onfinish = function () { location.href = href; };
  }
  function open(a, href) { leave(href, true); }
  function home(href) { leave(href, false); }

  document.addEventListener('click', function (e) {
    if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a || a.target === '_blank') return;
    var href = a.getAttribute('href') || '';
    if (href.charAt(0) === '#') return;
    var u; try { u = new URL(href, location.href); } catch (er) { return; }
    if (u.origin !== location.origin || (u.pathname === location.pathname && u.hash)) return;
    var slug = slugOf(u.pathname);
    if (slug) { if (u.pathname === location.pathname) return; e.preventDefault(); e.stopImmediatePropagation(); open(a, u.href); return; }
    if (/(Portfolio%20v4|Portfolio v4|index)\.?(dc\.)?html$|\/$/.test(decodeURI(u.pathname)) && slugOf(location.pathname)) { e.preventDefault(); e.stopImmediatePropagation(); home(u.href); }
  });

  // back/forward cache: never come back to a page still covered by a transition
  addEventListener('pageshow', function (ev) {
    if (!ev.persisted) return;
    [].forEach.call(document.querySelectorAll('[data-dka-tx]'), function (n) { n.remove(); });
    var root = document.querySelector('[data-root]'); if (root) root.getAnimations().forEach(function (an) { an.cancel(); });
    [].forEach.call(document.querySelectorAll('[data-pw-card] img'), function (i) { i.style.visibility = ''; });
    // coming back to the homepage: always land on the hero, not where the path was left
    if (!slugOf(location.pathname)) { var sc = document.getElementById('about'); if (sc) sc.scrollTop = 0; }
  });

  // ---------- arriving on a case study: the page fades in softly ----------
  var here = slugOf(location.pathname), saved = null;
  try { saved = JSON.parse(sessionStorage.getItem(KEY) || 'null'); sessionStorage.removeItem(KEY); } catch (e) {}
  if (!here || !saved || !saved.d || saved.d.slug !== here || Date.now() - saved.t > 8000 || reduced) return;

  // a black veil holds the page until it has painted, then lifts while the content settles in
  var veil = mk('div', 'position:fixed;inset:0;z-index:2147483000;background:#000;pointer-events:none;');
  veil.setAttribute('data-dka-tx', '');
  document.documentElement.appendChild(veil);
  var t0 = Date.now();

  function ready(cb) {
    var tries = 0;
    (function poll() {
      var stack = document.querySelector('[data-gk-stack]'), first = stack && stack.querySelector('img');
      if (first && (first.complete || Date.now() - t0 > 1400)) return cb(stack);
      if (first && !first.__w) { first.__w = 1; first.addEventListener('load', poll); }
      if (++tries > 100) return cb(stack);
      setTimeout(poll, 50);
    })();
  }

  ready(function (stack) {
    requestAnimationFrame(function () {
      var root = document.querySelector('[data-root]'), SOFT = 'cubic-bezier(.16,1,.3,1)';
      veil.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 700, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'forwards' }).onfinish = function () { veil.remove(); };
      if (!root) return;
      var head = root.querySelector('header'), aside = root.querySelector('[data-gk-aside]');
      if (head) head.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 900, delay: 100, easing: SOFT, fill: 'backwards' });
      if (aside) [].forEach.call(aside.children, function (c, i) {
        c.animate([{ transform: 'translateY(18px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 1000, delay: 150 + i * 80, easing: SOFT, fill: 'backwards' });
      });
      if (stack) stack.animate([{ transform: 'translateY(40px) scale(.985)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 1200, delay: 220, easing: SOFT, fill: 'backwards' });
    });
  });
})();
