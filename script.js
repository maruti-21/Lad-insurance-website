/* ============================================================
   LAD & ASSOCIATES — SCRIPT.JS
   Interactions: Particles · Nav · Pricing Tabs · FAQ · Scroll Reveals
   ============================================================ */

'use strict';

/* ── 1. PARTICLE CANVAS ── */
(function initParticles() {
  const canvas = document.getElementById('particleCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  let W, H, particles = [], animId;

  const CONFIG = {
    count: 60,
    colors: ['rgba(0,229,204,', 'rgba(0,102,255,', 'rgba(123,104,238,'],
    minR: 1,
    maxR: 2.5,
    minSpeed: 0.08,
    maxSpeed: 0.25,
    connectDist: 130,
    connectOpacity: 0.08,
  };

  function resize() {
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }

  function rand(min, max) { return Math.random() * (max - min) + min; }

  function createParticle() {
    const colorBase = CONFIG.colors[Math.floor(Math.random() * CONFIG.colors.length)];
    return {
      x: rand(0, W),
      y: rand(0, H),
      r: rand(CONFIG.minR, CONFIG.maxR),
      vx: rand(-CONFIG.maxSpeed, CONFIG.maxSpeed) || CONFIG.minSpeed,
      vy: rand(-CONFIG.maxSpeed, CONFIG.maxSpeed) || CONFIG.minSpeed,
      alpha: rand(0.2, 0.7),
      colorBase,
    };
  }

  function initParticleArray() {
    particles = [];
    for (let i = 0; i < CONFIG.count; i++) particles.push(createParticle());
  }

  function drawParticle(p) {
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fillStyle = p.colorBase + p.alpha + ')';
    ctx.fill();
  }

  function connectParticles() {
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < CONFIG.connectDist) {
          const opacity = CONFIG.connectOpacity * (1 - dist / CONFIG.connectDist);
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.strokeStyle = `rgba(0,229,204,${opacity})`;
          ctx.lineWidth = 0.5;
          ctx.stroke();
        }
      }
    }
  }

  function update() {
    particles.forEach(p => {
      p.x += p.vx;
      p.y += p.vy;
      if (p.x < -10) p.x = W + 10;
      if (p.x > W + 10) p.x = -10;
      if (p.y < -10) p.y = H + 10;
      if (p.y > H + 10) p.y = -10;
    });
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);
    connectParticles();
    particles.forEach(drawParticle);
  }

  function loop() {
    update();
    draw();
    animId = requestAnimationFrame(loop);
  }

  // Reduce particles on mobile for performance
  function adjustCount() {
    CONFIG.count = window.innerWidth < 768 ? 30 : 60;
  }

  window.addEventListener('resize', () => {
    resize();
    adjustCount();
    initParticleArray();
  });

  resize();
  adjustCount();
  initParticleArray();
  loop();
})();


/* ── 2. NAVIGATION ── */
(function initNav() {
  const header   = document.getElementById('navHeader');
  const toggle   = document.getElementById('navToggle');
  const navLinks = document.getElementById('navLinks');
  let menuOpen   = false;

  // Scroll: add .scrolled class
  function onScroll() {
    if (window.scrollY > 20) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Mobile toggle
  if (toggle && navLinks) {
    toggle.addEventListener('click', () => {
      menuOpen = !menuOpen;
      navLinks.classList.toggle('open', menuOpen);
      toggle.setAttribute('aria-expanded', menuOpen);

      // Animate hamburger → X
      const spans = toggle.querySelectorAll('span');
      if (menuOpen) {
        spans[0].style.transform = 'translateY(7px) rotate(45deg)';
        spans[1].style.opacity   = '0';
        spans[2].style.transform = 'translateY(-7px) rotate(-45deg)';
      } else {
        spans[0].style.transform = '';
        spans[1].style.opacity   = '';
        spans[2].style.transform = '';
      }
    });

    // Close menu on nav link click
    navLinks.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        menuOpen = false;
        navLinks.classList.remove('open');
        const spans = toggle.querySelectorAll('span');
        spans[0].style.transform = '';
        spans[1].style.opacity   = '';
        spans[2].style.transform = '';
      });
    });
  }

  // Active nav link on scroll
  const sections = document.querySelectorAll('section[id], footer[id]');
  const navLinkEls = document.querySelectorAll('.nav-link');

  function updateActiveLink() {
    let current = '';
    sections.forEach(section => {
      const top = section.offsetTop - 100;
      if (window.scrollY >= top) current = section.id;
    });
    navLinkEls.forEach(link => {
      link.classList.remove('active-link');
      if (link.getAttribute('href') === '#' + current) {
        link.classList.add('active-link');
      }
    });
  }

  window.addEventListener('scroll', updateActiveLink, { passive: true });
})();


/* ── 3. PRICING TAB SWITCHER ── */
(function initPricingTabs() {
  const tabs   = document.querySelectorAll('.pricing-tab');
  const panels = document.querySelectorAll('.pricing-panel');

  if (!tabs.length) return;

  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      const target = tab.dataset.tab;

      // Update tabs
      tabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');

      // Update panels
      panels.forEach(panel => {
        panel.classList.remove('active');
        if (panel.id === 'panel-' + target) {
          panel.classList.add('active');
        }
      });

      // Scroll panel into view on mobile
      if (window.innerWidth < 768) {
        const activePanel = document.getElementById('panel-' + target);
        if (activePanel) {
          setTimeout(() => {
            activePanel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
          }, 100);
        }
      }
    });
  });

  // Keyboard navigation for tabs
  tabs.forEach((tab, index) => {
    tab.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight') {
        const next = tabs[index + 1] || tabs[0];
        next.focus();
        next.click();
      }
      if (e.key === 'ArrowLeft') {
        const prev = tabs[index - 1] || tabs[tabs.length - 1];
        prev.focus();
        prev.click();
      }
    });
  });
})();


