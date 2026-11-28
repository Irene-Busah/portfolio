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
