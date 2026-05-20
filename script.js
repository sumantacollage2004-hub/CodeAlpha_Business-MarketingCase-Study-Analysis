/* ══════════════════════════════════════════════
   APPLE CASE STUDY — SCRIPT.JS
   Features: Progress bar · Scroll reveals ·
             Nav highlight · Stat counters
   ══════════════════════════════════════════════ */

'use strict';

/* ── 1. READING PROGRESS BAR ── */
(function () {
  const bar = document.getElementById('progressBar');
  if (!bar) return;

  function updateProgress() {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
    bar.style.width = Math.min(pct, 100) + '%';
  }

  window.addEventListener('scroll', updateProgress, { passive: true });
  updateProgress();
})();


/* ── 2. INTERSECTION OBSERVER — REVEAL ON SCROLL ── */
(function () {
  const options = {
    root: null,
    rootMargin: '0px 0px -60px 0px',
    threshold: 0.1,
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target); // fire once
      }
    });
  }, options);

  document.querySelectorAll('.reveal, .reveal-left').forEach((el) => {
    observer.observe(el);
  });
})();


/* ── 3. ANIMATED STAT COUNTERS ── */
(function () {
  /**
   * Parse a display string like "$391B" into a numeric + prefix/suffix.
   * Returns { prefix, number, suffix } or null if not parseable.
   */
  function parseStatString(str) {
    const match = str.match(/^([^0-9]*)([0-9]+(?:\.[0-9]+)?)([^0-9]*)$/);
    if (!match) return null;
    return {
      prefix: match[1],
      number: parseFloat(match[2]),
      suffix: match[3],
    };
  }

  function formatNumber(n, decimals) {
    if (decimals > 0) return n.toFixed(decimals);
    return Math.round(n).toLocaleString();
  }

  function animateCounter(el) {
    const original = el.textContent.trim();
    const parsed = parseStatString(original);
    if (!parsed) return;

    const duration = 1400; // ms
    const steps = 50;
    const interval = duration / steps;
    const target = parsed.number;
    const decimals = (parsed.number % 1 !== 0) ? 1 : 0;
    let current = 0;
    let step = 0;

    const timer = setInterval(() => {
      step++;
      // ease-out curve: progress = 1 - (1-t)^3
      const t = step / steps;
      const eased = 1 - Math.pow(1 - t, 3);
      current = target * eased;
      el.textContent = parsed.prefix + formatNumber(current, decimals) + parsed.suffix;

      if (step >= steps) {
        clearInterval(timer);
        el.textContent = original; // restore exact original text
      }
    }, interval);
  }

  // Observe .stat-card elements; fire counter when they become visible
  const statObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const numEl = entry.target.querySelector('.stat-num');
        if (numEl && !numEl.dataset.animated) {
          numEl.dataset.animated = 'true';
          animateCounter(numEl);
        }
      }
    });
  }, { threshold: 0.5 });

  document.querySelectorAll('.stat-card').forEach((card) => {
    statObserver.observe(card);
  });
})();


/* ── 4. ACTIVE SECTION HIGHLIGHT (section-label) ── */
(function () {
  const sections = document.querySelectorAll('main .section');
  if (!sections.length) return;

  const sectionObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        const label = entry.target.querySelector('.section-label');
        if (!label) return;
        if (entry.isIntersecting) {
          label.style.opacity = '1';
          label.style.color = 'var(--gold-lt)';
        } else {
          label.style.opacity = '0.5';
          label.style.color = 'var(--gold)';
        }
      });
    },
    { threshold: 0.25 }
  );

  sections.forEach((s) => sectionObserver.observe(s));
})();


/* ── 5. SMOOTH HOVER LIFT ON CARDS ── */
(function () {
  const cards = document.querySelectorAll('.lesson-card, .stat-card');

  cards.forEach((card) => {
    card.addEventListener('mouseenter', () => {
      card.style.transform = 'translateY(-3px)';
      card.style.transition = 'transform 0.25s ease, background 0.3s';
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = 'translateY(0)';
    });
  });
})();


/* ── 6. KEYBOARD ACCESSIBILITY — FOCUS RING ── */
(function () {
  document.body.addEventListener('keydown', (e) => {
    if (e.key === 'Tab') {
      document.body.classList.add('keyboard-nav');
    }
  });
  document.body.addEventListener('mousedown', () => {
    document.body.classList.remove('keyboard-nav');
  });
})();


/* ── 7. PAGE LOAD ENTRANCE — hero elements stagger ── */
(function () {
  const heroItems = document.querySelectorAll('.hero .reveal');
  heroItems.forEach((el, i) => {
    el.style.transitionDelay = `${0.1 + i * 0.12}s`;
    // force reflow then add visible
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        el.classList.add('visible');
      });
    });
  });
})();