/* ── 4. FAQ ACCORDION ── */
(function initFAQ() {
  const faqItems = document.querySelectorAll('.faq-item');

  faqItems.forEach(item => {
    const btn    = item.querySelector('.faq-question');
    const answer = item.querySelector('.faq-answer');

    if (!btn || !answer) return;

    btn.addEventListener('click', () => {
      const isOpen = item.classList.contains('open');

      // Close all others
      faqItems.forEach(other => {
        if (other !== item) {
          other.classList.remove('open');
          const otherBtn = other.querySelector('.faq-question');
          if (otherBtn) otherBtn.setAttribute('aria-expanded', 'false');
        }
      });

      // Toggle current
      item.classList.toggle('open', !isOpen);
      btn.setAttribute('aria-expanded', !isOpen);
    });
  });
})();


/* ── 5. SCROLL REVEAL ── */
(function initScrollReveal() {
  const revealEls = document.querySelectorAll('.reveal');

  if (!revealEls.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.12,
      rootMargin: '0px 0px -40px 0px',
    }
  );

  revealEls.forEach(el => observer.observe(el));
})();


/* ── 6. SMOOTH SCROLL (fallback for older browsers) ── */
(function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const targetId = this.getAttribute('href');
      if (targetId === '#') return;
      const target = document.querySelector(targetId);
      if (!target) return;
      e.preventDefault();
      const navHeight = parseInt(
        getComputedStyle(document.documentElement).getPropertyValue('--nav-height')
      ) || 72;
      const top = target.getBoundingClientRect().top + window.scrollY - navHeight;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });
})();


/* ── 7. HERO CARD PARALLAX (subtle mouse tracking) ── */
(function initCardParallax() {
  const stack = document.querySelector('.hero-card-stack');
  if (!stack) return;

  let ticking = false;

  document.addEventListener('mousemove', e => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      const cx = window.innerWidth  / 2;
      const cy = window.innerHeight / 2;
      const dx = (e.clientX - cx) / cx;
      const dy = (e.clientY - cy) / cy;

      const cards = stack.querySelectorAll('.floating-card');
      cards.forEach((card, i) => {
        const depth = (i + 1) * 4;
        card.style.transform = `translate(${dx * depth}px, ${dy * depth}px) rotate(${card.classList.contains('card-back') ? 6 : card.classList.contains('card-front') ? -4 : 0}deg)`;
      });
      ticking = false;
    });
  });

  // Reset on mouse leave
  document.addEventListener('mouseleave', () => {
    const cards = stack.querySelectorAll('.floating-card');
    cards.forEach(card => { card.style.transform = ''; });
  });
})();


/* ── 8. ACTIVE NAV LINK STYLE ── */
(function addActiveLinkStyle() {
  const style = document.createElement('style');
  style.textContent = `
    .nav-link.active-link {
      color: var(--teal) !important;
    }
    .nav-link.active-link::after {
      transform: translateX(-50%) scaleX(1) !important;
    }
  `;
  document.head.appendChild(style);
})();


/* ── 9. PRICING TAB TOUCH SWIPE (mobile) ── */
(function initTabSwipe() {
  const tabsContainer = document.querySelector('.pricing-tabs');
  if (!tabsContainer) return;

  let startX = 0;
  const tabs = Array.from(document.querySelectorAll('.pricing-tab'));

  tabsContainer.addEventListener('touchstart', e => {
    startX = e.touches[0].clientX;
  }, { passive: true });

  tabsContainer.addEventListener('touchend', e => {
    const endX = e.changedTouches[0].clientX;
    const diff = startX - endX;

    if (Math.abs(diff) < 50) return; // Not a swipe

    const activeIndex = tabs.findIndex(t => t.classList.contains('active'));
    let nextIndex;

    if (diff > 0) {
      // Swipe left → next tab
      nextIndex = Math.min(activeIndex + 1, tabs.length - 1);
    } else {
      // Swipe right → prev tab
      nextIndex = Math.max(activeIndex - 1, 0);
    }

    if (nextIndex !== activeIndex) tabs[nextIndex].click();
  }, { passive: true });
})();


/* ── 10. COUNTER ANIMATION (stats) ── */
(function initCounters() {
  const stats = document.querySelectorAll('.stat-number');
  if (!stats.length) return;

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const text = el.textContent.trim();

      // Only animate numeric values
      const numMatch = text.match(/[\d,]+/);
      if (!numMatch) return;

      const rawNum = parseInt(numMatch[0].replace(/,/g, ''));
      const prefix = text.match(/^[^\d]*/)?.[0] || '';
      const suffix = text.match(/[^\d,]+$/)?.[0] || '';

      let start = 0;
      const duration = 1200;
      const startTime = performance.now();

      function tick(now) {
        const elapsed = now - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3); // ease-out cubic
        const current = Math.round(eased * rawNum);
        el.textContent = prefix + current.toLocaleString('en-IN') + suffix;
        if (progress < 1) requestAnimationFrame(tick);
      }

      requestAnimationFrame(tick);
      observer.unobserve(el);
    });
  }, { threshold: 0.5 });

  stats.forEach(el => observer.observe(el));
})();


/* ── 11. PAGE LOAD ANIMATION ── */
(function initPageLoad() {
  document.body.style.opacity = '0';
  document.body.style.transition = 'opacity 0.5s ease';

  window.addEventListener('load', () => {
    requestAnimationFrame(() => {
      document.body.style.opacity = '1';

      // Trigger hero reveals immediately
      setTimeout(() => {
        document.querySelectorAll('.hero .reveal').forEach(el => {
          el.classList.add('visible');
        });
      }, 100);
    });
  });
})();