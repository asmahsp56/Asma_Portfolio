const categories = [
  {
    id: 'programming',
    title: 'Programming',
    icon: 'fa-solid fa-code',
    color: 0x64e6c2,
    description: 'Programming languages listed in Asma’s technical skill set.',
    technologies: [
      ['Python', 'fa-brands fa-python'],
      ['C', 'fa-solid fa-code'],
      ['C++', 'fa-solid fa-code'],
      ['C#', 'fa-solid fa-code'],
      ['Kotlin', 'fa-solid fa-mobile-screen-button']
    ],
    projects: [
      ['Smart Navigation', 'smart_navigation.html'],
      ['Expense Tracker', 'expense_tracker.html']
    ]
  },
  {
    id: 'ai',
    title: 'Artificial Intelligence & Machine Learning',
    icon: 'fa-solid fa-brain',
    color: 0xa5f3dc,
    description: 'Core AI, machine-learning, and data-science methods listed in the portfolio.',
    technologies: [
      ['Artificial Intelligence', 'fa-solid fa-brain'],
      ['Machine Learning', 'fa-solid fa-chart-line'],
      ['Deep Learning', 'fa-solid fa-network-wired'],
      ['TensorFlow', 'fa-solid fa-diagram-project'],
      ['PyTorch', 'fa-solid fa-fire'],
      ['Scikit-learn', 'fa-solid fa-chart-simple'],
      ['Pandas', 'fa-solid fa-table']
    ],
    projects: [
      ['Smart Study Assistant', 'smart_study_assistant.html'],
      ['Iris Flower Classification', 'iris_flower.html']
    ]
  },
  {
    id: 'vision',
    title: 'Computer Vision',
    icon: 'fa-solid fa-eye',
    color: 0x64e6c2,
    description: 'Vision, detection, and text-extraction technologies represented in Asma’s projects.',
    technologies: [
      ['Computer Vision', 'fa-solid fa-eye'],
      ['OpenCV', 'fa-solid fa-image'],
      ['YOLOv8', 'fa-solid fa-crosshairs'],
      ['OCR', 'fa-solid fa-file-lines'],
      ['Image Processing', 'fa-solid fa-gears']
    ],
    projects: [
      ['Smart Navigation', 'smart_navigation.html'],
      ['Handwritten Text Detection', 'text_detection.html']
    ]
  },
  {
    id: 'applications',
    title: 'Web & Application Development',
    icon: 'fa-solid fa-cubes',
    color: 0xa5f3dc,
    description: 'Web, mobile, enterprise, and XR technologies listed in the portfolio.',
    technologies: [
      ['HTML5', 'fa-brands fa-html5'],
      ['CSS3', 'fa-brands fa-css3-alt'],
      ['JavaScript', 'fa-brands fa-js'],
      ['Flask', 'fa-solid fa-flask'],
      ['APIs', 'fa-solid fa-plug'],
      ['REST APIs', 'fa-solid fa-link'],
      ['Web Applications', 'fa-solid fa-globe'],
      ['Mobile Applications', 'fa-solid fa-mobile-screen'],
      ['Enterprise Application Development', 'fa-solid fa-building'],
      ['Android Studio', 'fa-brands fa-android'],
      ['Unity', 'fa-solid fa-cube'],
      ['XR Interaction Development', 'fa-solid fa-vr-cardboard'],
      ['AR/VR Development', 'fa-solid fa-vr-cardboard']
    ],
    projects: [
      ['JS Feeds & Fodders', 'https://drabdulbasitjs.com/'],
      ['Smart Study Assistant', 'smart_study_assistant.html'],
      ['Weather Forecast', 'weather_app.html']
    ]
  },
  {
    id: 'generative',
    title: 'Generative AI & NLP',
    icon: 'fa-solid fa-wand-magic-sparkles',
    color: 0x64e6c2,
    description: 'Generative models, language technologies, and retrieval concepts listed in the portfolio.',
    technologies: [
      ['Generative AI', 'fa-solid fa-wand-magic-sparkles'],
      ['Natural Language Processing', 'fa-solid fa-language'],
      ['Large Language Models', 'fa-solid fa-brain'],
      ['Transformers', 'fa-solid fa-diagram-project'],
      ['Hugging Face', 'fa-solid fa-robot'],
      ['RAG', 'fa-solid fa-database'],
      ['AI Agents', 'fa-solid fa-robot'],
      ['Google FLAN-T5', 'fa-solid fa-microchip']
    ],
    projects: [
      ['Smart Study Assistant', 'smart_study_assistant.html']
    ]
  },
  {
    id: 'tools',
    title: 'Databases & Development Tools',
    icon: 'fa-solid fa-database',
    color: 0xa5f3dc,
    description: 'Database systems and development tools listed in Asma’s technical skill set.',
    technologies: [
      ['SQL', 'fa-solid fa-database'],
      ['MySQL', 'fa-solid fa-database'],
      ['MongoDB', 'fa-solid fa-leaf'],
      ['Git', 'fa-brands fa-git-alt'],
      ['GitHub', 'fa-brands fa-github'],
      ['Postman', 'fa-solid fa-paper-plane'],
      ['VS Code', 'fa-solid fa-code'],
      ['PyCharm', 'fa-solid fa-code']
    ],
    projects: [
      ['Expense Tracker', 'expense_tracker.html'],
      ['GitHub Projects', 'https://github.com/asmahsp56']
    ]
  }
];

