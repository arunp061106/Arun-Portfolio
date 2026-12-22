(function () {
  'use strict';
  // Animations active by default so typewriter, cursor, and scroll reveals run smoothly
  const noMotion = false;

  /* ── 1. CUSTOM CURSOR ── */
  const dot  = document.getElementById('cursor-dot');
  const ring = document.getElementById('cursor-ring');
  if (dot && ring) {
    let mx = -100, my = -100, rx = -100, ry = -100;
    document.addEventListener('mousemove', e => { mx = e.clientX; my = e.clientY; });
    document.addEventListener('mousedown', () => document.body.classList.add('cursor-click'));
    document.addEventListener('mouseup',   () => document.body.classList.remove('cursor-click'));

    document.querySelectorAll('a,button,[tabindex],.star-node,.cert-card,.contact-card,.glass,.btn-primary,.btn-ghost,.soc-btn').forEach(el => {
      el.addEventListener('mouseenter', () => document.body.classList.add('cursor-hover'));
      el.addEventListener('mouseleave', () => document.body.classList.remove('cursor-hover'));
    });

    let rafCursor;
    function moveCursor() {
      dot.style.left = mx + 'px';
      dot.style.top  = my + 'px';
      rx += (mx - rx) * 0.12;
      ry += (my - ry) * 0.12;
      ring.style.left = rx + 'px';
      ring.style.top  = ry + 'px';
      rafCursor = requestAnimationFrame(moveCursor);
    }
    moveCursor();
  }

  /* ── 2. IMMERSIVE SPACE WARP STARFIELD ── */
  const canvas = document.getElementById('starfield');
  if (canvas) {
    const ctx = canvas.getContext('2d');
    let W = 0, H = 0, cx = 0, cy = 0, stars = [], raf;
    const CRUISE_SPEED = 0.8;
    const MAX_SPEED = 8.5;
    let speed = CRUISE_SPEED;
    let targetSpeed = CRUISE_SPEED;
    let lastY = window.scrollY;
    let scrollTimer = null;

    const PALETTE = [
      'rgba(255, 255, 255,',   // Pure White
      'rgba(56, 189, 248,',    // Vibrant Cyan
      'rgba(168, 85, 247,',    // Cosmic Violet
      'rgba(192, 132, 252,',   // Radiant Lilac
      'rgba(147, 197, 253,'    // Soft Ice Blue
    ];

    function resize() {
      W = canvas.width = window.innerWidth;
      H = canvas.height = window.innerHeight;
      cx = W * 0.5;
      cy = H * 0.5;
    }

    function resetStar(s, randomZ) {
      const angle = Math.random() * Math.PI * 2;
      const dist = Math.pow(Math.random(), 1.3) * (Math.max(W, H) * 0.95) + 16;
      s.x = Math.cos(angle) * dist;
      s.y = Math.sin(angle) * dist;
      s.z = randomZ ? Math.random() * 1000 + 1 : 1000;
      s.pz = s.z;
      s.color = PALETTE[Math.floor(Math.random() * PALETTE.length)];
      s.size = Math.random() * 1.5 + 0.8;
      s.twinkle = Math.random() * Math.PI * 2;
    }

    function makeStars() {
      const n = Math.min(Math.floor((W * H) / 3800), 380);
      stars = [];
      for (let i = 0; i < n; i++) {
        const s = {};
        resetStar(s, true);
        stars.push(s);
      }
    }

    window.addEventListener('scroll', () => {
      const sy = window.scrollY;
      const delta = Math.abs(sy - lastY);
      lastY = sy;
      targetSpeed = Math.min(CRUISE_SPEED + delta * 0.22, MAX_SPEED);
      clearTimeout(scrollTimer);
      scrollTimer = setTimeout(() => {
        targetSpeed = CRUISE_SPEED;
      }, 180);
    }, { passive: true });

    function draw() {
      ctx.clearRect(0, 0, W, H);
      speed += (targetSpeed - speed) * 0.12;

      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        s.pz = s.z;
        s.z -= speed;

        if (s.z <= 0) {
          resetStar(s, false);
          continue;
        }

        const k = 270 / s.z;
        const sx = cx + s.x * k;
        const sy = cy + s.y * k;

        if (sx < -40 || sx > W + 40 || sy < -40 || sy > H + 40) {
          resetStar(s, false);
          continue;
        }

        const alpha = Math.min(0.88, (1 - s.z / 1000) * 1.05);

        // Hyperdrive / warp streaks when scrolling fast
        if (speed > 1.3) {
          const pk = 270 / Math.max(s.pz, 1);
          const px = cx + s.x * pk;
          const py = cy + s.y * pk;
          ctx.beginPath();
          ctx.moveTo(px, py);
          ctx.lineTo(sx, sy);
          ctx.lineWidth = Math.min(s.size * 1.2, 2.8);
          ctx.strokeStyle = `${s.color} ${alpha})`;
          ctx.stroke();
        } else {
          // Subtle twinkle when cruising
          s.twinkle += 0.05;
          const r = s.size * (1 + 0.15 * Math.sin(s.twinkle));
          ctx.fillStyle = `${s.color} ${alpha})`;
          ctx.beginPath();
          ctx.arc(sx, sy, r, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      raf = requestAnimationFrame(draw);
    }

    function init() {
      resize();
      makeStars();
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(draw);
    }

    let rTimer;
    window.addEventListener('resize', () => {
      clearTimeout(rTimer);
      rTimer = setTimeout(init, 200);
    });

    init();
  }

  /* ── 3. STATIC IMAGES & STABLE LAYOUT (NO SCROLL PARALLAX JITTER) ── */
  // All images and elements stay firmly stationary without any scroll jitter

  /* ── 4. DYNAMIC HERO ROLE CYCLER & TYPEWRITER ── */
  const roleEl = document.getElementById('typed-role');
  const roleLine = document.querySelector('.hero-role-line');
  if (roleEl) {
    const roles = [
      { text: 'Data Analyst', color: '#C084FC', glow: 'rgba(192, 132, 252, 0.65)' },
      { text: 'Data Engineer', color: '#34D399', glow: 'rgba(52, 211, 153, 0.65)' },
      { text: 'Developer', color: '#38BDF8', glow: 'rgba(56, 189, 248, 0.65)' }
    ];
    let ri = 0;
    let ci = roles[0].text.length;
    let del = false;
    let timerId = null;

    function applyRoleStyle(index) {
      const item = roles[index % roles.length];
      roleEl.style.color = item.color;
      roleEl.style.textShadow = `0 0 18px ${item.glow}`;
    }

    // Immediately display full initial text on load (NEVER blank!)
    roleEl.textContent = roles[0].text;
    applyRoleStyle(0);

    function tick() {
      const currentRole = roles[ri];
      applyRoleStyle(ri);

      if (!del) {
        ci++;
        roleEl.textContent = currentRole.text.slice(0, ci);
        if (ci >= currentRole.text.length) {
          del = true;
          timerId = setTimeout(tick, 2400);
          return;
        }
        timerId = setTimeout(tick, 75);
      } else {
        ci--;
        roleEl.textContent = currentRole.text.slice(0, Math.max(ci, 0));
        if (ci <= 0) {
          del = false;
          ri = (ri + 1) % roles.length;
          applyRoleStyle(ri);
          timerId = setTimeout(tick, 350);
          return;
        }
        timerId = setTimeout(tick, 45);
      }
    }

    timerId = setTimeout(() => {
      del = true;
      tick();
    }, 2800);

    function switchTo(idx) {
      clearTimeout(timerId);
      del = false;
      ri = idx % roles.length;
      ci = roles[ri].text.length;
      roleEl.textContent = roles[ri].text;
      applyRoleStyle(ri);
      timerId = setTimeout(() => {
        del = true;
        tick();
      }, 3000);
    }

    if (roleLine) {
      roleLine.style.cursor = 'pointer';
      roleLine.setAttribute('title', 'Click or hover to switch role');
      roleLine.addEventListener('click', () => switchTo(ri + 1));
    }

    document.querySelectorAll('.role-chip, .chip').forEach(chip => {
      chip.addEventListener('mouseenter', () => {
        const txt = chip.textContent.trim().toLowerCase();
        const found = roles.findIndex(r => r.text.toLowerCase() === txt);
        if (found !== -1) switchTo(found);
      });
    });
  }

  /* ── 5. SCROLL REVEAL ANIMATIONS ── */
  const reveals = document.querySelectorAll('.reveal');
  if (reveals.length) {
    const obs = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          e.target.classList.add('in-view');
          obs.unobserve(e.target);
        }
      });
    }, { threshold: 0.02, rootMargin: '60px 0px' });
    reveals.forEach(el => {
      obs.observe(el);
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight && rect.bottom > 0) {
        el.classList.add('in-view');
      }
    });
  }

  /* ── 6. NAVBAR ── */
  const navbar = document.getElementById('navbar');
  const hamburger = document.getElementById('hamburger');
  const mobileNav = document.getElementById('mobile-nav');

  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 40);
    let cur = '';
    document.querySelectorAll('section[id]').forEach(s => {
      if (window.scrollY >= s.offsetTop - 130) cur = s.id;
    });
    document.querySelectorAll('.nav-link').forEach(a => {
      a.classList.toggle('active', a.getAttribute('href') === '#' + cur);
    });
  }, { passive: true });

  if (hamburger && mobileNav) {
    hamburger.addEventListener('click', () => {
      const open = hamburger.classList.toggle('open');
      mobileNav.classList.toggle('open', open);
      hamburger.setAttribute('aria-expanded', open);
      mobileNav.setAttribute('aria-hidden', !open);
      document.body.style.overflow = open ? 'hidden' : '';
    });
    document.querySelectorAll('.mob-link').forEach(l => {
      l.addEventListener('click', () => {
        hamburger.classList.remove('open'); mobileNav.classList.remove('open');
        hamburger.setAttribute('aria-expanded', 'false');
        mobileNav.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';
      });
    });
  }

  /* ── 6b. FLOATING NAVBAR RESUME DROPDOWN ── */
  const navResumeWrapper = document.getElementById('navResumeWrapper');
  const navResumeBtn = document.getElementById('navResumeBtn');
  const navResumeMenu = document.getElementById('navResumeMenu');

  if (navResumeWrapper && navResumeBtn) {
    function toggleNavResume(open) {
      const isOpen = open !== undefined ? open : !navResumeWrapper.classList.contains('open');
      navResumeWrapper.classList.toggle('open', isOpen);
      navResumeBtn.setAttribute('aria-expanded', String(isOpen));
    }

    navResumeBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleNavResume();
    });

    document.addEventListener('click', (e) => {
      if (!navResumeWrapper.contains(e.target)) {
        toggleNavResume(false);
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && navResumeWrapper.classList.contains('open')) {
        toggleNavResume(false);
        navResumeBtn.focus();
      }
    });

    if (navResumeMenu) {
      navResumeMenu.querySelectorAll('.nav-resume-item').forEach(item => {
        item.addEventListener('click', () => {
          setTimeout(() => toggleNavResume(false), 200);
        });
        item.addEventListener('mouseenter', () => document.body.classList.add('cursor-hover'));
        item.addEventListener('mouseleave', () => document.body.classList.remove('cursor-hover'));
      });
    }
  }

  /* ── 7. INTERACTIVE ASTRONOMICAL PROJECT STAR MAP ── */
  const PROJECTS = {
    sentimentscope: {
      short: 'SentimentScope',
      sub: '1st Place · DND',
      tier: 'winner1',
      title: 'Brand Pulse Monitor (SentimentScope) — DND Winning Dashboard',
      badge: '1st Place Winning Project · DND Data Arena',
      badgeCls: 'b-winner1',
      roles: ['developer', 'analyst', 'engineer'],
      domains: ['dashboard', 'web', 'analytics'],
      summary: '732-post social sentiment dashboard across 3 platforms & 10+ countries.',
      desc:  'Delivered a clarity-first HTML/CSS/JS dashboard analysing 732 social media posts across Twitter, Instagram, and Facebook covering 10+ countries — winning 1st Place at DND Data Arena 24-Hour Sprint. Built with in-browser CSV parsing (PapaParse), 8 interactive Chart.js 4.4.1 visualisations, and a live Auto Story Headline feature that auto-narrates the full data story dynamically on every filter change — zero backend, zero frameworks, zero installation required.',
      tech:  ['HTML5', 'CSS3', 'Vanilla JS', 'Chart.js 4.4.1', 'PapaParse', 'GitHub Pages'],
      pos:   [330, 405],
      labelDir: 'top',
      links: [
        { l: 'Live Interactive Demo', u: 'https://arunp061106.github.io/Sentiment-Scope/', t: 'p' },
        { l: 'GitHub Repository', u: 'https://github.com/arunp061106/Sentiment-Scope', t: 's' }
      ]
    },
    datacanvas: {
      short: "Data Canvas '26",
      sub: "2nd Prize · Data Canvas",
      tier: 'winner2',
      title: "A Catastrophe behind Colours — Data Canvas '26",
      badge: "2nd Prize Winning Project · Data Canvas '26",
      badgeCls: 'b-winner2',
      roles: ['developer', 'analyst', 'engineer'],
      domains: ['dashboard', 'analytics', 'geospatial', 'climate'],
      summary: 'Groundwater stress, salinity & ENSO analytics across 14 Tiruppur taluks.',
      desc:  'Geospatial and climate analytics platform investigating groundwater stress, salinity dynamics, and ENSO teleconnections across 14 taluks in Tiruppur and the Noyyal River Basin. Harmonizes CGWB reports, 497 India-WRIS GPRS telemetry readings, 731 NASA POWER rainfall records, and NOAA RONI indices into both a zero-backend Leaflet GIS & Chart.js dashboard and a companion Streamlit app ranking 32 prioritized monitoring stations.',
      tech:  ['Python', 'Leaflet GIS', 'Chart.js', 'Streamlit', 'CGWB & India-WRIS', 'NASA POWER'],
      pos:   [275, 215],
      labelDir: 'top',
      links: [
        { l: 'Live Interactive Demo', u: 'https://arunp061106.github.io/data-canvas-26-DF-dashboard/', t: 'p' },
        { l: 'GitHub Repository', u: 'https://github.com/arunp061106/data-canvas-26-DF-dashboard', t: 's' }
      ]
    },
    forgetproof: {
      short: 'ForgetProof',
      sub: 'IBM Z Hackathon',
      tier: 'hack',
      title: 'ForgetProof — Audited SISA Machine Unlearning',
      badge: 'IBM Z Hackathon Project · Datathon 2026',
      badgeCls: 'b-hack',
      roles: ['developer', 'analyst', 'engineer'],
      domains: ['ml', 'security', 'ai'],
      summary: 'Cryptographically audited SISA unlearning for healthcare ML on LinuxONE.',
      desc:  'Cryptographically audited machine unlearning pipeline built for the IBM Z Datathon 2026 (Track: AI Secured — Innovation Without Exposure). Implements the SISA (Sharded, Isolated, Sliced, Aggregated) framework evaluated on IBM LinuxONE (s390x) to support Right to be Forgotten compliance (GDPR Art. 17, HIPAA, CCPA) in healthcare ML with tamper-evident cryptographic audit receipts and an offline interactive dashboard.',
      tech:  ['Python', 'SISA Unlearning', 'IBM LinuxONE (s390x)', 'Cryptography', 'Healthcare ML', 'GitHub Pages'],
      pos:   [610, 155],
      labelDir: 'top',
      links: [
        { l: 'Live Dashboard', u: 'https://arunp061106.github.io/FORGET-PROOF/', t: 'p' },
        { l: 'GitHub Repository', u: 'https://github.com/arunp061106/FORGET-PROOF', t: 's' }
      ]
    },
    kaggles6e10: {
      short: 'Kaggle S6E10',
      sub: 'Kaggle Competition',
      tier: 'kaggle',
      title: 'Airline Passenger Satisfaction — Kaggle S6E10',
      badge: 'Kaggle Competition Project · S6E10',
      badgeCls: 'b-kaggle',
      roles: ['analyst', 'engineer'],
      domains: ['ml', 'aviation'],
      summary: 'Dual rank-anchor stacking ensemble — 0.962037 CV ROC-AUC.',
      desc:  'End-to-end competitive ML system for Kaggle Playground Series Season 6, Episode 10. Built a dual logit and ECDF rank-anchor stacking ensemble across 6 distinct tabular model families (tree-based, neural, and foundation models) under a leak-free 5-fold stratified CV scheme, achieving 0.962037 CV ROC-AUC and 0.96152 Public Leaderboard ROC-AUC.',
      tech:  ['Python', 'LightGBM / CatBoost', 'XGBoost', 'ECDF Stacking', '5-Fold Stratified CV', 'Tabular ML'],
      pos:   [565, 390],
      labelDir: 'bottom',
      links: [
        { l: 'View on GitHub', u: 'https://github.com/arunp061106/kaggle-s6e10-airline-satisfaction', t: 'p' }
      ]
    },
    monexpt: {
      short: 'Monexpt',
      tier: 'std',
      title: 'Monexpt — Daily Expense & Budget Tracker',
      roles: ['developer'],
      domains: ['web', 'product'],
      summary: 'Offline-ready PWA expense tracker (₹) with budget rollover & Excel export.',
      desc:  'Mobile-ready Progressive Web App (PWA) for personal daily expense tracking in Indian Rupees (₹). Features monthly budget rollover, interactive calendar heatmap, spending charts, search history, one-click Excel export, and zero-data-loss local backups.',
      tech:  ['TypeScript', 'React', 'Vite', 'PWA', 'SheetJS (xlsx)', 'Vercel'],
      pos:   [1055, 255],
      labelDir: 'top',
      links: [
        { l: 'Live App', u: 'https://monexpt.vercel.app/', t: 'p' },
        { l: 'GitHub Repository', u: 'https://github.com/arunp061106/monexpt', t: 's' }
      ]
    },
    opslens: {
      short: 'OpsLens India',
      tier: 'std',
      title: 'OpsLens India — Airline Operations & Policy Assistant',
      roles: ['analyst', 'engineer', 'developer'],
      domains: ['analytics', 'aviation', 'ml', 'ai'],
      summary: 'MoCA & DGCA aviation assistant with guarded DuckDB SQL & policy Q&A.',
      desc:  'Indian airline operations intelligence app built on 208,061 clean rows of real Ministry of Civil Aviation (MoCA) and DGCA public data. Combines guarded DuckDB SQL plain-English Q&A, abnormal disruption-day anomaly detection, and grounded DGCA passenger-rights policy Q&A strictly from cited documents.',
      tech:  ['Python', 'DuckDB', 'Scikit-learn', 'Streamlit', 'SQL', 'RAG / Policy QA'],
      pos:   [485, 290],
      labelDir: 'bottom',
      links: [
        { l: 'View on GitHub', u: 'https://github.com/arunp061106/OpsLens-India', t: 'p' }
      ]
    },
    foodsafe: {
      short: 'FoodSafe Verify',
      tier: 'std',
      title: 'FoodSafe Verify — Lab Data Integrity & Audit',
      roles: ['engineer', 'analyst', 'developer'],
      domains: ['ml', 'data-eng', 'ai'],
      summary: 'Audits food lab data errors that flip UNSAFE samples to SAFE (FSSAI 2011).',
      desc:  'Verification pipeline asking which lab data errors can flip a food sample from UNSAFE to SAFE under FSSAI 2011 thresholds. Uses strict schema extraction, human review, deterministic unit-normalized rules, ML risk scoring with SHAP explanations, and persistent audit logs on a synthetic 5,000-row benchmark.',
      tech:  ['Python', 'FastAPI', 'SQLAlchemy', 'PostgreSQL', 'SHAP', 'Machine Learning'],
      pos:   [775, 225],
      labelDir: 'top',
      links: [
        { l: 'View on GitHub', u: 'https://github.com/arunp061106/foodSafeverify', t: 'p' }
      ]
    },
    meetflow: {
      short: 'MeetFlow AI',
      tier: 'std',
      title: 'MeetFlow AI — Meeting Intelligence & Initiative Tracker',
      roles: ['developer', 'engineer'],
      domains: ['ai', 'data-eng'],
      summary: 'Converts meeting notes & transcripts into HITL-verified deliverables.',
      desc:  'Enterprise operational intelligence system that converts unstructured meeting notes and audio transcripts into structured, verifiable deliverables. Built with a Human-in-the-Loop (HITL) governance gate, strict Pydantic validation, SQLAlchemy persistence, and full traceability to verbatim transcripts.',
      tech:  ['Python', 'Streamlit', 'SQLAlchemy', 'Pydantic', 'LLM Workflows', 'HITL Governance'],
      pos:   [455, 115],
      labelDir: 'top',
      links: [
        { l: 'View on GitHub', u: 'https://github.com/arunp061106/meetflow-AI', t: 'p' }
      ]
    },
    vyapaarhq: {
      short: 'VyapaarHQ',
      tier: 'std',
      title: 'VyapaarHQ — Small Business Analytics & Inventory',
      roles: ['developer', 'analyst'],
      domains: ['web', 'dashboard', 'retail'],
      summary: 'Small business sales, stock validation & inventory React dashboard.',
      desc:  'Responsive client-side ReactJS dashboard tailored for Indian small business management. Tracks revenue KPIs, monthly sales trends, top products, full sales CRUD with live stock validation, low-stock alerts, customer lifetime spend, and dark/light theming with native LocalStorage persistence.',
      tech:  ['React', 'JavaScript', 'Vite', 'Recharts', 'React Router', 'CSS3'],
      pos:   [860, 445],
      labelDir: 'top',
      links: [
        { l: 'View on GitHub', u: 'https://github.com/arunp061106/VYAPPAR-HQ-SMALL-BUISNESS-ANALYSIS-DASHBOARD', t: 'p' }
      ]
    },
    iplecodot: {
      short: 'IPL EcoDot',
      tier: 'std',
      title: 'TATA IPL EcoDot Analytics — Green Dot Ball Initiative',
      roles: ['analyst', 'engineer'],
      domains: ['analytics', 'sustainability', 'ml'],
      summary: 'ETL + ML tracking trees pledged per dot ball across IPL 2023–2026.',
      desc:  'Interactive analytics and ML dashboard tracking the environmental impact of the BCCI–TATA IPL Green Dot Ball Initiative (2023–2026). Features full ETL pipelines, ball-by-ball Cricsheet parsing, sapling-planted modeling, and dot-ball prediction models in Streamlit.',
      tech:  ['Python', 'Streamlit', 'ETL Pipelines', 'Pandas', 'Machine Learning', 'Cricsheet Data'],
      pos:   [145, 310],
      labelDir: 'top',
      links: [
        { l: 'View on GitHub', u: 'https://github.com/arunp061106/tata-ipl-green-initiative', t: 'p' }
      ]
    },
    croppredictor: {
      short: 'Crop Predictor',
      tier: 'std',
      title: 'Crop Market Price Predictor — AGMARKNET AI',
      roles: ['developer', 'analyst'],
      domains: ['web', 'ml'],
      summary: 'AGMARKNET-based crop price forecasting app in React & Express.',
      desc:  'Full-stack web app predicting crop prices across Indian agricultural markets using AGMARKNET dataset structures. Includes seasonality and volume-adjusted regression modeling, 7-day trend charts, and confidence indicators with a React + Express architecture.',
      tech:  ['TypeScript', 'React', 'Tailwind CSS', 'Recharts', 'Node.js', 'Express'],
      pos:   [975, 355],
      labelDir: 'bottom',
      links: [
        { l: 'View on GitHub', u: 'https://github.com/arunp061106/ai-based-crop-predictor', t: 'p' }
      ]
    },
    synapse: {
      short: 'SYNAPSE',
      tier: 'std',
      title: 'SYNAPSE — Synthetic Data Intelligence Platform',
      roles: ['developer', 'engineer'],
      domains: ['ml', 'data-eng', 'ai'],
      summary: 'Hybrid CTGAN + statistical synthetic data pipeline (50,000+ records).',
      desc:  'End-to-end synthetic data pipeline generating 50,000+ records across e-commerce, IoT & fintech domains. Hybrid CTGAN + statistical engine with comprehensive ML validation framework and interactive analytics dashboard.',
      tech:  ['Python', 'Pandas', 'NumPy', 'DuckDB', 'Scikit-learn', 'Plotly', 'Streamlit', 'CTGAN'],
      pos:   [385, 225],
      labelDir: 'top',
      links: [
        { l: 'Live Demo', u: 'https://synapse-ai-data-platform.streamlit.app/', t: 'p' },
        { l: 'GitHub', u: 'https://github.com/arunp061106/SYNAPSE', t: 's' }
      ]
    },
    behavioural: {
      short: 'Behavioural AI',
      tier: 'std',
      title: 'Behavioural Analytics Web Application',
      roles: ['analyst', 'developer'],
      domains: ['analytics', 'ml'],
      summary: 'Digital wellbeing EDA & risk scoring across 5,000+ interaction records.',
      desc:  'Analysed 5,000+ simulated user interaction records to evaluate digital consumption patterns and anomalous usage signals. Interactive Streamlit app for EDA and behavioural risk scoring.',
      tech:  ['Python', 'Pandas', 'NumPy', 'Matplotlib', 'Seaborn', 'Streamlit'],
      pos:   [235, 515],
      labelDir: 'bottom',
      links: [
        { l: 'Live Demo', u: 'https://digital-wellbeing-ai-dashboard.streamlit.app/', t: 'p' },
        { l: 'GitHub', u: 'https://github.com/arunp061106/Digital-wellbeing-AI-dashboard', t: 's' }
      ]
    },
    freelancer: {
      short: 'Freelancer Funnel',
      tier: 'std',
      title: 'Freelancer Platform Funnel Analysis',
      roles: ['analyst', 'engineer'],
      domains: ['bi', 'analytics'],
      summary: 'SQL + Power BI growth paradox study across 35,000+ platform events.',
      desc:  'Lifecycle-based conversion analysis on 35,000+ platform interaction events using SQL and Power BI to investigate the marketplace growth paradox — diagnosing retention bottlenecks, cohort drop-offs, and category monetization efficiency.',
      tech:  ['SQL', 'PostgreSQL', 'Power BI', 'Funnel Analytics', 'Relational Data Analysis'],
      pos:   [210, 610],
      labelDir: 'bottom',
      links: [
        { l: 'View on GitHub', u: 'https://github.com/arunp061106/marketplace-growth-paradox-analysis', t: 'p' }
      ]
    },
    powerbi: {
      short: 'Online Retail BI',
      tier: 'std',
      title: 'Online Retail Power BI Dashboard',
      roles: ['analyst'],
      domains: ['bi', 'retail', 'analytics'],
      summary: 'Interactive Power BI & DAX sales KPIs and customer trend modeling.',
      desc:  'Interactive dashboard analysing retail sales performance and customer trends. Visualised KPIs including revenue, order volume, and regional distribution with optimised data models.',
      tech:  ['Power BI', 'Data Modeling', 'Business Intelligence', 'DAX'],
      pos:   [115, 555],
      labelDir: 'top',
      links: [{ l: 'View on GitHub', u: 'https://github.com/arunp061106/Online-Retail-PowerBI-dashboard', t: 'p' }]
    },
    flight: {
      short: 'Flight Delay',
      tier: 'std',
      title: 'Flight Delay Analysis',
      roles: ['analyst', 'developer'],
      domains: ['analytics', 'aviation'],
      summary: 'Seasonal & operational airline delay EDA with Matplotlib & Seaborn.',
      desc:  'EDA-driven study of airline delay patterns across operational and seasonal dimensions. Uncovered root causes and presented visual insights highlighting scheduling improvement opportunities.',
      tech:  ['Python', 'Pandas', 'EDA', 'Matplotlib', 'Seaborn'],
      pos:   [415, 540],
      labelDir: 'bottom',
      links: [{ l: 'View on GitHub', u: 'https://github.com/arunp061106/flight-delay-analysis', t: 'p' }]
    },
    internship: {
      short: 'Internship Analyzer',
      tier: 'std',
      title: 'Smart Internship Analyzer',
      roles: ['developer', 'analyst'],
      domains: ['ai', 'analytics'],
      summary: 'NLP résumé-to-JD matching & skill gap alignment scoring tool.',
      desc:  'Resume analysis system that evaluates compatibility between résumés and job descriptions using structured keyword comparison. Generates skill gap reports and résumé alignment scores.',
      tech:  ['Python', 'Text Processing', 'NLP', 'Data Analysis'],
      pos:   [685, 575],
      labelDir: 'bottom',
      links: [{ l: 'Academic Project', u: null, t: 'd' }]
    },
    dataforge: {
      short: 'DataForge Web',
      tier: 'std',
      title: 'DataForge — Official Technical Club Web Platform',
      roles: ['developer'],
      domains: ['web'],
      summary: 'Official portal for DataForge data science club at SRMIST Trichy.',
      desc:  'Official web application engineered for DataForge, the student technical club at SRM Institute of Science and Technology. Built with responsive layout architecture, event showcases, member onboarding flows, and club resource portals.',
      tech:  ['HTML5', 'CSS3', 'JavaScript', 'Responsive UI', 'Web Architecture'],
      pos:   [770, 520],
      labelDir: 'bottom',
      links: [{ l: 'View on GitHub', u: 'https://github.com/arunp061106/DataforgewebV1', t: 'p' }]
    },
    ngo: {
      short: 'NGO Tracker',
      tier: 'std',
      title: 'NGO Work Tracker & Reminder System',
      roles: ['developer'],
      domains: ['web', 'product', 'data-eng'],
      summary: 'Dual-architecture React + FastAPI field ops platform with IndexedDB.',
      desc:  'Modern dual-architecture management platform tailored for NGO field operations. Features daily work logging, IndexedDB offline evidence storage, automated reminder pipelines, attendance stopwatch, interactive analytics charts, and an AI-powered accomplishment summary generator.',
      tech:  ['React', 'FastAPI', 'Tailwind CSS', 'IndexedDB', 'PostgreSQL', 'Python', 'JavaScript'],
      pos:   [910, 290],
      labelDir: 'top',
      links: [{ l: 'View on GitHub', u: 'https://github.com/arunp061106/NGO-Work-Tracker-Reminder-System', t: 'p' }]
    },
    lawfirm: {
      short: 'Sri Sai Law',
      tier: 'std',
      title: 'Sri Sai Law Firm — Digital Legal Portal',
      roles: ['developer'],
      domains: ['web'],
      summary: 'Client web portal with practice areas, consultations & directory.',
      desc:  'High-performance professional web platform developed for Sri Sai Law Firm. Includes practice area showcases, appointment scheduling workflows, client case consultation inquiry systems, and attorney profile directories.',
      tech:  ['HTML5', 'CSS3', 'JavaScript', 'UI/UX Design', 'Client Solution'],
      pos:   [995, 535],
      labelDir: 'bottom',
      links: [
        { l: 'Live Site', u: 'https://srisailawfirm.vercel.app', t: 'p' },
        { l: 'GitHub', u: 'https://github.com/arunp061106/sreesailawfirmtup', t: 's' }
      ]
    }
  };

  const ROLE_INFO = {
    developer: { label: 'Developer',     cls: 'chip chip-dev' },
    analyst:   { label: 'Data Analyst',  cls: 'chip chip-ana' },
    engineer:  { label: 'Data Engineer', cls: 'chip chip-eng' }
  };

  const TIER_STYLES = {
    winner1: { core: '#f4f9ff', glow: [168, 212, 255], sub: '#a6d2ff', coreR: 3.1, spriteSize: 78, spikeLen: 24, badgeColor: '#93c5fd', standout: true },
    winner2: { core: '#fffaf0', glow: [248, 208, 130], sub: '#f3d08d', coreR: 3.0, spriteSize: 74, spikeLen: 22, badgeColor: '#fcd34d', standout: true },
    hack:    { core: '#f8f5ff', glow: [196, 172, 255], sub: '#cfc0f8', coreR: 2.9, spriteSize: 72, spikeLen: 20, badgeColor: '#c4b5fd', standout: true },
    kaggle:  { core: '#f2fcf8', glow: [142, 224, 190], sub: '#a4e0c7', coreR: 2.8, spriteSize: 70, spikeLen: 19, badgeColor: '#86efac', standout: true },
    std:     { core: '#edf2f7', glow: [200, 216, 238], sub: '#94a3b8', coreR: 1.9, spriteSize: 34, spikeLen: 0,  badgeColor: '#cbd5e1', standout: false }
  };

  const smWrap     = document.getElementById('starmap-wrap');
  const smCanvas   = document.getElementById('starmap-canvas');
  const smLabels   = document.getElementById('starmap-labels');
  const smPreview  = document.getElementById('starmap-preview');
  const smMeta     = document.getElementById('starmap-meta');
  const smZoomLbl  = document.getElementById('sm-zoom-label');
  const btnZoomIn  = document.getElementById('sm-zoom-in');
  const btnZoomOut = document.getElementById('sm-zoom-out');
  const btnReset   = document.getElementById('sm-reset');
  const panel      = document.getElementById('proj-panel');
  const panelX     = document.getElementById('panel-x');
  const pBadge     = document.getElementById('p-badge');
  const pRoles     = document.getElementById('p-roles');
  const pTitle     = document.getElementById('p-title');
  const pDesc      = document.getElementById('p-desc');
  const pTech      = document.getElementById('p-tech');
  const pConns     = document.getElementById('p-connections');
  const pLinks     = document.getElementById('p-links');
  const rfBtns     = document.querySelectorAll('.rf-btn');

  if (!panel || !smCanvas || !smLabels || !smWrap) return;

  const ctx = smCanvas.getContext('2d', { alpha: false });
  const WORLD_W = 1200;
  const WORLD_H = 720;
  const MIN_ZOOM = 0.65;
  const MAX_ZOOM = 3.2;
  const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const projectKeys = Object.keys(PROJECTS);

  // Normalize technologies purely to find REAL shared relationships
  function normTech(t) {
    const s = t.toLowerCase();
    if (s.includes('chart.js')) return 'Chart.js';
    if (s.includes('javascript') || s === 'vanilla js') return 'JavaScript';
    if (s.includes('scikit-learn') || s.includes('machine learning') || s.includes('tabular ml') || s.includes('healthcare ml')) return 'ML';
    if (s.includes('html5')) return 'HTML5';
    if (s.includes('css3') || s.includes('tailwind')) return 'CSS';
    if (s.includes('github pages')) return 'GitHub Pages';
    return t;
  }

  function buildConstellationEdges() {
    const candidates = [];
    for (let i = 0; i < projectKeys.length; i++) {
      for (let j = i + 1; j < projectKeys.length; j++) {
        const a = projectKeys[i];
        const b = projectKeys[j];
        const pa = PROJECTS[a];
        const pb = PROJECTS[b];
        const ta = new Set(pa.tech.map(normTech));
        const tb = new Set(pb.tech.map(normTech));
        const sharedTech = [...ta].filter(x => tb.has(x));
        const sharedDom = (pa.domains || []).filter(x => (pb.domains || []).includes(x));
        const nonGenericTech = sharedTech.filter(x => x !== 'Python');
        const awardBonus = (pa.tier !== 'std' && pb.tier !== 'std' && nonGenericTech.length >= 1) ? 2 : 0;
        const score = sharedTech.length * 2 + sharedDom.length + awardBonus;
        const qualifies =
          sharedTech.length >= 2 ||
          (nonGenericTech.length >= 1 && sharedDom.length >= 1) ||
          (sharedDom.includes('aviation') && sharedTech.length >= 1);
        if (qualifies) {
          const label = sharedTech.slice(0, 2).join(' · ') || sharedDom[0] || '';
          candidates.push({ a, b, score, sharedTech, label });
        }
      }
    }
    candidates.sort((x, y) => y.score - x.score);
    const deg = Object.fromEntries(projectKeys.map(k => [k, 0]));
    const selected = [];
    for (const c of candidates) {
      if (deg[c.a] >= 3 || deg[c.b] >= 3) continue;
      selected.push(c);
      deg[c.a]++;
      deg[c.b]++;
    }
    return selected;
  }

  // Deterministic label-safe repulsion so stars stay organic with zero overlap
  const positions = {};
  projectKeys.forEach(k => {
    positions[k] = { x: PROJECTS[k].pos[0], y: PROJECTS[k].pos[1] };
  });
  for (let iter = 0; iter < 18; iter++) {
    for (let i = 0; i < projectKeys.length; i++) {
      for (let j = i + 1; j < projectKeys.length; j++) {
        const a = positions[projectKeys[i]];
        const b = positions[projectKeys[j]];
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const dist = Math.hypot(dx, dy) || 0.1;
        if (dist < 112) {
          const push = (112 - dist) * 0.18;
          const nx = dx / dist;
          const ny = dy / dist;
          a.x -= nx * push; a.y -= ny * push;
          b.x += nx * push; b.y += ny * push;
        }
      }
    }
    projectKeys.forEach(k => {
      positions[k].x = Math.min(Math.max(positions[k].x, 95), WORLD_W - 95);
      positions[k].y = Math.min(Math.max(positions[k].y, 70), WORLD_H - 65);
    });
  }

  const edges = buildConstellationEdges();
  const adj = Object.fromEntries(projectKeys.map(k => [k, []]));
  edges.forEach((e, idx) => {
    adj[e.a].push({ key: e.b, edgeIdx: idx, label: e.label });
    adj[e.b].push({ key: e.a, edgeIdx: idx, label: e.label });
  });

  if (smMeta) {
    smMeta.textContent = `${projectKeys.length} projects · ${edges.length} shared-stack links`;
  }

  // Seeded PRNG for deterministic photographic sky
  function mulberry32(seed) {
    let a = seed;
    return () => {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // Pre-bake realistic optical Airy-disk star sprites ONCE (blazingly fast GPU drawImage!)
  const sprites = {};
  function makeStarSprite(tier, st) {
    const size = st.spriteSize;
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const g = c.getContext('2d');
    const mid = size / 2;
    const [r, gr, b] = st.glow;

    // Exponential-like atmospheric scatter falloff (looks like a real telescope photo)
    const grad = g.createRadialGradient(mid, mid, 0, mid, mid, mid);
    if (st.standout) {
      grad.addColorStop(0,    'rgba(255,255,255,1)');
      grad.addColorStop(0.06, 'rgba(255,255,255,0.92)');
      grad.addColorStop(0.14, `rgba(${r},${gr},${b},0.46)`);
      grad.addColorStop(0.32, `rgba(${r},${gr},${b},0.13)`);
      grad.addColorStop(0.62, `rgba(${r},${gr},${b},0.03)`);
      grad.addColorStop(1,    `rgba(${r},${gr},${b},0)`);
    } else {
      grad.addColorStop(0,    'rgba(255,255,255,1)');
      grad.addColorStop(0.12, 'rgba(244,248,255,0.78)');
      grad.addColorStop(0.28, `rgba(${r},${gr},${b},0.20)`);
      grad.addColorStop(0.65, `rgba(${r},${gr},${b},0.03)`);
      grad.addColorStop(1,    `rgba(${r},${gr},${b},0)`);
    }
    g.fillStyle = grad;
    g.fillRect(0, 0, size, size);

    // Razor-thin optical diffraction crosshairs only for Magnitude-0 standout stars
    if (st.standout && st.spikeLen > 0) {
      const L = st.spikeLen;
      [0, Math.PI / 2].forEach(ang => {
        g.save();
        g.translate(mid, mid);
        g.rotate(ang);
        const sg = g.createLinearGradient(-L, 0, L, 0);
        sg.addColorStop(0,   `rgba(${r},${gr},${b},0)`);
        sg.addColorStop(0.42,`rgba(${r},${gr},${b},0.35)`);
        sg.addColorStop(0.5, 'rgba(255,255,255,0.92)');
        sg.addColorStop(0.58,`rgba(${r},${gr},${b},0.35)`);
        sg.addColorStop(1,   `rgba(${r},${gr},${b},0)`);
        g.fillStyle = sg;
        g.fillRect(-L, -0.55, L * 2, 1.1);
        g.restore();
      });
    }
    return c;
  }
  Object.entries(TIER_STYLES).forEach(([t, st]) => { sprites[t] = makeStarSprite(t, st); });

  // Pre-bake photographic deep-sky background buffer (Milky Way dust + realistic power-law starfield)
  const bgBuffer = document.createElement('canvas');
  let bgStars = [];
  let cw = 1, ch = 1, dpr = 1;
  let baseScale = 1, baseOffX = 0, baseOffY = 0;

  // Deterministic astronomical background catalog (~900 stars, concentrated along tilted galactic plane)
  const rng = mulberry32(19980421);
  const specColors = [
    [202, 224, 255], // B/A blue-white
    [232, 240, 255], // A white
    [255, 253, 246], // F/G warm white
    [255, 238, 206], // G/K pale gold
    [255, 212, 170]  // K faint amber
  ];
  for (let i = 0; i < 920; i++) {
    // 55% concentrated softly along a tilted Milky Way band for real depth
    let nx, ny;
    if (rng() < 0.55) {
      const u = rng();
      const spread = (rng() + rng() + rng() - 1.5) * 0.28;
      nx = u;
      ny = 0.72 - u * 0.44 + spread;
      if (ny < 0) ny += 1;
      if (ny > 1) ny -= 1;
    } else {
      nx = rng();
      ny = rng();
    }
    // Realistic power-law magnitude distribution (many tiny faint, very rare bright field stars)
    const m = Math.pow(rng(), 3.6);
    const col = specColors[Math.floor(rng() * specColors.length)];
    bgStars.push({
      nx, ny,
      r: 0.35 + m * 1.45,
      a: 0.14 + m * 0.68,
      depth: 0.06 + (i % 3) * 0.06,
      col
    });
  }

  function bakeSkyBuffer() {
    bgBuffer.width = Math.max(1, Math.round(cw * dpr));
    bgBuffer.height = Math.max(1, Math.round(ch * dpr));
    const g = bgBuffer.getContext('2d');
    g.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Near-black photographic night sky (restrained vignette, zero artificial blue glow!)
    const sky = g.createRadialGradient(cw * 0.5, ch * 0.48, 0, cw * 0.5, ch * 0.5, Math.max(cw, ch) * 0.78);
    sky.addColorStop(0, '#070c17');
    sky.addColorStop(0.55, '#04070f');
    sky.addColorStop(1, '#020408');
    g.fillStyle = sky;
    g.fillRect(0, 0, cw, ch);

    // Layered organic Milky Way dust clouds along the tilted plane (subtle long-exposure look)
    const dustRng = mulberry32(42198);
    g.save();
    g.translate(cw * 0.5, ch * 0.5);
    g.rotate(-0.39);
    for (let i = 0; i < 28; i++) {
      const dx = (dustRng() - 0.5) * cw * 1.35;
      const dy = (dustRng() - 0.5) * ch * 0.34;
      const rad = 75 + dustRng() * 190;
      const isWarm = dustRng() < 0.25;
      const cloud = g.createRadialGradient(dx, dy, 0, dx, dy, rad);
      cloud.addColorStop(0, isWarm ? 'rgba(130, 118, 108, 0.028)' : 'rgba(105, 130, 175, 0.036)');
      cloud.addColorStop(0.55, isWarm ? 'rgba(85, 78, 72, 0.014)' : 'rgba(65, 86, 128, 0.016)');
      cloud.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = cloud;
      g.beginPath();
      g.arc(dx, dy, rad, 0, Math.PI * 2);
      g.fill();
    }
    // Subtle dark dust rift cutting through the center of the Milky Way band
    for (let i = 0; i < 10; i++) {
      const dx = (dustRng() - 0.5) * cw * 1.1;
      const dy = (dustRng() - 0.5) * 42;
      const rad = 45 + dustRng() * 95;
      const rift = g.createRadialGradient(dx, dy, 0, dx, dy, rad);
      rift.addColorStop(0, 'rgba(2, 4, 8, 0.24)');
      rift.addColorStop(1, 'rgba(2, 4, 8, 0)');
      g.fillStyle = rift;
      g.beginPath();
      g.arc(dx, dy, rad, 0, Math.PI * 2);
      g.fill();
    }
    g.restore();

    // Very faint deep background stars baked into the static plate (0ms runtime cost!)
    for (let i = 0; i < bgStars.length; i++) {
      const s = bgStars[i];
      if (s.depth > 0.12) continue; // deepest layer stays baked
      const px = s.nx * cw;
      const py = s.ny * ch;
      g.fillStyle = `rgba(${s.col[0]},${s.col[1]},${s.col[2]},${s.a.toFixed(2)})`;
      g.beginPath();
      g.arc(px, py, s.r, 0, Math.PI * 2);
      g.fill();
    }
  }

  // Camera state: { x, y, k } in SCREEN CSS PIXELS (guaranteed 100% pixel-exact!)
  // ScreenX = baseOffX + (wx * baseScale) * k + x
  const cam = { x: 0, y: 0, k: 1 };
  const targetCam = { x: 0, y: 0, k: 1 };
  let activeKey = null;
  let hoveredKey = null;
  let currentRole = 'all';
  let rafId = null;
  let dirty = true;

  function worldToScreen(wx, wy) {
    const s = baseScale * cam.k;
    return {
      x: cw / 2 + (wx - WORLD_W / 2) * s + cam.x,
      y: ch / 2 + (wy - WORLD_H / 2) * s + cam.y
    };
  }

  function screenToWorld(sx, sy) {
    const s = baseScale * cam.k;
    return {
      x: (sx - cw / 2 - cam.x) / s + WORLD_W / 2,
      y: (sy - ch / 2 - cam.y) / s + WORLD_H / 2
    };
  }

  // Create lightweight HTML label / keyboard buttons synced via GPU translate3d
  const labelEls = {};
  smLabels.innerHTML = '';
  projectKeys.forEach(key => {
    const d = PROJECTS[key];
    const st = TIER_STYLES[d.tier || 'std'];
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `sm-label-btn${st.standout ? ' is-standout' : ''}`;
    btn.dataset.project = key;
    btn.setAttribute('aria-label', `${d.title}${d.badge ? ' — ' + d.badge : ''}`);
    btn.innerHTML = `<span class="sm-lbl-name">${d.short || d.title}</span>${
      d.sub ? `<span class="sm-lbl-sub" style="color:${st.sub}">${d.sub}</span>` : ''
    }`;

    btn.addEventListener('mouseenter', () => { if (!dragStart?.moved) setHover(key); });
    btn.addEventListener('mouseleave', () => { if (hoveredKey === key) scheduleHoverClear(key); });
    btn.addEventListener('focus', () => setHover(key));
    btn.addEventListener('blur', () => { if (hoveredKey === key) setHover(null); });
    btn.addEventListener('click', (ev) => {
      ev.stopPropagation();
      if (!justDragged) selectStar(key, true);
    });
    btn.addEventListener('keydown', (ev) => {
      if (['ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp'].includes(ev.key)) {
        ev.preventDefault();
        const step = (ev.key === 'ArrowRight' || ev.key === 'ArrowDown') ? 1 : -1;
        const vis = projectKeys.filter(k => currentRole === 'all' || PROJECTS[k].roles.includes(currentRole));
        const next = vis[(vis.indexOf(key) + step + vis.length) % vis.length];
        if (next && labelEls[next]) labelEls[next].focus();
      }
    });

    smLabels.appendChild(btn);
    labelEls[key] = btn;
  });

  // Render ONE ultra-fast frame (<0.5ms on GPU!)
  function render() {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    // 1. Copy pre-baked photographic sky (single blit!)
    ctx.drawImage(bgBuffer, 0, 0, cw, ch);

    // 2. Subtle mid-depth parallax background stars (only ~300 lightweight dots)
    const pxOff = cam.x;
    const pyOff = cam.y;
    for (let i = 0; i < bgStars.length; i++) {
      const s = bgStars[i];
      if (s.depth <= 0.12) continue;
      let sx = (s.nx * cw + pxOff * s.depth) % cw;
      let sy = (s.ny * ch + pyOff * s.depth) % ch;
      if (sx < 0) sx += cw;
      if (sy < 0) sy += ch;
      ctx.fillStyle = `rgba(${s.col[0]},${s.col[1]},${s.col[2]},${s.a.toFixed(2)})`;
      ctx.fillRect(sx, sy, s.r * 1.4, s.r * 1.4);
    }

    // 3. Faint observatory cross-ticks around edges (subtle real chart feel, zero fake RA/Dec data!)
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.16)';
    ctx.lineWidth = 1;
    const tickStep = 90;
    const tx0 = ((cam.x % tickStep) + tickStep) % tickStep;
    const ty0 = ((cam.y % tickStep) + tickStep) % tickStep;
    ctx.beginPath();
    for (let x = tx0; x < cw; x += tickStep) {
      ctx.moveTo(x, 0); ctx.lineTo(x, 5);
      ctx.moveTo(x, ch - 5); ctx.lineTo(x, ch);
    }
    for (let y = ty0; y < ch; y += tickStep) {
      ctx.moveTo(0, y); ctx.lineTo(5, y);
      ctx.moveTo(cw - 5, y); ctx.lineTo(cw, y);
    }
    ctx.stroke();

    // Compute screen positions ONCE for all 20 project stars
    const screenPts = {};
    for (let i = 0; i < projectKeys.length; i++) {
      const k = projectKeys[i];
      screenPts[k] = worldToScreen(positions[k].x, positions[k].y);
    }

    const focus = hoveredKey || activeKey;
    const neighbors = new Set();
    const activeEdgeIdx = new Set();
    if (focus && adj[focus]) {
      adj[focus].forEach(n => {
        neighbors.add(n.key);
        activeEdgeIdx.add(n.edgeIdx);
      });
    }

    // 4. Meaningful real-stack constellation lines (crisp hairlines, never glowing blobs)
    ctx.lineWidth = 0.85;
    for (let i = 0; i < edges.length; i++) {
      const e = edges[i];
      const bothMatch = currentRole === 'all' || (PROJECTS[e.a].roles.includes(currentRole) && PROJECTS[e.b].roles.includes(currentRole));
      if (!bothMatch) continue;
      const a = screenPts[e.a];
      const b = screenPts[e.b];
      const isActive = activeEdgeIdx.has(i);
      if (focus && !isActive) {
        ctx.strokeStyle = 'rgba(180, 198, 224, 0.05)';
      } else if (isActive) {
        ctx.strokeStyle = 'rgba(226, 236, 250, 0.52)';
      } else {
        ctx.strokeStyle = 'rgba(186, 204, 230, 0.14)';
      }
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();

      // Clean shared-tech midpoint caption ONLY on active hover
      if (isActive && !activeKey && e.label) {
        const mx = (a.x + b.x) / 2;
        const my = (a.y + b.y) / 2 - 6;
        ctx.font = '500 9.5px "IBM Plex Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = 'rgba(4, 8, 16, 0.85)';
        ctx.fillText(e.label, mx + 1, my + 1);
        ctx.fillStyle = 'rgba(220, 232, 248, 0.88)';
        ctx.fillText(e.label, mx, my);
      }
    }

    // 5. Individual project stars (pre-baked optical sprites — crisp & fast!)
    for (let i = 0; i < projectKeys.length; i++) {
      const k = projectKeys[i];
      const d = PROJECTS[k];
      const st = TIER_STYLES[d.tier || 'std'];
      const p = screenPts[k];
      const roleMatch = currentRole === 'all' || d.roles.includes(currentRole);
      const isFocus = k === hoveredKey || k === activeKey;
      const isNeigh = Boolean(focus && k !== focus && neighbors.has(k) && roleMatch);

      let alpha = 1;
      if (!roleMatch) alpha = 0.12;
      else if (focus && !isFocus && !isNeigh) alpha = 0.28;

      const zoomBoost = 0.88 + Math.min(cam.k, 2.2) * 0.16;
      const size = st.spriteSize * zoomBoost * (isFocus ? 1.18 : 1);
      const spr = sprites[d.tier || 'std'];

      ctx.globalAlpha = alpha;
      ctx.drawImage(spr, p.x - size / 2, p.y - size / 2, size, size);

      // Subtle precision reticle ring on hovered / selected star (clean astronomical UI)
      if (isFocus || isNeigh) {
        ctx.strokeStyle = isFocus
          ? `rgba(${st.glow[0]},${st.glow[1]},${st.glow[2]},0.78)`
          : 'rgba(203, 213, 225, 0.32)';
        ctx.lineWidth = isFocus ? 1 : 0.75;
        ctx.beginPath();
        ctx.arc(p.x, p.y, st.standout ? 16 : 11, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;

      // Position HTML label button using GPU translate3d (zero layout reflow!)
      const el = labelEls[k];
      const dir = d.labelDir === 'bottom' ? 1 : -1;
      const offsetY = dir < 0 ? -(st.standout ? 33 : 20) : (st.standout ? 16 : 11);
      el.style.transform = `translate3d(${p.x.toFixed(1)}px, ${(p.y + offsetY).toFixed(1)}px, 0) translate(-50%, 0)`;
      el.classList.toggle('is-dim', !roleMatch);
      el.classList.toggle('is-soft-dim', Boolean(focus && roleMatch && !isFocus && !isNeigh));
      el.classList.toggle('is-hovered', k === hoveredKey);
      el.classList.toggle('is-selected', k === activeKey);
      el.classList.toggle('is-neighbor', isNeigh);
    }

    // Update hover preview card position accurately in pixel space
    positionPreview(screenPts);
    if (smZoomLbl) smZoomLbl.textContent = `${cam.k.toFixed(1)}×`;
  }

  function scheduleRender() {
    dirty = true;
    if (!rafId) rafId = requestAnimationFrame(loop);
  }

  function loop() {
    const dx = targetCam.x - cam.x;
    const dy = targetCam.y - cam.y;
    const dk = targetCam.k - cam.k;
    const moving = !prefersReduced && (Math.abs(dx) > 0.15 || Math.abs(dy) > 0.15 || Math.abs(dk) > 0.001);

    if (moving) {
      cam.x += dx * 0.22;
      cam.y += dy * 0.22;
      cam.k += dk * 0.22;
      dirty = true;
    } else if (dx !== 0 || dy !== 0 || dk !== 0) {
      cam.x = targetCam.x;
      cam.y = targetCam.y;
      cam.k = targetCam.k;
      dirty = true;
    }

    if (dirty) {
      render();
      dirty = false;
    }

    if (moving) {
      rafId = requestAnimationFrame(loop);
    } else {
      rafId = null;
    }
  }

  function clampCamera(c) {
    c.k = Math.min(Math.max(c.k, MIN_ZOOM), MAX_ZOOM);
    const maxPanX = Math.max(cw * 0.42, (WORLD_W * baseScale * c.k) * 0.48);
    const maxPanY = Math.max(ch * 0.42, (WORLD_H * baseScale * c.k) * 0.48);
    c.x = Math.min(Math.max(c.x, -maxPanX), maxPanX);
    c.y = Math.min(Math.max(c.y, -maxPanY), maxPanY);
    return c;
  }

  function setTargetCamera(nx, ny, nk, immediate = false) {
    const cl = clampCamera({ x: nx, y: ny, k: nk });
    targetCam.x = cl.x; targetCam.y = cl.y; targetCam.k = cl.k;
    if (immediate || prefersReduced) {
      cam.x = cl.x; cam.y = cl.y; cam.k = cl.k;
      scheduleRender();
    } else {
      scheduleRender();
    }
  }

  function zoomBy(factor, clientX = null, clientY = null) {
    const rect = smWrap.getBoundingClientRect();
    let sx = cw / 2, sy = ch / 2;
    if (clientX !== null && clientY !== null) {
      sx = clientX - rect.left;
      sy = clientY - rect.top;
    }
    // Keep cursor anchored precisely to the same world star!
    const wx = (sx - cw / 2 - targetCam.x) / (baseScale * targetCam.k) + WORLD_W / 2;
    const wy = (sy - ch / 2 - targetCam.y) / (baseScale * targetCam.k) + WORLD_H / 2;
    const nk = Math.min(Math.max(targetCam.k * factor, MIN_ZOOM), MAX_ZOOM);
    const nx = sx - cw / 2 - (wx - WORLD_W / 2) * (baseScale * nk);
    const ny = sy - ch / 2 - (wy - WORLD_H / 2) * (baseScale * nk);
    setTargetCamera(nx, ny, nk);
  }

  function frameKeys(keys, pad = 95) {
    if (!keys.length) return setTargetCamera(0, 0, 1);
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    keys.forEach(k => {
      const p = positions[k];
      if (p.x < minX) minX = p.x;
      if (p.x > maxX) maxX = p.x;
      if (p.y < minY) minY = p.y;
      if (p.y > maxY) maxY = p.y;
    });
    const bw = Math.max(maxX - minX + pad * 2, 340);
    const bh = Math.max(maxY - minY + pad * 2, 240);
    const fitS = Math.min(cw / bw, ch / bh);
    const nk = Math.min(Math.max(fitS / baseScale, 0.85), 1.55);
    const cx = (minX + maxX) / 2;
    const cy = (minY + maxY) / 2;
    setTargetCamera(-(cx - WORLD_W / 2) * baseScale * nk, -(cy - WORLD_H / 2) * baseScale * nk, nk);
  }

  function resetView() {
    setTargetCamera(0, 0, 1);
  }

  // Pixel-exact hover preview management (with tiny hysteresis so it NEVER flickers!)
  let clearTimer = null;
  function scheduleHoverClear(key) {
    clearTimeout(clearTimer);
    clearTimer = setTimeout(() => {
      if (hoveredKey === key) setHover(null);
    }, 60);
  }

  function setHover(key) {
    clearTimeout(clearTimer);
    if (hoveredKey === key) return;
    hoveredKey = key;
    smWrap.classList.toggle('is-pointer', Boolean(key));
    if (smPreview) {
      if (!key || activeKey === key) {
        smPreview.classList.remove('is-open');
        smPreview.setAttribute('aria-hidden', 'true');
      } else {
        const d = PROJECTS[key];
        const st = TIER_STYLES[d.tier || 'std'];
        const links = adj[key] || [];
        const badgeHtml = d.badge ? `<div class="smp-badge" style="color:${st.badgeColor}">${d.sub || d.badge}</div>` : '';
        smPreview.innerHTML = `
          ${badgeHtml}
          <div class="smp-title">${d.short || d.title}</div>
          <div class="smp-desc">${d.summary || ''}</div>
          <div class="smp-tech">${d.tech.slice(0, 3).join(' · ')}</div>
          <div class="smp-links">Click to open details${links.length ? ` · ${links.length} shared-stack link${links.length > 1 ? 's' : ''}` : ''}</div>
        `;
        smPreview.classList.add('is-open');
        smPreview.setAttribute('aria-hidden', 'false');
      }
    }
    scheduleRender();
  }

  function positionPreview(screenPts) {
    if (!smPreview || !hoveredKey || activeKey === hoveredKey || !screenPts[hoveredKey]) return;
    const p = screenPts[hoveredKey];
    const pw = 262;
    const ph = smPreview.offsetHeight || 136;
    let left = p.x + 22;
    let top = p.y - ph / 2;
    if (left + pw > cw - 12) left = p.x - pw - 22;
    if (left < 12) left = Math.max(12, Math.min(cw - pw - 12, p.x - pw / 2));
    if (top < 12) top = 12;
    if (top + ph > ch - 48) top = ch - ph - 48;
    smPreview.style.transform = `translate3d(${Math.round(left)}px, ${Math.round(top)}px, 0)`;
  }

  // Euclidean hit-testing right on the canvas (works instantly even over halos & gaps!)
  function findStarAt(clientX, clientY) {
    const rect = smWrap.getBoundingClientRect();
    const mx = clientX - rect.left;
    const my = clientY - rect.top;
    let bestKey = null;
    let bestDist = 28;
    for (let i = 0; i < projectKeys.length; i++) {
      const k = projectKeys[i];
      if (currentRole !== 'all' && !PROJECTS[k].roles.includes(currentRole)) continue;
      const p = worldToScreen(positions[k].x, positions[k].y);
      const dist = Math.hypot(mx - p.x, my - p.y);
      if (dist < bestDist) {
        bestDist = dist;
        bestKey = k;
      }
    }
    return bestKey;
  }

  function selectStar(key, focusCam = false) {
    const d = PROJECTS[key];
    if (!d) return;
    activeKey = key;
    hoveredKey = null;
    if (smPreview) {
      smPreview.classList.remove('is-open');
      smPreview.setAttribute('aria-hidden', 'true');
    }
    if (pBadge) {
      pBadge.innerHTML = d.badge ? `<span class="panel-badge ${d.badgeCls || ''}">${d.badge}</span>` : '';
    }
    pRoles.innerHTML = d.roles.map(r => `<span class="${ROLE_INFO[r].cls}">${ROLE_INFO[r].label}</span>`).join('');
    pTitle.textContent = d.title;
    pDesc.textContent  = d.desc;
    pTech.innerHTML  = d.tech.map(t => `<span class="tc">${t}</span>`).join('');

    if (pConns) {
      const links = adj[key] || [];
      pConns.innerHTML = links.length
        ? `<div class="p-conn-label">Related via shared stack</div><div class="p-conn-list">${links.map(n =>
            `<button type="button" class="p-conn-btn" data-jump="${n.key}" title="Shared: ${n.label}">${PROJECTS[n.key].short}</button>`
          ).join('')}</div>`
        : '';
      pConns.querySelectorAll('.p-conn-btn').forEach(btn => {
        btn.addEventListener('click', () => selectStar(btn.dataset.jump, true));
      });
    }

    pLinks.innerHTML = d.links.map(lk => {
      if (lk.t === 'd' || !lk.u) return `<span class="pl-d">${lk.l}</span>`;
      return `<a href="${lk.u}" target="_blank" rel="noopener" class="pl-${lk.t}">${lk.l}</a>`;
    }).join('');

    panel.classList.add('open');
    panel.setAttribute('aria-hidden', 'false');

    if (focusCam) {
      const p = positions[key];
      const nk = Math.max(targetCam.k, 1.25);
      // Offset gently left on desktop so selected star stays clearly visible beside the card
      const targetScreenX = cw > 760 ? -cw * 0.23 : 0;
      setTargetCamera(targetScreenX - (p.x - WORLD_W / 2) * baseScale * nk, -(p.y - WORLD_H / 2) * baseScale * nk, nk);
    } else {
      scheduleRender();
    }
    panelX.focus();
  }

  function closePanel() {
    const prevKey = activeKey;
    activeKey = null;
    panel.classList.remove('open');
    panel.setAttribute('aria-hidden', 'true');
    scheduleRender();
    if (prevKey && labelEls[prevKey]) labelEls[prevKey].focus({ preventScroll: true });
  }

  // Pointer drag, pinch zoom, and instant canvas hover hit-testing
  const pointers = new Map();
  let dragStart = null;
  let justDragged = false;
  let pinchDist = null;
  let inViewport = true;

  smWrap.addEventListener('pointerdown', (e) => {
    if (e.target.closest('.proj-panel') || e.target.closest('.starmap-hud')) return;
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.size === 1) {
      dragStart = { x: e.clientX, y: e.clientY, camX: targetCam.x, camY: targetCam.y, moved: false };
      justDragged = false;
    } else if (pointers.size === 2) {
      const [a, b] = [...pointers.values()];
      pinchDist = Math.hypot(b.x - a.x, b.y - a.y);
      dragStart = null;
    }
  });

  smWrap.addEventListener('pointermove', (e) => {
    if (dragStart?.moved || e.target.closest('.proj-panel') || e.target.closest('.starmap-hud')) return;
    if (e.target.closest('.sm-label-btn')) return; // handled directly by button hover
    const hit = findStarAt(e.clientX, e.clientY);
    if (hit !== hoveredKey) setHover(hit);
  });

  smWrap.addEventListener('pointerleave', () => {
    if (hoveredKey) scheduleHoverClear(hoveredKey);
  });

  window.addEventListener('pointermove', (e) => {
    if (!pointers.has(e.pointerId)) return;
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (pointers.size === 2 && pinchDist) {
      const [a, b] = [...pointers.values()];
      const nd = Math.hypot(b.x - a.x, b.y - a.y);
      if (pinchDist > 10) zoomBy(nd / pinchDist, (a.x + b.x) / 2, (a.y + b.y) / 2);
      pinchDist = nd;
      justDragged = true;
      return;
    }

    if (dragStart && pointers.size === 1) {
      const dx = e.clientX - dragStart.x;
      const dy = e.clientY - dragStart.y;
      if (Math.hypot(dx, dy) > 4) {
        dragStart.moved = true;
        justDragged = true;
        smWrap.classList.add('is-dragging');
        if (hoveredKey) setHover(null);
      }
      if (dragStart.moved) {
        setTargetCamera(dragStart.camX + dx, dragStart.camY + dy, targetCam.k, true);
      }
    }
  });

  function endPointer(e) {
    pointers.delete(e.pointerId);
    if (pointers.size < 2) pinchDist = null;
    if (pointers.size === 0) {
      dragStart = null;
      smWrap.classList.remove('is-dragging');
      setTimeout(() => { justDragged = false; }, 50);
    }
  }
  window.addEventListener('pointerup', endPointer);
  window.addEventListener('pointercancel', endPointer);

  // Canvas click selects hit star (or closes panel when clicking empty space)
  smWrap.addEventListener('click', (e) => {
    if (justDragged || e.target.closest('.proj-panel') || e.target.closest('.starmap-hud') || e.target.closest('.sm-label-btn')) return;
    const hit = findStarAt(e.clientX, e.clientY);
    if (hit) selectStar(hit, true);
    else closePanel();
  });

  // Silky wheel zoom toward exact cursor position
  smWrap.addEventListener('wheel', (e) => {
    if (e.target.closest('.proj-panel')) return;
    e.preventDefault();
    const step = Math.abs(e.deltaY) < 40 ? 1.07 : 1.14;
    zoomBy(e.deltaY < 0 ? step : 1 / step, e.clientX, e.clientY);
  }, { passive: false });

  // HUD buttons & keyboard controls
  if (btnZoomIn)  btnZoomIn.addEventListener('click', () => zoomBy(1.28));
  if (btnZoomOut) btnZoomOut.addEventListener('click', () => zoomBy(0.78));
  if (btnReset)   btnReset.addEventListener('click', () => { closePanel(); resetView(); });
  panelX.addEventListener('click', closePanel);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && panel.classList.contains('open')) {
      closePanel();
      return;
    }
    if (!inViewport || ['INPUT', 'TEXTAREA'].includes(document.activeElement?.tagName)) return;
    if (e.key === '+' || e.key === '=') zoomBy(1.22);
    else if (e.key === '-') zoomBy(0.82);
    else if (e.key === 'r' || e.key === 'R' || e.key === '0') { closePanel(); resetView(); }
  });

  // Category filter with smooth camera framing
  rfBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      rfBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      currentRole = btn.dataset.role;
      closePanel();
      if (currentRole === 'all') {
        resetView();
      } else {
        frameKeys(projectKeys.filter(k => PROJECTS[k].roles.includes(currentRole)), 105);
      }
      scheduleRender();
    });
  });

  // Responsive resizing — re-bake sky buffer only on resize!
  function handleResize() {
    const rect = smWrap.getBoundingClientRect();
    cw = Math.max(1, Math.round(rect.width));
    ch = Math.max(1, Math.round(rect.height));
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    smCanvas.width = Math.round(cw * dpr);
    smCanvas.height = Math.round(ch * dpr);
    baseScale = Math.min(cw / WORLD_W, ch / WORLD_H) * 0.96;
    baseOffX = (cw - WORLD_W * baseScale) / 2;
    baseOffY = (ch - WORLD_H * baseScale) / 2;
    bakeSkyBuffer();
    setTargetCamera(targetCam.x, targetCam.y, targetCam.k, true);
  }

  if (typeof ResizeObserver !== 'undefined') {
    new ResizeObserver(handleResize).observe(smWrap);
  } else {
    window.addEventListener('resize', handleResize);
  }
  if (typeof IntersectionObserver !== 'undefined') {
    new IntersectionObserver((entries) => {
      inViewport = entries[0]?.isIntersecting ?? true;
    }, { threshold: 0.15 }).observe(smWrap);
  }

  handleResize();

  /* ── RESUME DROPDOWN ── */
  const resumeWrapper = document.getElementById('resumeDropdownWrapper');
  const resumeBtn     = document.getElementById('resumeDropdownBtn');
  const resumeMenu    = document.getElementById('resumeDropdownMenu');

  if (resumeWrapper && resumeBtn && resumeMenu) {
    function toggleResumeMenu(open) {
      const isOpen = open !== undefined ? open : !resumeWrapper.classList.contains('open');
      resumeWrapper.classList.toggle('open', isOpen);
      resumeBtn.setAttribute('aria-expanded', String(isOpen));
    }

    resumeBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleResumeMenu();
    });

    // Close when clicking outside
    document.addEventListener('click', (e) => {
      if (!resumeWrapper.contains(e.target)) {
        toggleResumeMenu(false);
      }
    });

    // Close on Escape key
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && resumeWrapper.classList.contains('open')) {
        toggleResumeMenu(false);
        resumeBtn.focus();
      }
    });

    // Close when clicking any menu item
    resumeMenu.querySelectorAll('.resume-menu-item').forEach(item => {
      item.addEventListener('click', () => {
        setTimeout(() => toggleResumeMenu(false), 200);
      });
      item.addEventListener('mouseenter', () => document.body.classList.add('cursor-hover'));
      item.addEventListener('mouseleave', () => document.body.classList.remove('cursor-hover'));
    });
  }

    /* ── 9. PROBLEM SOLVING & CODING ACTIVITY SECTION (CLEAN & RESPONSIVE) ── */
  const activitySection = document.getElementById('activity');

  if (activitySection) {
    const RING_CIRCUMFERENCE = 2 * Math.PI * 74; // 464.96 for r=74 circle

    // Session cache
    const statsCache = {
      githubContribs: {},
      githubActivity: null,
      leetcode: null,
      hackerrank: null
    };

    let lastRenderedLcSolved = null;
    let lastRenderedHrSolved = null;

    // Helper: smooth single count-up animation for main numbers
    function animateCountUp(element, target, duration = 800) {
      if (!element) return;
      const targetNum = Number(target) || 0;
      const startTime = performance.now();
      function frame(now) {
        const elapsed = now - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const ease = 1 - Math.pow(1 - progress, 3);
        element.textContent = Math.round(targetNum * ease);
        if (progress < 1) {
          requestAnimationFrame(frame);
        } else {
          element.textContent = targetNum;
        }
      }
      requestAnimationFrame(frame);
    }

    // Helper: escape HTML for safe rendering
    function escapeHtml(str) {
      if (!str) return '';
      return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
    }

    // Helper: format commit date into human-friendly or relative string
    function formatCommitDate(isoDate) {
      if (!isoDate) return 'Recent';
      try {
        const d = new Date(isoDate);
        const now = new Date();
        const diffMs = now - d;
        const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
        const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
        if (diffHours < 1) return 'Just now';
        if (diffHours < 24) return `${diffHours}h ago`;
        if (diffDays === 1) return 'Yesterday';
        if (diffDays < 7) return `${diffDays}d ago`;
        return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
      } catch (e) {
        return 'Recent';
      }
    }

    // DOM Elements
    const elTooltip = document.getElementById('gh-tooltip');

    // GitHub Elements
    const elGhTotal = document.getElementById('gh-total-contribs');
    const elGhPeriod = document.getElementById('gh-period-label');
    const elGhMatrix = document.getElementById('gh-heatmap-matrix');
    const elGhMonths = document.getElementById('gh-months-row');
    const elGhSummaryCommits = document.getElementById('gh-summary-commits');
    const elGhSummaryRepos = document.getElementById('gh-summary-repos');
    const elGhSummaryDays = document.getElementById('gh-summary-days');
    const elGhStarredGrid = document.getElementById('gh-starred-grid');
    const ghYearTabs = activitySection.querySelectorAll('.gh-year-tab, .gh-year-btn');

    // LeetCode Elements
    const elLcSolved = document.getElementById('lc-solved-num');
    const elLcTotal = document.getElementById('lc-total-problems');
    const elLcRingFill = document.getElementById('lc-ring-fill');
    const elLcEasySolved = document.getElementById('lc-easy-solved');
    const elLcEasyTotal = document.getElementById('lc-easy-total');
    const elLcMedSolved = document.getElementById('lc-med-solved');
    const elLcMedTotal = document.getElementById('lc-med-total');
    const elLcHardSolved = document.getElementById('lc-hard-solved');
    const elLcHardTotal = document.getElementById('lc-hard-total');
    const elLcEasyBar = document.getElementById('lc-easy-bar');
    const elLcMedBar = document.getElementById('lc-med-bar');
    const elLcHardBar = document.getElementById('lc-hard-bar');
    const elLcEasyPct = document.getElementById('lc-easy-pct');
    const elLcMedPct = document.getElementById('lc-med-pct');
    const elLcHardPct = document.getElementById('lc-hard-pct');

    // HackerRank Elements
    const elHrTotal = document.getElementById('hr-total-num');
    const elHrRingFill = document.getElementById('hr-ring-fill');
    const elHrSqlSolved = document.getElementById('hr-sql-num');
    const elHrSqlTotal = document.getElementById('hr-sql-total');
    const elHrPsSolved = document.getElementById('hr-ps-num');
    const elHrPsTotal = document.getElementById('hr-ps-total');
    const elHrPySolved = document.getElementById('hr-python-num');
    const elHrPyTotal = document.getElementById('hr-py-total');
    const elHrSqlBar = document.getElementById('hr-sql-bar');
    const elHrPsBar = document.getElementById('hr-ps-bar');
    const elHrPyBar = document.getElementById('hr-python-bar');
    const elHrSqlPct = document.getElementById('hr-sql-pct');
    const elHrPsPct = document.getElementById('hr-ps-pct');
    const elHrPyPct = document.getElementById('hr-python-pct');

    // Verified Starred Repositories (Fallback & Hydration Data)
    const DEFAULT_STARRED_REPOSITORIES = [
      {
        name: 'SYNAPSE',
        fullName: 'arunp061106/SYNAPSE',
        owner: 'arunp061106',
        description: 'Synthetic Data Intelligence Platform',
        language: 'Python',
        stars: 1,
        forks: 0,
        url: 'https://github.com/arunp061106/SYNAPSE'
      },
      {
        name: 'Sentiment-Scope',
        fullName: 'arunp061106/Sentiment-Scope',
        owner: 'arunp061106',
        description: 'Live social media sentiment analysis dashboard — 732 posts across Twitter, Instagram & Facebook | DND Data nDreads 2026',
        language: 'JavaScript',
        stars: 1,
        forks: 0,
        url: 'https://github.com/arunp061106/Sentiment-Scope'
      },
      {
        name: 'tata-ipl-green-initiative',
        fullName: 'arunp061106/tata-ipl-green-initiative',
        owner: 'arunp061106',
        description: 'Python/Streamlit dashboard analyzing environmental sustainability of TATA IPL Green Dot Ball Initiative with full ETL and ML.',
        language: 'Python',
        stars: 1,
        forks: 0,
        url: 'https://github.com/arunp061106/tata-ipl-green-initiative'
      },
      {
        name: 'kaggle-s6e10-airline-satisfaction',
        fullName: 'arunp061106/kaggle-s6e10-airline-satisfaction',
        owner: 'arunp061106',
        description: 'Dual rank-anchor stacking champion, blend evaluations, sanitized pipelines, and research documentation for Kaggle S6E10.',
        language: 'Python',
        stars: 1,
        forks: 0,
        url: 'https://github.com/arunp061106/kaggle-s6e10-airline-satisfaction'
      }
    ];

    // Helper: load fallback snapshot
    let fallbackStatsPromise = null;
    function getFallbackSnapshot() {
      if (!fallbackStatsPromise) {
        fallbackStatsPromise = fetch('data/fallback-stats.json')
          .then(res => res.ok ? res.json() : null)
          .catch(() => null);
      }
      return fallbackStatsPromise;
    }

    // Shared cache for live commits fetched on the client
    let clientCommitsPromise = null;

    function getLocalDateString(isoDate) {
      if (!isoDate) return null;
      const d = new Date(isoDate);
      if (isNaN(d.getTime())) return String(isoDate).split('T')[0];
      const y = d.getFullYear();
      const m = String(d.getMonth() + 1).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');
      return `${y}-${m}-${day}`;
    }

    // Fetch live commits across all user activity in real-time
    function fetchClientLiveCommits() {
      if (!clientCommitsPromise) {
        clientCommitsPromise = (async () => {
          const username = 'arunp061106';
          const headers = { 'Accept': 'application/vnd.github.v3+json' };
          const commits = [];

      try {
        const [reposRes, eventsRes, searchRes] = await Promise.all([
          fetch(`https://api.github.com/users/${username}/repos?sort=pushed&per_page=6`, { headers }).catch(() => null),
          fetch(`https://api.github.com/users/${username}/events?per_page=50`, { headers }).catch(() => null),
          fetch(`https://api.github.com/search/commits?q=author:${username}&sort=author-date&order=desc&per_page=15`, {
            headers: { 'Accept': 'application/vnd.github.cloak-preview+json' }
          }).catch(() => null)
        ]);

        // 1. Fetch commits from top recently pushed repos (catches new repos & direct pushes immediately)
        if (reposRes && reposRes.ok) {
          const repos = await reposRes.json();
          if (Array.isArray(repos)) {
            const commitFetches = repos.slice(0, 4).map(r =>
              fetch(`https://api.github.com/repos/${username}/${r.name}/commits?per_page=15`, { headers })
                .then(res => res.ok ? res.json() : [])
                .then(cList => ({ repoName: r.name, commits: Array.isArray(cList) ? cList : [] }))
                .catch(() => ({ repoName: r.name, commits: [] }))
            );
            const repoCommitResults = await Promise.all(commitFetches);
            repoCommitResults.forEach(({ repoName, commits: cList }) => {
              cList.forEach(c => {
                const sha = c.sha ? c.sha.substring(0, 7) : 'commit';
                if (!commits.some(rc => rc.sha === sha)) {
                  commits.push({
                    repo: repoName,
                    message: c.commit?.message ? c.commit.message.split('\n')[0] : 'Code update',
                    sha,
                    date: c.commit?.author?.date || c.commit?.committer?.date || new Date().toISOString(),
                    url: c.html_url || `https://github.com/${username}/${repoName}/commit/${c.sha}`
                  });
                }
              });
            });
          }
        }

        // 2. Parse Search API results
        if (searchRes && searchRes.ok) {
          const sData = await searchRes.json();
          if (Array.isArray(sData.items)) {
            sData.items.forEach(c => {
              const sha = c.sha ? c.sha.substring(0, 7) : 'commit';
              if (!commits.some(rc => rc.sha === sha)) {
                commits.push({
                  repo: c.repository?.name || 'repository',
                  message: c.commit?.message ? c.commit.message.split('\n')[0] : 'Code update',
                  sha,
                  date: c.commit?.author?.date || c.commit?.committer?.date || new Date().toISOString(),
                  url: c.html_url || `https://github.com/${username}/${c.repository?.name}/commit/${c.sha}`
                });
              }
            });
          }
        }

        // 3. Parse Push Events
        if (eventsRes && eventsRes.ok) {
          const events = await eventsRes.json();
          if (Array.isArray(events)) {
            events.forEach(ev => {
              if (ev.type === 'PushEvent') {
                const repoName = (ev.repo?.name || '').replace(`${username}/`, '') || 'repository';
                const pCommits = ev.payload?.commits || [];
                if (pCommits.length > 0) {
                  pCommits.forEach(c => {
                    const sha = c.sha ? c.sha.substring(0, 7) : (ev.payload?.head ? ev.payload.head.substring(0, 7) : 'commit');
                    if (!commits.some(rc => rc.sha === sha)) {
                      commits.push({
                        repo: repoName,
                        message: c.message ? c.message.split('\n')[0] : 'Push update',
                        sha,
                        date: ev.created_at,
                        url: `https://github.com/${ev.repo?.name || repoName}/commit/${c.sha || ev.payload?.head}`
                      });
                    }
                  });
                } else if (ev.payload?.head) {
                  const sha = ev.payload.head.substring(0, 7);
                  if (!commits.some(rc => rc.sha === sha)) {
                    commits.push({
                      repo: repoName,
                      message: `Pushed updates to ${ev.payload.ref ? ev.payload.ref.replace('refs/heads/', '') : 'main'}`,
                      sha,
                      date: ev.created_at,
                      url: `https://github.com/${ev.repo?.name || repoName}/commit/${ev.payload.head}`
                    });
                  }
                }
              }
            });
          }
        }

        // Sort newest first
        commits.sort((a, b) => new Date(b.date) - new Date(a.date));
        return commits;
      } catch (err) {
        return commits;
      }
    })();
  }
  return clientCommitsPromise;
}

    // Client-side dynamic fetch for GitHub Activity & Stars (CORS friendly)
    async function fetchClientGitHubActivity() {
      const username = 'arunp061106';
      try {
        const headers = { 'Accept': 'application/vnd.github.v3+json' };
        const [starredRes, userRes, recentCommits] = await Promise.all([
          fetch(`https://api.github.com/users/${username}/starred`, { headers }).catch(() => null),
          fetch(`https://api.github.com/users/${username}`, { headers }).catch(() => null),
          fetchClientLiveCommits()
        ]);

        let publicRepos = 30;
        if (userRes && userRes.ok) {
          const u = await userRes.json();
          if (typeof u.public_repos === 'number') publicRepos = u.public_repos;
        }

        let totalCommits = 216;
        try {
          const sRes = await fetch(`https://api.github.com/search/commits?q=author:${username}`, {
            headers: { 'Accept': 'application/vnd.github.cloak-preview+json' }
          }).catch(() => null);
          if (sRes && sRes.ok) {
            const sData = await sRes.json();
            if (typeof sData.total_count === 'number' && sData.total_count > 0) {
              totalCommits = sData.total_count;
            }
          }
        } catch (e) {}

        let starredRepositories = DEFAULT_STARRED_REPOSITORIES;
        if (starredRes && starredRes.ok) {
          const sData = await starredRes.json();
          if (Array.isArray(sData) && sData.length > 0) {
            starredRepositories = sData.map(r => {
              const matchDefault = DEFAULT_STARRED_REPOSITORIES.find(d => d.fullName?.toLowerCase() === (r.full_name || '').toLowerCase() || d.name?.toLowerCase() === (r.name || '').toLowerCase());
              return {
                name: r.name,
                fullName: r.full_name,
                owner: r.owner?.login || username,
                description: r.description || matchDefault?.description || 'GitHub starred repository.',
                language: r.language || matchDefault?.language || 'Python',
                stars: r.stargazers_count ?? 1,
                forks: r.forks_count ?? 0,
                url: r.html_url
              };
            });
          }
        }

        const latestCommit = recentCommits[0] || {
          repo: 'monexpt',
          message: 'Initial commit: Monexpt mobile-ready PWA expense and budget tracker',
          sha: '1e20661',
          date: '2026-12-21T17:37:57Z',
          url: `https://github.com/${username}/monexpt/commit/1e206619a9f321d07d76d0e75adad1de748f1813`
        };

        return {
          username,
          publicRepos,
          totalCommits,
          starredRepositories,
          repositories: starredRepositories,
          recentActivity: recentCommits.slice(0, 10),
          latestCommit,
          updatedAt: new Date().toISOString()
        };
      } catch (e) {
        return null;
      }
    }

    // Client-side dynamic fetch for GitHub Contributions (CORS friendly — true live GitHub calendar!)
    async function fetchClientGitHubContributions(year = 'last') {
      const username = 'arunp061106';

      // Primary: Public CORS-enabled GitHub contributions calendar API (includes ALL repos, PRs, private contribs)
      try {
        const yParam = (year === 'last' || !year) ? 'last' : year;
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 5000);
        const liveRes = await fetch(`https://github-contributions-api.jogruber.de/v4/${username}?y=${encodeURIComponent(yParam)}`, {
          signal: controller.signal
        });
        clearTimeout(timeout);

        if (liveRes.ok) {
          const payload = await liveRes.json();
          const days = Array.isArray(payload.contributions)
            ? payload.contributions.slice().sort((a, b) => a.date.localeCompare(b.date))
            : [];

          if (days.length > 0) {
            const dayMap = new Map(days.map(d => [d.date, {
              date: d.date,
              count: Number(d.count) || 0,
              level: Math.min(Math.max(Number(d.level) || 0, 0), 4),
              tooltip: d.count > 0
                ? `${d.count} contribution${d.count === 1 ? '' : 's'} on ${d.date}`
                : `No contributions on ${d.date}`
            }]));

            const isRolling = (year === 'last' || !year);
            const firstStr = days[0].date;
            const lastStr = days[days.length - 1].date;
            const start = new Date(firstStr + 'T00:00:00Z');
            start.setUTCDate(start.getUTCDate() - start.getUTCDay());
            const end = new Date(lastStr + 'T00:00:00Z');
            end.setUTCDate(end.getUTCDate() + (6 - end.getUTCDay()));

            let weeks = [];
            let curWeek = [];
            const cur = new Date(start);
            while (cur <= end) {
              const dateStr = cur.toISOString().slice(0, 10);
              if (isRolling && dateStr > lastStr) {
                curWeek.push(null);
              } else {
                curWeek.push(dayMap.get(dateStr) || {
                  date: dateStr,
                  count: 0,
                  level: 0,
                  tooltip: `No contributions on ${dateStr}`
                });
              }
              if (curWeek.length === 7) {
                weeks.push({ days: curWeek });
                curWeek = [];
              }
              cur.setUTCDate(cur.getUTCDate() + 1);
            }
            if (isRolling && weeks.length > 53) {
              weeks = weeks.slice(weeks.length - 53);
            }

            const totalFromMap = days.reduce((sum, d) => sum + (Number(d.count) || 0), 0);
            const totalObj = payload.total || {};
            const totalContributions = isRolling
              ? (totalObj.lastYear ?? totalFromMap)
              : (totalObj[yParam] ?? totalFromMap);
            const activeDays = days.filter(d => (Number(d.count) || 0) > 0).length;

            return {
              username,
              year,
              totalContributions,
              activeDays,
              weeks,
              availableYears: ['2026', '2025'],
              updatedAt: new Date().toISOString()
            };
          }
        }
      } catch (e) {}

      // Fallback: overlay recent live commits on top of snapshot
      try {
        const snapshot = await getFallbackSnapshot();
        const baseContribs = snapshot && snapshot.github ? JSON.parse(JSON.stringify(snapshot.github)) : null;
        if (!baseContribs) return null;

        if (year !== 'last' && year !== '2026') {
          return baseContribs;
        }

        const liveCommits = await fetchClientLiveCommits();
        const commitsByDate = {};
        liveCommits.forEach(c => {
          const dateStr = c.date ? new Date(c.date).toISOString().slice(0, 10) : null;
          if (dateStr) {
            commitsByDate[dateStr] = (commitsByDate[dateStr] || 0) + 1;
          }
        });

        const dayMap = new Map();
        (baseContribs.weeks || []).forEach(w => {
          (w.days || []).forEach(d => {
            if (d && d.date) dayMap.set(d.date, { ...d });
          });
        });

        Object.entries(commitsByDate).forEach(([dStr, count]) => {
          const existing = dayMap.get(dStr);
          const total = existing ? Math.max(existing.count || 0, count) : count;
          const level = total >= 9 ? 4 : (total >= 5 ? 3 : (total >= 3 ? 2 : (total > 0 ? 1 : 0)));
          dayMap.set(dStr, {
            date: dStr,
            count: total,
            level,
            tooltip: `${total} contribution${total === 1 ? '' : 's'} on ${dStr}`
          });
        });

        const now = new Date();
        const todayStr = now.toISOString().slice(0, 10);
        const currentWeekSunday = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - now.getUTCDay()));
        const calendarStartSunday = new Date(currentWeekSunday.getTime() - (52 * 7 * 24 * 60 * 60 * 1000));

        const rollingWeeks = [];
        const walkDate = new Date(calendarStartSunday);
        for (let w = 0; w < 53; w++) {
          const weekDays = [];
          for (let d = 0; d < 7; d++) {
            const dateStr = walkDate.toISOString().slice(0, 10);
            if (dateStr > todayStr) {
              weekDays.push(null);
            } else {
              weekDays.push(dayMap.get(dateStr) || {
                date: dateStr,
                count: 0,
                level: 0,
                tooltip: `No contributions on ${dateStr}`
              });
            }
            walkDate.setUTCDate(walkDate.getUTCDate() + 1);
          }
          rollingWeeks.push({ days: weekDays });
        }

        let calculatedTotal = 0;
        let activeDays = 0;
        rollingWeeks.forEach(w => w.days.forEach(d => {
          if (d && d.count > 0) {
            calculatedTotal += d.count;
            activeDays++;
          }
        }));

        return {
          username,
          year,
          totalContributions: calculatedTotal,
          activeDays,
          weeks: rollingWeeks,
          availableYears: ['2026', '2025'],
          updatedAt: new Date().toISOString()
        };
      } catch (e) {
        return null;
      }
    }

    // Client-side fallback dynamic fetch for LeetCode
    async function fetchClientLeetCode() {
      const username = 'f5oMCKlfVr';
      try {
        const res = await fetch(`https://alfa-leetcode-api.onrender.com/${username}/solved`);
        if (res.ok) {
          const alfa = await res.json();
          return {
            username,
            realName: 'Arun Karthick P',
            totalSolved: alfa.solvedProblem || 18,
            totalProblems: 4082,
            easySolved: alfa.easySolved || 11,
            easyTotal: 971,
            mediumSolved: alfa.mediumSolved || 6,
            mediumTotal: 2128,
            hardSolved: alfa.hardSolved || 1,
            hardTotal: 983,
            attempting: 0,
            ranking: 4788736,
            updatedAt: new Date().toISOString()
          };
        }
      } catch (e) {}
      return null;
    }

    /* ── A. RENDER GITHUB CONTRIBUTION GRAPH ── */
    function formatTooltipContent(count, dateStr) {
      const c = Number(count) || 0;
      const countText = c === 0 ? 'No contributions' : `${c} contribution${c === 1 ? '' : 's'}`;
      let formattedDate = dateStr;
      try {
        if (dateStr) {
          const parts = dateStr.split('-');
          if (parts.length === 3) {
            const d = new Date(parts[0], parts[1] - 1, parts[2]);
            formattedDate = d.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
          }
        }
      } catch (e) {}
      return `<div style="font-weight:600">${countText}</div><div style="color:#848d97;font-size:10px">${formattedDate}</div>`;
    }

    function renderGitHubHeatmap(data, year) {
      if (!data) return;

      const total = data.totalContributions ?? 253;
      if (elGhTotal) elGhTotal.textContent = total.toLocaleString();
      if (elGhPeriod) {
        elGhPeriod.textContent = (year === 'last' || !year) ? 'last year' : `${year}`;
      }

      const weeks = data.weeks || [];
      if (!elGhMatrix || weeks.length === 0) return;

      // Dynamically update month labels row to match actual weeks
      if (elGhMonths) {
        const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        const labels = [];
        const step = Math.max(1, (weeks.length - 1) / 12);
        for (let i = 0; i < 13; i++) {
          const wIdx = Math.min(weeks.length - 1, Math.round(i * step));
          const firstDay = (weeks[wIdx]?.days || []).find(Boolean);
          if (firstDay && firstDay.date) {
            const mIdx = parseInt(firstDay.date.split('-')[1], 10) - 1;
            labels.push(`<span>${monthNames[mIdx] || ''}</span>`);
          } else {
            labels.push('<span></span>');
          }
        }
        elGhMonths.innerHTML = labels.join('');
      }

      // Active days count
      let activeDaysCount = 0;
      weeks.forEach(w => {
        (w.days || []).forEach(d => {
          if ((d && d.count || 0) > 0) activeDaysCount++;
        });
      });
      if (elGhSummaryDays && activeDaysCount > 0) {
        animateCountUp(elGhSummaryDays, activeDaysCount);
      }

      // Build 53 columns x 7 rows cells
      const cellFragments = [];
      weeks.forEach((week) => {
        const days = week.days || [];
        for (let i = 0; i < 7; i++) {
          const day = days[i];
          if (!day) {
            cellFragments.push('<div class="gh-cell lvl-0" style="visibility:hidden"></div>');
            continue;
          }
          const count = day.count || 0;
          const level = Math.min(Math.max(day.level ?? (count > 0 ? 1 : 0), 0), 4);
          const tooltip = day.tooltip || `${count} contribution${count === 1 ? '' : 's'} on ${day.date}`;
          cellFragments.push(
            `<div class="gh-cell lvl-${level}" role="gridcell" tabindex="0" data-date="${day.date}" data-count="${count}" data-tip="${tooltip}" aria-label="${tooltip}"></div>`
          );
        }
      });

      elGhMatrix.innerHTML = cellFragments.join('');

      // Attach tooltip listeners
      const cells = elGhMatrix.querySelectorAll('.gh-cell');
      cells.forEach(cell => {
        const showTip = () => {
          if (!elTooltip) return;
          const count = cell.getAttribute('data-count');
          const date = cell.getAttribute('data-date');
          elTooltip.innerHTML = formatTooltipContent(count, date);
          const rect = cell.getBoundingClientRect();
          elTooltip.style.left = `${rect.left + rect.width / 2}px`;
          elTooltip.style.top = `${rect.top - 8}px`;
          elTooltip.classList.add('visible');
          elTooltip.setAttribute('aria-hidden', 'false');
        };

        const hideTip = () => {
          if (!elTooltip) return;
          elTooltip.classList.remove('visible');
          elTooltip.setAttribute('aria-hidden', 'true');
        };

        cell.addEventListener('mouseenter', showTip);
        cell.addEventListener('mouseleave', hideTip);
        cell.addEventListener('focusin', showTip);
        cell.addEventListener('focusout', hideTip);
      });
    }

    async function loadGitHubContributions(year = 'last', bypassCache = false) {
      if (statsCache.githubContribs[year]) {
        renderGitHubHeatmap(statsCache.githubContribs[year], year);
      }

      // Check localStorage first (only if fresh within 10 minutes) for instant render on refresh
      let savedLocal = null;
      try {
        const raw = localStorage.getItem(`arun_portfolio_gh_contribs_${year}`);
        if (raw) {
          const parsed = JSON.parse(raw);
          const isFresh = parsed && parsed.timestamp && (Date.now() - parsed.timestamp < 10 * 60 * 1000);
          if (isFresh && parsed.data) {
            savedLocal = parsed.data;
          }
        }
      } catch (e) {}

      if (savedLocal && !statsCache.githubContribs[year]) {
        statsCache.githubContribs[year] = savedLocal;
        renderGitHubHeatmap(savedLocal, year);
      } else if (!statsCache.githubContribs[year]) {
        const snapshot = await getFallbackSnapshot();
        if (snapshot && snapshot.github) {
          statsCache.githubContribs[year] = snapshot.github;
          renderGitHubHeatmap(snapshot.github, year);
        }
      }

      // Always automatically sync from live API on page refresh
      let data = null;
      try {
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 4500);
        const res = await fetch(`/api/github/contributions?year=${encodeURIComponent(year)}`, {
          signal: controller.signal
        });
        clearTimeout(timeout);

        if (res.ok) {
          data = await res.json();
        }
      } catch (err) {}

      // If backend failed (e.g. running statically without server), fetch directly from GitHub
      if (!data) {
        data = await fetchClientGitHubContributions(year);
      }

      if (data) {
        statsCache.githubContribs[year] = data;
        try {
          localStorage.setItem(`arun_portfolio_gh_contribs_${year}`, JSON.stringify({
            data,
            timestamp: Date.now()
          }));
        } catch (e) {}
        renderGitHubHeatmap(data, year);
      } else {
        const snapshot = await getFallbackSnapshot();
        if (snapshot && snapshot.github) {
          statsCache.githubContribs[year] = snapshot.github;
          renderGitHubHeatmap(snapshot.github, year);
        }
      }
    }

    // Year selection tabs
    ghYearTabs.forEach(btn => {
      btn.addEventListener('click', () => {
        ghYearTabs.forEach(b => {
          b.classList.remove('active');
          b.setAttribute('aria-selected', 'false');
        });
        btn.classList.add('active');
        btn.setAttribute('aria-selected', 'true');
        const selectedYear = btn.getAttribute('data-year') || 'last';
        loadGitHubContributions(selectedYear);
      });
    });

    /* ── B. RENDER GITHUB ACTIVITY & STARRED REPOSITORIES ── */
    function renderGitHubActivity(data) {
      if (!data) return;

      const commits = data.totalCommits ?? 216;
      if (elGhSummaryCommits) {
        animateCountUp(elGhSummaryCommits, commits);
      }
      if (elGhSummaryRepos && typeof data.publicRepos === 'number') {
        elGhSummaryRepos.textContent = data.publicRepos;
      }
      if (elGhSummaryDays && data.activeDays) {
        elGhSummaryDays.textContent = data.activeDays;
      }

      // Populate Live Latest Commit Bar
      const elLatestBar = document.getElementById('gh-latest-commit-bar');
      const elLatestRepo = document.getElementById('gh-latest-repo');
      const elLatestMsg = document.getElementById('gh-latest-msg');
      const elLatestDate = document.getElementById('gh-latest-date');
      const elLatestLink = document.getElementById('gh-latest-commit-link');

      const commit = data.latestCommit || (Array.isArray(data.recentActivity) && data.recentActivity.length > 0 ? data.recentActivity[0] : null);
      if (commit && elLatestBar) {
        if (elLatestRepo && commit.repo) elLatestRepo.textContent = commit.repo;
        if (elLatestMsg && commit.message) elLatestMsg.textContent = commit.message;
        if (elLatestDate && commit.date) {
          elLatestDate.textContent = formatCommitDate(commit.date);
        }
        if (elLatestLink && commit.url) {
          elLatestLink.href = commit.url;
        }
        elLatestBar.style.display = 'flex';
      }

      // Populate Starred Repositories Grid
      if (!elGhStarredGrid) return;
      const repos = (data.starredRepositories && data.starredRepositories.length > 0)
        ? data.starredRepositories
        : (data.repositories && data.repositories.length > 0 ? data.repositories : DEFAULT_STARRED_REPOSITORIES);

      const starCardsHtml = repos.map(repo => {
        const lang = repo.language || 'Code';
        const dotClass = lang.toLowerCase().includes('python') ? 'dot-py' : 'dot-js';
        const owner = repo.owner || repo.fullName?.split('/')[0] || 'arunp061106';
        const stars = repo.stars ?? 1;
        return `
        <a href="${repo.url || '#'}" target="_blank" rel="noopener noreferrer" class="gh-star-card" title="Open ${repo.name} on GitHub">
          <div class="gh-star-title-row">
            <div class="gh-star-title-left">
              <span class="gh-star-dot ${dotClass}"></span>
              <span class="gh-star-name">${repo.name}</span>
            </div>
            <span class="gh-star-count"><svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"/></svg> ${stars}</span>
          </div>
          <p class="gh-star-desc">${repo.description || 'GitHub starred repository.'}</p>
          <div class="gh-star-meta-row">
            <span class="gh-star-owner">${owner}</span>
            <span class="gh-star-lang">${lang}</span>
          </div>
        </a>
      `;
      }).join('');

      elGhStarredGrid.innerHTML = starCardsHtml;
    }

    async function loadGitHubActivity(bypassCache = false) {
      if (statsCache.githubActivity) {
        renderGitHubActivity(statsCache.githubActivity);
      }

      // Check localStorage first (only if fresh within 10 minutes)
      let savedLocal = null;
      try {
        const raw = localStorage.getItem('arun_portfolio_gh_activity');
        if (raw) {
          const parsed = JSON.parse(raw);
          const isFresh = parsed && parsed.timestamp && (Date.now() - parsed.timestamp < 10 * 60 * 1000);
          if (isFresh && parsed.data) {
            savedLocal = parsed.data;
          }
        }
      } catch (e) {}

      if (savedLocal && !statsCache.githubActivity) {
        statsCache.githubActivity = savedLocal;
        renderGitHubActivity(savedLocal);
      } else if (!statsCache.githubActivity) {
        const snapshot = await getFallbackSnapshot();
        if (snapshot && snapshot.githubActivity) {
          statsCache.githubActivity = snapshot.githubActivity;
          renderGitHubActivity(snapshot.githubActivity);
        } else {
          renderGitHubActivity({
            publicRepos: 30,
            totalCommits: 216,
            activeDays: 50,
            starredRepositories: DEFAULT_STARRED_REPOSITORIES
          });
        }
      }

      // Always automatically sync from live API on page refresh

      // Try local /api route first
      let data = null;
      try {
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 4500);
        const res = await fetch('/api/github/activity', { signal: controller.signal });
        clearTimeout(timeout);
        if (res.ok) {
          data = await res.json();
        }
      } catch (err) {}

      // If /api failed (e.g. running statically, Live Server, or GitHub Pages), fetch directly from GitHub
      if (!data) {
        data = await fetchClientGitHubActivity();
      }

      if (data) {
        statsCache.githubActivity = data;
        try {
          localStorage.setItem('arun_portfolio_gh_activity', JSON.stringify({
            data,
            timestamp: Date.now()
          }));
        } catch (e) {}
        renderGitHubActivity(data);
      } else {
        const snapshot = await getFallbackSnapshot();
        if (snapshot && snapshot.githubActivity) {
          statsCache.githubActivity = snapshot.githubActivity;
          renderGitHubActivity(snapshot.githubActivity);
        }
      }
    }

    /* ── C. RENDER LEETCODE PROGRESS ── */
    function renderLeetCodeDashboard(data) {
      if (!data) return;

      const total = data.totalSolved ?? 41;
      const totalProblems = data.totalProblems ?? 4151;
      const easy = data.easySolved ?? 29;
      const easyTotal = data.easyTotal ?? 982;
      const med = data.mediumSolved ?? 9;
      const medTotal = data.mediumTotal ?? 2166;
      const hard = data.hardSolved ?? 3;
      const hardTotal = data.hardTotal ?? 1003;

      if (lastRenderedLcSolved === null || lastRenderedLcSolved !== total) {
        animateCountUp(elLcSolved, total);
        lastRenderedLcSolved = total;
      } else if (elLcSolved) {
        elLcSolved.textContent = total;
      }

      const elContactLc = document.getElementById('contact-lc-label');
      if (elContactLc) elContactLc.textContent = `arunp061106 · ${total} Solved`;

      if (elLcTotal) elLcTotal.textContent = totalProblems;
      if (elLcEasySolved) elLcEasySolved.textContent = easy;
      if (elLcEasyTotal) elLcEasyTotal.textContent = easyTotal;
      if (elLcMedSolved) elLcMedSolved.textContent = med;
      if (elLcMedTotal) elLcMedTotal.textContent = medTotal;
      if (elLcHardSolved) elLcHardSolved.textContent = hard;
      if (elLcHardTotal) elLcHardTotal.textContent = hardTotal;

      const easyPctRaw = (easy / easyTotal) * 100;
      const medPctRaw = (med / medTotal) * 100;
      const hardPctRaw = (hard / hardTotal) * 100;

      if (elLcEasyPct) elLcEasyPct.textContent = `${easyPctRaw.toFixed(1)}%`;
      if (elLcMedPct) elLcMedPct.textContent = `${medPctRaw.toFixed(1)}%`;
      if (elLcHardPct) elLcHardPct.textContent = `${hardPctRaw.toFixed(1)}%`;

      // Dynamic visual bars scaled smoothly from real solved counts
      if (elLcEasyBar) elLcEasyBar.style.width = `${Math.min(100, Math.max(easyPctRaw * 4, easy > 0 ? 5 : 0)).toFixed(1)}%`;
      if (elLcMedBar) elLcMedBar.style.width = `${Math.min(100, Math.max(medPctRaw * 4, med > 0 ? 4 : 0)).toFixed(1)}%`;
      if (elLcHardBar) elLcHardBar.style.width = `${Math.min(100, Math.max(hardPctRaw * 4, hard > 0 ? 3 : 0)).toFixed(1)}%`;

      if (elLcRingFill) {
        // Dynamic ring progress (scaled visibly around current milestone of 100 problems)
        const visualPct = Math.min(1, Math.max(0.06, total / 100));
        const targetOffset = RING_CIRCUMFERENCE * (1 - visualPct);
        elLcRingFill.style.strokeDasharray = `${RING_CIRCUMFERENCE}`;
        elLcRingFill.style.strokeDashoffset = `${targetOffset}`;
      }
    }

    async function loadLeetCodeStats(bypassCache = false) {
      if (!bypassCache && statsCache.leetcode) {
        renderLeetCodeDashboard(statsCache.leetcode);
        return;
      }

      let savedLocal = null;
      try {
        const raw = localStorage.getItem('arun_portfolio_lc_stats');
        if (raw) {
          const parsed = JSON.parse(raw);
          const isFresh = parsed && parsed.timestamp && (Date.now() - parsed.timestamp < 10 * 60 * 1000);
          if (isFresh && parsed.data) savedLocal = parsed.data;
        }
      } catch (e) {}

      if (savedLocal && !statsCache.leetcode) {
        statsCache.leetcode = savedLocal;
        renderLeetCodeDashboard(savedLocal);
      } else {
        const snapshot = await getFallbackSnapshot();
        if (snapshot && snapshot.leetcode && !statsCache.leetcode) {
          renderLeetCodeDashboard(snapshot.leetcode);
        }
      }

      let data = null;
      try {
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 4500);
        const res = await fetch('/api/leetcode/stats', { signal: controller.signal });
        clearTimeout(timeout);
        if (res.ok) {
          data = await res.json();
        }
      } catch (err) {}

      // Fallback directly to client-accessible LeetCode API if /api failed
      if (!data) {
        data = await fetchClientLeetCode();
      }

      if (data) {
        statsCache.leetcode = data;
        try {
          localStorage.setItem('arun_portfolio_lc_stats', JSON.stringify({ data, timestamp: Date.now() }));
        } catch (e) {}
        renderLeetCodeDashboard(data);
      } else {
        const snapshot = await getFallbackSnapshot();
        if (snapshot && snapshot.leetcode) {
          statsCache.leetcode = snapshot.leetcode;
          renderLeetCodeDashboard(snapshot.leetcode);
        }
      }
    }

    /* ── D. RENDER HACKERRANK PROGRESS ── */
    function renderHackerRankDashboard(data) {
      if (!data) return;

      const total = data.problemsSolved ?? 67;
      const skills = data.skills || [];

      if (lastRenderedHrSolved === null || lastRenderedHrSolved !== total) {
        animateCountUp(elHrTotal, total);
        lastRenderedHrSolved = total;
      } else if (elHrTotal) {
        elHrTotal.textContent = total;
      }

      const sqlSkill = skills.find(s => s.name.toLowerCase() === 'sql');
      const psSkill = skills.find(s => s.name.toLowerCase().includes('problem'));
      const pySkill = skills.find(s => s.name.toLowerCase().includes('python'));

      const sqlCount = sqlSkill?.solved ?? 58;
      const sqlTotal = sqlSkill?.totalChallenges ?? 58;
      const psCount = psSkill?.solved ?? 2;
      const psTotal = psSkill?.totalChallenges ?? 563;
      const pyCount = pySkill?.solved ?? 7;
      const pyTotal = pySkill?.totalChallenges ?? 115;

      if (elHrSqlSolved) elHrSqlSolved.textContent = sqlCount;
      if (elHrSqlTotal) elHrSqlTotal.textContent = sqlTotal;
      if (elHrPsSolved) elHrPsSolved.textContent = psCount;
      if (elHrPsTotal) elHrPsTotal.textContent = psTotal;
      if (elHrPySolved) elHrPySolved.textContent = pyCount;
      if (elHrPyTotal) elHrPyTotal.textContent = pyTotal;

      const sqlPctRaw = (sqlCount / sqlTotal) * 100;
      const psPctRaw = (psCount / psTotal) * 100;
      const pyPctRaw = (pyCount / pyTotal) * 100;

      if (elHrSqlPct) elHrSqlPct.textContent = `${sqlPctRaw.toFixed(0)}%`;
      if (elHrPsPct) elHrPsPct.textContent = `${psPctRaw.toFixed(1)}%`;
      if (elHrPyPct) elHrPyPct.textContent = `${pyPctRaw.toFixed(1)}%`;

      // Dynamic visual bars derived from real solved percentages
      if (elHrSqlBar) elHrSqlBar.style.width = `${Math.min(100, sqlPctRaw).toFixed(1)}%`;
      if (elHrPsBar) elHrPsBar.style.width = `${Math.min(100, Math.max(psPctRaw * 3, psCount > 0 ? 4 : 0)).toFixed(1)}%`;
      if (elHrPyBar) elHrPyBar.style.width = `${Math.min(100, Math.max(pyPctRaw * 2.5, pyCount > 0 ? 5 : 0)).toFixed(1)}%`;

      if (elHrRingFill) {
        const visualPct = Math.min(1, Math.max(0.06, total / 120));
        const targetOffset = RING_CIRCUMFERENCE * (1 - visualPct);
        elHrRingFill.style.strokeDasharray = `${RING_CIRCUMFERENCE}`;
        elHrRingFill.style.strokeDashoffset = `${targetOffset}`;
      }
    }

    async function loadHackerRankStats(bypassCache = false) {
      if (!bypassCache && statsCache.hackerrank) {
        renderHackerRankDashboard(statsCache.hackerrank);
        return;
      }

      let savedLocal = null;
      try {
        const raw = localStorage.getItem('arun_portfolio_hr_stats');
        if (raw) {
          const parsed = JSON.parse(raw);
          const isFresh = parsed && parsed.timestamp && (Date.now() - parsed.timestamp < 10 * 60 * 1000);
          if (isFresh && parsed.data) savedLocal = parsed.data;
        }
      } catch (e) {}

      if (savedLocal && !statsCache.hackerrank) {
        statsCache.hackerrank = savedLocal;
        renderHackerRankDashboard(savedLocal);
      } else {
        const snapshot = await getFallbackSnapshot();
        if (snapshot && snapshot.hackerrank && !statsCache.hackerrank) {
          renderHackerRankDashboard(snapshot.hackerrank);
        }
      }

      try {
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 4500);
        const res = await fetch('/api/hackerrank/stats', { signal: controller.signal });
        clearTimeout(timeout);

        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        statsCache.hackerrank = data;
        try {
          localStorage.setItem('arun_portfolio_hr_stats', JSON.stringify({ data, timestamp: Date.now() }));
        } catch (e) {}
        renderHackerRankDashboard(data);
      } catch (err) {
        const snapshot = await getFallbackSnapshot();
        if (snapshot && snapshot.hackerrank) {
          statsCache.hackerrank = snapshot.hackerrank;
          renderHackerRankDashboard(snapshot.hackerrank);
        }
      }
    }

    /* ── E. SYNC ALL CODING STATS ── */
    async function syncAllCodingStats(bypassCache = false) {
      await Promise.allSettled([
        loadGitHubContributions('last', bypassCache),
        loadGitHubActivity(bypassCache),
        loadLeetCodeStats(bypassCache),
        loadHackerRankStats(bypassCache)
      ]);
    }

    // Automatically sync all coding statistics dynamically whenever the page refreshes
    syncAllCodingStats(true);

    // Dynamic periodic update every 5 minutes when tab is visible
    setInterval(() => {
      if (document.visibilityState === 'visible') {
        syncAllCodingStats(true);
      }
    }, 5 * 60 * 1000);
  }
})();
