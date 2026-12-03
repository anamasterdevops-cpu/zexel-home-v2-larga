// Zexel · Home — interacciones (sin dependencias)
(() => {
  document.documentElement.classList.add('js');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // --- Cabecera: borde al hacer scroll ---
  const header = document.querySelector('[data-header]');
  const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 8);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  // --- Desplegables del menú (clic + teclado, cierra con Esc / clic fuera) ---
  const menus = [...document.querySelectorAll('.has-menu')];
  const closeAll = (except) => menus.forEach((li) => {
    if (li === except) return;
    li.classList.remove('is-open');
    li.querySelector('button').setAttribute('aria-expanded', 'false');
  });
  menus.forEach((li) => {
    const btn = li.querySelector('button');
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const open = !li.classList.contains('is-open');
      closeAll(li);
      li.classList.toggle('is-open', open);
      btn.setAttribute('aria-expanded', String(open));
    });
  });
  document.addEventListener('click', (e) => { if (!e.target.closest('.has-menu')) closeAll(); });
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    const open = menus.find((li) => li.classList.contains('is-open'));
    if (open) { closeAll(); open.querySelector('button').focus(); }
    else if (nav.classList.contains('is-open')) setMobile(false, true);
  });

  // --- Menú móvil ---
  const toggle = document.querySelector('[data-menu-toggle]');
  const nav = document.getElementById('main-nav');
  const setMobile = (open, returnFocus) => {
    nav.classList.toggle('is-open', open);
    document.body.classList.toggle('menu-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
    if (!open) closeAll();
    if (!open && returnFocus) toggle.focus();
  };
  toggle.addEventListener('click', () => setMobile(!nav.classList.contains('is-open')));
  nav.addEventListener('click', (e) => { if (e.target.closest('a')) setMobile(false); });
  window.matchMedia('(min-width: 1081px)').addEventListener('change', (m) => { if (m.matches) setMobile(false); });

  // --- Animación de entrada al hacer scroll ---
  const reveals = document.querySelectorAll('.reveal');
  if (reduced || !('IntersectionObserver' in window)) {
    reveals.forEach((el) => el.classList.add('is-in'));
  } else {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const siblings = [...el.parentElement.children].filter((c) => c.classList.contains('reveal'));
        el.style.transitionDelay = `${Math.min(siblings.indexOf(el), 5) * 60}ms`;
        el.classList.add('is-in');
        io.unobserve(el);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    reveals.forEach((el) => io.observe(el));
  }

  // --- Contadores numéricos ---
  const fmt = new Intl.NumberFormat('es-ES', { useGrouping: 'always' });
  const countUp = (el) => {
    const to = Number(el.dataset.countTo);
    if (reduced) { el.textContent = fmt.format(to); return; }
    const dur = 1200;
    const t0 = performance.now();
    const tick = (t) => {
      const p = Math.min((t - t0) / dur, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = fmt.format(Math.round(to * eased));
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  const counters = document.querySelectorAll('[data-count-to]');
  if ('IntersectionObserver' in window) {
    const cio = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { countUp(e.target); cio.unobserve(e.target); } });
    }, { threshold: 0.6 });
    counters.forEach((c) => cio.observe(c));
  }

  // --- Demo del lote: los pagos se van marcando como pagados ---
  const batch = document.querySelector('[data-batch]');
  if (batch) {
    const statuses = [...batch.querySelectorAll('.status')];
    const count = batch.querySelector('[data-batch-count]');
    const paint = (n) => {
      statuses.forEach((s, i) => {
        const paid = i < n;
        s.classList.toggle('is-paid', paid);
        s.textContent = paid ? 'Pagado' : 'Pendiente';
      });
      count.textContent = n;
    };
    if (reduced) { paint(statuses.length); return; }
    let n = 0;
    const step = () => {
      n = n >= statuses.length ? 0 : n + 1;
      paint(n);
      setTimeout(step, n === statuses.length ? 2600 : n === 0 ? 900 : 700);
    };
    setTimeout(step, 1200);
  }
})();
