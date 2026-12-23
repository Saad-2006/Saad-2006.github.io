// Design ⇄ Code mode switch (remembers your choice). Pen tool = design, </> = code.
const sw = document.getElementById('modeSwitch');
if (sw) {
  const set = (code) => {
    document.body.classList.toggle('code', code);
    sw.setAttribute('aria-pressed', code);
    sw.setAttribute('aria-label', code ? 'Switch to design view' : 'Switch to code view');
    localStorage.setItem('mode', code ? 'code' : 'design');
  };
  set(localStorage.getItem('mode') === 'code');
  sw.addEventListener('click', () => set(!document.body.classList.contains('code')));
  document.addEventListener('keydown', (e) => { if (e.key === '/' && !e.target.closest('input,textarea')) { e.preventDefault(); sw.click(); } });
}

// Lahore clock with rolling digits (HH:MM:SS)
const clockEl = document.getElementById('clock');
if (clockEl) {
  const slots = [];
  const build = (str) => {
    clockEl.innerHTML = '';
    [...str].forEach((ch) => {
      if (ch === ':') { const c = document.createElement('span'); c.className = 'colon'; c.textContent = ':'; clockEl.append(c); return; }
      const d = document.createElement('span'); d.className = 'digit';
      const col = document.createElement('span'); col.className = 'col';
      col.innerHTML = '0123456789'.split('').map((n) => `<span>${n}</span>`).join('');
      d.append(col); clockEl.append(d); slots.push(col);
    });
  };
  const now = () => new Date().toLocaleTimeString('en-GB', { timeZone: 'Asia/Karachi', hour12: false });
  build(now());
  const tick = () => {
    [...now().replace(/:/g, '')].forEach((n, i) => { slots[i].style.transform = `translateY(${-n}em)`; });
  };
  tick(); setInterval(tick, 1000);
}

// Scroll reveal
const io = new IntersectionObserver((es) => es.forEach((e) => {
  if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
}), { threshold: 0.15 });
document.querySelectorAll('.rv').forEach((el, i) => { el.style.transitionDelay = (i % 3) * 80 + 'ms'; io.observe(el); });

// Work list hover preview that follows the cursor (with easing)
const pv = document.getElementById('preview');
if (pv) {
  let x = 0, y = 0, cx = 0, cy = 0;
  addEventListener('mousemove', (e) => { x = e.clientX; y = e.clientY; });
  (function loop() {
    cx += (x - cx) * 0.12; cy += (y - cy) * 0.12;
    pv.style.left = cx + 'px'; pv.style.top = cy + 'px';
    requestAnimationFrame(loop);
  })();
  document.querySelectorAll('[data-pv]').forEach((a) => {
    a.addEventListener('mouseenter', () => {
      pv.querySelectorAll('[data-id]').forEach((d) => d.classList.toggle('active', d.dataset.id === a.dataset.pv));
      pv.classList.toggle('wide', a.hasAttribute('data-pv-wide'));
      pv.style.aspectRatio = a.dataset.pvRatio || '';
      pv.classList.add('show');
    });
    a.addEventListener('mouseleave', () => pv.classList.remove('show'));
  });
}

// Giant section numbers drift slower than the page (parallax)
const nums = [...document.querySelectorAll('.sec-num')];
const drift = () => {
  nums.forEach((n) => {
    const r = n.parentElement.getBoundingClientRect();
    n.style.transform = `translateY(${(r.top - innerHeight / 2) * -0.12}px)`;
  });
  requestAnimationFrame(drift);
};
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) drift();

// Medal cursor: hovering the medals row turns the cursor into the two medals, swinging with your movement
const medal = document.getElementById('medalCursor');
const medalRow = document.querySelector('.medal-row');
if (medal && medalRow) {
  let mx = 0, my = 0, px = 0, py = 0, tilt = 0;
  addEventListener('mousemove', (e) => { mx = e.clientX; my = e.clientY; });
  (function swing() {
    px += (mx - px) * 0.25; py += (my - py) * 0.25;
    tilt += ((mx - px) * -0.6 - tilt) * 0.15;               // lean against the direction of travel
    medal.style.transform = `translate(${px}px, ${py}px) rotate(${Math.max(-35, Math.min(35, tilt))}deg)`;
    requestAnimationFrame(swing);
  })();
  medalRow.addEventListener('mouseenter', (e) => { px = mx = e.clientX; py = my = e.clientY; medal.classList.add('show'); });
  medalRow.addEventListener('mouseleave', () => medal.classList.remove('show'));
}

