/**
 * Roel Cabillo | Portfolio
 * Performance-first · accessible · progressive enhancement
 */
(() => {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mqDesktop = window.matchMedia('(min-width: 900px)');

  /* —— Shared utilities (senior patterns) —— */
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

  /** Single rAF-coalesced scroll/resize bus — one listener, many subscribers */
  const onScroll = (() => {
    const subs = new Set();
    let ticking = false;
    const flush = () => {
      ticking = false;
      const y = window.scrollY;
      const h = document.documentElement.scrollHeight - window.innerHeight;
      subs.forEach((fn) => fn(y, h));
    };
    const request = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(flush);
      }
    };
    window.addEventListener('scroll', request, { passive: true });
    window.addEventListener('resize', request, { passive: true });
    return (fn) => {
      subs.add(fn);
      fn(window.scrollY, document.documentElement.scrollHeight - window.innerHeight);
      return () => subs.delete(fn);
    };
  })();

  /** Basic focus trap for overlays (nav, chat, command palette, demo) */
  function trapFocus(container, { onEscape } = {}) {
    const FOCUSABLE =
      'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])';
    const handler = (e) => {
      if (e.key === 'Escape' && onEscape) {
        e.preventDefault();
        onEscape();
        return;
      }
      if (e.key !== 'Tab') return;
      const nodes = $$(FOCUSABLE, container).filter(
        (el) => el.offsetParent !== null || el === document.activeElement
      );
      if (!nodes.length) return;
      const first = nodes[0];
      const last = nodes[nodes.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    container.addEventListener('keydown', handler);
    return () => container.removeEventListener('keydown', handler);
  }

  /* ========== INTRO ========== */
  function initIntro() {
    const intro = document.getElementById('intro');
    const body = document.getElementById('terminal-body');
    const enterBtn = document.getElementById('intro-enter');
    const laptop = document.getElementById('laptop');
    if (!intro || !body) return;

    if (sessionStorage.getItem('portfolio-entered') === '1') {
      finishIntro(true);
      return;
    }

    const lines = [
      { html: '<span class="prompt">➜</span> <span class="cmd">whoami</span>', delay: 380, type: true },
      { html: '<span class="out">roel-cabillo</span>', delay: 260 },
      { html: '<span class="prompt">➜</span> <span class="cmd">cat roles.txt</span>', delay: 480, type: true },
      { html: '<span class="gold">Full-Stack Developer</span>', delay: 200 },
      { html: '<span class="gold">Video Editor</span>', delay: 200 },
      { html: '<span class="gold">Interactive Web</span>', delay: 200 },
      { html: '<span class="prompt">➜</span> <span class="cmd">ls ./stack</span>', delay: 420, type: true },
      { html: '<span class="out">react  javascript  html  css  scss  tailwind  node  git</span>', delay: 280 },
      { html: '<span class="prompt">➜</span> <span class="cmd">./render --portfolio</span>', delay: 500, type: true },
      { html: '<span class="dim">compiling frames…</span>', delay: 360 },
      { html: '<span class="dim">syncing motion · cutting sequence…</span>', delay: 400 },
      { html: '<span class="ok">✓ ready</span> <span class="comment">// press Enter to open</span>', delay: 300 },
    ];

    let lineIndex = 0;
    let finishedTyping = false;
    let entered = false;

    function clearCursors() {
      body.querySelectorAll('.term-cursor').forEach((c) => c.remove());
    }

    function addLine(html, withCursor) {
      const p = document.createElement('p');
      p.className = 'term-line';
      p.innerHTML = html + (withCursor ? '<span class="term-cursor"></span>' : '');
      body.appendChild(p);
      body.scrollTop = body.scrollHeight;
      return p;
    }

    function typeNext() {
      if (lineIndex >= lines.length) {
        finishedTyping = true;
        clearCursors();
        const last = body.lastElementChild;
        if (last) last.innerHTML += '<span class="term-cursor"></span>';
        return;
      }

      const item = lines[lineIndex];
      clearCursors();

      if (prefersReducedMotion) {
        addLine(item.html, lineIndex === lines.length - 1);
        lineIndex += 1;
        typeNext();
        return;
      }

      if (item.type) {
        const temp = document.createElement('div');
        temp.innerHTML = item.html;
        const promptEl = temp.querySelector('.prompt');
        const cmdEl = temp.querySelector('.cmd');
        const promptHtml = promptEl
          ? `<span class="prompt">${promptEl.textContent}</span> `
          : '';
        const cmdText = cmdEl ? cmdEl.textContent : '';

        const p = addLine(
          promptHtml + '<span class="cmd"></span><span class="term-cursor"></span>',
          false
        );
        const cmdSpan = p.querySelector('.cmd');
        const cursor = p.querySelector('.term-cursor');
        let i = 0;

        const tick = () => {
          if (entered) return;
          if (i < cmdText.length) {
            cmdSpan.textContent += cmdText[i];
            i += 1;
            setTimeout(tick, 26 + Math.random() * 20);
          } else {
            cursor.remove();
            lineIndex += 1;
            setTimeout(typeNext, item.delay * 0.35);
          }
        };
        setTimeout(tick, 60);
      } else {
        addLine(item.html, false);
        lineIndex += 1;
        setTimeout(typeNext, item.delay);
      }
    }

    function onKey(e) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        enterPortfolio();
      }
    }

    function enterPortfolio() {
      if (entered) return;
      entered = true;

      document.removeEventListener('keydown', onKey);
      sessionStorage.setItem('portfolio-entered', '1');

      clearCursors();
      addLine('<span class="ok">→ opening portfolio…</span>', false);

      setTimeout(() => finishIntro(false), prefersReducedMotion ? 80 : 550);
    }

    function finishIntro(instant) {
      document.body.classList.remove('intro-active');
      document.removeEventListener('keydown', onKey);

      const hide = () => {
        intro.setAttribute('aria-hidden', 'true');
        intro.setAttribute('inert', '');
        // Move focus into the page for keyboard users who skipped/entered
        const main = document.getElementById('main');
        if (main && !main.hasAttribute('tabindex')) main.setAttribute('tabindex', '-1');
        main?.focus({ preventScroll: true });
      };

      if (instant) {
        intro.classList.add('is-done');
        hide();
        return;
      }

      intro.classList.add('is-done');
      setTimeout(hide, prefersReducedMotion ? 0 : 700);
    }

    setTimeout(typeNext, prefersReducedMotion ? 0 : 500);

    document.addEventListener('keydown', onKey);
    enterBtn?.addEventListener('click', enterPortfolio);
    document.getElementById('intro-skip')?.addEventListener('click', enterPortfolio);
    laptop?.addEventListener('click', () => {
      if (finishedTyping || prefersReducedMotion) enterPortfolio();
    });

    // Esc also skips the boot sequence
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && document.body.classList.contains('intro-active')) {
        enterPortfolio();
      }
    });
  }

  /* ========== HEADER ========== */
  function initHeader() {
    const header = document.querySelector('.site-header');
    if (!header) return;
    onScroll((y) => header.classList.toggle('is-scrolled', y > 8));
  }

  /* ========== NAV ========== */
  function initNav() {
    const toggle = document.querySelector('.nav-toggle');
    const nav = document.getElementById('nav');
    if (!toggle || !nav) return;

    let releaseTrap = null;

    const setOpen = (open) => {
      nav.classList.toggle('is-open', open);
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      document.body.style.overflow = open ? 'hidden' : '';

      if (releaseTrap) {
        releaseTrap();
        releaseTrap = null;
      }
      if (open) {
        releaseTrap = trapFocus(nav, {
          onEscape: () => {
            setOpen(false);
            toggle.focus();
          },
        });
        // Focus first link for keyboard users
        const first = nav.querySelector('a');
        first?.focus();
      }
    };

    toggle.addEventListener('click', () => {
      setOpen(toggle.getAttribute('aria-expanded') !== 'true');
    });

    nav.addEventListener('click', (event) => {
      if (event.target.closest('a')) setOpen(false);
    });

    mqDesktop.addEventListener('change', (event) => {
      if (event.matches) setOpen(false);
    });
  }

  /* ========== SCROLL SPY ========== */
  function initScrollSpy() {
    const links = [...document.querySelectorAll('.nav a[href^="#"]')];
    if (!links.length || !('IntersectionObserver' in window)) return;

    const byId = new Map(
      links.map((link) => [link.getAttribute('href').slice(1), link])
    );
    const sections = [...byId.keys()]
      .map((id) => document.getElementById(id))
      .filter(Boolean);

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          links.forEach((link) => link.removeAttribute('aria-current'));
          byId.get(entry.target.id)?.setAttribute('aria-current', 'true');
        });
      },
      { rootMargin: '-40% 0px -50% 0px' }
    );

    sections.forEach((section) => observer.observe(section));
  }

  /* ========== TYPEWRITER ========== */
  function initTypewriter() {
    const target = document.getElementById('role-text');
    if (!target || prefersReducedMotion) return;

    const roles = ['Full-Stack Developer', 'Video Editor', 'Interactive Web'];
    const TYPE_MS = 70;
    const DELETE_MS = 36;
    const HOLD_MS = 2200;
    const GAP_MS = 300;
    const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

    async function run() {
      let index = 0;
      await sleep(HOLD_MS);
      while (true) {
        const current = roles[index];
        for (let i = current.length; i >= 0; i--) {
          target.textContent = current.slice(0, i);
          await sleep(DELETE_MS);
        }
        await sleep(GAP_MS);
        index = (index + 1) % roles.length;
        const next = roles[index];
        for (let i = 1; i <= next.length; i++) {
          target.textContent = next.slice(0, i);
          await sleep(TYPE_MS);
        }
        await sleep(HOLD_MS);
      }
    }
    run();
  }

  /* ========== LIGHTBOX ========== */
  function initLightbox() {
    const dialog = document.getElementById('lightbox');
    if (!dialog || typeof dialog.showModal !== 'function') return;

    const image = document.getElementById('lightbox-img');
    const title = document.getElementById('lightbox-title');
    const closeButton = dialog.querySelector('.lightbox-close');

    document.querySelectorAll('.cert').forEach((button) => {
      button.addEventListener('click', () => {
        image.src = button.dataset.full;
        image.alt = button.dataset.alt || button.dataset.title || '';
        title.textContent = button.dataset.title || '';
        dialog.showModal();
      });
    });

    closeButton.addEventListener('click', () => dialog.close());

    dialog.addEventListener('click', (event) => {
      const box = dialog.getBoundingClientRect();
      const inside =
        event.clientX >= box.left &&
        event.clientX <= box.right &&
        event.clientY >= box.top &&
        event.clientY <= box.bottom;
      if (!inside) dialog.close();
    });

    dialog.addEventListener('close', () => {
      image.removeAttribute('src');
    });
  }

  /* ========== YEAR ========== */
  function initYear() {
    const year = document.getElementById('year');
    if (year) year.textContent = String(new Date().getFullYear());
  }

  /* ========== CHATBOT ========== */
  function initChatbot() {
    const root = document.getElementById('chatbot');
    if (!root) return;

    const toggle = root.querySelector('.chatbot-toggle');
    const panel = document.getElementById('chatbot-panel');
    const closeBtn = root.querySelector('.chatbot-close');
    const messages = document.getElementById('chatbot-messages');
    const form = document.getElementById('chatbot-form');
    const input = document.getElementById('chatbot-input');
    const suggestions = document.getElementById('chatbot-suggestions');

    const replies = [
      {
        keys: ['skill', 'tech', 'stack', 'tools', 'what can you', 'frontend', 'react'],
        answer:
          'I work across three areas:\n\n• Full-stack / Frontend — React, JavaScript, HTML5, CSS/SCSS, Tailwind, Bootstrap, Node.js, Git\n• Interactive web — spatial UI, web graphics, animation principles\n• Video — Animation NC II, keyframing, composition, narrative editing\n\nSee the Skills section for the full list.',
      },
      {
        keys: ['project', 'work', 'portfolio', 'built', 'game', 'app'],
        answer:
          'Featured projects include:\n\n• Lakbay Magellan — interactive travel portal (capstone)\n• Mangrove Monitoring — conservation dashboard with spatial previews\n• Data Warden — arcade game teaching real-time DB operations\n• Schema Defender DX — tower-defense web game\n\nScroll to Projects for details and screenshots.',
      },
      {
        keys: ['cv', 'resume', 'download', 'pdf'],
        answer:
          'You can download my CV anytime:\n\n→ Use the gold “Download CV” button in the header, hero, contact section, or footer.\n\nDirect link: assets/Roel-Cabillo-CV.pdf',
      },
      {
        keys: ['contact', 'email', 'reach', 'hire', 'linkedin', 'github', 'available', 'school', 'college', 'bsit'],
        answer:
          'I’m a 4th-year BSIT student at Davao del Norte State College, open to entry-level frontend roles.\n\nEmail: cabillo.roel@dnsc.edu.ph\n• LinkedIn: linkedin.com/in/roelcabillo\n• GitHub: github.com/roelcabillo\n\nOr use the Contact form at the bottom of the page.',
      },
      {
        keys: ['3d', 'three', 'webgl', 'spatial', 'interactive'],
        answer:
          'I explore interactive and 3D-inspired experiences on the web — spatial layouts, motion principles, and interfaces that feel dimensional. Check the 3D & Interactive skill card and projects that use spatial UI.',
      },
      {
        keys: ['video', 'edit', 'animation', 'motion', 'nc2'],
        answer:
          'I’m a video editor with Animation NC II certification. Focus areas: keyframing, composition, visual design, and story-driven editing. Happy to discuss motion or video work.',
      },
      {
        keys: ['hello', 'hi', 'hey', 'good morning', 'good afternoon'],
        answer:
          'Hi! I’m the portfolio assistant for Roel Cabillo. Ask me about skills, projects, the CV, or how to get in touch.',
      },
      {
        keys: ['who', 'about', 'roel', 'yourself'],
        answer:
          'Roel Cabillo is a Full-Stack Developer and Video Editor. He builds clean, responsive interfaces, ships interactive web experiences, and produces story-driven video content.',
      },
      {
        keys: ['cert', 'certificate', 'credential'],
        answer:
          'Certifications on this site:\n\n• Ethical Hacking\n• Cisco Packet Tracer\n• OJT Completion\n• Animation NC II\n\nClick any certificate card to view it full size.',
      },
    ];

    const fallback =
      'I can help with skills, projects, certifications, downloading the CV, or contact info. Try one of the quick buttons below, or ask something like “What are your skills?”';

    function setOpen(open) {
      panel.hidden = !open;
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute(
        'aria-label',
        open ? 'Close chat assistant' : 'Open chat assistant'
      );
      if (open) {
        if (!messages.children.length) {
          addMsg(
            'bot',
            'Hi! I’m Roel’s portfolio assistant. Ask about skills, projects, the CV, or how to contact him.'
          );
        }
        setTimeout(() => input.focus(), 40);
      }
    }

    function addMsg(role, text) {
      const el = document.createElement('div');
      el.className = `chat-msg ${role}`;
      const html = text
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/\n/g, '<br>')
        .replace(
          /assets\/Roel-Cabillo-CV\.pdf/g,
          '<a href="assets/Roel-Cabillo-CV.pdf" download="Roel-Cabillo-CV.pdf">Download CV (PDF)</a>'
        )
        .replace(
          /cabillo\.roel@dnsc\.edu\.ph/g,
          '<a href="mailto:cabillo.roel@dnsc.edu.ph">cabillo.roel@dnsc.edu.ph</a>'
        )
        .replace(
          /linkedin\.com\/in\/roelcabillo/g,
          '<a href="https://linkedin.com/in/roelcabillo" target="_blank" rel="noopener">linkedin.com/in/roelcabillo</a>'
        )
        .replace(
          /github\.com\/roelcabillo/g,
          '<a href="https://github.com/roelcabillo" target="_blank" rel="noopener">github.com/roelcabillo</a>'
        );
      el.innerHTML = html;
      messages.appendChild(el);
      messages.scrollTop = messages.scrollHeight;
    }

    function getReply(q) {
      const lower = q.toLowerCase();
      for (const item of replies) {
        if (item.keys.some((k) => lower.includes(k))) return item.answer;
      }
      return fallback;
    }

    function handleQuery(q) {
      const trimmed = q.trim();
      if (!trimmed) return;
      addMsg('user', trimmed);
      const reply = getReply(trimmed);
      setTimeout(() => addMsg('bot', reply), prefersReducedMotion ? 0 : 320);
    }

    toggle.addEventListener('click', () => {
      setOpen(toggle.getAttribute('aria-expanded') !== 'true');
    });
    closeBtn.addEventListener('click', () => setOpen(false));

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const q = input.value;
      input.value = '';
      handleQuery(q);
    });

    suggestions.addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-q]');
      if (!btn) return;
      handleQuery(btn.dataset.q);
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
        setOpen(false);
        toggle.focus();
      }
    });
  }

  /* ========== SCROLL PROGRESS ========== */
  function initScrollProgress() {
    let bar = document.getElementById('scroll-progress');
    if (!bar) {
      bar = document.createElement('div');
      bar.id = 'scroll-progress';
      bar.className = 'scroll-progress';
      bar.setAttribute('aria-hidden', 'true');
      document.body.prepend(bar);
    }
    onScroll((y, max) => {
      bar.style.width = `${max > 0 ? (y / max) * 100 : 0}%`;
    });
  }

  /* ========== TOAST ========== */
  function showToast(message) {
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = message;
    el.classList.add('is-show');
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => el.classList.remove('is-show'), 2200);
  }

  /* ========== THEME (night only) ========== */
  function initTheme() {
    const root = document.documentElement;
    const meta = document.querySelector('meta[name="theme-color"]');
    root.setAttribute('data-theme', 'dark');
    try { localStorage.removeItem('portfolio-theme'); } catch (_) {}
    if (meta) meta.setAttribute('content', '#000000');
  }

  /* ========== BACK TO TOP ========== */
  function initBackTop() {
    const btn = document.getElementById('back-top');
    if (!btn) return;

    onScroll((y) => btn.classList.toggle('is-visible', y > 480));
    btn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    });
  }

  /* ========== SCROLL REVEAL ========== */
  function initReveal() {
    const els = document.querySelectorAll('.reveal-up');
    if (!els.length) return;
    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      els.forEach((el) => el.classList.add('is-visible'));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );
    els.forEach((el) => io.observe(el));
  }

  /* ========== ANIMATED COUNTERS ========== */
  function initCounters() {
    const els = document.querySelectorAll('.proof-value[data-count]');
    if (!els.length) return;

    const animate = (el) => {
      const target = parseInt(el.getAttribute('data-count'), 10) || 0;
      const suffix = el.getAttribute('data-suffix') || '';
      if (prefersReducedMotion) {
        el.textContent = target + suffix;
        return;
      }
      const duration = 1100;
      const start = performance.now();
      const step = (now) => {
        const t = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - t, 3);
        el.textContent = Math.round(target * eased) + suffix;
        if (t < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };

    if (!('IntersectionObserver' in window)) {
      els.forEach(animate);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animate(entry.target);
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.5 }
    );
    els.forEach((el) => io.observe(el));
  }

  /* ========== PROJECT FILTERS ========== */
  function initProjectFilters() {
    const btns = [...document.querySelectorAll('.filter-btn')];
    const items = document.querySelectorAll('.project[data-category]');
    if (!btns.length || !items.length) return;

    // Treat as a tablist for screen readers
    const group = btns[0].parentElement;
    if (group) {
      group.setAttribute('role', 'tablist');
      group.setAttribute('aria-label', 'Filter projects');
    }

    const apply = (btn) => {
      const filter = btn.getAttribute('data-filter') || 'all';
      btns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', active ? 'true' : 'false');
        b.setAttribute('tabindex', active ? '0' : '-1');
        b.setAttribute('role', 'tab');
      });
      activeFilter = filter;
      refresh();
    };

    let activeFilter = 'all';
    const searchInput = document.getElementById('project-search');
    const emptyMsg = document.getElementById('project-empty');
    function refresh() {
      const q = (searchInput?.value || '').trim().toLowerCase();
      let visible = 0;
      items.forEach((item) => {
        const cat = item.getAttribute('data-category');
        const show = (activeFilter === 'all' || cat === activeFilter) &&
          (!q || item.textContent.toLowerCase().includes(q));
        item.classList.toggle('is-filtered-out', !show);
        item.toggleAttribute('hidden', !show);
        if (show) visible++;
      });
      if (emptyMsg) emptyMsg.hidden = visible !== 0;
    }
    searchInput?.addEventListener('input', refresh);

    btns.forEach((btn, index) => {
      btn.setAttribute('role', 'tab');
      btn.setAttribute('tabindex', btn.classList.contains('is-active') ? '0' : '-1');
      btn.setAttribute('aria-selected', btn.classList.contains('is-active') ? 'true' : 'false');

      btn.addEventListener('click', () => apply(btn));

      btn.addEventListener('keydown', (e) => {
        let next = null;
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
          next = btns[(index + 1) % btns.length];
        } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
          next = btns[(index - 1 + btns.length) % btns.length];
        } else if (e.key === 'Home') {
          next = btns[0];
        } else if (e.key === 'End') {
          next = btns[btns.length - 1];
        }
        if (next) {
          e.preventDefault();
          apply(next);
          next.focus();
        }
      });
    });
  }

  /* ========== SECTION DOTS ========== */
  function initSectionDots() {
    const dots = document.querySelectorAll('#section-dots a[data-section]');
    if (!dots.length) return;
    const map = {};
    dots.forEach((a) => {
      const id = a.getAttribute('data-section');
      const section = document.getElementById(id);
      if (section) map[id] = { link: a, section };
    });

    if (!('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = entry.target.id;
          dots.forEach((a) => a.classList.toggle('is-active', a.getAttribute('data-section') === id));
        });
      },
      { threshold: 0.35, rootMargin: '-15% 0px -45% 0px' }
    );
    Object.values(map).forEach(({ section }) => io.observe(section));
  }

  /* ========== COPY EMAIL ========== */
  function initCopyEmail() {
    const btn = document.getElementById('copy-email');
    if (!btn) return;
    btn.addEventListener('click', async () => {
      const email = btn.getAttribute('data-email') || '';
      try {
        await navigator.clipboard.writeText(email);
        showToast('Email copied to clipboard');
      } catch (e) {
        showToast(email);
      }
    });
  }

  /* ========== CONTACT FORM (mailto — real email) ========== */
  function initContactForm() {
    const form = document.getElementById('contact-form');
    if (!form) return;
    const emailBtn = document.getElementById('copy-email');
    const to = (emailBtn && emailBtn.getAttribute('data-email')) || 'cabillo.roel@dnsc.edu.ph';
    const status = document.getElementById('form-status');

    const setInvalid = (input, message) => {
      input.setAttribute('aria-invalid', 'true');
      input.classList.add('is-invalid');
      let err = input.parentElement?.querySelector('.field-error');
      if (!err && input.parentElement) {
        err = document.createElement('span');
        err.className = 'field-error';
        err.setAttribute('role', 'alert');
        input.parentElement.appendChild(err);
      }
      if (err) err.textContent = message;
    };

    const clearInvalid = (input) => {
      input.removeAttribute('aria-invalid');
      input.classList.remove('is-invalid');
      input.parentElement?.querySelector('.field-error')?.remove();
    };

    form.querySelectorAll('input, textarea').forEach((input) => {
      input.addEventListener('input', () => clearInvalid(input));
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const nameEl = form.querySelector('#cf-name');
      const emailEl = form.querySelector('#cf-email');
      const msgEl = form.querySelector('#cf-msg');
      const name = (nameEl?.value || '').trim();
      const email = (emailEl?.value || '').trim();
      const message = (msgEl?.value || '').trim();

      let firstBad = null;
      [nameEl, emailEl, msgEl].forEach(clearInvalid);

      if (!name) {
        setInvalid(nameEl, 'Name is required');
        firstBad = firstBad || nameEl;
      }
      if (!email) {
        setInvalid(emailEl, 'Email is required');
        firstBad = firstBad || emailEl;
      } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        setInvalid(emailEl, 'Enter a valid email address');
        firstBad = firstBad || emailEl;
      }
      if (!message) {
        setInvalid(msgEl, 'Message is required');
        firstBad = firstBad || msgEl;
      }

      if (firstBad) {
        firstBad.focus();
        showToast('Please fix the highlighted fields');
        return;
      }

      const subject = encodeURIComponent(`Portfolio inquiry from ${name}`);
      const body = encodeURIComponent(`Name: ${name}\nEmail: ${email}\n\n${message}`);
      window.location.href = `mailto:${to}?subject=${subject}&body=${body}`;
      showToast('Opening email client…');
      if (status) status.textContent = 'If your email client did not open, write to ' + to;
    });
  }

  /* ========== COMMAND PALETTE ========== */
  /* Cursor spotlight on cards */
  function initCardGlow() {
    if (prefersReducedMotion) return;
    document.addEventListener('pointermove', (e) => {
      const card = e.target.closest?.('.skill-card, .timeline-card, .cert, .project');
      if (!card) return;
      const r = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${e.clientX - r.left}px`);
      card.style.setProperty('--my', `${e.clientY - r.top}px`);
    }, { passive: true });
  }

  /* Header search button + "/" shortcut (opens the command palette) */
  function initSearchShortcuts() {
    const openPalette = () =>
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', ctrlKey: true, bubbles: true }));
    document.getElementById('header-search')?.addEventListener('click', openPalette);
    document.addEventListener('keydown', (e) => {
      const t = e.target;
      const typing = t instanceof HTMLElement && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName));
      if (e.key === '/' && !typing && !e.metaKey && !e.ctrlKey) {
        e.preventDefault();
        openPalette();
      }
    });
  }

  function initCommandPalette() {
    const overlay = document.getElementById('cmd-overlay');
    const input = document.getElementById('cmd-input');
    const list = document.getElementById('cmd-list');
    if (!overlay || !input || !list) return;

    const commands = [
      { id: 'home', label: 'Go to Home', hint: '#home', icon: 'H', action: () => scrollToId('home') },
      { id: 'about', label: 'Go to About', hint: '#about', icon: 'A', action: () => scrollToId('about') },
      { id: 'skills', label: 'Go to Skills', hint: '#skills', icon: 'S', action: () => scrollToId('skills') },
      { id: 'projects', label: 'Go to Projects', hint: '#projects', icon: 'P', action: () => scrollToId('projects') },
      { id: 'experience', label: 'Go to Experience', hint: '#experience', icon: 'E', action: () => scrollToId('experience') },
      { id: 'certs', label: 'Go to Certificates', hint: '#certificates', icon: 'C', action: () => scrollToId('certificates') },
      { id: 'contact', label: 'Go to Contact', hint: '#contact', icon: '✉', action: () => scrollToId('contact') },
      { id: 'cv', label: 'Download CV', hint: 'PDF', icon: '↓', action: () => {
        const a = document.createElement('a');
        a.href = 'assets/Roel-Cabillo-CV.pdf';
        a.download = 'Roel-Cabillo-CV.pdf';
        a.click();
        showToast('Downloading CV…');
      }},
      { id: 'email', label: 'Copy email', hint: 'clipboard', icon: '@', action: () => {
        const btn = document.getElementById('copy-email');
        if (btn) btn.click();
      }},
      { id: 'chat', label: 'Open assistant', hint: 'chat', icon: '💬', action: () => {
        const toggle = document.querySelector('.chatbot-toggle');
        if (toggle) toggle.click();
      }},
    ];

    let filtered = commands.slice();
    let activeIndex = 0;

    function scrollToId(id) {
      const el = document.getElementById(id);
      if (el) el.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    }

    function render() {
      list.innerHTML = '';
      if (!filtered.length) {
        list.innerHTML = '<li style="padding:1rem;color:var(--muted);font-size:1rem">No results</li>';
        return;
      }
      filtered.forEach((cmd, i) => {
        const li = document.createElement('li');
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'cmd-item' + (i === activeIndex ? ' is-active' : '');
        btn.setAttribute('role', 'option');
        btn.setAttribute('aria-selected', i === activeIndex ? 'true' : 'false');
        btn.innerHTML =
          '<span class="cmd-item-icon">' + cmd.icon + '</span>' +
          '<span class="cmd-item-label">' + cmd.label + '</span>' +
          '<span class="cmd-item-hint">' + cmd.hint + '</span>';
        btn.addEventListener('click', () => run(cmd));
        li.appendChild(btn);
        list.appendChild(li);
      });
    }

    function run(cmd) {
      close();
      setTimeout(() => cmd.action(), 60);
    }

    function open() {
      overlay.hidden = false;
      input.value = '';
      filtered = commands.slice();
      activeIndex = 0;
      render();
      setTimeout(() => input.focus(), 30);
    }

    function close() {
      overlay.hidden = true;
      input.value = '';
    }

    function isOpen() {
      return !overlay.hidden;
    }

    input.addEventListener('input', () => {
      const q = input.value.trim().toLowerCase();
      filtered = !q
        ? commands.slice()
        : commands.filter((c) => c.label.toLowerCase().includes(q) || c.hint.toLowerCase().includes(q) || c.id.includes(q));
      activeIndex = 0;
      render();
    });

    input.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        activeIndex = Math.min(activeIndex + 1, filtered.length - 1);
        render();
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        activeIndex = Math.max(activeIndex - 1, 0);
        render();
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (filtered[activeIndex]) run(filtered[activeIndex]);
      } else if (e.key === 'Escape') {
        e.preventDefault();
        close();
      }
    });

    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) close();
    });

    document.addEventListener('keydown', (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        // Don't open over the cinematic intro or live demo modal
        if (document.body.classList.contains('intro-active')) return;
        const demoModal = document.getElementById('demo-modal');
        if (demoModal && !demoModal.hidden) return;
        e.preventDefault();
        if (isOpen()) close();
        else open();
      }
      if (e.key === 'Escape' && isOpen()) close();
    });
  }


  /* ========== LIVE DEMO MODAL ========== */
  function initDemoModal() {
    const modal = document.getElementById('demo-modal');
    const frame = document.getElementById('demo-frame');
    const titleEl = document.getElementById('demo-modal-title');
    const closeBtn = document.getElementById('demo-modal-close');
    const openTab = document.getElementById('demo-open-tab');
    if (!modal || !frame) return;

    let lastTrigger = null;
    let releaseTrap = null;

    const open = (src, title, trigger) => {
      lastTrigger = trigger || document.activeElement;
      titleEl.textContent = title || 'Live demo';
      frame.src = src;
      if (openTab) openTab.href = src;
      modal.hidden = false;
      document.body.style.overflow = 'hidden';
      // Close competing UI
      const chatPanel = document.getElementById('chatbot-panel');
      const chatToggle = document.querySelector('.chatbot-toggle');
      if (chatPanel && !chatPanel.hidden) {
        chatPanel.hidden = true;
        chatToggle?.setAttribute('aria-expanded', 'false');
      }
      if (releaseTrap) releaseTrap();
      releaseTrap = trapFocus(modal, { onEscape: close });
      closeBtn?.focus();
    };

    const close = () => {
      modal.hidden = true;
      frame.src = 'about:blank';
      document.body.style.overflow = '';
      if (releaseTrap) {
        releaseTrap();
        releaseTrap = null;
      }
      if (lastTrigger && typeof lastTrigger.focus === 'function') {
        lastTrigger.focus();
        lastTrigger = null;
      }
    };

    document.querySelectorAll('.demo-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        open(btn.getAttribute('data-demo'), btn.getAttribute('data-title'), btn);
      });
    });

    closeBtn?.addEventListener('click', close);
    modal.addEventListener('click', (e) => {
      if (e.target === modal) close();
    });
  }

  /* ========== BOOT ========== */
  initIntro();
  initHeader();
  initNav();
  initScrollSpy();
  initTypewriter();
  initLightbox();
  initYear();
  initChatbot();
  initScrollProgress();
  initTheme();
  initBackTop();
  initReveal();
  initCounters();
  initProjectFilters();
  initSectionDots();
  initCopyEmail();
  initContactForm();
  initDemoModal();
  initCommandPalette();
  initCardGlow();
  initSearchShortcuts();
})();
