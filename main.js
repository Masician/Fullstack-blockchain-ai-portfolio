/* ── Three.js Hero Background ── */
(function initHero() {
  const canvas = document.getElementById('bg-canvas');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 200);
  camera.position.set(0, 0, 30);

  /* Particle field */
  const COUNT = 2200;
  const positions = new Float32Array(COUNT * 3);
  const colors = new Float32Array(COUNT * 3);
  const sizes = new Float32Array(COUNT);

  const palette = [
    new THREE.Color('#6366f1'),
    new THREE.Color('#8b5cf6'),
    new THREE.Color('#06b6d4'),
    new THREE.Color('#3b82f6'),
    new THREE.Color('#a78bfa'),
  ];

  for (let i = 0; i < COUNT; i++) {
    const r = 40 + Math.random() * 30;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    positions[i * 3]     = r * Math.sin(phi) * Math.cos(theta);
    positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
    positions[i * 3 + 2] = r * Math.cos(phi);

    const c = palette[Math.floor(Math.random() * palette.length)];
    colors[i * 3]     = c.r;
    colors[i * 3 + 1] = c.g;
    colors[i * 3 + 2] = c.b;

    sizes[i] = 0.5 + Math.random() * 1.5;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geo.setAttribute('size', new THREE.BufferAttribute(sizes, 1));

  const mat = new THREE.PointsMaterial({
    size: 0.18,
    vertexColors: true,
    transparent: true,
    opacity: 0.75,
    sizeAttenuation: true,
    depthWrite: false,
  });

  const points = new THREE.Points(geo, mat);
  scene.add(points);

  /* Floating geometric shapes */
  const shapes = [];
  const shapeGeos = [
    new THREE.OctahedronGeometry(1.2, 0),
    new THREE.TetrahedronGeometry(1.0, 0),
    new THREE.IcosahedronGeometry(0.9, 0),
  ];
  const wireMat = new THREE.MeshBasicMaterial({
    color: 0x6366f1,
    wireframe: true,
    transparent: true,
    opacity: 0.18,
  });

  for (let i = 0; i < 12; i++) {
    const mesh = new THREE.Mesh(
      shapeGeos[i % shapeGeos.length],
      wireMat.clone()
    );
    mesh.position.set(
      (Math.random() - 0.5) * 40,
      (Math.random() - 0.5) * 25,
      (Math.random() - 0.5) * 20 - 5
    );
    mesh.userData.rotSpeed = {
      x: (Math.random() - 0.5) * 0.008,
      y: (Math.random() - 0.5) * 0.012,
    };
    mesh.userData.floatSpeed = 0.3 + Math.random() * 0.5;
    mesh.userData.floatOffset = Math.random() * Math.PI * 2;
    scene.add(mesh);
    shapes.push(mesh);
  }

  /* Connection lines between nearby particles (sparse) */
  const lineGeo = new THREE.BufferGeometry();
  const linePositions = [];
  const lineColors = [];
  const lineCount = 80;
  for (let i = 0; i < lineCount; i++) {
    const a = Math.floor(Math.random() * COUNT);
    const b = Math.floor(Math.random() * COUNT);
    linePositions.push(
      positions[a * 3], positions[a * 3 + 1], positions[a * 3 + 2],
      positions[b * 3], positions[b * 3 + 1], positions[b * 3 + 2]
    );
    lineColors.push(0.39, 0.4, 0.95, 0.39, 0.4, 0.95);
  }
  lineGeo.setAttribute('position', new THREE.Float32BufferAttribute(linePositions, 3));
  lineGeo.setAttribute('color', new THREE.Float32BufferAttribute(lineColors, 3));
  const lineMat = new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.06 });
  scene.add(new THREE.LineSegments(lineGeo, lineMat));

  /* Mouse parallax */
  let mouseX = 0, mouseY = 0;
  document.addEventListener('mousemove', (e) => {
    mouseX = (e.clientX / window.innerWidth - 0.5) * 2;
    mouseY = (e.clientY / window.innerHeight - 0.5) * 2;
  });

  /* Resize */
  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  /* Animate */
  let t = 0;
  function animate() {
    requestAnimationFrame(animate);
    t += 0.005;

    points.rotation.y += 0.0008;
    points.rotation.x += 0.0003;

    camera.position.x += (mouseX * 3 - camera.position.x) * 0.04;
    camera.position.y += (-mouseY * 2 - camera.position.y) * 0.04;
    camera.lookAt(scene.position);

    shapes.forEach((s) => {
      s.rotation.x += s.userData.rotSpeed.x;
      s.rotation.y += s.userData.rotSpeed.y;
      s.position.y += Math.sin(t * s.userData.floatSpeed + s.userData.floatOffset) * 0.005;
    });

    renderer.render(scene, camera);
  }
  animate();
})();