// Course cluster: hovering the degree row brings five course chips that swarm around the cursor,
// each trailing at its own speed so the group stretches and regroups as you move.
const cluster = document.getElementById('courseCluster');
const courseRow = document.querySelector('.course-row');
if (cluster && courseRow) {
  const chips = [...cluster.children];
  const offsets = [[-150, -70], [40, -95], [-60, 30], [80, 15], [-120, 95]];   // resting spots around the cursor
  const pos = chips.map(() => ({ x: 0, y: 0 }));
  let tx = 0, ty = 0, live = false, t0 = performance.now();
  addEventListener('mousemove', (e) => { tx = e.clientX; ty = e.clientY; });
  (function loop(now) {
    if (live) {
      const t = (now - t0) / 1000;
      chips.forEach((c, i) => {
        const k = 0.07 + i * 0.025;                                   // each chip follows at a different speed
        const wob = Math.sin(t * 1.6 + i * 1.3) * 6;
        pos[i].x += (tx + offsets[i][0] - pos[i].x) * k;
        pos[i].y += (ty + offsets[i][1] + wob - pos[i].y) * k;
        const x = Math.min(Math.max(pos[i].x, 8), innerWidth - c.offsetWidth - 8);   // keep chips on screen (phones)
        c.style.transform = `translate(${x}px, ${pos[i].y}px) rotate(${Math.sin(t + i) * 4}deg)`;
      });
    }
    requestAnimationFrame(loop);
  })(performance.now());
  courseRow.addEventListener('mouseenter', (e) => {
    tx = e.clientX; ty = e.clientY;
    pos.forEach((p) => { p.x = tx; p.y = ty; });                       // burst out from the cursor
    live = true; cluster.classList.add('show');
  });
  courseRow.addEventListener('mouseleave', () => { cluster.classList.remove('show'); });
}

// Mobile menu
const menuBtn = document.getElementById('menuBtn');
if (menuBtn) {
  const open = (on) => {
    document.body.classList.toggle('menu-open', on);
    menuBtn.setAttribute('aria-expanded', on);
    menuBtn.querySelector('.mb-lbl').textContent = on ? 'Close' : 'Menu';
  };
  menuBtn.addEventListener('click', () => open(!document.body.classList.contains('menu-open')));
  document.querySelectorAll('#mobileMenu a').forEach((a) => a.addEventListener('click', () => open(false)));
  addEventListener('keydown', (e) => { if (e.key === 'Escape') open(false); });
}

// Touch screens have no hover: tapping an Academics row "peeks" its pop-up for a few seconds.
if (matchMedia('(hover: none)').matches) {
  let current = null, timer = 0;
  const close = () => { if (current) current.dispatchEvent(new MouseEvent('mouseleave')); current = null; };
  document.querySelectorAll('.acad li').forEach((li) => {
    li.addEventListener('click', (e) => {
      if (e.target.closest('a')) return;                       // real links still just open
      e.stopPropagation();
      close(); clearTimeout(timer);
      const x = innerWidth / 2 - (li.classList.contains('course-row') ? 30 : 0), y = e.clientY;
      dispatchEvent(new MouseEvent('mousemove', { clientX: x, clientY: y }));
      li.dispatchEvent(new MouseEvent('mouseenter', { clientX: x, clientY: y }));
      current = li;
      timer = setTimeout(close, 2800);
    });
  });
  addEventListener('click', close);
  addEventListener('scroll', () => { if (current) { clearTimeout(timer); close(); } }, { passive: true });
}

// Narrow phones: the clock pill moves from the top bar into the menu panel (and back on wider screens)
const locEl = document.querySelector('.loc');
const navRight = document.querySelector('.nav-right');
const menuFoot = document.querySelector('.mobile-menu .mm-foot');
if (locEl && navRight && menuFoot) {
  const mq = matchMedia('(max-width: 520px)');
  const place = () => {
    if (mq.matches) menuFoot.before(locEl);
    else navRight.prepend(locEl);
  };
  place(); mq.addEventListener('change', place);
}
