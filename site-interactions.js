/* ============================================================
   Site interactions: role typer, scroll-reveal, back-to-top
   ============================================================ */
(function () {
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---- Typing role animation ---- */
  const typerEl = document.getElementById('roleTyper');
  if (typerEl) {
    const roles = ['AI Engineer', 'ML Engineer', 'Full-Stack Developer', 'Android Developer'];
    const textSpan = document.createElement('span');
    const cursor = document.createElement('span');
    cursor.className = 'cursor';
    typerEl.appendChild(textSpan);
    typerEl.appendChild(cursor);

    if (prefersReduced) {
      textSpan.textContent = roles[0];
    } else {
      let roleIndex = 0, charIndex = 0, deleting = false;
      function tick() {
        const current = roles[roleIndex];
        if (!deleting) {
          charIndex++;
          textSpan.textContent = current.slice(0, charIndex);
          if (charIndex === current.length) {
            deleting = true;
            setTimeout(tick, 1400);
            return;
          }
        } else {
          charIndex--;
          textSpan.textContent = current.slice(0, charIndex);
          if (charIndex === 0) {
            deleting = false;
            roleIndex = (roleIndex + 1) % roles.length;
          }
        }
        setTimeout(tick, deleting ? 40 : 80);
      }
      tick();
    }
  }

  /* ---- About identity constellation ---- */
  const identityNodes = document.querySelectorAll('[data-identity-focus]');
  const identityInsightTitle = document.getElementById('identity-insight-title');
  const identityInsightText = document.getElementById('identity-insight-text');
  const identityInsightLink = document.getElementById('identity-insight-link');
  if (identityNodes.length && identityInsightTitle && identityInsightText && identityInsightLink) {
    identityNodes.forEach((node) => {
      node.addEventListener('click', () => {
        identityNodes.forEach((item) => {
          const selected = item === node;
          item.classList.toggle('is-active', selected);
          item.setAttribute('aria-pressed', String(selected));
        });
        identityInsightTitle.textContent = node.dataset.insightTitle;
        identityInsightText.textContent = node.dataset.insightText;
        identityInsightLink.href = node.dataset.insightHref;
        identityInsightLink.textContent = node.dataset.insightLink;
      });
    });
  }

  const identityUniverse = document.querySelector('.identity-universe');
  if (identityUniverse && !prefersReduced) {
    identityUniverse.addEventListener('pointermove', (event) => {
      if (event.pointerType !== 'mouse') return;
      const bounds = identityUniverse.getBoundingClientRect();
      const x = (event.clientX - bounds.left) / bounds.width - 0.5;
      const y = (event.clientY - bounds.top) / bounds.height - 0.5;
      identityUniverse.style.setProperty('--identity-shift-x', `${(x * 10).toFixed(1)}px`);
      identityUniverse.style.setProperty('--identity-shift-y', `${(y * 10).toFixed(1)}px`);
      identityUniverse.style.setProperty('--identity-network-x', `${(x * -5).toFixed(1)}px`);
      identityUniverse.style.setProperty('--identity-network-y', `${(y * -5).toFixed(1)}px`);
    }, { passive: true });

    identityUniverse.addEventListener('pointerleave', () => {
      identityUniverse.style.setProperty('--identity-shift-x', '0px');
      identityUniverse.style.setProperty('--identity-shift-y', '0px');
      identityUniverse.style.setProperty('--identity-network-x', '0px');
      identityUniverse.style.setProperty('--identity-network-y', '0px');
    }, { passive: true });
  }

  /* ---- Scroll reveal for sections & cards ---- */
  const revealTargets = document.querySelectorAll('.section, .project-card, .project-detail');
  revealTargets.forEach((el) => el.classList.add('reveal'));

  if ('IntersectionObserver' in window && !prefersReduced) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    revealTargets.forEach((el) => observer.observe(el));
  } else {
    revealTargets.forEach((el) => el.classList.add('is-visible'));
  }

  /* ---- Back-to-top visibility ---- */
  const backToTop = document.getElementById('backToTop');
  if (backToTop) {
    window.addEventListener('scroll', () => {
      if (window.scrollY > 400) {
        backToTop.classList.add('show');
      } else {
        backToTop.classList.remove('show');
      }
    });
  }
})();
