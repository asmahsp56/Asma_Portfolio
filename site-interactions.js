/* ============================================================
   Site interactions: role typer, scroll-reveal, back-to-top
   ============================================================ */
(function () {
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---- Responsive primary navigation ---- */
  const menuToggle = document.querySelector('.nav-menu-toggle');
  const primaryNavigation = document.getElementById('primary-navigation');
  if (menuToggle && primaryNavigation) {
    function setMenuOpen(open) {
      menuToggle.setAttribute('aria-expanded', String(open));
      primaryNavigation.classList.toggle('is-open', open);
      menuToggle.querySelector('span').textContent = open ? 'Close' : 'Explore';
      menuToggle.querySelector('i').className = open
        ? 'fa-solid fa-xmark'
        : 'fa-solid fa-bars';
    }

    menuToggle.addEventListener('click', () => {
      setMenuOpen(menuToggle.getAttribute('aria-expanded') !== 'true');
    });
    primaryNavigation.addEventListener('click', (event) => {
      if (event.target.closest('a')) setMenuOpen(false);
    });
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && menuToggle.getAttribute('aria-expanded') === 'true') {
        setMenuOpen(false);
        menuToggle.focus();
      }
    });
    window.matchMedia('(min-width: 901px)').addEventListener('change', (event) => {
      if (event.matches) setMenuOpen(false);
    });
  }

  /* ---- Museum journey progress and active gallery ---- */
  const progressPanel = document.querySelector('.museum-progress');
  const progressTrack = progressPanel && progressPanel.querySelector('[role="progressbar"]');
  const progressLabel = document.getElementById('museum-progress-label');
  const progressCount = document.getElementById('museum-progress-count');
  if (progressPanel && progressTrack && progressLabel && progressCount) {
    const galleries = [
      { id: 'top', name: 'THE ENTRANCE', count: '00 / 06', progress: 0 },
      { id: 'about', name: 'GALLERY 01 · STORY', count: '01 / 06', progress: 16.67 },
      { id: 'skills', name: 'GALLERY 02 · TECHNOLOGY', count: '02 / 06', progress: 33.33 },
      { id: 'projects', name: 'GALLERY 03 · INNOVATION', count: '03 / 06', progress: 50 },
      { id: 'research', name: 'GALLERY 04 · OBSERVATORY', count: '04 / 06', progress: 66.67 },
      { id: 'journal', name: 'GALLERY 05 · ARCHIVES', count: '05 / 06', progress: 83.33 },
      { id: 'achievements', name: 'GALLERY 06 · MILESTONES', count: '06 / 06', progress: 100 },
      { id: 'contact', name: 'THE EXIT', count: 'EXIT / 06', progress: 100 }
    ];
    let progressFrame = 0;

    function updateMuseumProgress() {
      progressFrame = 0;
      const threshold = window.innerHeight * 0.42;
      let activeGallery = galleries[0];
      galleries.forEach((gallery) => {
        const section = document.getElementById(gallery.id);
        if (section && section.getBoundingClientRect().top <= threshold) activeGallery = gallery;
      });
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) {
        activeGallery = galleries[galleries.length - 1];
      }

      progressLabel.textContent = activeGallery.name;
      progressCount.textContent = activeGallery.count;
      progressTrack.setAttribute('aria-valuenow', String(Math.round(activeGallery.progress)));
      progressTrack.style.setProperty('--museum-progress', `${activeGallery.progress}%`);
      progressTrack.style.setProperty('--museum-progress-ratio', String(activeGallery.progress / 100));
      primaryNavigation?.querySelectorAll('a[aria-current="location"]').forEach((link) => {
        link.removeAttribute('aria-current');
      });
      const activeLink = primaryNavigation?.querySelector(`a[href="#${activeGallery.id}"]`);
      if (activeLink) activeLink.setAttribute('aria-current', 'location');
    }

    function scheduleProgressUpdate() {
      if (!progressFrame) progressFrame = window.requestAnimationFrame(updateMuseumProgress);
    }

    window.addEventListener('scroll', scheduleProgressUpdate, { passive: true });
    window.addEventListener('resize', scheduleProgressUpdate, { passive: true });
    updateMuseumProgress();
  }

  /* ---- Typing role animation ---- */
  const typerEl = document.getElementById('roleTyper');
  if (typerEl) {
    const roles = ['Artificial Intelligence', 'Machine Learning', 'Computer Vision', 'Intelligent Systems'];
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

  /* ---- Research universe focus panel ---- */
  const researchNodes = [...document.querySelectorAll('[data-research-focus]')];
  const researchTitle = document.getElementById('research-insight-title');
  const researchStatus = document.getElementById('research-insight-status');
  const researchCopy = document.getElementById('research-insight-copy');
  const researchLink = document.getElementById('research-insight-link');
  if (researchNodes.length && researchTitle && researchStatus && researchCopy && researchLink) {
    researchNodes.forEach((node) => {
      node.addEventListener('click', () => {
        researchNodes.forEach((item) => {
          const selected = item === node;
          item.classList.toggle('is-active', selected);
          item.setAttribute('aria-pressed', String(selected));
        });
        researchTitle.textContent = node.dataset.researchTitle;
        researchStatus.textContent = node.dataset.researchStatus;
        researchCopy.textContent = node.dataset.researchCopy;
        researchLink.href = node.dataset.researchLink;
        researchLink.firstChild.textContent = node.dataset.researchLinkLabel;
      });
    });
  }

  /* ---- Project Autopsy case study selector ---- */
  const caseButtons = [...document.querySelectorAll('[data-project-case]')];
  const casePanel = document.getElementById('autopsy-case');
  if (caseButtons.length && casePanel) {
    const caseData = {
      'smart-navigation': {
        number: 'CASE FILE / 01',
        category: 'COLLABORATIVE FINAL YEAR PROJECT',
        title: 'Smart Navigation System for Visually Impaired',
        problem: 'Assistive navigation needs to help a person understand nearby obstacles and move with timely guidance.',
        contribution: 'This was a collaborative Final Year Project. The available portfolio does not enumerate Asma’s individual tasks.',
        approach: 'An Android application combines GPS guidance with YOLOv8-based object detection, TensorFlow Lite, OpenCV, and voice feedback.',
        challenge: 'The project page documents converting the YOLOv8 model to TensorFlow Lite for mobile inference. It does not publish measured accuracy or latency.',
        links: [['Read project notes', 'smart_navigation.html'], ['Source repository', 'https://github.com/asmahsp56/smart-navigation-for-visually-impaired']]
      },
      'smart-study': {
        number: 'CASE FILE / 02',
        category: 'AI-ASSISTED LEARNING APPLICATION',
        title: 'Smart Study Assistant',
        problem: 'The project is designed to help students work with uploaded study materials through summaries, quizzes, and career guidance.',
        contribution: 'The portfolio describes the application but does not itemize Asma’s individual implementation tasks.',
        approach: 'A Flask application extracts PDF, DOCX, and TXT content and uses Google FLAN-T5 Base via Transformers for study features.',
        challenge: 'The project page documents handling multiple document formats and connecting quiz scoring to the interface; it publishes no benchmark scores.',
        links: [['Read project notes', 'smart_study_assistant.html'], ['Source repository', 'https://github.com/asmahsp56/smart_study_assistant']]
      },
      'js-feeds': {
        number: 'CASE FILE / 03',
        category: 'LIVE BUSINESS WEBSITE',
        title: 'JS Feeds & Fodders',
        problem: 'A livestock nutrition business needed a digital way to present its products and customer ordering options.',
        contribution: 'This is listed as Asma’s website project; the available portfolio does not break down individual frontend or backend responsibilities.',
        approach: 'The live site presents product browsing, inquiries, online ordering, cart and checkout, order tracking, and WhatsApp ordering.',
        challenge: 'No verified implementation challenge or measured business outcome is documented here.',
        links: [['Open live website', 'https://drabdulbasitjs.com/'], ['Source repository', 'https://github.com/asmahsp56/JS-Silage-and-Wanda-factory-hasilpur']]
      },
      'text-detection': {
        number: 'CASE FILE / 04',
        category: 'OCR / COMPUTER VISION',
        title: 'Handwritten Text Detection',
        problem: 'The application extracts handwritten text from user-provided images.',
        contribution: 'The portfolio documents the project stack and workflow, but does not specify individual task ownership.',
        approach: 'Python, OpenCV, EasyOCR, and Flask are used to process images and return extracted text.',
        challenge: 'The project page describes preprocessing low-quality images with grayscale conversion, thresholding, and noise removal; no OCR score is published.',
        links: [['Read project notes', 'text_detection.html'], ['Source repository', 'https://github.com/asmahsp56/Handwritten-Text-Detection-from-Images']]
      },
      iris: {
        number: 'CASE FILE / 05',
        category: 'SUPERVISED MACHINE LEARNING',
        title: 'Iris Flower Classification',
        problem: 'A supervised model classifies Iris flower species from the dataset’s features.',
        contribution: 'The portfolio lists the model and tools but does not specify individual task ownership or publish a numeric evaluation result.',
        approach: 'The project uses Python, Scikit-learn, and Pandas for classification and data handling.',
        challenge: 'The project notes describe model selection and generalization as considerations; no accuracy value is asserted in this case study.',
        links: [['Read project notes', 'iris_flower.html'], ['Source repository', 'https://github.com/asmahsp56/Iris_flower_classification']]
      },
      weather: {
        number: 'CASE FILE / 06',
        category: 'FLASK / REST API',
        title: 'Weather Forecast Application',
        problem: 'Users can request current weather information for a city.',
        contribution: 'The available portfolio describes the application but does not itemize individual implementation tasks.',
        approach: 'A Flask web application requests weather data from the OpenWeather API and displays conditions and measurements.',
        challenge: 'The project description includes invalid-city handling. No uptime, coverage, or forecast accuracy claims are made.',
        links: [['Read project notes', 'weather_app.html'], ['Source repository', 'https://github.com/asmahsp56/Weather_Application']]
      },
      expense: {
        number: 'CASE FILE / 07',
        category: 'ANDROID / SQLITE',
        title: 'Expense Tracker Mobile App',
        problem: 'A mobile app for recording everyday expenses and reviewing spending.',
        contribution: 'The portfolio describes the project and stack but does not enumerate individual tasks.',
        approach: 'The Android application is built with Kotlin and SQLite for local transaction data.',
        challenge: 'The project page identifies transaction management and consistent local storage as design concerns; no financial outcomes are claimed.',
        links: [['Read project notes', 'expense_tracker.html'], ['Source repository', 'https://github.com/asmahsp56/Expense_Tracker-Mobile-App']]
      }
    };

    caseButtons.forEach((button) => {
      button.addEventListener('click', () => {
        const selectedCase = caseData[button.dataset.projectCase];
        if (!selectedCase) return;
        caseButtons.forEach((item) => {
          const selected = item === button;
          item.classList.toggle('is-active', selected);
          item.setAttribute('aria-pressed', String(selected));
        });
        document.getElementById('autopsy-case-number').textContent = selectedCase.number;
        document.getElementById('autopsy-case-category').textContent = selectedCase.category;
        document.getElementById('autopsy-case-title').textContent = selectedCase.title;
        document.getElementById('autopsy-problem').textContent = selectedCase.problem;
        document.getElementById('autopsy-contribution').textContent = selectedCase.contribution;
        document.getElementById('autopsy-approach').textContent = selectedCase.approach;
        document.getElementById('autopsy-challenge').textContent = selectedCase.challenge;

        const evidence = document.getElementById('autopsy-evidence');
        evidence.replaceChildren(...selectedCase.links.map(([label, href]) => {
          const link = document.createElement('a');
          const external = /^https:\/\//i.test(href);
          link.href = href;
          link.textContent = `${label} ↗`;
          if (external) {
            link.target = '_blank';
            link.rel = 'noopener noreferrer';
          }
          return link;
        }));
      });
    });
  }

  /* ---- Local-only computer vision lab prototype ---- */
  const labInput = document.getElementById('lab-image-input');
  const labPreview = document.getElementById('lab-image-preview');
  const labPlaceholder = document.getElementById('lab-placeholder');
  const labStatus = document.getElementById('lab-status');
  const labClear = document.getElementById('lab-clear-image');
  if (labInput && labPreview && labPlaceholder && labStatus && labClear) {
    let previewUrl = '';

    function clearLabImage(message) {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
      previewUrl = '';
      labInput.value = '';
      labPreview.removeAttribute('src');
      labPreview.hidden = true;
      labPlaceholder.hidden = false;
      labClear.disabled = true;
      labStatus.textContent = message;
    }

    labInput.addEventListener('change', () => {
      const file = labInput.files && labInput.files[0];
      if (!file) return;
      if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) {
        clearLabImage('Choose a PNG, JPEG, or WebP image. The file was not loaded.');
        return;
      }
      if (file.size > 10 * 1024 * 1024) {
        clearLabImage('That image exceeds the 10 MB limit. Choose a smaller file.');
        return;
      }
      if (previewUrl) URL.revokeObjectURL(previewUrl);
      previewUrl = URL.createObjectURL(file);
      labPreview.src = previewUrl;
      labPreview.hidden = false;
      labPlaceholder.hidden = true;
      labClear.disabled = false;
      labStatus.textContent = `${file.name} · ${(file.size / (1024 * 1024)).toFixed(2)} MB · local preview only; no model inference ran.`;
    });

    labClear.addEventListener('click', () => clearLabImage('Image cleared. No AI inference will run.'));
    window.addEventListener('pagehide', () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    }, { once: true });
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
