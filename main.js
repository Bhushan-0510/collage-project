document.addEventListener('DOMContentLoaded', () => {
  const nav = document.querySelector('.nav');
  const menu = document.querySelector('.menu');
  const links = document.querySelector('.nav-links');
  const setNav = () => nav?.classList.toggle('scrolled', window.scrollY > 16);
  window.addEventListener('scroll', setNav, { passive: true }); setNav();
  menu?.addEventListener('click', () => links.classList.toggle('open'));
  links?.querySelectorAll('a').forEach(link => link.addEventListener('click', () => links.classList.remove('open')));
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
