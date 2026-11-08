document.addEventListener('DOMContentLoaded', () => {
  const nav = document.querySelector('.site-header');
  const menu = document.querySelector('.nav-toggle');
  const links = document.querySelector('.nav-links');
  const setNav = () => nav?.classList.toggle('scrolled', window.scrollY > 16);
  window.addEventListener('scroll', setNav, { passive: true }); setNav();
  const closeMenu = () => {
    links?.classList.remove('open');
    menu?.setAttribute('aria-expanded', 'false');
    menu?.setAttribute('aria-label', 'Open navigation menu');
  };

  menu?.addEventListener('click', () => {
    const isOpen = links?.classList.toggle('open') ?? false;
    menu.setAttribute('aria-expanded', String(isOpen));
    menu.setAttribute('aria-label', isOpen ? 'Close navigation menu' : 'Open navigation menu');
  });
  links?.querySelectorAll('a').forEach(link => link.addEventListener('click', event => {
    closeMenu();

    const destination = new URL(link.href, window.location.href);
    const isNewPage = destination.origin === window.location.origin
      && destination.pathname !== window.location.pathname
      && !destination.hash;
    const isModifiedClick = event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0;

    if (!isNewPage || isModifiedClick || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    event.preventDefault();
    document.body.classList.add('page-leaving');
    window.setTimeout(() => { window.location.href = destination.href; }, 180);
  }));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') closeMenu();
  });
  const reveal = new IntersectionObserver(entries => entries.forEach(entry => {
    if (entry.isIntersecting) { entry.target.classList.add('visible'); reveal.unobserve(entry.target); }
  }), { threshold: .12 });
  document.querySelectorAll('[data-reveal]').forEach(el => reveal.observe(el));
  document.querySelectorAll('[data-tab]').forEach(button => button.addEventListener('click', () => {
    const id = button.dataset.tab;
    document.querySelectorAll('[data-tab]').forEach(item => item.classList.toggle('active', item === button));
    document.querySelectorAll('.tab').forEach(item => item.classList.toggle('active', item.id === id));
  }));
  const form = document.querySelector('#inquiryForm');
  form?.addEventListener('submit', async event => {
    event.preventDefault();
    const feedback = form.querySelector('#formResponse');
    const button = form.querySelector('[type="submit"]');
    const formData = new FormData(form);
    const payload = Object.fromEntries(formData.entries());

    button.disabled = true;
    button.textContent = 'Sending…';
    feedback.hidden = true;

    try {
      const response = await fetch('https://arms-webapp.onrender.com/api/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(payload)
      });

      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.message || 'The enquiry could not be submitted');

      form.reset();
      feedback.textContent = 'Thank you — your enquiry has been submitted successfully.';
      feedback.style.color = 'var(--violet)';
    } catch (error) {
      feedback.textContent = error instanceof Error
        ? error.message
        : 'We could not send your enquiry. Please try again shortly.';
      feedback.style.color = '#b42318';
    } finally {
      feedback.hidden = false;
      button.disabled = false;
      button.textContent = 'Prepare email enquiry ↗';
    }
  });
});
