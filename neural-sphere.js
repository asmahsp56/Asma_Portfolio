const canvas = document.getElementById('neuralSphere');
const stage = canvas?.closest('.hero-visual');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const compactLayout = window.matchMedia('(max-width: 760px)').matches;

if (canvas && stage && !reducedMotion && !compactLayout) {
  import('https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js').then((THREE) => {
  try {
    const renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: false,
      powerPreference: 'low-power'
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.35));
    renderer.setClearColor(0x000000, 0);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 100);
    camera.position.z = 5.1;
    const sphere = new THREE.Group();
    scene.add(sphere);

    const planet = new THREE.Mesh(
      new THREE.SphereGeometry(0.82, 36, 26),
      new THREE.MeshStandardMaterial({
        color: 0x17122b,
        metalness: 0.62,
        roughness: 0.48,
        emissive: 0x2d1652,
        emissiveIntensity: 0.7
      })
    );
    sphere.add(planet);

    const planetGrid = new THREE.LineSegments(
      new THREE.WireframeGeometry(new THREE.SphereGeometry(0.835, 20, 14)),
      new THREE.LineBasicMaterial({ color: 0xa855f7, transparent: true, opacity: 0.24 })
    );
    sphere.add(planetGrid);
    scene.add(new THREE.AmbientLight(0x9b8fc9, 1.15));
    const roseLight = new THREE.PointLight(0xff2e93, 28, 8);
    roseLight.position.set(-2.2, 1.8, 2.8);
    scene.add(roseLight);
    const violetLight = new THREE.PointLight(0xa855f7, 32, 8);
    violetLight.position.set(2.4, -1.6, -1.4);
    scene.add(violetLight);

    const count = window.innerWidth < 900 ? 190 : 330;
    const positions = [];
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < count; i++) {
      const y = 1 - (i / (count - 1)) * 2;
      const radius = Math.sqrt(1 - y * y);
      const angle = goldenAngle * i;
      positions.push(Math.cos(angle) * radius, y, Math.sin(angle) * radius);
    }

    const nodes = new Float32Array(positions);
    const links = [];
    for (let i = 0; i < count; i++) {
      for (let j = i + 1; j < count; j++) {
        const dx = nodes[i * 3] - nodes[j * 3];
        const dy = nodes[i * 3 + 1] - nodes[j * 3 + 1];
        const dz = nodes[i * 3 + 2] - nodes[j * 3 + 2];
        if (dx * dx + dy * dy + dz * dz < 0.13) {
          links.push(nodes[i * 3], nodes[i * 3 + 1], nodes[i * 3 + 2]);
          links.push(nodes[j * 3], nodes[j * 3 + 1], nodes[j * 3 + 2]);
        }
      }
    }

    const pointGeometry = new THREE.BufferGeometry();
    pointGeometry.setAttribute('position', new THREE.BufferAttribute(nodes, 3));
    const points = new THREE.Points(pointGeometry, new THREE.PointsMaterial({
      color: 0xe3d1ff,
      size: 0.032,
      transparent: true,
      opacity: 0.94,
      sizeAttenuation: true
    }));
    sphere.add(points);

    const satellites = [];
    for (let i = 0; i < 92; i++) {
      const vertical = 1 - 2 * (i / 91);
      const ringRadius = Math.sqrt(1 - vertical * vertical);
      const angle = goldenAngle * i;
      const radius = 1.32 + ((i * 17) % 13) / 42;
      satellites.push(
        Math.cos(angle) * ringRadius * radius,
        vertical * radius,
        Math.sin(angle) * ringRadius * radius
      );
    }
    const satelliteGeometry = new THREE.BufferGeometry();
    satelliteGeometry.setAttribute(
      'position',
      new THREE.Float32BufferAttribute(satellites, 3)
    );
    sphere.add(new THREE.Points(
      satelliteGeometry,
      new THREE.PointsMaterial({
        color: 0xff74b0,
        size: 0.018,
        transparent: true,
        opacity: 0.64,
        sizeAttenuation: true
      })
    ));

    const linkGeometry = new THREE.BufferGeometry();
    linkGeometry.setAttribute('position', new THREE.Float32BufferAttribute(links, 3));
    const linkLines = new THREE.LineSegments(linkGeometry, new THREE.LineBasicMaterial({
      color: 0xb17aff,
      transparent: true,
      opacity: 0.26,
      blending: THREE.AdditiveBlending
    }));
    sphere.add(linkLines);

    const core = new THREE.Mesh(
      new THREE.SphereGeometry(0.52, 24, 18),
      new THREE.MeshBasicMaterial({ color: 0xff2e93, transparent: true, opacity: 0.045 })
    );
    sphere.add(core);
    const orbitMaterial = new THREE.MeshBasicMaterial({
      color: 0xa855f7,
      transparent: true,
      opacity: 0.2
    });
    const orbitA = new THREE.Mesh(new THREE.TorusGeometry(1.34, 0.003, 5, 120), orbitMaterial);
    orbitA.rotation.set(0.92, 0.2, 0.16);
    sphere.add(orbitA);
    const orbitB = new THREE.Mesh(
      new THREE.TorusGeometry(1.48, 0.002, 5, 120),
      new THREE.MeshBasicMaterial({ color: 0xff2e93, transparent: true, opacity: 0.16 })
    );
    orbitB.rotation.set(1.78, 0.45, 0.58);
    sphere.add(orbitB);
    stage.classList.add('webgl-ready');

    let pointerX = 0;
    let pointerY = 0;
    let frame = 0;
    let inView = true;
    let lastFrame = 0;
    const onPointerMove = (event) => {
      const bounds = stage.getBoundingClientRect();
      pointerX = ((event.clientX - bounds.left) / bounds.width - 0.5) * 0.55;
      pointerY = ((event.clientY - bounds.top) / bounds.height - 0.5) * 0.4;
    };
    stage.addEventListener('pointermove', onPointerMove, { passive: true });
    stage.addEventListener('pointerleave', () => {
      pointerX = 0;
      pointerY = 0;
    }, { passive: true });

    function resize() {
      const width = stage.clientWidth;
      const height = stage.clientHeight;
      if (!width || !height) return;
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    }
    resize();
    window.addEventListener('resize', resize, { passive: true });

    const visibilityObserver = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      if (inView && !frame) frame = requestAnimationFrame(render);
    });
    visibilityObserver.observe(stage);

    function render(time) {
      frame = 0;
      if (!inView) return;
      if (time - lastFrame > 30) {
        lastFrame = time;
        sphere.rotation.y += 0.0022;
        sphere.rotation.x += (pointerY * 0.13 - sphere.rotation.x) * 0.035;
        camera.position.x += (pointerX * 0.68 - camera.position.x) * 0.035;
        camera.position.y += (-pointerY * 0.48 - camera.position.y) * 0.035;
        camera.lookAt(0, 0, 0);
        renderer.render(scene, camera);
      }
      frame = requestAnimationFrame(render);
    }
    frame = requestAnimationFrame(render);
  } catch (error) {
    console.warn('The neural sphere could not be initialized; showing its animated CSS fallback.', error);
  }
  }).catch((error) => {
    console.warn('Three.js could not be loaded; showing its animated CSS fallback.', error);
  });
}