/* ── Three.js Contact Background ── */
(function initContact() {
  const canvas = document.getElementById('contact-canvas');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  const w = canvas.parentElement.offsetWidth;
  const h = canvas.parentElement.offsetHeight;
  renderer.setSize(w, h);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(60, w / h, 0.1, 100);
  camera.position.z = 20;

  const COUNT = 600;
  const pos = new Float32Array(COUNT * 3);
  for (let i = 0; i < COUNT; i++) {
    pos[i * 3]     = (Math.random() - 0.5) * 50;
    pos[i * 3 + 1] = (Math.random() - 0.5) * 30;
    pos[i * 3 + 2] = (Math.random() - 0.5) * 20;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const mat = new THREE.PointsMaterial({ color: 0x6366f1, size: 0.12, transparent: true, opacity: 0.5 });
  const pts = new THREE.Points(geo, mat);
  scene.add(pts);

  function animate() {
    requestAnimationFrame(animate);
    pts.rotation.y += 0.001;
    renderer.render(scene, camera);
  }
  animate();
})();

/* ── Text hover animations ── */

// Split hero name into individual letter spans
(function splitName() {
  const el = document.getElementById('heroName');
  if (!el) return;
  const text = el.textContent;
  el.textContent = '';
  let i = 0;
  for (const char of text) {
    const span = document.createElement('span');
    if (char === ' ') {
      span.className = 'char space';
    } else {
      span.className = 'char';
      span.style.setProperty('--i', i);
      span.textContent = char;
      i++;
    }
    el.appendChild(span);
  }
})();

// Split hero sub into word spans
(function splitWords() {
  const el = document.getElementById('heroSub');
  if (!el) return;
  const words = el.textContent.split(' ');
  el.textContent = '';
  words.forEach((word, idx) => {
    const span = document.createElement('span');
    span.className = 'word';
    span.textContent = word;
    el.appendChild(span);
    if (idx < words.length - 1) el.appendChild(document.createTextNode(' '));
  });
})();

/* ── Ripple effect on buttons ── */
document.querySelectorAll('.btn-primary, .btn-ghost, .nav-cta').forEach((btn) => {
  btn.addEventListener('click', (e) => {
    const rect = btn.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const ripple = document.createElement('span');
    ripple.style.cssText = `
      position:absolute; border-radius:50%; pointer-events:none;
      width:6px; height:6px;
      left:${x}px; top:${y}px;
      transform:translate(-50%,-50%) scale(0);
      background:rgba(255,255,255,0.35);
      animation:rippleOut 0.6s ease-out forwards;
    `;
    btn.appendChild(ripple);
    ripple.addEventListener('animationend', () => ripple.remove());
  });
});

// Inject ripple keyframe once
if (!document.getElementById('rippleStyle')) {
  const s = document.createElement('style');
  s.id = 'rippleStyle';
  s.textContent = `@keyframes rippleOut {
    to { transform: translate(-50%,-50%) scale(60); opacity: 0; }
  }`;
  document.head.appendChild(s);
}

/* ── Navbar scroll effect ── */
const navbar = document.getElementById('navbar');
window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 40);
});

/* ── Intersection Observer fade-up ── */
const fadeEls = document.querySelectorAll(
  '.skill-card, .work-card, .service-item, .about-grid, .about-stats, .contact-card, .hero-content'
);
fadeEls.forEach((el) => el.classList.add('fade-up'));

const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.12 }
);
fadeEls.forEach((el) => observer.observe(el));

/* ── Staggered card animations ── */
document.querySelectorAll('.skill-card').forEach((card, i) => {
  card.style.transitionDelay = `${i * 0.1}s`;
});
document.querySelectorAll('.work-card').forEach((card, i) => {
  card.style.transitionDelay = `${i * 0.08}s`;
});

/* ── Custom cursor ── */
const dot  = document.getElementById('cursorDot');
const ring = document.getElementById('cursorRing');
let cx = window.innerWidth / 2, cy = window.innerHeight / 2;
let rx = cx, ry = cy;

document.addEventListener('mousemove', (e) => { cx = e.clientX; cy = e.clientY; });

(function cursorLoop() {
  requestAnimationFrame(cursorLoop);
  rx += (cx - rx) * 0.12;
  ry += (cy - ry) * 0.12;
  dot.style.left  = cx + 'px';
  dot.style.top   = cy + 'px';
  ring.style.left = rx + 'px';
  ring.style.top  = ry + 'px';
})();

const interactives = document.querySelectorAll('a, button, .skill-card, .work-card, .service-item');
interactives.forEach((el) => {
  el.addEventListener('mouseenter', () => ring.classList.add('hovering'));
  el.addEventListener('mouseleave', () => ring.classList.remove('hovering'));
});

/* ── Magnetic tilt + spotlight on cards ── */
function addTilt(selector, strength) {
  document.querySelectorAll(selector).forEach((card) => {
    const spotlight = document.createElement('div');
    spotlight.className = 'card-spotlight';
    card.prepend(spotlight);

    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x  = e.clientX - rect.left;
      const y  = e.clientY - rect.top;
      const cx = rect.width  / 2;
      const cy = rect.height / 2;
      const rotX = ((y - cy) / cy) * -strength;
      const rotY = ((x - cx) / cx) *  strength;

      card.style.transition = 'box-shadow 0.3s, border-color 0.3s';
      card.style.transform  = `perspective(800px) rotateX(${rotX}deg) rotateY(${rotY}deg) scale3d(1.025,1.025,1.025)`;

      spotlight.style.setProperty('--mx', (x / rect.width  * 100) + '%');
      spotlight.style.setProperty('--my', (y / rect.height * 100) + '%');
    });

    card.addEventListener('mouseleave', () => {
      card.style.transition = 'transform 0.6s cubic-bezier(0.23,1,0.32,1), box-shadow 0.3s, border-color 0.3s';
      card.style.transform  = 'perspective(800px) rotateX(0deg) rotateY(0deg) scale3d(1,1,1)';
    });
  });
}

addTilt('.skill-card', 10);
addTilt('.work-card',  8);
