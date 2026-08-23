/* ============================================================
   Site interactions: role typer, scroll-reveal, back-to-top
   ============================================================ */
(function () {
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---- Typing role animation ---- */
  const typerEl = document.getElementById('roleTyper');
  if (typerEl) {
    const roles = ['AI/ML Engineer', 'Machine Learning Engineer', 'Full-Stack Developer', 'Android Developer'];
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
