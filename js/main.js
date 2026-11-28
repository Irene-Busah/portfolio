/* Irene Busah — portfolio behaviour: theme, nav, contact form */

(function () {
  const root = document.documentElement;

  /* ── Theme toggle ── */
  const themeBtn = document.getElementById('theme-toggle');
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)');

  function currentTheme() {
    return root.getAttribute('data-theme') || (prefersDark.matches ? 'dark' : 'light');
  }

  themeBtn.addEventListener('click', () => {
    const next = currentTheme() === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', next);
    try { localStorage.setItem('theme', next); } catch (e) {}
  });

  /* ── Mobile menu ── */
  const nav = document.getElementById('site-nav');
  const menuBtn = document.getElementById('menu-toggle');

  function setMenu(open) {
    nav.classList.toggle('open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }
  menuBtn.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
  nav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });

  /* ── Header border + active nav link ── */
  const header = document.querySelector('.site-header');
  const links = Array.from(nav.querySelectorAll('a'));
  const sections = links
    .map(a => document.querySelector(a.getAttribute('href')))
    .filter(Boolean);

  function onScroll() {
    header.classList.toggle('scrolled', window.scrollY > 8);
    let current = null;
    for (const s of sections) {
      if (s.getBoundingClientRect().top <= 120) current = s.id;
    }
    links.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + current));
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ── Hero pipeline log ── */
  const log = document.getElementById('viz-log');
  const LOG_LINES = [
    ['p', '$ opento ingest --sources all'],
    ['ok', '✓ 792 roles scanned · eligibility checked'],
    ['p', '$ pytest -q'],
    ['ok', '✓ 137 passed'],
    ['p', '$ driftwatch check'],
    ['ok', '✓ no breaking schema changes'],
    ['p', '$ mlflow runs list --best'],
    ['ok', '✓ burnout-gbm  r2=0.93  mae=0.04'],
    ['p', '$ airflow dags trigger creator_discovery'],
    ['ok', '✓ 6 DAGs healthy · queue draining'],
  ];
  const MAX_LINES = 5;

  function addLine(kind, text) {
    const old = log.querySelector('.c');
    if (old) old.remove();
    const line = document.createElement('div');
    line.className = 'log-line';
    const span = document.createElement('span');
    span.className = kind;
    span.textContent = text;
    line.appendChild(span);
    line.insertAdjacentHTML('beforeend', ' <span class="c"></span>');
    log.appendChild(line);
    while (log.children.length > MAX_LINES) log.firstElementChild.remove();
  }

  if (log) {
    if (reduceMotion) {
      LOG_LINES.slice(-MAX_LINES).forEach(([k, t]) => addLine(k, t));
    } else {
      let i = 0;
      const tick = () => {
        const [k, t] = LOG_LINES[i % LOG_LINES.length];
        addLine(k, t);
        i++;
        setTimeout(tick, k === 'p' ? 700 : 1500);
      };
      tick();
    }
  }

  /* ── Count-up numbers ── */
  function runCount(el) {
    const target   = parseFloat(el.dataset.count);
    const decimals = parseInt(el.dataset.decimals || '0', 10);
    const prefix   = el.dataset.prefix || '';
    const suffix   = el.dataset.suffix || '';
    const start    = performance.now();
    const dur      = 1400;
    const step = now => {
      const p = Math.min((now - start) / dur, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = prefix + (target * eased).toFixed(decimals) + suffix;
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  /* ── Scroll reveal + count trigger ── */
  if (!reduceMotion && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        el.classList.add('in');
        el.querySelectorAll('[data-count]').forEach(runCount);
        io.unobserve(el);
        // Hand transitions back to the element's own hover styles once revealed
        const delay = parseInt(el.style.transitionDelay || '0', 10);
        setTimeout(() => {
          el.classList.remove('reveal', 'in');
          el.style.transitionDelay = '';
        }, 650 + delay);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    const targets = document.querySelectorAll(
      '.impact-grid, .section .kicker, .section .section-title, .section-head, .role, .project, .skill-card, .edu, .more-list, .beyond, .contact-form, .contact-intro, .contact-list'
    );
    targets.forEach(el => {
      el.classList.add('reveal');
      // stagger siblings in grids
      const parent = el.parentElement;
      if (parent && /project-grid|skill-grid|edu-grid/.test(parent.className)) {
        const idx = Array.prototype.indexOf.call(parent.children, el);
        el.style.transitionDelay = (idx % 3) * 80 + 'ms';
      }
      io.observe(el);
    });
  }

  /* ── Spotlight on project cards ── */
  document.querySelectorAll('.project').forEach(card => {
    card.addEventListener('pointermove', e => {
      const r = card.getBoundingClientRect();
      card.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      card.style.setProperty('--my', (e.clientY - r.top) + 'px');
    });
  });

  /* ── Footer year ── */
  const year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();

  /* ── Contact form (EmailJS) ── */
  const EMAILJS_PUBLIC_KEY = '86wHK9_WkNBbqOJbQ';
  const EMAILJS_SERVICE    = 'service_nknvqdx';
  const EMAILJS_TEMPLATE   = 'template_bw4nusw';

  const form   = document.getElementById('contact-form');
  const submit = document.getElementById('form-submit');
  const status = document.getElementById('form-status');

  function setStatus(msg, kind) {
    status.textContent = msg;
    status.className = 'form-status' + (kind ? ' ' + kind : '');
  }

  form.addEventListener('submit', e => {
    e.preventDefault();

    let firstInvalid = null;
    form.querySelectorAll('[required]').forEach(el => {
      const ok = el.checkValidity() && el.value.trim() !== '';
      el.setAttribute('aria-invalid', String(!ok));
      if (!ok && !firstInvalid) firstInvalid = el;
    });
    if (firstInvalid) {
      setStatus('Please fill in your name, a valid email and a message.', 'err');
      firstInvalid.focus();
      return;
    }

    if (!window.emailjs) {
      setStatus('The form could not load. Please email i.busah123@gmail.com directly.', 'err');
      return;
    }

    submit.disabled = true;
    submit.textContent = 'Sending…';
    setStatus('');

    const f = form.elements;
    const params = {
      name:    f.namedItem('name').value.trim(),
      email:   f.namedItem('email').value.trim(),
      subject: f.namedItem('subject').value.trim() || 'Portfolio contact',
      message: f.namedItem('message').value.trim(),
      time:    new Date().toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' }),
    };

    window.emailjs
      .send(EMAILJS_SERVICE, EMAILJS_TEMPLATE, params, { publicKey: EMAILJS_PUBLIC_KEY })
      .then(() => {
        form.reset();
        setStatus('Thanks, your message was sent. I\'ll get back to you soon.', 'ok');
      })
      .catch(err => {
        console.error('EmailJS error:', err);
        setStatus('Something went wrong. Please email i.busah123@gmail.com directly.', 'err');
      })
      .finally(() => {
        submit.disabled = false;
        submit.textContent = 'Send message';
      });
  });
})();
