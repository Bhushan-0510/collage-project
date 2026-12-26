(() => {
  'use strict';

  const DESTINATIONS = [
    {
      label: 'Home',
      href: 'index.html',
      tourTitle: 'Home',
      tourDescription: 'Introduce ARMS and see how faculty uploads, admin review, and student access fit together.'
    },
    {
      label: 'About ARMS',
      href: 'about.html',
      tourTitle: 'About',
      tourDescription: 'Explain what ARMS does, the four core principles, and the three user roles.'
    },
    {
      label: 'Platform Preview',
      href: 'demo.html',
      tourTitle: 'Platform',
      tourDescription: 'View the Administrator, Faculty, and Student dashboard previews.'
    },
    {
      label: 'Pricing',
      href: 'pricing.html',
      tourTitle: 'Pricing',
      tourDescription: 'Explore the 1-year, 2-year, and 3-year institutional license options.'
    },
    {
      label: 'Mobile App',
      href: 'download.html',
      tourTitle: 'Mobile App',
      tourDescription: 'Learn about the Android application, installation steps, and device requirements.'
    },
    {
      label: 'Contact',
      href: 'contact.html',
      tourTitle: 'Contact',
      tourDescription: 'Submit an institutional enquiry or contact the ARMS development team.'
    },
    {
      label: 'Open ARMS',
      href: 'login.html',
      tourTitle: 'Open ARMS',
      tourDescription: 'Visit the login page to continue to the ARMS web application.'
    }
  ];

  const TOUR_STORAGE_KEY = 'arms_guide_tour_step';
  const NAV_ARRIVAL_KEY = 'arms_guide_nav_arrival';
  const MODEL_VIEWER_SRC = 'https://ajax.googleapis.com/ajax/libs/model-viewer/3.5.0/model-viewer.min.js';
  const MODEL_ASSET_SRC = 'assets/arms-guide-owl-v4.glb?v=6';

  const ALTERNATING_ACTIVITIES = ['BeakWipe', 'WingScratch'];
  const ACTIVITY_IDLE_GAP_MS = 5000;
  const CLIP_SAFETY_MS = {
    Blink: 480,
    Confirm: 1000,
    Greeting: 1650,
    LookAround: 2800,
    PageArrival: 3150,
    PerchHop: 1550,
    WingStretch: 2400,
    BeakWipe: 2600,
    WingScratch: 2600,
    Preen: 2400
  };

  function normalizePageName(pathname) {
    const file = (pathname || '').split('/').pop();
    return file && file.length > 0 ? file : 'index.html';
  }

  function getCurrentPage() {
    return normalizePageName(window.location.pathname);
  }

  function prefersReducedMotion() {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  function loadStoredStep(defaultIndex) {
    try {
      const raw = window.sessionStorage.getItem(TOUR_STORAGE_KEY);
      if (raw === null) return defaultIndex;
      const parsed = Number.parseInt(raw, 10);
      if (Number.isInteger(parsed) && parsed >= 0 && parsed < DESTINATIONS.length) {
        return parsed;
      }
    } catch {
      // Ignore storage errors
    }
    return defaultIndex;
  }

  function saveStoredStep(stepIndex) {
    try {
      window.sessionStorage.setItem(TOUR_STORAGE_KEY, String(stepIndex));
    } catch {
      // Ignore storage errors
    }
  }

  function setupNavigationMarker(currentPage) {
    document.addEventListener('click', event => {
      if (event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

      const anchor = event.target instanceof Element ? event.target.closest('a[href]') : null;
      if (!anchor) return;
      if (anchor.hasAttribute('download') || anchor.hasAttribute('data-lightbox')) return;
      const targetAttr = (anchor.getAttribute('target') || '').toLowerCase();
      if (targetAttr && targetAttr !== '_self') return;

      let url;
      try {
        url = new URL(anchor.getAttribute('href'), window.location.href);
      } catch {
        return;
      }

      if (url.origin !== window.location.origin) return;
      const destPage = normalizePageName(url.pathname);
      if (destPage === currentPage) return;

      try {
        window.sessionStorage.setItem(
          NAV_ARRIVAL_KEY,
          JSON.stringify({ from: currentPage, to: destPage, ts: Date.now() })
        );
      } catch {
        // Ignore storage errors
      }
    }, { capture: true });
  }

  function consumePageArrivalMarker(currentPage) {
    try {
      const raw = window.sessionStorage.getItem(NAV_ARRIVAL_KEY);
      if (!raw) return false;
      window.sessionStorage.removeItem(NAV_ARRIVAL_KEY);

      const navEntries = performance.getEntriesByType ? performance.getEntriesByType('navigation') : [];
      const navType = navEntries.length ? navEntries[0].type : 'navigate';
      if (navType === 'reload') return false;

      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed.ts !== 'number') return false;
      if (Date.now() - parsed.ts > 12000) return false;
      return parsed.to === currentPage;
    } catch {
      return false;
    }
  }

  function createOwlViewer(interactive) {
    const viewer = document.createElement('model-viewer');
    viewer.className = 'arms-guide-viewer';
    viewer.setAttribute('src', MODEL_ASSET_SRC);
    viewer.setAttribute('alt', 'ARMS Guide 3D Academic Owl');
    viewer.setAttribute('camera-orbit', interactive ? '8deg 78deg 3.45m' : '6deg 78deg 3.85m');
    viewer.setAttribute('camera-target', interactive ? '0m 0.08m 0m' : '0m 0.09m 0m');
    viewer.setAttribute('min-camera-orbit', 'auto 0deg 2.5m');
    viewer.setAttribute('field-of-view', '30deg');
    viewer.setAttribute('shadow-intensity', '0.55');
    viewer.setAttribute('shadow-softness', '0.85');
    viewer.setAttribute('exposure', '1.08');
    viewer.setAttribute('interaction-prompt', 'none');

    if (!prefersReducedMotion()) {
      viewer.setAttribute('autoplay', '');
      viewer.setAttribute('animation-name', 'Idle');
    }

    return viewer;
  }

  let runtimePromise = null;
  function loadModelViewerRuntime() {
    if (window.customElements && window.customElements.get('model-viewer')) {
      return Promise.resolve();
    }
    if (runtimePromise) return runtimePromise;

    runtimePromise = new Promise((resolve, reject) => {
      const existingScript = document.querySelector(`script[src="${MODEL_VIEWER_SRC}"]`);
      if (existingScript) {
        existingScript.addEventListener('load', () => resolve(), { once: true });
        existingScript.addEventListener('error', () => reject(new Error('Failed to load model-viewer')), { once: true });
        return;
      }

      const script = document.createElement('script');
      script.type = 'module';
      script.src = MODEL_VIEWER_SRC;
      script.addEventListener('load', () => resolve(), { once: true });
      script.addEventListener('error', () => reject(new Error('Failed to load model-viewer')), { once: true });
      document.head.appendChild(script);
    });

    return runtimePromise;
  }

  /**
   * Isolated animation controller for a single <model-viewer> instance.
   * Uses the 'finished' event with a safety timeout so clips never get stuck.
   */
  function createMascotAnimator(viewer, opts = {}) {
    let currentClip = 'Idle';
    let isOneShotActive = false;
    let safetyTimer = null;
    let followUpTimer = null;
    let activityTimer = null;
    let blinkTimer = null;
    let nextActivityIndex = 0;
    let paused = false;

    const canAnimate = () => Boolean(viewer && viewer.isConnected && !prefersReducedMotion());
    const hasClip = name => {
      const available = viewer?.availableAnimations || [];
      return available.includes(name);
    };

    function clearTimers() {
      window.clearTimeout(safetyTimer);
      window.clearTimeout(followUpTimer);
      window.clearTimeout(activityTimer);
      window.clearTimeout(blinkTimer);
    }

    function returnToIdle() {
      window.clearTimeout(safetyTimer);
      isOneShotActive = false;
      currentClip = 'Idle';
      if (!canAnimate() || !hasClip('Idle')) return;
      viewer.animationName = 'Idle';
      viewer.currentTime = 0;
      if (typeof viewer.play === 'function') {
        viewer.play();
      }
    }

    function scheduleNextActivity(delayMs = ACTIVITY_IDLE_GAP_MS) {
      if (!opts.enableScheduler || paused || prefersReducedMotion()) return;
      window.clearTimeout(activityTimer);
      activityTimer = window.setTimeout(() => {
        if (paused || document.hidden) return;
        if (isOneShotActive || currentClip !== 'Idle') {
          scheduleNextActivity(1000);
          return;
        }
        const availablePool = ALTERNATING_ACTIVITIES.filter(hasClip);
        if (!availablePool.length) return;
        const pick = availablePool[nextActivityIndex % availablePool.length];
        nextActivityIndex = (nextActivityIndex + 1) % availablePool.length;
        const started = playOneShot(pick, {
          onComplete: () => scheduleNextActivity(ACTIVITY_IDLE_GAP_MS)
        });
        if (!started) {
          scheduleNextActivity(ACTIVITY_IDLE_GAP_MS);
        }
      }, delayMs);
    }

    function playOneShot(clipName, { interrupt = false, onComplete = null } = {}) {
      if (!canAnimate() || !hasClip(clipName)) return false;
      if (isOneShotActive && !interrupt) return false;

      window.clearTimeout(safetyTimer);
      window.clearTimeout(followUpTimer);
      isOneShotActive = true;
      currentClip = clipName;

      const handleFinished = () => {
        if (currentClip !== clipName) return;
        viewer.removeEventListener('finished', handleFinished);
        returnToIdle();
        if (onComplete) onComplete();
      };

      viewer.removeEventListener('finished', handleFinished);
      viewer.addEventListener('finished', handleFinished, { once: true });

      viewer.animationName = clipName;
      viewer.currentTime = 0;
      if (typeof viewer.play === 'function') {
        viewer.play({ repetitions: 1 });
      }

      const fallbackMs = CLIP_SAFETY_MS[clipName] || 2400;
      safetyTimer = window.setTimeout(handleFinished, fallbackMs);

      return true;
    }

    function scheduleNextBlink() {
      if (!opts.enableScheduler || paused || prefersReducedMotion()) return;
      window.clearTimeout(blinkTimer);
      const delayMs = 4800 + Math.floor(Math.random() * 3200);
      blinkTimer = window.setTimeout(() => {
        if (!paused && !document.hidden && !isOneShotActive && currentClip === 'Idle' && hasClip('Blink')) {
          const doubleBlink = Math.random() < 0.25;
          playOneShot('Blink', {
            onComplete: doubleBlink
              ? () => {
                followUpTimer = window.setTimeout(() => {
                  if (!paused && !isOneShotActive) playOneShot('Blink');
                }, 140);
              }
              : null
          });
        }
        scheduleNextBlink();
      }, delayMs);
    }

    function setPaused(nextPaused) {
      paused = Boolean(nextPaused);
      if (paused) {
        window.clearTimeout(activityTimer);
        window.clearTimeout(blinkTimer);
        window.clearTimeout(followUpTimer);
        if (typeof viewer.pause === 'function' && currentClip === 'Idle') {
          viewer.pause();
        }
      } else {
        if (!isOneShotActive && canAnimate() && typeof viewer.play === 'function') {
          viewer.play();
        }
        scheduleNextActivity(ACTIVITY_IDLE_GAP_MS);
        scheduleNextBlink();
      }
    }

    function startScheduler() {
      if (!opts.enableScheduler || paused || prefersReducedMotion()) return;
      scheduleNextActivity(ACTIVITY_IDLE_GAP_MS);
      scheduleNextBlink();
    }

    return {
      playOneShot,
      returnToIdle,
      setPaused,
      startScheduler,
      destroy: clearTimers,
      get isBusy() {
        return isOneShotActive;
      }
    };
  }

  function initGuide() {
    if (!document.body || document.querySelector('.arms-guide-root')) return;

    const currentPage = getCurrentPage();
    setupNavigationMarker(currentPage);
    const shouldPlayArrival = consumePageArrivalMarker(currentPage);
    const currentIndex = Math.max(0, DESTINATIONS.findIndex(item => item.href === currentPage));

    let isOpen = false;
    let footerVisible = false;
    let tourStep = loadStoredStep(currentIndex);
    let panelViewerMounted = false;
    let triggerAnimator = null;
    let panelAnimator = null;
    let bubbleHideTimer = null;
    let lastHoverTime = 0;

    const root = document.createElement('div');
    root.className = 'arms-guide-root';

    const panel = document.createElement('section');
    panel.className = 'arms-guide-panel';
    panel.id = 'arms-guide-panel';
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-modal', 'false');
    panel.setAttribute('aria-labelledby', 'arms-guide-title');
    panel.hidden = true;

    const header = document.createElement('div');
    header.className = 'arms-guide-header';

    const identity = document.createElement('div');
    identity.className = 'arms-guide-identity';

    const avatarStage = document.createElement('div');
    avatarStage.className = 'arms-guide-avatar-stage';
    avatarStage.setAttribute('aria-hidden', 'true');

    const titleWrap = document.createElement('div');
    const title = document.createElement('h2');
    title.className = 'arms-guide-title';
    title.id = 'arms-guide-title';
    title.textContent = 'ARMS Guide';

    const subtitle = document.createElement('p');
    subtitle.className = 'arms-guide-subtitle';
    subtitle.textContent = 'Academic navigation assistant';

    titleWrap.append(title, subtitle);
    identity.append(avatarStage, titleWrap);

    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'arms-guide-close';
    closeBtn.setAttribute('aria-label', 'Close ARMS Guide');
    closeBtn.textContent = '×';

    header.append(identity, closeBtn);

    const body = document.createElement('div');
    body.className = 'arms-guide-body';

    const welcome = document.createElement('p');
    welcome.className = 'arms-guide-welcome';
    welcome.textContent = "Hello! Welcome to ARMS. I'm your guide. Let me help you explore the platform.";

    const modes = document.createElement('div');
    modes.className = 'arms-guide-modes';
    modes.setAttribute('role', 'tablist');
    modes.setAttribute('aria-label', 'ARMS Guide modes');

    const exploreTab = document.createElement('button');
    exploreTab.type = 'button';
    exploreTab.className = 'arms-guide-mode-btn';
    exploreTab.setAttribute('role', 'tab');
    exploreTab.setAttribute('aria-selected', 'true');
    exploreTab.textContent = 'Explore';

    const tourTab = document.createElement('button');
    tourTab.type = 'button';
    tourTab.className = 'arms-guide-mode-btn';
    tourTab.setAttribute('role', 'tab');
    tourTab.setAttribute('aria-selected', 'false');
    tourTab.textContent = 'Quick tour';

    modes.append(exploreTab, tourTab);

    const exploreContainer = document.createElement('ul');
    exploreContainer.className = 'arms-guide-links';

    DESTINATIONS.forEach(item => {
      const li = document.createElement('li');
      const link = document.createElement('a');
      link.className = 'arms-guide-link';
      link.href = item.href;

      const isCurrent = item.href === currentPage;
      if (isCurrent) {
        link.classList.add('is-current');
        link.setAttribute('aria-current', 'page');
      }

      const labelSpan = document.createElement('span');
      labelSpan.textContent = item.label;

      const metaSpan = document.createElement('span');
      metaSpan.className = 'arms-guide-link-meta';
      metaSpan.textContent = isCurrent ? 'You are here' : '→';

      link.append(labelSpan, metaSpan);
      li.appendChild(link);
      exploreContainer.appendChild(li);
    });

    const tourContainer = document.createElement('div');
    tourContainer.className = 'arms-guide-tour-card';
    tourContainer.hidden = true;

    const tourProgress = document.createElement('div');
    tourProgress.className = 'arms-guide-tour-progress';

    const tourTitle = document.createElement('h3');
    tourTitle.className = 'arms-guide-tour-title';

    const tourDesc = document.createElement('p');
    tourDesc.className = 'arms-guide-tour-desc';

    const tourOpenLink = document.createElement('a');
    tourOpenLink.className = 'arms-guide-tour-open';

    const tourControls = document.createElement('div');
    tourControls.className = 'arms-guide-tour-controls';

    const tourNav = document.createElement('div');
    tourNav.className = 'arms-guide-tour-nav';

    const prevBtn = document.createElement('button');
    prevBtn.type = 'button';
    prevBtn.className = 'arms-guide-btn-sm';
    prevBtn.textContent = '← Previous';

    const nextBtn = document.createElement('button');
    nextBtn.type = 'button';
    nextBtn.className = 'arms-guide-btn-sm';
    nextBtn.textContent = 'Next →';

    tourNav.append(prevBtn, nextBtn);

    const exitBtn = document.createElement('button');
    exitBtn.type = 'button';
    exitBtn.className = 'arms-guide-tour-exit';
    exitBtn.textContent = 'Exit tour';

    tourControls.append(tourNav, exitBtn);
    tourContainer.append(tourProgress, tourTitle, tourDesc, tourOpenLink, tourControls);

    body.append(welcome, modes, exploreContainer, tourContainer);
    panel.append(header, body);

    const launcher = document.createElement('div');
    launcher.className = 'arms-guide-launcher';

    const trigger = document.createElement('button');
    trigger.type = 'button';
    trigger.className = 'arms-guide-trigger';
    trigger.setAttribute('aria-label', 'Open ARMS Guide');
    trigger.setAttribute('aria-expanded', 'false');
    trigger.setAttribute('aria-controls', 'arms-guide-panel');

    const triggerStage = document.createElement('span');
    triggerStage.className = 'arms-guide-trigger-stage';
    trigger.appendChild(triggerStage);

    const bubble = document.createElement('button');
    bubble.type = 'button';
    bubble.className = 'arms-guide-bubble';
    bubble.textContent = 'Need help exploring ARMS?';
    bubble.setAttribute('aria-label', 'Open ARMS Guide: Need help exploring ARMS?');

    launcher.append(trigger, bubble);
    root.append(panel, launcher);
    document.body.appendChild(root);

    function mountStageViewer(stageEl, interactive, onReady) {
      loadModelViewerRuntime()
        .then(() => {
          if (!window.customElements || !window.customElements.get('model-viewer')) return;
          const viewer = createOwlViewer(interactive);

          viewer.addEventListener('load', () => {
            window.requestAnimationFrame(() => {
              viewer.classList.add('is-ready');
              if (onReady) onReady(viewer);
            });
          }, { once: true });

          viewer.addEventListener('error', () => {
            viewer.remove();
          }, { once: true });

          stageEl.replaceChildren(viewer);
        })
        .catch(() => {
          stageEl.replaceChildren();
        });
    }

    const startTrigger3D = () => {
      mountStageViewer(triggerStage, false, viewer => {
        triggerAnimator = createMascotAnimator(viewer, { enableScheduler: true });
        if (isOpen || document.hidden) {
          triggerAnimator.setPaused(true);
        } else if (shouldPlayArrival) {
          triggerAnimator.playOneShot('PageArrival', {
            interrupt: true,
            onComplete: () => triggerAnimator.startScheduler()
          });
        } else {
          triggerAnimator.startScheduler();
        }
      });
    };

    if (shouldPlayArrival) {
      window.setTimeout(startTrigger3D, 60);
    } else if ('requestIdleCallback' in window) {
      window.requestIdleCallback(startTrigger3D, { timeout: 900 });
    } else {
      window.setTimeout(startTrigger3D, 250);
    }

    function showBubbleBriefly(durationMs) {
      if (isOpen || footerVisible) return;
      window.clearTimeout(bubbleHideTimer);
      bubble.classList.add('is-visible');
      bubbleHideTimer = window.setTimeout(() => {
        bubble.classList.remove('is-visible');
      }, durationMs);
    }

    function hideBubble() {
      window.clearTimeout(bubbleHideTimer);
      bubble.classList.remove('is-visible');
    }

    window.setTimeout(() => showBubbleBriefly(4800), shouldPlayArrival ? 2600 : 1100);

    const footer = document.querySelector('.site-footer');
    if (footer && 'IntersectionObserver' in window) {
      const footerObserver = new IntersectionObserver(entries => {
        entries.forEach(entry => {
          footerVisible = entry.isIntersecting;
          if (footerVisible) {
            hideBubble();
            if (!isOpen) {
              root.classList.add('is-near-footer');
            }
          } else {
            root.classList.remove('is-near-footer');
          }
        });
      }, { threshold: 0.04 });

      footerObserver.observe(footer);
    }

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        triggerAnimator?.setPaused(true);
        panelAnimator?.setPaused(true);
      } else {
        if (!isOpen) triggerAnimator?.setPaused(false);
        if (isOpen) panelAnimator?.setPaused(false);
      }
    });

    window.addEventListener('pageshow', event => {
      if (event.persisted && !isOpen) {
        triggerAnimator?.setPaused(false);
      }
    });

    function renderTour() {
      const step = DESTINATIONS[tourStep];
      const isCurrent = step.href === currentPage;

      tourProgress.textContent = `Step ${tourStep + 1} of ${DESTINATIONS.length}`;
      tourTitle.textContent = step.tourTitle;
      tourDesc.textContent = step.tourDescription;
      tourOpenLink.href = step.href;
      tourOpenLink.textContent = isCurrent ? `Viewing ${step.label}` : `Open ${step.label} →`;

      prevBtn.disabled = tourStep === 0;
      nextBtn.disabled = tourStep === DESTINATIONS.length - 1;
      saveStoredStep(tourStep);
    }

    function setMode(mode) {
      const isTour = mode === 'tour';
      exploreTab.setAttribute('aria-selected', String(!isTour));
      tourTab.setAttribute('aria-selected', String(isTour));
      exploreContainer.hidden = isTour;
      tourContainer.hidden = !isTour;
      if (isTour) {
        renderTour();
        panelAnimator?.playOneShot('Confirm', { interrupt: true });
      }
    }

    function setOpen(nextOpen) {
      isOpen = nextOpen;
      trigger.setAttribute('aria-expanded', String(isOpen));
      trigger.setAttribute('aria-label', isOpen ? 'Close ARMS Guide' : 'Open ARMS Guide');

      if (isOpen) {
        hideBubble();
        root.classList.remove('is-near-footer');
        triggerAnimator?.setPaused(true);
        launcher.hidden = true;

        if (!panelViewerMounted) {
          panelViewerMounted = true;
          mountStageViewer(avatarStage, true, viewer => {
            panelAnimator = createMascotAnimator(viewer, { enableScheduler: false });
            panelAnimator.playOneShot('Greeting', { interrupt: true });
          });
        } else {
          panelAnimator?.setPaused(false);
          panelAnimator?.playOneShot('Greeting', { interrupt: true });
        }

        panel.hidden = false;
        window.requestAnimationFrame(() => {
          panel.classList.add('is-open');
        });
        closeBtn.focus();
      } else {
        panel.classList.remove('is-open');
        panelAnimator?.setPaused(true);
        launcher.hidden = false;
        if (footerVisible) {
          root.classList.add('is-near-footer');
        }
        if (!document.hidden) {
          triggerAnimator?.setPaused(false);
          triggerAnimator?.returnToIdle();
        }
        if (prefersReducedMotion()) {
          panel.hidden = true;
        } else {
          window.setTimeout(() => {
            if (!isOpen) panel.hidden = true;
          }, 220);
        }
      }
    }

    trigger.addEventListener('mouseenter', () => {
      const now = Date.now();
      if (!isOpen && !footerVisible) {
        showBubbleBriefly(3200);
        if (now - lastHoverTime > 3200) {
          lastHoverTime = now;
          triggerAnimator?.playOneShot('Confirm');
        }
      }
    });

    trigger.addEventListener('focus', () => {
      if (!isOpen && !footerVisible) {
        showBubbleBriefly(3500);
      }
    });

    trigger.addEventListener('click', () => setOpen(!isOpen));
    bubble.addEventListener('click', () => setOpen(true));
    closeBtn.addEventListener('click', () => {
      setOpen(false);
      trigger.focus();
    });

    exploreTab.addEventListener('click', () => setMode('explore'));
    tourTab.addEventListener('click', () => setMode('tour'));

    prevBtn.addEventListener('click', () => {
      if (tourStep > 0) {
        tourStep -= 1;
        renderTour();
        panelAnimator?.playOneShot('Confirm', { interrupt: true });
      }
    });

    nextBtn.addEventListener('click', () => {
      if (tourStep < DESTINATIONS.length - 1) {
        tourStep += 1;
        renderTour();
        panelAnimator?.playOneShot('Confirm', { interrupt: true });
      }
    });

    exitBtn.addEventListener('click', () => {
      setMode('explore');
      exploreTab.focus();
    });

    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && isOpen) {
        setOpen(false);
        trigger.focus();
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initGuide);
  } else {
    initGuide();
  }
})();
