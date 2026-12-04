(() => {
  'use strict';

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const canHover = window.matchMedia('(hover: hover)').matches;
  const isMobile = () => window.matchMedia('(max-width: 880px)').matches;
  const store = {
    get(k, s = sessionStorage) { try { return s.getItem(k); } catch { return null; } },
    set(k, v, s = sessionStorage) { try { s.setItem(k, v); } catch { /* private mode */ } }
  };

  /* =======================================================
     Welcome curtain
     ======================================================= */
  const curtain = $('#welcomeCurtain');
  const t0 = performance.now();
  const seenCurtain = store.get('rg-curtain');
  const minShow = seenCurtain ? 450 : 2300;
  let ready = false;
  const readyCallbacks = [];
  const onReady = (fn) => (ready ? fn() : readyCallbacks.push(fn));

  if (seenCurtain && curtain) curtain.classList.add('quick');

  function hideCurtain() {
    if (ready) return;
    ready = true;
    curtain?.classList.add('slide-up');
    document.body.classList.add('ready');
    store.set('rg-curtain', '1');
    setTimeout(() => curtain?.remove(), 1200);
    readyCallbacks.splice(0).forEach((fn) => fn());
  }

  $('#skipCurtainBtn')?.addEventListener('click', (e) => { e.stopPropagation(); hideCurtain(); });
  curtain?.addEventListener('click', hideCurtain);
  window.addEventListener('load', () => setTimeout(hideCurtain, Math.max(0, minShow - (performance.now() - t0))));
  setTimeout(hideCurtain, seenCurtain ? 1200 : 3800); // safety cap

  /* =======================================================
     Mumbai clock
     ======================================================= */
  const mumbaiTime = () => new Date().toLocaleTimeString('en-IN', { timeZone: 'Asia/Kolkata', hour: 'numeric', minute: '2-digit' });
  function updateMumbaiTime() {
    const el = $('#mumbaiClock');
    if (el) el.textContent = `Mumbai • ${mumbaiTime()} IST`;
  }
  updateMumbaiTime();
  setInterval(updateMumbaiTime, 30000);

  /* =======================================================
     Toast + clipboard
     ======================================================= */
  const toastEl = $('#toast');
  let toastTimer;
  function toast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2200);
  }

  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.cssText = 'position:fixed;opacity:0;';
      document.body.appendChild(ta);
      ta.select();
      let ok = false;
      try { ok = document.execCommand('copy'); } catch { ok = false; }
      ta.remove();
      return ok;
    }
  }

  /* =======================================================
     Segmented control indicator (liquid pill)
     ======================================================= */
  function moveSeg(group) {
    const ind = $('.seg-indicator', group);
    const active = $('.active', group);
    if (!ind || !active) return;
    ind.style.width = `${active.offsetWidth}px`;
    ind.style.height = `${active.offsetHeight}px`;
    ind.style.transform = `translate(${active.offsetLeft}px, ${active.offsetTop}px)`;
  }
  const segs = $$('.seg');
  const refreshSegs = () => segs.forEach(moveSeg);

  function activateTab(btn) {
    const group = btn.closest('.seg');
    $$('button', group).forEach((b) => {
      const on = b === btn;
      b.classList.toggle('active', on);
      b.setAttribute('aria-selected', String(on));
    });
    moveSeg(group);
    if (group.scrollWidth > group.clientWidth) {
      btn.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'nearest', inline: 'center' });
    }
  }

  /* =======================================================
     Role lens
     ======================================================= */
  const roleProfiles = {
    all: {
      icon: '#icon-layers',
      eyebrow: 'OVERVIEW',
      title: 'Organized Execution + Creative Curiosity',
      summary: 'Hands-on internship deliverables (live website, letterheads, manuals, PPTs, Excel), CS & security builds, active reinsurance study, and visual media projects.',
      pills: [['ASN Advisors:', 'Live Site, Docs & Excel'], ['Learning:', 'Reinsurance & Finance Path'], ['Creative:', 'Riomista & Miniature Food ASMR']]
    },
    operations: {
      icon: '#icon-compass',
      eyebrow: 'OPS & REINSURANCE',
      title: 'Structured Workflows & Openness to New Domains',
      summary: 'Built a live site and legal-ops docs under ASN Advisors, and actively learning reinsurance, SQL, and Excel toward an MBA in Finance.',
      pills: [['Reinsurance:', 'Active Self-Study'], ['Docs & Excel:', 'Manuals, PPTs & Trackers'], ['Credentials:', 'CBRE PM & Yuva AI']]
    },
    security: {
      icon: '#icon-shield',
      eyebrow: 'TECH & SECURITY',
      title: 'Python, SQL & Security Foundations',
      summary: '8.90 CGPA CS grad with full-stack inventory work, a Python SIEM + honeypot prototype, and Deloitte & Goldman Sachs simulations.',
      pills: [['SIEM + Honeypot:', 'Log Parsing & Alerts'], ['Inventory App:', 'Normalized SQL DB'], ['Hackathons:', 'ISRO & Agentic AI']]
    },
    creative: {
      icon: '#icon-image',
      eyebrow: 'VISUAL & AI',
      title: 'Design, AI Video & Handmade Brand',
      summary: 'Creator of @miniaturefood-asmr11, founder of Riomista, 2nd-prize college photographer (2024), and co-author of Slice of Life.',
      pills: [['YouTube:', '@miniaturefood-asmr11'], ['Riomista:', '@_riomista_ & Storefront'], ['Arts:', '2nd Prize Photo & Book']]
    }
  };

  const roleContent = $('#roleContent');
  let roleSwapTimer;
  $$('.role-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      const data = roleProfiles[tab.dataset.role];
      if (!data || tab.classList.contains('active')) return;
      activateTab(tab);
      roleContent.classList.add('swap-out');
      clearTimeout(roleSwapTimer);
      roleSwapTimer = setTimeout(() => {
        $('#roleIconWrap').innerHTML = `<svg class="svg-icon md" aria-hidden="true"><use href="${data.icon}"></use></svg>`;
        $('#roleEyebrow').textContent = data.eyebrow;
        $('#roleTitle').textContent = data.title;
        $('#roleSummary').textContent = data.summary;
        const wrap = $('#roleDeliverables');
        wrap.replaceChildren(...data.pills.map(([k, v]) => {
          const d = document.createElement('div');
          d.className = 'deliverable-pill';
          const s = document.createElement('strong');
          s.textContent = k;
          d.append(s, ` ${v}`);
          return d;
        }));
        roleContent.classList.remove('swap-out');
      }, reducedMotion ? 0 : 260);
    });
  });

  /* =======================================================
     Project filter (animated)
     ======================================================= */
  $$('.filter-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (btn.classList.contains('active')) return;
      activateTab(btn);
      const filter = btn.dataset.filter;
      const cards = $$('.project-card');
      const hiding = cards.filter((c) => !(filter === 'all' || c.dataset.category === filter) && c.style.display !== 'none');
      const showing = cards.filter((c) => (filter === 'all' || c.dataset.category === filter) && c.style.display === 'none');
      hiding.forEach((c) => { c.classList.remove('is-in'); c.classList.add('is-out'); });
      setTimeout(() => {
        hiding.forEach((c) => { c.style.display = 'none'; c.classList.remove('is-out'); });
        showing.forEach((c, i) => {
          c.style.display = '';
          c.style.animationDelay = `${i * 70}ms`;
          c.classList.remove('is-in');
          void c.offsetWidth;
          c.classList.add('is-in');
        });
      }, hiding.length && !reducedMotion ? 300 : 0);
    });
  });

  /* =======================================================
     Tech / UX lens flip
     ======================================================= */
  $$('.lens-toggle').forEach((btn) => {
    btn.addEventListener('click', () => {
      const box = document.getElementById(btn.dataset.target);
      if (!box) return;
      const tech = $('.view-tech', box);
      const ux = $('.view-ux', box);
      const label = $('span', btn);
      const isTech = !tech.classList.contains('hidden');
      btn.classList.toggle('spin');
      box.classList.remove('flip-in');
      box.classList.add('flip-out');
      setTimeout(() => {
        tech.classList.toggle('hidden', isTech);
        ux.classList.toggle('hidden', !isTech);
        if (label) label.textContent = isTech ? 'Tech' : 'UX';
        btn.setAttribute('aria-label', `Switch to ${isTech ? 'Tech' : 'UX'} view`);
        box.classList.remove('flip-out');
        box.classList.add('flip-in');
      }, reducedMotion ? 0 : 220);
    });
  });

  /* =======================================================
     Lightbox
     ======================================================= */
  const lightbox = $('#photoLightbox');
  let lightboxOpener = null;
  function openLightbox() {
    if (!lightbox) return;
    lightboxOpener = document.activeElement;
    lightbox.classList.add('open');
    lightbox.setAttribute('aria-hidden', 'false');
    setTimeout(() => $('#closeLightboxBtn')?.focus(), 50);
  }
  function closeLightbox() {
    if (!lightbox?.classList.contains('open')) return;
    lightbox.classList.remove('open');
    lightbox.setAttribute('aria-hidden', 'true');
    lightboxOpener?.focus?.();
  }
  $('#openLightboxBtn')?.addEventListener('click', openLightbox);
  $('#closeLightboxBtn')?.addEventListener('click', closeLightbox);
  $('#closeLightboxBg')?.addEventListener('click', closeLightbox);

  /* =======================================================
     Copy email (contact)
     ======================================================= */
  const copyBtn = $('#copyEmailBtn');
  copyBtn?.addEventListener('click', async () => {
    const ok = await copyText(copyBtn.dataset.email);
    const label = $('span', copyBtn);
    if (ok) {
      copyBtn.classList.add('copied');
      if (label) label.textContent = 'Copied ✓';
      toast('Email copied — talk soon! ✉️');
      setTimeout(() => { copyBtn.classList.remove('copied'); if (label) label.textContent = 'Copy Email'; }, 1800);
    } else {
      toast(`Email: ${copyBtn.dataset.email}`);
    }
  });

  /* =======================================================
     Scroll reveal + count-up
     ======================================================= */
  const revealObs = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      el.classList.add('visible');
      revealObs.unobserve(el);
      // Once revealed, drop the reveal transition so hover effects feel instant.
      const done = (e) => {
        if (e.target !== el || e.propertyName !== 'opacity') return;
        el.classList.remove('reveal', 'visible');
        el.style.removeProperty('--d');
        el.removeEventListener('transitionend', done);
      };
      el.addEventListener('transitionend', done);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
  $$('.reveal').forEach((el) => revealObs.observe(el));

  function countUp(el) {
    const target = parseFloat(el.dataset.count);
    const dec = Number(el.dataset.decimals || 0);
    const suffix = el.dataset.suffix || '';
    if (reducedMotion || Number.isNaN(target)) return;
    const dur = 1500;
    const start = performance.now();
    const step = (now) => {
      const p = Math.min(1, (now - start) / dur);
      const eased = 1 - Math.pow(1 - p, 4);
      el.textContent = (target * eased).toFixed(dec) + suffix;
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
  onReady(() => {
    const countObs = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        setTimeout(() => countUp(e.target), 700);
        countObs.unobserve(e.target);
      });
    }, { threshold: 0.6 });
    $$('[data-count]').forEach((el) => countObs.observe(el));
  });

  /* =======================================================
     Card spotlight + portrait tilt (pointer devices)
     ======================================================= */
  if (canHover && !reducedMotion) {
    $$('.card, .metric-box').forEach((card) => {
      card.addEventListener('pointermove', (e) => {
        const r = card.getBoundingClientRect();
        card.style.setProperty('--mx', `${e.clientX - r.left}px`);
        card.style.setProperty('--my', `${e.clientY - r.top}px`);
      });
    });

    const portrait = $('#portraitCard');
    const wrap = $('.hero-portrait-wrap');
    if (portrait && wrap) {
      wrap.addEventListener('pointermove', (e) => {
        const r = wrap.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        portrait.style.transform = `rotateY(${x * 10}deg) rotateX(${-y * 10}deg)`;
      });
      wrap.addEventListener('pointerleave', () => { portrait.style.transform = ''; });
    }
  }

  /* =======================================================
     Navigation: desktop indicator, mobile liquid dock, scroll spy
     ======================================================= */
  const navLinks = $$('#navLinks a');
  const navIndicator = $('#navIndicator');
  const dock = $('#dock');
  const dockBlob = $('#dockBlob');
  const dockItems = $$('.dock-item');
  let currentSection = 'home';

  function placeNavIndicator() {
    const active = navLinks.find((a) => a.classList.contains('active'));
    if (!navIndicator) return;
    if (!active) { navIndicator.classList.remove('show'); return; }
    navIndicator.style.width = `${active.offsetWidth}px`;
    navIndicator.style.transform = `translateX(${active.offsetLeft}px)`;
    navIndicator.classList.add('show');
  }

  function placeDockBlob() {
    const active = dockItems.find((a) => a.classList.contains('active'));
    if (!active || !dockBlob) return;
    dockBlob.style.left = `${active.offsetLeft}px`;
    dockBlob.style.width = `${active.offsetWidth}px`;
  }

  // Follow the item while its label expands, so the blob "pours" into place.
  let blobRaf;
  function trackDockBlob(duration = 520) {
    cancelAnimationFrame(blobRaf);
    const start = performance.now();
    const loop = (now) => {
      placeDockBlob();
      if (now - start < duration) blobRaf = requestAnimationFrame(loop);
    };
    blobRaf = requestAnimationFrame(loop);
  }

  function setActiveSection(id, { squish = true } = {}) {
    if (!id || id === currentSection) return;
    currentSection = id;
    navLinks.forEach((a) => a.classList.toggle('active', a.dataset.section === id));
    placeNavIndicator();
    dockItems.forEach((a) => {
      const on = a.dataset.section === id;
      a.classList.toggle('active', on);
      if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    });
    if (dockBlob && squish && !reducedMotion) {
      dockBlob.classList.remove('squish');
      void dockBlob.offsetWidth;
      dockBlob.classList.add('squish');
    }
    trackDockBlob();
  }

  const sectionMap = { home: 'home', 'role-fit': 'home', experience: 'experience', projects: 'projects', creative: 'creative', contact: 'contact' };
  let lockSpyUntil = 0;
  const spy = new IntersectionObserver((entries) => {
    if (performance.now() < lockSpyUntil) return;
    entries.forEach((e) => { if (e.isIntersecting) setActiveSection(sectionMap[e.target.id]); });
  }, { rootMargin: '-45% 0px -50% 0px' });
  Object.keys(sectionMap).forEach((id) => { const el = document.getElementById(id); if (el) spy.observe(el); });

  // Clicking a nav item: activate immediately and keep the spy quiet while scrolling.
  [...navLinks, ...dockItems].forEach((a) => {
    a.addEventListener('click', () => {
      lockSpyUntil = performance.now() + 900;
      setActiveSection(a.dataset.section);
    });
  });

  // Liquid ripple on dock taps
  $$('.dock-item, .dock-ai').forEach((el) => {
    el.addEventListener('pointerdown', (e) => {
      if (reducedMotion) return;
      const r = el.getBoundingClientRect();
      const size = Math.max(r.width, r.height);
      const rip = document.createElement('span');
      rip.className = 'ripple';
      rip.style.cssText = `width:${size}px;height:${size}px;left:${e.clientX - r.left - size / 2}px;top:${e.clientY - r.top - size / 2}px;`;
      el.appendChild(rip);
      setTimeout(() => rip.remove(), 650);
    });
  });

  // Scroll: progress bar, compact navbar, compact dock on scroll-down
  const progress = $('#scrollProgress');
  const navbar = $('#navbar');
  let lastY = window.scrollY;
  let ticking = false;
  function onScroll() {
    const y = window.scrollY;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    if (progress) progress.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
    navbar?.classList.toggle('scrolled', y > 40);
    if (dock) {
      if (y > lastY + 6 && y > 200) dock.classList.add('compact');
      else if (y < lastY - 6) dock.classList.remove('compact');
    }
    if (max > 0 && y >= max - 4 && performance.now() > lockSpyUntil) setActiveSection('contact');
    lastY = y;
    ticking = false;
  }
  window.addEventListener('scroll', () => {
    if (!ticking) { ticking = true; requestAnimationFrame(onScroll); }
  }, { passive: true });

  const relayout = () => { refreshSegs(); placeNavIndicator(); placeDockBlob(); };
  window.addEventListener('resize', relayout);
  window.addEventListener('load', relayout);
  document.fonts?.ready.then(relayout);
  onReady(() => { relayout(); setTimeout(relayout, 900); });
  relayout();
  onScroll();

  /* =======================================================
     AI Assistant — warm, conversational, context-aware
     ======================================================= */
  const ai = {
    drawer: $('#aiDrawer'),
    backdrop: $('#aiBackdrop'),
    messages: $('#aiMessages'),
    prompts: $('#aiPrompts'),
    form: $('#aiForm'),
    input: $('#aiInput'),
    send: $('#aiSend'),
    status: $('#aiStatus')
  };

  const EMAIL = 'guravria21@gmail.com';
  const ACT = {
    mail: { type: 'link', label: '✉️ Email Ria in Gmail', href: `https://mail.google.com/mail/?view=cm&fs=1&to=${EMAIL}&su=${encodeURIComponent('Hello Ria — from your portfolio')}` },
    copy: { type: 'copy', label: 'Copy email', value: EMAIL },
    linkedin: { type: 'link', label: 'LinkedIn', href: 'https://linkedin.com/in/ria-g-a3494935b' },
    github: { type: 'link', label: 'GitHub', href: 'https://github.com/guravria' },
    resume: { type: 'link', label: '📄 Download resume', href: 'Ria Gurav Resume.pdf', download: true },
    store: { type: 'link', label: '🌷 Visit the store', href: 'https://riomista.vercel.app' },
    insta: { type: 'link', label: '@_riomista_', href: 'https://instagram.com/_riomista_' },
    youtube: { type: 'link', label: '▶ Watch on YouTube', href: 'https://youtube.com/@miniaturefood-asmr11' },
    medium: { type: 'link', label: '✍️ Read her Medium blog', href: 'https://medium.com/@guravria21' },
    goProjects: { type: 'scroll', label: 'Show me the projects', target: '#projects' },
    goExp: { type: 'scroll', label: 'Jump to experience', target: '#experience' },
    goCreative: { type: 'scroll', label: 'See the creative lab', target: '#creative' },
    photo: { type: 'photo', label: '📸 Open the winning photo' }
  };

  const partOfDay = () => {
    const h = new Date().getHours();
    if (h < 5) return 'Hey, night owl';
    if (h < 12) return 'Good morning';
    if (h < 17) return 'Good afternoon';
    return 'Good evening';
  };

  // Each intent: strong (weight 3), keys (1.5), weak (0.6) keywords.
  // `say` returns one or more variants; each variant is a list of chat bubbles.
  const INTENTS = [
    {
      id: 'greeting',
      keys: ['hi', 'hello', 'hey', 'hii', 'hiii', 'heyy', 'hiya', 'namaste', 'hola', 'yo', 'greetings', 'good morning', 'good evening', 'good afternoon', 'sup'],
      say: (c) => [[`${partOfDay()}${c.name ? `, ${c.name}` : ''}! 😊 Lovely to have you here.`, 'What would you like to know about Ria? Her work, her projects, or the creative side — I’m happy to chat about any of it.']],
      chips: ['Tell me about Ria', 'Her experience', 'Creative side']
    },
    {
      id: 'howareyou',
      strong: ['how are you', 'how r u', 'how are u', 'how is it going', 'hows it going', 'how you doing', 'whats up', 'what is up'],
      say: () => [
        ['I’m doing really well, thanks for asking! 🌿', 'It always makes my day when someone stops by Ria’s little corner of the internet. What can I help you with?'],
        ['All good here — thank you! ☺️', 'I’ve been waiting for someone curious to show up. What would you like to know?']
      ]
    },
    {
      id: 'whoareyou',
      strong: ['who are you', 'what are you', 'are you real', 'are you human', 'are you ria', 'are you a bot', 'is this ria', 'your name', 'are you ai'],
      keys: ['bot', 'chatgpt', 'robot'],
      say: () => [['I’m Ria’s portfolio assistant — a small, friendly guide she set up so you can get quick answers any time. ✨', 'I’m not Ria herself, but I know her work pretty well. For anything personal or more detailed, she’d genuinely love to hear from you directly.']],
      actions: ['mail'],
      chips: ['What can you tell me?', 'Tell me about Ria']
    },
    {
      id: 'help',
      strong: ['what can you do', 'what can i ask', 'what do you know', 'help me', 'what can you tell me'],
      keys: ['help', 'options', 'menu', 'topics'],
      say: () => [['Happy to help! Here’s what I know best:', '💼 Her **experience** — ASN Advisors internship, Deloitte & Goldman Sachs simulations\n🚀 Her **projects** — inventory system, SIEM honeypot, AR research\n🎨 Her **creative side** — Riomista, the AI food channel, photography, her book & **Medium blog**\n📈 **Reinsurance** and her finance goals\n✉️ How to **reach her**', 'Just ask in your own words — no need to be formal. 🙂']]
    },
    {
      id: 'thanks',
      strong: ['thank you', 'thanks a lot', 'thank u'],
      keys: ['thanks', 'thx', 'ty', 'tysm', 'appreciate', 'appreciated'],
      weak: ['great', 'awesome', 'cool', 'nice', 'perfect', 'amazing', 'helpful', 'wonderful', 'lovely'],
      say: (c) => [
        [`You’re so welcome${c.name ? `, ${c.name}` : ''}! 💜`, 'Anything else you’d like to know? I’m right here.'],
        ['Aw, happy I could help! 😊', 'And if you’d like to talk to Ria herself, her inbox is always open.']
      ]
    },
    {
      id: 'bye',
      strong: ['see you', 'see ya', 'good night', 'take care', 'talk later'],
      keys: ['bye', 'goodbye', 'byee', 'cya', 'gn', 'later'],
      say: () => [['Thanks so much for stopping by! 🌸', 'Wishing you a lovely day — and if anything comes up, Ria’s just an email away.']],
      actions: ['mail']
    },
    {
      id: 'about',
      exact: ['about', 'tell me about her', 'about her', 'tell me about ria', 'about ria', 'tell me more about ria', 'who is ria', 'who is she', 'tell me about her please'],
      strong: ['who is ria', 'who is she', 'introduce her', 'introduce ria'],
      keys: ['introduction', 'summary', 'overview', 'background', 'herself', 'bio'],
      weak: ['ria', 'about'],
      say: () => [
        ['Ria is a **Computer Science graduate from Mumbai** (8.90 CGPA) who loves bringing order to things — and then making them look beautiful. ✨', 'She blends Python, SQL and Excel with hands-on web & legal-ops work, is actively learning **reinsurance** and finance, and runs two creative ventures: **Riomista** and an **AI miniature food ASMR** channel.'],
        ['In short? Ria is a rare mix of **structured** and **creative**. 🌷', 'She’s a Mumbai-based CS grad (8.90 CGPA) who has built live websites and operations docs, is studying **reinsurance & finance**, and also runs a handmade brand called **Riomista** plus an AI food video channel.']
      ],
      more: ['What I find lovely about her path is how both sides feed each other — careful, detail-oriented systems work, and a genuine eye for visuals.', 'Would you like to hear about her experience next?'],
      offer: 'internship',
      chips: ['Her experience', 'Projects', 'Creative side']
    },
    {
      id: 'education',
      strong: ['bsc cs', 'computer science'],
      keys: ['cgpa', 'gpa', 'degree', 'college', 'studied', 'study', 'bsc', 'graduate', 'graduated', 'education', 'marks', 'university', 'grades', 'academics', 'qualification', 'qualifications', 'score'],
      say: () => [['Ria graduated with a **BSc in Computer Science** — with an impressive **8.90 CGPA**. 🎓', 'Alongside her degree she collected 7+ tech, PM and AI credentials, and she’s planning an **MBA in Finance** next.']],
      more: ['During her studies she built an inventory management system, a SIEM + honeypot prototype, and wrote a research paper on AR in education.', 'Shall I walk you through those projects?'],
      offer: 'projects',
      chips: ['Credentials', 'Reinsurance goals', 'Projects']
    },
    {
      id: 'skills',
      strong: ['tech stack', 'good at', 'skill set'],
      keys: ['skills', 'skill', 'tools', 'python', 'sql', 'excel', 'stack', 'technologies', 'technology', 'languages', 'programming', 'software', 'expertise', 'proficient'],
      say: () => [['Her core toolkit is **Python, SQL and Excel**. 🛠️', 'On top of that: building websites, documentation (manuals, letterheads, PPT decks), security basics like log parsing and threat detection, UX research — and visual work like photography and AI video.']],
      more: ['She’s the kind of person who builds the tracker *and* then makes sure everyone else finds it easy to use. 🙂'],
      chips: ['Projects', 'Her experience', 'Why hire Ria?']
    },
    {
      id: 'reinsurance',
      strong: ['mba in finance', 'reinsurance'],
      keys: ['insurance', 'finance', 'financial', 'mba', 'analyst', 'future', 'goal', 'goals', 'plans', 'plan', 'ambition', 'aspiration', 'career', 'learning'],
      weak: ['learn', 'next'],
      say: () => [['Reinsurance is something Ria is genuinely excited about! 📈', 'She’s actively self-studying reinsurance and finance, sharpening her SQL and Excel along the way, with an **MBA in Finance** as her next big goal. She loves learning new domains — so analyst or operations learning roles in this space are right up her alley.']],
      more: ['Her CS background gives her a real edge here: she’s comfortable with data, structured workflows and documentation — exactly what risk and operations teams rely on.', 'Her Goldman Sachs internal audit simulation (risk governance, audit controls, compliance) ties in nicely too.'],
      chips: ['What roles is she open to?', 'Goldman Sachs simulation', 'How to contact her']
    },
    {
      id: 'internship',
      strong: ['asn advisors', 'work experience', 'legal documentation'],
      keys: ['intern', 'internship', 'internships', 'asn', 'advisors', 'legal', 'documentation', 'letterhead', 'letterheads', 'manual', 'manuals', 'ppt', 'experience', 'job', 'worked'],
      weak: ['work'],
      say: () => [['Ria did a **1-month internship in Mumbai** as a Web, Operations & Legal Documentation Intern, under legal counsel at **ASN Advisors**. 💼', 'In that time she built a **live website** and designed official letterheads, operational manuals, PPT decks and Excel tracking sheets — real deliverables, actually in use.']],
      more: ['She’s also completed two virtual job simulations through Forage — **Deloitte** (cyber security) and **Goldman Sachs** (internal audit).', 'Want me to tell you about those?'],
      offer: 'simulations',
      actions: ['goExp'],
      chips: ['Simulations', 'Projects', 'Skills']
    },
    {
      id: 'simulations',
      keys: ['simulation', 'simulations', 'forage', 'virtual'],
      say: () => [['She’s completed two Forage job simulations:', '🔐 **Deloitte – Cyber Security** (03/2026): threat detection, vulnerability analysis, and a Python SIEM + honeypot prototype parsing live logs.\n📋 **Goldman Sachs – Internal Audit**: risk governance, audit controls and compliance workflows.']],
      chips: ['SIEM & honeypot', 'Reinsurance goals', 'Credentials']
    },
    {
      id: 'deloitte',
      strong: ['cyber security', 'cybersecurity'],
      keys: ['deloitte', 'cyber', 'security', 'threat', 'threats', 'vulnerability', 'vulnerabilities', 'hacking'],
      say: () => [['In the **Deloitte Cyber Security simulation** (Forage, March 2026), Ria worked on threat detection and vulnerability analysis. 🔐', 'She took it a step further and built a **Python SIEM + honeypot prototype** that parses live logs — it’s one of her featured projects.']],
      actions: ['goProjects'],
      chips: ['SIEM & honeypot', 'Goldman Sachs simulation']
    },
    {
      id: 'goldman',
      strong: ['goldman sachs', 'internal audit'],
      keys: ['goldman', 'sachs', 'audit', 'risk', 'compliance', 'governance', 'controls'],
      say: () => [['Her **Goldman Sachs Internal Audit simulation** covered risk governance, audit controls and compliance workflows. 📋', 'It pairs really well with her interest in reinsurance and finance — careful, structured thinking about risk.']],
      chips: ['Reinsurance goals', 'Deloitte cyber security']
    },
    {
      id: 'projects',
      strong: ['selected builds', 'side projects'],
      keys: ['projects', 'project', 'builds', 'built', 'github', 'repo', 'repos', 'code', 'coding', 'portfolio'],
      weak: ['build', 'made'],
      say: () => [['Here are her three selected builds: 🚀', '📦 **Intelligent Inventory System** — Python + SQL, real-time stock tracking with normalized tables\n🛡️ **SIEM & Honeypot** — decoy endpoints, live log parsing and automated alerts\n🥽 **AR in Education** — research on how AR supports spatial memory and learning', 'Which one would you like to hear more about?']],
      actions: ['goProjects', 'github'],
      chips: ['Inventory system', 'SIEM & honeypot', 'AR research']
    },
    {
      id: 'inventory',
      strong: ['inventory system', 'inventory management'],
      keys: ['inventory', 'stock', 'warehouse', 'database', 'normalized'],
      say: () => [['The **Intelligent Inventory System** is a full-stack Python + SQL project. 📦', 'It tracks stock in real time with properly normalized tables and fast queries — and on the UX side she kept the stock entry and monitoring screens clean and low-friction.']],
      actions: ['github'],
      chips: ['SIEM & honeypot', 'AR research', 'Skills']
    },
    {
      id: 'siem',
      strong: ['siem & honeypot', 'siem and honeypot'],
      keys: ['siem', 'honeypot', 'logs', 'log', 'alerts', 'decoy'],
      say: () => [['The **SIEM & Honeypot System** sets up simulated decoy endpoints, parses live logs in Python, and fires automated alerts. 🛡️', 'My favourite part: she designed the alert summaries so suspicious activity stands out fast — security that’s actually readable.']],
      actions: ['github'],
      chips: ['Deloitte cyber security', 'Inventory system', 'AR research']
    },
    {
      id: 'ar',
      strong: ['ar research', 'augmented reality', 'ar in education', 'research paper'],
      keys: ['ar', 'augmented', 'research', 'paper', 'spatial', 'vr'],
      say: () => [['Ria wrote a **research paper on AR in Education**. 🥽', 'It looks at how augmented reality supports spatial memory and learning retention — with interactive visual learning concepts designed around the student’s experience.']],
      actions: ['medium'],
      chips: ['Inventory system', 'Her book', 'Creative side']
    },
    {
      id: 'creative',
      strong: ['creative side', 'creative work', 'visual lab'],
      keys: ['creative', 'creativity', 'art', 'arts', 'design', 'designs', 'visual', 'visuals', 'ventures'],
      say: () => [['Oh, this is the fun part! 🎨', 'Ria runs **Riomista** (a handmade pipe-cleaner flower & gifting brand), creates **AI miniature food ASMR** videos on YouTube, won **2nd prize** in college photography (2024), co-authored a book, **Slice of Life**, and writes blogs on **Medium**.', 'Which one sounds most interesting to you?']],
      actions: ['goCreative'],
      chips: ['Riomista', 'AI food channel', 'Her Medium blog', 'Photography']
    },
    {
      id: 'riomista',
      strong: ['pipe cleaner', 'pipe-cleaner'],
      keys: ['riomista', 'flowers', 'flower', 'handmade', 'gift', 'gifting', 'gifts', 'store', 'shop', 'brand', 'bouquet', 'bouquets', 'crafts', 'craft', 'instagram', 'business', 'storefront', 'order'],
      say: () => [['**Riomista** is Ria’s very own handmade brand! 🌷', 'She crafts pipe-cleaner flowers and gifts, and runs a live storefront for it — you can also find it on Instagram at @_riomista_.']],
      more: ['It’s a lovely example of both her sides together: the creative craft, and the operations of actually running a little brand — storefront, orders and all.'],
      actions: ['store', 'insta'],
      chips: ['AI food channel', 'Photography', 'How to contact her']
    },
    {
      id: 'youtube',
      strong: ['ai video', 'miniature food', 'food channel', 'ai food'],
      keys: ['youtube', 'asmr', 'miniature', 'food', 'channel', 'video', 'videos', 'shorts', 'cooking', 'content', 'creator'],
      say: () => [
        ['Ah, the tiny food channel! 🍳✨', 'On **@miniaturefood-asmr11**, Ria makes short vertical AI-generated miniature cooking videos — with crisp sound pacing and carefully crafted visual prompts. They’re oddly calming to watch.'],
        ['That’s **@miniaturefood-asmr11** — one of my favourite things she makes! 🍜', 'Short, vertical AI-generated videos of miniature cooking, with satisfying ASMR sound pacing. Perfect for a calm little break.']
      ],
      actions: ['youtube'],
      chips: ['Riomista', 'Photography', 'Her book']
    },
    {
      id: 'photography',
      keys: ['photo', 'photos', 'photography', 'photographer', 'prize', 'camera', 'competition', 'award', 'awards', 'won', 'picture', 'pictures', 'winning'],
      say: () => [['Ria won **2nd prize** in her college photography competition in 2024! 📸', 'The winning frame is right here on the site — want to take a look?']],
      actions: ['photo'],
      chips: ['Riomista', 'Her book', 'AI food channel']
    },
    {
      id: 'book',
      strong: ['slice of life', 'co author', 'co-author'],
      keys: ['book', 'books', 'author', 'writing', 'write', 'wrote', 'published', 'coauthor', 'writer'],
      say: () => [['She’s a published co-author! 📚 Ria contributed to **Slice of Life** (2024).', 'She also writes blogs on **Medium** — writing, photography, video, crafts… she really does bring a creative streak to everything.']],
      actions: ['medium'],
      chips: ['Her Medium blog', 'Photography', 'Riomista']
    },
    {
      id: 'blog',
      strong: ['her blog', 'medium blog', 'medium page', 'blog posts'],
      keys: ['blog', 'blogs', 'blogging', 'medium', 'article', 'articles', 'writes'],
      weak: ['read', 'posts', 'post'],
      say: () => [
        ['Yes! Ria writes blogs on **Medium** ✍️', 'It’s where she shares her thoughts on tech, learning, AR in education and whatever she’s exploring at the moment. Grab a cup of chai and have a read. ☕'],
        ['You’ll find Ria’s writing on her **Medium** page ✍️', 'Blogs on tech, learning and the things she’s curious about — including her work on AR in education.']
      ],
      actions: ['medium'],
      chips: ['AR research', 'Her book', 'Creative side']
    },
    {
      id: 'certs',
      strong: ['agentic ai', 'yuva ai', 'isro hackathon'],
      keys: ['certificate', 'certificates', 'certification', 'certifications', 'certified', 'credentials', 'credential', 'cbre', 'yuva', 'isro', 'hackathon', 'hackathons', 'agentic', 'courses', 'course', 'achievements', 'achievement'],
      say: () => [['She has **7+ tech, PM and AI credentials**. 🏅', 'Including the **CBRE Project Management simulation**, **Yuva AI**, the **ISRO Hackathon**, **Agentic AI**, and **Excel** — plus the Deloitte and Goldman Sachs simulations.']],
      chips: ['Simulations', 'Education', 'Download resume']
    },
    {
      id: 'contact',
      strong: ['get in touch', 'reach out', 'reach her', 'contact her', 'contact ria', 'how to contact', 'email id', 'email address'],
      keys: ['contact', 'email', 'mail', 'reach', 'connect', 'hire', 'hiring', 'linkedin', 'talk', 'message', 'collaborate', 'collaboration', 'touch', 'dm', 'gmail'],
      say: (c) => [[`The best way to reach Ria is by email: **${EMAIL}** ✉️`, `She’s also on LinkedIn. She’d genuinely love to hear from you${c.name ? `, ${c.name}` : ''} — whether it’s a role, a collaboration, or just a hello.`]],
      actions: ['mail', 'copy', 'linkedin'],
      chips: ['Download resume', 'What roles is she open to?']
    },
    {
      id: 'resume',
      keys: ['resume', 'cv', 'pdf', 'download', 'biodata'],
      say: () => [['Of course! Here’s Ria’s resume 📄', 'It has her education, experience and credentials all in one place.']],
      actions: ['resume'],
      chips: ['How to contact her', 'Why hire Ria?']
    },
    {
      id: 'roles',
      strong: ['open to', 'looking for', 'job roles', 'kind of role', 'type of role'],
      keys: ['roles', 'role', 'available', 'availability', 'opportunity', 'opportunities', 'position', 'positions', 'vacancy', 'fit', 'suitable', 'join', 'recruiter', 'recruiting', 'openings'],
      say: () => [['Ria is open to **operations roles, reinsurance / analyst learning roles, documentation, and web work**. 🌱', 'She’s based in Mumbai and genuinely enjoys learning new domains — so if you have something in mind, she’d love to hear about it.']],
      actions: ['mail', 'resume'],
      chips: ['Why hire Ria?', 'Her experience']
    },
    {
      id: 'why',
      strong: ['why hire', 'why should', 'what makes her', 'stand out', 'why her'],
      keys: ['unique', 'strength', 'strengths', 'special', 'different', 'qualities', 'quality', 'best', 'value'],
      say: () => [['Honestly? She’s a rare mix. 💡', '**Structured** — CS grad, 8.90 CGPA, comfortable with SQL, Python and Excel.\n**Practical** — she’s shipped real deliverables: a live website, manuals, letterheads, trackers.\n**Curious** — learning reinsurance and finance on her own initiative.\n**Creative** — runs a brand, an AI video channel, and won a photography prize.', 'Someone who’ll organise the system *and* care about how it feels to use.']],
      actions: ['resume', 'mail'],
      chips: ['What roles is she open to?', 'Projects']
    },
    {
      id: 'location',
      strong: ['where is she', 'where does she live', 'where does she stay', 'based in', 'where is ria', 'which city'],
      keys: ['location', 'based', 'city', 'mumbai', 'india', 'lives', 'timezone', 'located'],
      weak: ['where'],
      say: () => [[`Ria is based in **Mumbai, India** 📍 — it’s ${mumbaiTime()} there right now.`]],
      chips: ['What roles is she open to?', 'How to contact her']
    },
    {
      id: 'hobbies',
      strong: ['free time', 'for fun', 'outside work'],
      keys: ['hobby', 'hobbies', 'fun', 'interests', 'interest', 'passion', 'passions', 'enjoys', 'likes', 'personality'],
      weak: ['love', 'loves', 'enjoy'],
      say: () => [['Outside of work, Ria’s happiest when she’s making something. 🎨', 'Crafting pipe-cleaner flowers for **Riomista**, creating AI miniature food videos, photography (award-winning!) and writing — she even co-authored a book.']],
      chips: ['Riomista', 'AI food channel', 'Her book']
    },
    {
      id: 'private',
      strong: ['phone number', 'contact number', 'mobile number', 'expected salary', 'how old'],
      keys: ['age', 'salary', 'ctc', 'married', 'boyfriend', 'husband', 'address', 'phone', 'religion', 'caste', 'whatsapp'],
      say: () => [['That’s something I’ll leave for Ria to share herself 🙂', `The easiest way is a quick email to **${EMAIL}** — she’s friendly and replies thoughtfully.`]],
      actions: ['mail', 'copy']
    },
    {
      id: 'joke',
      strong: ['tell me a joke', 'make me laugh', 'something funny'],
      keys: ['joke', 'jokes', 'funny', 'laugh', 'bored'],
      say: () => [
        ['Why did the SQL query go to therapy? 🛋️', 'It had too many unresolved joins. 😄', 'Okay okay — anything about Ria I can help with?'],
        ['Why are miniature chefs so good at their jobs?', 'They always pay attention to the small details. 🍳😄'],
        ['How does a honeypot say hello?', '“Come on in, make yourself at home…” 🍯😏 (Ria built one, by the way!)']
      ]
    },
    {
      id: 'compliment',
      strong: ['you are cute', 'you are smart', 'love this', 'love the site', 'nice website', 'great portfolio', 'beautiful site', 'nice portfolio'],
      keys: ['beautiful', 'pretty', 'gorgeous', 'impressive'],
      say: () => [['Aww, thank you! 🥹 I’ll make sure Ria hears that.', 'She put a lot of care into making this place feel calm and welcoming.']],
      chips: ['How to contact her', 'Creative side']
    }
  ];

  const INTENT_BY_ID = Object.fromEntries(INTENTS.map((i) => [i.id, i]));
  const DEFAULT_CHIPS = ['Tell me about Ria', 'Her experience', 'Projects', 'Riomista', 'AI food channel', 'Her Medium blog', 'Reinsurance goals', 'How to contact her', 'Download resume'];

  const FOLLOWUPS = ['more', 'tell me more', 'go on', 'continue', 'elaborate', 'details', 'detail', 'what else', 'and', 'and?', 'expand', 'explain', 'interesting', 'really', 'oh nice', 'ooh'];
  const YES = ['yes', 'yeah', 'yep', 'yup', 'sure', 'ok', 'okay', 'please', 'yes please', 'of course', 'absolutely', 'go ahead', 'definitely', 'why not', 'ya', 'haan', 'ha', 'sounds good'];
  const NO = ['no', 'nope', 'nah', 'no thanks', 'not now', 'maybe later', 'nahi', 'not really'];
  const NAME_STOP = new Set(['looking', 'interested', 'a', 'an', 'the', 'from', 'here', 'just', 'hiring', 'recruiter', 'curious', 'good', 'fine', 'ok', 'okay', 'not', 'also', 'trying', 'wondering', 'checking', 'working', 'new', 'so', 'very', 'really', 'well', 'great', 'doing', 'back', 'bored', 'confused', 'sorry', 'glad', 'happy', 'impressed', 'ria', 'student', 'hr', 'manager', 'fan', 'amazing', 'awesome', 'nice', 'cool', 'lovely', 'wonderful', 'impressive', 'it', 'what', 'that', 'in', 'on', 'at', 'with', 'still', 'only', 'sure', 'tired', 'excited', 'visiting', 'reading', 'browsing']);

  const ctx = { name: null, last: null, offer: null, asked: new Set(), started: false, misses: 0, greeted: false, lastSender: null, moreGiven: new Set() };
  let queue = Promise.resolve();
  let typingRow = null;
  let chatGen = 0; // bumps on reset so in-flight replies stop quietly

  const normalize = (t) => t.toLowerCase().replace(/[’`]/g, "'").replace(/[^a-z0-9\s'&+-]/g, ' ').replace(/\s+/g, ' ').trim();
  const tokenize = (t) => t.split(' ').filter(Boolean).map((w) => w.replace(/'s$/, '').replace(/'/g, ''));
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

  function lev(a, b) {
    if (Math.abs(a.length - b.length) > 1) return 2;
    const dp = Array.from({ length: a.length + 1 }, (_, i) => [i]);
    for (let j = 1; j <= b.length; j++) dp[0][j] = j;
    for (let i = 1; i <= a.length; i++) {
      for (let j = 1; j <= b.length; j++) {
        dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      }
    }
    return dp[a.length][b.length];
  }

  function wordHit(t, k) {
    if (t === k) return 1;
    if (k.length < 5 || t.length < 4) return 0;
    // Gentle typo / plural tolerance for longer words
    return (t.startsWith(k) || (k.startsWith(t) && t.length >= k.length - 2) || lev(t, k) <= 1) ? 0.8 : 0;
  }

  function scoreIntent(text, toks, intent) {
    const padded = ` ${text} `;
    let s = 0;
    if ((intent.exact || []).includes(text)) s += 6;
    // Phrases
    [[intent.strong, 3], [intent.keys, 1.5], [intent.weak, 0.6]].forEach(([list, w]) => (list || []).forEach((k) => {
      if (k.includes(' ') && padded.includes(` ${k} `)) s += w * 1.5;
    }));
    // Single words: each word in the message counts once, at its best match
    toks.forEach((t) => {
      let best = 0;
      [[intent.strong, 3], [intent.keys, 1.5], [intent.weak, 0.6]].forEach(([list, w]) => (list || []).forEach((k) => {
        if (!k.includes(' ')) best = Math.max(best, wordHit(t, k) * w);
      }));
      s += best;
    });
    return s;
  }

  // Sub-topics win ties against their parent; social small-talk loses ties.
  const PARENT = { inventory: 'projects', siem: 'projects', ar: 'projects', deloitte: 'simulations', goldman: 'simulations', simulations: 'internship', riomista: 'creative', youtube: 'creative', photography: 'creative', book: 'creative' };
  const SOCIAL = new Set(['greeting', 'thanks', 'compliment', 'help', 'about']);
  const tieRank = (id) => (PARENT[id] ? 0 : SOCIAL.has(id) ? 2 : 1);

  function rank(raw) {
    const text = normalize(raw);
    const toks = tokenize(text);
    return INTENTS
      .map((i) => ({ intent: i, score: scoreIntent(text, toks, i) }))
      .filter((r) => r.score > 0)
      .sort((a, b) => (b.score - a.score) || (tieRank(a.intent.id) - tieRank(b.intent.id)));
  }
  const related = (a, b) => PARENT[a] === b || PARENT[b] === a;

  const matchesList = (text, list) => list.includes(text) || list.some((p) => p.includes(' ') && text === p);

  function extractName(raw) {
    const m = raw.match(/\b(?:my name is|my name's|call me|i am|i'm|im)\s+([a-zA-Z][a-zA-Z'-]{1,19})\b/i);
    if (!m) return null;
    const cand = m[1].toLowerCase();
    if (NAME_STOP.has(cand)) return null;
    const explicit = /my name|call me/i.test(m[0]);
    const capitalised = /^[A-Z]/.test(m[1]);
    if (!explicit && !capitalised && normalize(raw).split(' ').length > 5) return null;
    return cand.charAt(0).toUpperCase() + cand.slice(1);
  }

  /* ---------- Rendering ---------- */
  const escapeHTML = (s) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const formatText = (s) => escapeHTML(s)
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>')
    .replace(/\n/g, '<br>');

  function scrollChat() {
    if (!ai.messages) return;
    ai.messages.scrollTo({ top: ai.messages.scrollHeight, behavior: reducedMotion ? 'auto' : 'smooth' });
  }

  function makeRow(who) {
    const row = document.createElement('div');
    row.className = `msg-row ${who}`;
    if (who === 'bot') {
      if (ctx.lastSender === 'bot') row.classList.add('cont');
      const av = document.createElement('span');
      av.className = 'msg-avatar';
      av.setAttribute('aria-hidden', 'true');
      av.textContent = 'RG';
      row.appendChild(av);
    }
    return row;
  }

  function addUserMsg(text) {
    const row = makeRow('user');
    const b = document.createElement('div');
    b.className = 'bubble';
    b.textContent = text;
    row.appendChild(b);
    ai.messages.appendChild(row);
    ctx.lastSender = 'user';
    scrollChat();
  }

  function makeAction(key) {
    const a = ACT[key];
    if (!a) return null;
    let el;
    if (a.type === 'link') {
      el = document.createElement('a');
      el.href = a.href;
      if (a.download) el.setAttribute('download', '');
      else { el.target = '_blank'; el.rel = 'noreferrer'; }
    } else {
      el = document.createElement('button');
      el.type = 'button';
      el.addEventListener('click', async () => {
        if (a.type === 'copy') {
          const ok = await copyText(a.value);
          if (ok) { el.textContent = 'Copied ✓'; el.classList.add('done'); toast('Email copied ✉️'); }
          else toast(`Email: ${a.value}`);
        } else if (a.type === 'scroll') {
          if (isMobile()) closeAI();
          setTimeout(() => $(a.target)?.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' }), isMobile() ? 350 : 0);
        } else if (a.type === 'photo') {
          openLightbox();
        }
      });
    }
    el.className = 'msg-action';
    el.textContent = a.label;
    return el;
  }

  function addBotBubble(text, actions) {
    const row = makeRow('bot');
    const b = document.createElement('div');
    b.className = 'bubble';
    b.innerHTML = formatText(text); // text is our own copy (+ escaped user name), HTML-escaped first
    if (actions?.length) {
      const wrap = document.createElement('div');
      wrap.className = 'msg-actions';
      actions.map(makeAction).filter(Boolean).forEach((el) => wrap.appendChild(el));
      b.appendChild(wrap);
    }
    row.appendChild(b);
    ai.messages.appendChild(row);
    ctx.lastSender = 'bot';
    scrollChat();
  }

  function setStatus(typing) {
    if (!ai.status) return;
    ai.status.textContent = typing ? 'typing' : 'Online • replies instantly';
    ai.status.classList.toggle('typing', typing);
  }

  function showTyping() {
    if (typingRow) return;
    typingRow = makeRow('bot');
    const b = document.createElement('div');
    b.className = 'bubble typing-bubble';
    b.setAttribute('aria-label', 'Assistant is typing');
    b.innerHTML = '<span></span><span></span><span></span>';
    typingRow.appendChild(b);
    ai.messages.appendChild(typingRow);
    setStatus(true);
    scrollChat();
  }

  function hideTyping() {
    typingRow?.remove();
    typingRow = null;
    setStatus(false);
  }

  const typingDelay = (text) => (reducedMotion ? 150 : Math.min(1700, 420 + text.length * 11 + Math.random() * 260));

  async function botSay(bubbles, actions) {
    const gen = chatGen;
    for (let i = 0; i < bubbles.length; i++) {
      const text = bubbles[i];
      showTyping();
      await sleep(i === 0 ? typingDelay(text) : typingDelay(text) * 0.75);
      if (gen !== chatGen) return;
      hideTyping();
      addBotBubble(text, i === bubbles.length - 1 ? actions : null);
      if (i < bubbles.length - 1) await sleep(reducedMotion ? 0 : 180);
    }
  }

  function renderChips(labels) {
    if (!ai.prompts) return;
    ai.prompts.replaceChildren();
    labels.slice(0, 4).forEach((label, i) => {
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'prompt-chip';
      chip.style.setProperty('--i', i);
      chip.textContent = label;
      chip.addEventListener('click', () => submitMessage(label));
      ai.prompts.appendChild(chip);
    });
    ai.prompts.scrollLeft = 0;
  }

  function suggestChips(intent) {
    const seen = (label) => {
      const best = rank(label)[0];
      return best && ctx.asked.has(best.intent.id);
    };
    const pool = [...(intent?.chips || []), ...DEFAULT_CHIPS];
    const out = [];
    for (const label of pool) {
      if (out.length >= 4) break;
      if (!out.includes(label) && !seen(label)) out.push(label);
    }
    if (out.length < 2) out.push('How to contact her', 'Download resume');
    renderChips([...new Set(out)]);
  }

  /* ---------- Conversation logic ---------- */
  async function answerIntent(intent, { prefix, intro } = {}) {
    const variants = intent.say(ctx);
    let bubbles = [...pick(variants)];
    if (prefix) bubbles[0] = `${prefix} ${bubbles[0]}`;
    if (intro) bubbles.unshift(intro);
    ctx.asked.add(intent.id);
    ctx.last = intent.id;
    ctx.offer = intent.offer || null;
    await botSay(bubbles, intent.actions);
    suggestChips(intent);
  }

  async function respond(raw) {
    const text = normalize(raw);

    // Name introductions — feels personal
    const name = extractName(raw);
    let namePrefix = null;
    if (name && name !== ctx.name) {
      ctx.name = name;
      ctx.greeted = true;
      const rest = rank(raw).filter((r) => r.intent.id !== 'greeting');
      if (!rest.length || rest[0].score < 1) {
        await botSay([`Nice to meet you, ${name}! 😊`, 'What would you like to know about Ria?']);
        suggestChips();
        return;
      }
      namePrefix = `Nice to meet you, ${name}! 😊`;
    }

    // Follow-ups: "tell me more", "go on"
    if (ctx.last && (matchesList(text, FOLLOWUPS) || /^(tell me )?more( please)?$/.test(text))) {
      const last = INTENT_BY_ID[ctx.last];
      if (last?.more && !ctx.moreGiven.has(last.id)) {
        ctx.moreGiven.add(last.id);
        ctx.offer = last.offer || null;
        await botSay(last.more);
        suggestChips(last);
        return;
      }
      await botSay(['I think that’s most of what I know on that one! 🙂', 'But there’s plenty more to explore — pick anything below.']);
      suggestChips(last);
      return;
    }

    // Yes / no to an offer
    const words = text.split(' ');
    const yesish = matchesList(text, YES) || (YES.includes(words[0]) && words.length <= 4 && !(rank(raw)[0]?.score >= 1));
    if (yesish) {
      if (ctx.offer && INTENT_BY_ID[ctx.offer]) {
        const next = INTENT_BY_ID[ctx.offer];
        await answerIntent(next, { prefix: pick(['Lovely!', 'Great!', 'Sure thing!']) });
        return;
      }
      await botSay([pick(['Great! 😊 What would you like to know?', 'Okay! Ask me anything — I’m all ears. 👂'])]);
      suggestChips(INTENT_BY_ID[ctx.last]);
      return;
    }
    if (matchesList(text, NO)) {
      ctx.offer = null;
      await botSay([pick(['No worries at all! 😊', 'All good!']), 'Is there anything else you’re curious about?']);
      suggestChips(INTENT_BY_ID[ctx.last]);
      return;
    }

    const ranked = rank(raw).filter((r) => !(namePrefix && r.intent.id === 'greeting'));
    const best = ranked[0];
    const greetingHit = ranked.find((r) => r.intent.id === 'greeting');

    if (!best || best.score < 1) {
      ctx.misses += 1;
      const bubbles = ctx.misses > 1
        ? ['Hmm, I’m still not sure I’ve got that one, sorry! 🙈', `I only know what’s in Ria’s portfolio — for anything else, she’s lovely to talk to directly at **${EMAIL}**.`]
        : pick([
          ['Hmm, I’m not quite sure about that one 🤔', 'I only know what’s on Ria’s portfolio. Could you try asking another way — or pick a topic below? 👇'],
          ['That’s a good question, but I don’t want to guess and get it wrong! 🙈', 'I can tell you about her experience, projects, creative work, or how to reach her.']
        ]);
      await botSay(bubbles, ctx.misses > 1 ? ['mail'] : null);
      suggestChips();
      return;
    }
    ctx.misses = 0;

    // Greeting combined with a real question → answer the question warmly
    let prefix = namePrefix || undefined;
    if (!prefix && best.intent.id !== 'greeting' && greetingHit && !ctx.greeted) {
      prefix = `${partOfDay().replace('Hey, night owl', 'Hi')}! 😊`;
    }
    if (best.intent.id === 'greeting' || greetingHit) ctx.greeted = true;

    // Two distinct questions in one message → answer both
    const second = ranked.find((r) => r.intent.id !== best.intent.id && !SOCIAL.has(r.intent.id) && !['joke', 'private'].includes(r.intent.id) && !related(r.intent.id, best.intent.id));
    if (!SOCIAL.has(best.intent.id) && second && second.score >= 1.5 && second.score >= best.score * 0.45) {
      await answerIntent(best.intent, { intro: `${prefix ? `${prefix} ` : ''}Two good questions — let me take them one at a time. 🙂` });
      await sleep(reducedMotion ? 0 : 250);
      await answerIntent(second.intent);
      return;
    }

    await answerIntent(best.intent, { prefix });
  }

  function submitMessage(raw) {
    const text = raw.trim().slice(0, 300);
    if (!text) return;
    addUserMsg(text);
    ai.prompts?.replaceChildren();
    queue = queue.then(() => respond(text)).catch(() => hideTyping());
  }

  async function greetFirst() {
    const day = document.createElement('div');
    day.className = 'ai-day';
    day.textContent = `Today • ${new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}`;
    ai.messages.appendChild(day);
    const returning = store.get('rg-visited', localStorage);
    store.set('rg-visited', '1', localStorage);
    await botSay([
      returning ? `Welcome back! 👋 ${partOfDay().replace('Hey, night owl', 'Up late, I see')} — nice to see you again.` : `${partOfDay()}! 👋 I’m Ria’s personal assistant.`,
      'Ask me anything about her experience, projects, creative ventures — or how to reach her. Just type the way you’d talk to a friend. 🙂'
    ]);
    ctx.greeted = true;
    renderChips(['Tell me about Ria', 'Her experience', 'Projects', 'Creative side']);
  }

  /* ---------- Open / close ---------- */
  let aiOpener = null;
  function openAI() {
    if (!ai.drawer || ai.drawer.classList.contains('open')) return;
    aiOpener = document.activeElement;
    hideNudge(true);
    ai.drawer.classList.add('open');
    ai.drawer.setAttribute('aria-hidden', 'false');
    document.body.classList.add('ai-open');
    if (!ctx.started) {
      ctx.started = true;
      queue = queue.then(greetFirst);
    }
    if (canHover) setTimeout(() => ai.input?.focus(), 380);
  }
  function closeAI() {
    if (!ai.drawer?.classList.contains('open')) return;
    ai.drawer.classList.remove('open');
    ai.drawer.setAttribute('aria-hidden', 'true');
    ai.drawer.style.transform = '';
    document.body.classList.remove('ai-open');
    if (aiOpener && document.contains(aiOpener)) aiOpener.focus?.({ preventScroll: true });
  }
  function toggleAI() { ai.drawer?.classList.contains('open') ? closeAI() : openAI(); }

  $('#openAiBtn')?.addEventListener('click', toggleAI);
  $('#dockAiBtn')?.addEventListener('click', toggleAI);
  $$('[data-open-ai]').forEach((b) => b.addEventListener('click', openAI));
  $('#closeAiBtn')?.addEventListener('click', closeAI);
  ai.backdrop?.addEventListener('click', closeAI);

  $('#resetAiBtn')?.addEventListener('click', () => {
    chatGen += 1;
    Object.assign(ctx, { name: null, last: null, offer: null, misses: 0, greeted: false, lastSender: null });
    ctx.asked.clear();
    ctx.moreGiven.clear();
    hideTyping();
    ai.messages.replaceChildren();
    ai.prompts.replaceChildren();
    queue = Promise.resolve().then(greetFirst);
  });

  ai.input?.addEventListener('input', () => { ai.send.disabled = !ai.input.value.trim(); });
  ai.form?.addEventListener('submit', (e) => {
    e.preventDefault();
    const v = ai.input.value;
    ai.input.value = '';
    ai.send.disabled = true;
    submitMessage(v);
  });

  // Swipe the sheet down to close (mobile)
  (() => {
    const handles = [$('#aiHandle'), $('#aiHeader')].filter(Boolean);
    let startY = null;
    let dy = 0;
    handles.forEach((h) => {
      h.addEventListener('touchstart', (e) => {
        if (!isMobile() || e.target.closest('button')) return;
        startY = e.touches[0].clientY;
        dy = 0;
        ai.drawer.classList.add('dragging');
      }, { passive: true });
      h.addEventListener('touchmove', (e) => {
        if (startY === null) return;
        dy = Math.max(0, e.touches[0].clientY - startY);
        ai.drawer.style.transform = `translateY(${dy}px)`;
      }, { passive: true });
      h.addEventListener('touchend', () => {
        if (startY === null) return;
        ai.drawer.classList.remove('dragging');
        ai.drawer.style.transform = '';
        if (dy > 90) closeAI();
        startY = null;
      });
    });
  })();

  /* ---------- Gentle nudge ---------- */
  const nudge = $('#aiNudge');
  let nudgeTimer;
  function hideNudge(permanent) {
    nudge?.classList.remove('show');
    clearTimeout(nudgeTimer);
    if (permanent) store.set('rg-nudge', '1');
  }
  $('#nudgeOpen')?.addEventListener('click', openAI);
  $('#nudgeClose')?.addEventListener('click', () => hideNudge(true));
  onReady(() => {
    if (store.get('rg-nudge')) return;
    setTimeout(() => {
      if (ctx.started || store.get('rg-nudge')) return;
      nudge?.classList.add('show');
      store.set('rg-nudge', '1');
      nudgeTimer = setTimeout(() => hideNudge(), 8000);
    }, 9000);
  });

  /* =======================================================
     Keyboard
     ======================================================= */
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (lightbox?.classList.contains('open')) closeLightbox();
    else if (ai.drawer?.classList.contains('open')) closeAI();
  });
})();
