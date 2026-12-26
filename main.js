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

  const whatsapp = document.createElement('a');
  whatsapp.className = 'whatsapp-float';
  whatsapp.href = `https://wa.me/918956422281?text=${encodeURIComponent('Hello ARMS team, I would like to know more about ARMS.')}`;
  whatsapp.target = '_blank';
  whatsapp.rel = 'noopener';
  whatsapp.setAttribute('aria-label', 'Message the ARMS team on WhatsApp');
  whatsapp.innerHTML = '<svg viewBox="0 0 32 32" aria-hidden="true" focusable="false"><path d="M27.2 4.7A15.7 15.7 0 0 0 16.1.1C7.5.1.5 7.1.5 15.7c0 2.7.7 5.4 2.1 7.7L.4 31.5l8.3-2.2a15.6 15.6 0 0 0 7.4 1.9h.1c8.6 0 15.6-7 15.6-15.6 0-4.2-1.7-8.1-4.6-10.9ZM16.1 28.5c-2.3 0-4.5-.6-6.5-1.8l-.5-.3-4.9 1.3 1.3-4.8-.3-.5a12.8 12.8 0 0 1-2-6.8C3.2 8.5 9 2.7 16.1 2.7c3.5 0 6.7 1.4 9.1 3.8a12.7 12.7 0 0 1 3.8 9.1c0 7.1-5.8 12.9-12.9 12.9Zm7.1-9.7c-.4-.2-2.4-1.2-2.8-1.3-.4-.1-.6-.2-.9.2-.3.4-1 1.3-1.2 1.6-.2.3-.5.3-.9.1-2.5-1.2-4.1-2.2-5.7-4.9-.4-.6.4-.6 1.1-2 .1-.3.1-.5 0-.7-.1-.2-.9-2.1-1.2-2.9-.3-.8-.7-.7-.9-.7h-.8c-.3 0-.7.1-1.1.5-.4.4-1.4 1.4-1.4 3.5s1.5 4 1.7 4.3c.2.3 3 4.6 7.3 6.4 2.7 1.2 3.7 1.3 5 .7.8-.4 2.4-1 2.7-2 .3-1 .3-1.9.2-2.1-.1-.2-.4-.3-.8-.5Z"/></svg>';
  document.body.append(whatsapp);

  const reveal = new IntersectionObserver(entries => entries.forEach(entry => {
    if (entry.isIntersecting) { entry.target.classList.add('visible'); reveal.unobserve(entry.target); }
  }), { threshold: .12 });
  document.querySelectorAll('[data-reveal]').forEach(el => reveal.observe(el));
  document.querySelectorAll('[data-tab]').forEach(button => button.addEventListener('click', () => {
    const id = button.dataset.tab;
    document.querySelectorAll('[data-tab]').forEach(item => item.classList.toggle('active', item === button));
    document.querySelectorAll('.tab').forEach(item => item.classList.toggle('active', item.id === id));
  }));
  const createToastRegion = () => {
    let region = document.querySelector('.arms-toast-region');
    if (!region) {
      region = document.createElement('div');
      region.className = 'arms-toast-region';
      document.body.append(region);
    }
    return region;
  };

  const showToast = (message, type = 'success') => {
    const region = createToastRegion();
    const isError = type === 'error';
    const toast = document.createElement('div');
    toast.className = `arms-toast ${isError ? 'arms-toast-error' : 'arms-toast-success'}`;
    toast.setAttribute('role', isError ? 'alert' : 'status');
    toast.setAttribute('aria-live', isError ? 'assertive' : 'polite');

    const icon = document.createElement('span');
    icon.className = 'arms-toast-icon';
    icon.setAttribute('aria-hidden', 'true');
    icon.textContent = isError ? '!' : '✓';

    const msg = document.createElement('p');
    msg.className = 'arms-toast-message';
    msg.textContent = message;

    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'arms-toast-close';
    closeBtn.setAttribute('aria-label', 'Dismiss notification');
    closeBtn.textContent = '×';

    toast.append(icon, msg, closeBtn);
    region.append(toast);

    let dismissed = false;
    let dismissTimer = null;

    const dismiss = () => {
      if (dismissed) return;
      dismissed = true;
      window.clearTimeout(dismissTimer);
      toast.classList.remove('is-visible');
      toast.classList.add('is-leaving');
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        toast.remove();
      } else {
        window.setTimeout(() => toast.remove(), 240);
      }
    };

    closeBtn.addEventListener('click', dismiss);
    window.requestAnimationFrame(() => toast.classList.add('is-visible'));
    dismissTimer = window.setTimeout(dismiss, 4500);
  };

  const form = document.querySelector('#inquiryForm');
  const phoneInput = form?.querySelector('#phone');
  const phoneError = form?.querySelector('#phoneError');

  const clearPhoneError = () => {
    if (!phoneInput || !phoneError) return;
    phoneInput.classList.remove('is-invalid');
    phoneInput.removeAttribute('aria-invalid');
    phoneError.textContent = '';
    phoneError.hidden = true;
  };

  const setPhoneError = text => {
    if (!phoneInput || !phoneError) return;
    phoneInput.classList.add('is-invalid');
    phoneInput.setAttribute('aria-invalid', 'true');
    phoneError.textContent = text;
    phoneError.hidden = false;
  };

  const sanitizePhoneValue = () => {
    if (!phoneInput) return '';
    const digitsOnly = phoneInput.value.replace(/\D/g, '').slice(0, 10);
    if (phoneInput.value !== digitsOnly) {
      phoneInput.value = digitsOnly;
    }
    if (digitsOnly.length === 10) {
      clearPhoneError();
    }
    return digitsOnly;
  };

  phoneInput?.addEventListener('beforeinput', event => {
    if (!event.data || event.inputType !== 'insertText') return;
    if (/\D/.test(event.data)) {
      event.preventDefault();
      return;
    }
    const selLen = (phoneInput.selectionEnd ?? 0) - (phoneInput.selectionStart ?? 0);
    if (phoneInput.value.length - selLen >= 10) {
      event.preventDefault();
    }
  });

  phoneInput?.addEventListener('input', sanitizePhoneValue);

  phoneInput?.addEventListener('paste', event => {
    const pasted = event.clipboardData?.getData('text') ?? '';
    if (!pasted) return;
    event.preventDefault();
    const start = phoneInput.selectionStart ?? phoneInput.value.length;
    const end = phoneInput.selectionEnd ?? phoneInput.value.length;
    const current = phoneInput.value;
    const merged = (current.slice(0, start) + pasted.replace(/\D/g, '') + current.slice(end)).replace(/\D/g, '').slice(0, 10);
    phoneInput.value = merged;
    if (merged.length === 10) {
      clearPhoneError();
    }
  });

  form?.addEventListener('submit', async event => {
    event.preventDefault();
    const feedback = form.querySelector('#formResponse');
    const button = form.querySelector('[type="submit"]');

    const cleanPhone = sanitizePhoneValue();
    if (cleanPhone.length !== 10) {
      setPhoneError('Please enter a valid 10-digit phone number.');
      phoneInput?.focus();
      return;
    }
    clearPhoneError();

    const formData = new FormData(form);
    const payload = Object.fromEntries(formData.entries());

    button.disabled = true;
    button.textContent = 'Sending…';
    if (feedback) feedback.hidden = true;

    try {
      const response = await fetch('https://arms-webapp.onrender.com/api/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(payload)
      });

      const result = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(result.message || 'Unable to submit your enquiry. Please try again.');
      }

      form.reset();
      clearPhoneError();
      showToast('Your enquiry has been submitted successfully!', 'success');
    } catch (error) {
      const isNetworkFailure = error instanceof TypeError;
      const message = isNetworkFailure
        ? 'Unable to submit your enquiry. Please try again.'
        : (error instanceof Error && error.message
          ? error.message
          : 'Unable to submit your enquiry. Please try again.');
      showToast(message, 'error');
    } finally {
      button.disabled = false;
      button.textContent = 'Prepare email enquiry ↗';
    }
  });
});