const stage = document.getElementById('ecosystem-stage');
const canvas = document.getElementById('ecosystem-canvas');
const nodeButtons = [...document.querySelectorAll('.ecosystem-node[data-category]')];
const panelTitle = document.getElementById('ecosystem-panel-title');
const panelIcon = document.getElementById('ecosystem-panel-icon');
const panelDescription = document.getElementById('ecosystem-panel-description');
const technologyList = document.getElementById('ecosystem-technologies');
const projectLinks = document.getElementById('ecosystem-projects');

if (stage && canvas && nodeButtons.length === categories.length && panelTitle && technologyList && projectLinks) {
  function selectCategory(categoryId) {
    const categoryIndex = categories.findIndex((category) => category.id === categoryId);
    if (categoryIndex < 0) return;

    const category = categories[categoryIndex];
    nodeButtons.forEach((button) => {
      const selected = button.dataset.category === categoryId;
      button.classList.toggle('is-selected', selected);
      button.setAttribute('aria-pressed', String(selected));
    });

    panelTitle.textContent = category.title;
    panelDescription.textContent = category.description;
    panelIcon.innerHTML = `<i class="${category.icon}" aria-hidden="true"></i>`;
    document.querySelector('.ecosystem-panel-kicker').textContent =
      `ECOSYSTEM / DOMAIN ${String(categoryIndex + 1).padStart(2, '0')}`;

    technologyList.replaceChildren(...category.technologies.map(([name, icon]) => {
      const item = document.createElement('li');
      const symbol = document.createElement('i');
      const label = document.createElement('span');
      symbol.className = `${icon} ecosystem-technology-icon`;
      symbol.setAttribute('aria-hidden', 'true');
      label.textContent = name;
      item.append(symbol, label);
      return item;
    }));

    projectLinks.replaceChildren(...category.projects.map(([label, href]) => {
      const link = document.createElement('a');
      link.className = 'ecosystem-project-link';
      link.href = href;
      link.textContent = label;
      link.append(document.createTextNode(' ↗'));
      if (/^https:\/\//i.test(href)) {
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
      }
      return link;
    }));
  }

  nodeButtons.forEach((button) => {
    button.addEventListener('click', () => selectCategory(button.dataset.category));
  });
  selectCategory('programming');

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const compactLayout = window.matchMedia('(max-width: 760px)').matches;
  if (!reducedMotion) {
    import('https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js')
      .then((THREE) => {
        try {
          const renderer = new THREE.WebGLRenderer({
            canvas,
            alpha: true,
            antialias: false,
            powerPreference: 'low-power'
          });
          renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, compactLayout ? 1 : 1.2));
          renderer.setClearColor(0x000000, 0);

          const scene = new THREE.Scene();
          const camera = new THREE.PerspectiveCamera(44, 1, 0.1, 60);
          const universe = new THREE.Group();
          scene.add(universe);
          scene.add(new THREE.AmbientLight(0x8ddfca, 1.5));

          const violetLight = new THREE.PointLight(0x64e6c2, 34, 11);
          violetLight.position.set(-2.2, 2.8, 4);
          scene.add(violetLight);
          const roseLight = new THREE.PointLight(0xa5f3dc, 40, 10);
          roseLight.position.set(3.2, -2.4, 1.4);
          scene.add(roseLight);

          const core = new THREE.Mesh(
            new THREE.SphereGeometry(0.78, 28, 20),
            new THREE.MeshStandardMaterial({
              color: 0x142d35,
              emissive: 0x1d6656,
              emissiveIntensity: 1.05,
              metalness: 0.58,
              roughness: 0.38
            })
          );
          universe.add(core);
          const coreShell = new THREE.LineSegments(
            new THREE.WireframeGeometry(new THREE.SphereGeometry(0.9, 18, 12)),
            new THREE.LineBasicMaterial({ color: 0x64e6c2, transparent: true, opacity: 0.34 })
          );
          universe.add(coreShell);

          const coreOrbitA = new THREE.Mesh(
            new THREE.TorusGeometry(1.05, 0.008, 5, 96),
            new THREE.MeshBasicMaterial({ color: 0x64e6c2, transparent: true, opacity: 0.36 })
          );
          coreOrbitA.rotation.set(1.05, 0.28, 0.2);
          universe.add(coreOrbitA);
          const coreOrbitB = new THREE.Mesh(
            new THREE.TorusGeometry(1.19, 0.005, 5, 96),
            new THREE.MeshBasicMaterial({ color: 0xa5f3dc, transparent: true, opacity: 0.25 })
          );
          coreOrbitB.rotation.set(1.75, 0.65, 0.48);
          universe.add(coreOrbitB);

          const stars = [];
          const starCount = compactLayout ? 56 : 110;
          for (let index = 0; index < starCount; index++) {
            const angle = index * 2.399963;
            const radius = 3.15 + (index % 7) * 0.2;
            stars.push(
              Math.cos(angle) * radius,
              Math.sin(angle * 1.37) * 2.95,
              Math.sin(angle) * radius * 0.25 - 0.8
            );
          }
          const starGeometry = new THREE.BufferGeometry();
          starGeometry.setAttribute('position', new THREE.Float32BufferAttribute(stars, 3));
          universe.add(new THREE.Points(
            starGeometry,
            new THREE.PointsMaterial({
              color: 0xf1f7f5,
              size: 0.018,
              transparent: true,
              opacity: 0.7,
              sizeAttenuation: true
            })
          ));

          const orbit = new THREE.Group();
          universe.add(orbit);
          const nodeMeshes = [];
          const nodeGroups = categories.map((category, index) => {
            const angle = Math.PI / 2 - (index / categories.length) * Math.PI * 2;
            const nodeGroup = new THREE.Group();
            nodeGroup.position.set(Math.cos(angle) * 2.3, Math.sin(angle) * 2.3, Math.sin(angle * 2) * 0.12);
            nodeGroup.userData.categoryId = category.id;

            const planet = new THREE.Mesh(
              new THREE.SphereGeometry(0.3, 18, 14),
              new THREE.MeshStandardMaterial({
                color: category.color,
                emissive: category.color,
                emissiveIntensity: 0.5,
                metalness: 0.52,
                roughness: 0.32
              })
            );
            planet.userData.categoryId = category.id;
            nodeGroup.add(planet);
            nodeMeshes.push(planet);

            const halo = new THREE.Mesh(
              new THREE.SphereGeometry(0.43, 16, 12),
              new THREE.MeshBasicMaterial({
                color: category.color,
                transparent: true,
                opacity: 0.1,
                blending: THREE.AdditiveBlending,
                depthWrite: false
              })
            );
            nodeGroup.add(halo);
            const ring = new THREE.Mesh(
              new THREE.TorusGeometry(0.39, 0.008, 5, 42),
              new THREE.MeshBasicMaterial({ color: category.color, transparent: true, opacity: 0.68 })
            );
            ring.rotation.set(0.8 + index * 0.2, 0.3, 0.5);
            nodeGroup.add(ring);
            orbit.add(nodeGroup);
            return nodeGroup;
          });

          const connectionPositions = new Float32Array(categories.length * 6);
          const connectionGeometry = new THREE.BufferGeometry();
          connectionGeometry.setAttribute(
            'position',
            new THREE.BufferAttribute(connectionPositions, 3).setUsage(THREE.DynamicDrawUsage)
          );
          const connections = new THREE.LineSegments(
            connectionGeometry,
            new THREE.LineBasicMaterial({
              color: 0x64e6c2,
              transparent: true,
              opacity: 0.42,
              blending: THREE.AdditiveBlending
            })
          );
          orbit.add(connections);

          const pulsePositions = new Float32Array(categories.length * 3);
          const pulseGeometry = new THREE.BufferGeometry();
          pulseGeometry.setAttribute(
            'position',
            new THREE.BufferAttribute(pulsePositions, 3).setUsage(THREE.DynamicDrawUsage)
          );
          const pulses = new THREE.Points(
            pulseGeometry,
            new THREE.PointsMaterial({
              color: 0xefffff,
              size: 0.07,
              transparent: true,
              opacity: 0.95,
              blending: THREE.AdditiveBlending
            })
          );
          orbit.add(pulses);

          const raycaster = new THREE.Raycaster();
          const pointer = new THREE.Vector2();
          canvas.addEventListener('pointerdown', (event) => {
            const bounds = canvas.getBoundingClientRect();
            pointer.x = ((event.clientX - bounds.left) / bounds.width) * 2 - 1;
            pointer.y = -((event.clientY - bounds.top) / bounds.height) * 2 + 1;
            raycaster.setFromCamera(pointer, camera);
            const hit = raycaster.intersectObjects(nodeMeshes, false)[0];
            if (hit) selectCategory(hit.object.userData.categoryId);
          });

          let pointerX = 0;
          let pointerY = 0;
          let active = true;
          let frame = 0;
          let lastFrame = 0;
          const projected = new THREE.Vector3();
          const center = new THREE.Vector3(0, 0, 0);

          function resize() {
            const width = stage.clientWidth;
            const height = stage.clientHeight;
            if (!width || !height) return;
            const compactViewport = window.matchMedia('(max-width: 760px)').matches;
            renderer.setSize(width, height, false);
            camera.aspect = width / height;
            camera.position.z = compactViewport ? 10.1 : 8.6;
            camera.updateProjectionMatrix();
            camera.updateMatrixWorld();

            const radius = compactViewport ? 1.72 : 2.3;
            nodeGroups.forEach((node, index) => {
              const angle = Math.PI / 2 - (index / nodeGroups.length) * Math.PI * 2;
              node.position.set(Math.cos(angle) * radius, Math.sin(angle) * radius, Math.sin(angle * 2) * 0.12);
            });
          }

          stage.addEventListener('pointermove', (event) => {
            if (event.target.closest('.ecosystem-node')) {
              pointerX = universe.rotation.y;
              pointerY = universe.rotation.x;
              return;
            }
            const bounds = stage.getBoundingClientRect();
            pointerX = ((event.clientX - bounds.left) / bounds.width - 0.5) * 0.34;
            pointerY = ((event.clientY - bounds.top) / bounds.height - 0.5) * 0.25;
          }, { passive: true });
          stage.addEventListener('pointerleave', () => {
            pointerX = 0;
            pointerY = 0;
          }, { passive: true });
          window.addEventListener('resize', resize, { passive: true });
          resize();
          stage.classList.add('webgl-ready');

          const observer = new IntersectionObserver(([entry]) => {
            active = entry.isIntersecting;
            if (active && !frame) frame = requestAnimationFrame(render);
          }, { rootMargin: '100px' });
          observer.observe(stage);

          function render(time) {
            frame = 0;
            if (!active) return;
            if (time - lastFrame >= 33) {
              const delta = lastFrame ? Math.min((time - lastFrame) / 33, 2) : 1;
              lastFrame = time;
              universe.rotation.x += (pointerY - universe.rotation.x) * 0.045 * delta;
              universe.rotation.y += (pointerX + time * 0.00007 - universe.rotation.y) * 0.045 * delta;
              if (!stage.matches(':hover') && !stage.contains(document.activeElement)) {
                orbit.rotation.z += 0.0024 * delta;
              }
              coreOrbitA.rotation.z -= 0.005 * delta;
              coreOrbitB.rotation.y += 0.0038 * delta;
              universe.updateMatrixWorld(true);
              camera.updateMatrixWorld();

              const connectionAttribute = connectionGeometry.getAttribute('position');
              const pulseAttribute = pulseGeometry.getAttribute('position');
              nodeGroups.forEach((node, index) => {
                node.rotation.y += (0.008 + index * 0.0005) * delta;
                const offset = index * 6;
                connectionAttribute.array[offset] = center.x;
                connectionAttribute.array[offset + 1] = center.y;
                connectionAttribute.array[offset + 2] = center.z;
                connectionAttribute.array[offset + 3] = node.position.x;
                connectionAttribute.array[offset + 4] = node.position.y;
                connectionAttribute.array[offset + 5] = node.position.z;
                const pulse = (time * 0.00024 + index / nodeGroups.length) % 1;
                pulseAttribute.array[index * 3] = node.position.x * pulse;
                pulseAttribute.array[index * 3 + 1] = node.position.y * pulse;
                pulseAttribute.array[index * 3 + 2] = node.position.z * pulse;

                node.getWorldPosition(projected);
                projected.project(camera);
                const button = nodeButtons[index];
                button.style.left = `${(projected.x * 0.5 + 0.5) * stage.clientWidth}px`;
                button.style.top = `${(-projected.y * 0.5 + 0.5) * stage.clientHeight}px`;
              });
              connectionAttribute.needsUpdate = true;
              pulseAttribute.needsUpdate = true;
              renderer.render(scene, camera);
            }
            frame = requestAnimationFrame(render);
          }
          frame = requestAnimationFrame(render);
        } catch (error) {
          console.warn('The skill constellation could not be initialized; using its animated interactive fallback.', error);
        }
      })
      .catch((error) => {
        console.warn('Three.js could not be loaded for the skill constellation; using its animated interactive fallback.', error);
      });
  }
}
