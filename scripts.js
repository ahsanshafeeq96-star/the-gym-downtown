function initHeroScene() {
  const canvas = document.getElementById('hero-canvas');
  if (!canvas || typeof THREE === 'undefined') return;

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(canvas.parentElement.clientWidth, canvas.parentElement.clientHeight);
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(60, canvas.clientWidth / canvas.clientHeight, 0.1, 1000);
  camera.position.set(0, 0, 30);

  const count = 800;
  const geo = new THREE.BufferGeometry();
  const pos = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);

  for (let i = 0; i < count; i++) {
    pos[i * 3] = (Math.random() - 0.5) * 80;
    pos[i * 3 + 1] = (Math.random() - 0.5) * 60;
    pos[i * 3 + 2] = (Math.random() - 0.5) * 40 - 10;

    const bright = Math.random();
    if (bright > 0.85) {
      colors[i * 3] = 0.91; colors[i * 3 + 1] = 0.31; colors[i * 3 + 2] = 0.10;
    } else {
      const g = 0.3 + Math.random() * 0.3;
      colors[i * 3] = g; colors[i * 3 + 1] = g; colors[i * 3 + 2] = g;
    }
  }

  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

  const mat = new THREE.PointsMaterial({ size: 0.25, vertexColors: true, transparent: true, opacity: 0.8 });
  const particles = new THREE.Points(geo, mat);
  scene.add(particles);

  const shapes = [];
  const boxGeo = new THREE.BoxGeometry(3, 3, 3);
  const wireMat = new THREE.MeshBasicMaterial({ color: 0xe8501a, wireframe: true, opacity: 0.15, transparent: true });

  for (let i = 0; i < 8; i++) {
    const mesh = new THREE.Mesh(boxGeo, wireMat.clone());
    mesh.position.set((Math.random() - 0.5) * 60, (Math.random() - 0.5) * 40, (Math.random() - 0.5) * 20 - 5);
    const s = 0.5 + Math.random() * 2;
    mesh.scale.setScalar(s);
    mesh.userData = {
      rx: (Math.random() - 0.5) * 0.005,
      ry: (Math.random() - 0.5) * 0.008,
      vy: (Math.random() - 0.5) * 0.02
    };
    scene.add(mesh);
    shapes.push(mesh);
  }

  let t = 0;
  function heroAnimate() {
    requestAnimationFrame(heroAnimate);
    t += 0.003;
    particles.rotation.y = t * 0.05;
    particles.rotation.x = Math.sin(t * 0.3) * 0.05;

    shapes.forEach(s => {
      s.rotation.x += s.userData.rx;
      s.rotation.y += s.userData.ry;
      s.position.y += Math.sin(t + s.position.x) * 0.005;
    });

    renderer.render(scene, camera);
  }
  heroAnimate();

  window.addEventListener('resize', () => {
    const w = canvas.parentElement.clientWidth;
    const h = canvas.parentElement.clientHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  });
}

function initShowcaseScene() {
  const canvas = document.getElementById('showcase-canvas');
  if (!canvas || typeof THREE === 'undefined') return;

  const wrap = canvas.parentElement;
  const W = wrap.clientWidth;
  const H = wrap.clientHeight;

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(W, H);
  renderer.setClearColor(0x0a0a0a, 1);
  renderer.shadowMap.enabled = true;

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x0a0a0a, 0.04);

  const camera = new THREE.PerspectiveCamera(50, W / H, 0.1, 200);
  camera.position.set(0, 5, 16);
  camera.lookAt(0, 0, 0);

  const ambient = new THREE.AmbientLight(0x111111, 2);
  scene.add(ambient);

  const spot = new THREE.SpotLight(0xe8501a, 8, 30, Math.PI / 6, 0.5);
  spot.position.set(0, 10, 5);
  spot.castShadow = true;
  scene.add(spot);

  const blueLight = new THREE.PointLight(0x3344ff, 3, 20);
  blueLight.position.set(-8, 4, -2);
  scene.add(blueLight);

  const whiteLight = new THREE.PointLight(0xffffff, 2, 15);
  whiteLight.position.set(8, 5, 0);
  scene.add(whiteLight);

  const floorGeo = new THREE.PlaneGeometry(30, 30, 20, 20);
  const floorMat = new THREE.MeshStandardMaterial({ color: 0x111217, roughness: 0.9, metalness: 0.1 });
  const floor = new THREE.Mesh(floorGeo, floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -2;
  floor.receiveShadow = true;
  scene.add(floor);

  const gridHelper = new THREE.GridHelper(30, 20, 0xe8501a, 0x222222);
  gridHelper.position.y = -1.99;
  gridHelper.material.opacity = 0.3;
  gridHelper.material.transparent = true;
  scene.add(gridHelper);

  function makeDumbbell(x, y, z, scale = 1) {
    const group = new THREE.Group();
    const plateMat = new THREE.MeshStandardMaterial({ color: 0xe8501a, roughness: 0.4, metalness: 0.7 });
    const barMat = new THREE.MeshStandardMaterial({ color: 0x333333, roughness: 0.3, metalness: 0.9 });

    const barGeo = new THREE.CylinderGeometry(0.06, 0.06, 2.4, 12);
    const bar = new THREE.Mesh(barGeo, barMat);
    bar.rotation.z = Math.PI / 2;
    bar.castShadow = true;
    group.add(bar);

    [-1, -0.7, 0.7, 1].forEach(offset => {
      const plateGeo = new THREE.CylinderGeometry(0.35, 0.35, 0.15, 16);
      const plate = new THREE.Mesh(plateGeo, plateMat);
      plate.rotation.z = Math.PI / 2;
      plate.position.x = offset * 1.1;
      plate.castShadow = true;
      group.add(plate);
    });

    group.scale.setScalar(scale);
    group.position.set(x, y, z);
    return group;
  }

  function makeRack(x, y, z) {
    const group = new THREE.Group();
    const metal = new THREE.MeshStandardMaterial({ color: 0x555555, roughness: 0.3, metalness: 0.8 });
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 3, 8), metal);
    post.position.y = 1.5;
    group.add(post);
    const topBar = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.5, 8), metal);
    topBar.rotation.z = Math.PI / 2;
    topBar.position.y = 3;
    group.add(topBar);
    group.position.set(x, y, z);
    return group;
  }

  function makeWeightStack(x, y, z) {
    const group = new THREE.Group();
    const colors = [0xe8501a, 0xcc3300, 0xaa2200];
    for (let i = 0; i < 4; i++) {
      const geo = new THREE.CylinderGeometry(0.4, 0.4, 0.1, 16);
      const mat = new THREE.MeshStandardMaterial({ color: colors[i % 3], roughness: 0.5, metalness: 0.6 });
      const plate = new THREE.Mesh(geo, mat);
      plate.position.y = i * 0.12;
      group.add(plate);
    }
    group.position.set(x, y, z);
    return group;
  }

  const db1 = makeDumbbell(-4, -1.5, 0, 1.2);
  const db2 = makeDumbbell(4, -1.5, 2, 0.9);
  const db3 = makeDumbbell(-1, -1.8, -3, 0.7);
  scene.add(db1, db2, db3);

  const rack1 = makeRack(-3, -2, -4);
  const rack2 = makeRack(3, -2, -4);
  scene.add(rack1, rack2);

  const ws1 = makeWeightStack(-5, -2, -2);
  const ws2 = makeWeightStack(5, -2, -2);
  const ws3 = makeWeightStack(0, -2, -5);
  scene.add(ws1, ws2, ws3);

  const signGeo = new THREE.PlaneGeometry(8, 1.5);
  const signMat = new THREE.MeshBasicMaterial({ color: 0xe8501a, transparent: true, opacity: 0.8, side: THREE.DoubleSide });
  const sign = new THREE.Mesh(signGeo, signMat);
  sign.position.set(0, 2, -7);
  scene.add(sign);

  let isDragging = false;
  let prevX = 0;
  let prevY = 0;
  let rotY = 0;
  let rotX = 0;
  const group = new THREE.Group();
  scene.add(group);
  [db1, db2, db3, rack1, rack2, ws1, ws2, ws3].forEach(obj => {
    scene.remove(obj);
    group.add(obj);
  });

  canvas.addEventListener('mousedown', e => { isDragging = true; prevX = e.clientX; prevY = e.clientY; });
  window.addEventListener('mouseup', () => (isDragging = false));
  window.addEventListener('mousemove', e => {
    if (!isDragging) return;
    rotY += (e.clientX - prevX) * 0.01;
    rotX += (e.clientY - prevY) * 0.005;
    rotX = Math.max(-0.5, Math.min(0.5, rotX));
    prevX = e.clientX; prevY = e.clientY;
  });

  canvas.addEventListener('touchstart', e => { isDragging = true; prevX = e.touches[0].clientX; prevY = e.touches[0].clientY; });
  canvas.addEventListener('touchend', () => (isDragging = false));
  canvas.addEventListener('touchmove', e => {
    if (!isDragging) return;
    rotY += (e.touches[0].clientX - prevX) * 0.01;
    prevX = e.touches[0].clientX; prevY = e.touches[0].clientY;
  });

  let t = 0;
  function showcaseAnimate() {
    requestAnimationFrame(showcaseAnimate);
    t += 0.01;
    if (!isDragging) rotY += 0.004;
    group.rotation.y += (rotY - group.rotation.y) * 0.05;
    group.rotation.x += (rotX - group.rotation.x) * 0.05;
    db1.rotation.y = Math.sin(t * 0.8) * 0.3;
    db2.rotation.y = Math.cos(t * 0.6) * 0.3;
    db3.rotation.z = Math.sin(t * 0.5) * 0.1;
    spot.position.x = Math.sin(t * 0.3) * 4;
    blueLight.intensity = 2 + Math.sin(t * 0.7) * 1;
    renderer.render(scene, camera);
  }
  showcaseAnimate();
}

function initMapCanvas() {
  const canvas = document.getElementById('map-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  function resize() {
    canvas.width = canvas.parentElement.clientWidth;
    canvas.height = canvas.parentElement.clientHeight;
    drawMap();
  }

  function drawMap() {
    const W = canvas.width;
    const H = canvas.height;
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#0e1018';
    ctx.fillRect(0, 0, W, H);

    ctx.strokeStyle = 'rgba(232,80,26,0.06)';
    ctx.lineWidth = 0.5;
    for (let x = 0; x < W; x += 30) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
    }
    for (let y = 0; y < H; y += 30) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
    }

    ctx.strokeStyle = 'rgba(255,255,255,0.08)';
    ctx.lineWidth = 8;
    const roads = [
      [0, H * 0.3, W, H * 0.4],
      [0, H * 0.6, W, H * 0.55],
      [W * 0.3, 0, W * 0.35, H],
      [W * 0.65, 0, W * 0.6, H],
    ];
    roads.forEach(([x1, y1, x2, y2]) => {
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    });

    ctx.fillStyle = 'rgba(255,255,255,0.04)';
    const buildings = [[40,60,60,50],[120,40,80,70],[220,55,50,60],[350,30,70,55],[450,70,55,40],[50,120,90,50],[180,130,60,45],[300,120,80,55],[420,110,65,60],[530,90,70,50],[60,200,50,60],[160,210,70,45],[280,195,65,50],[400,205,75,55],[510,185,60,65]];
    buildings.forEach(([x, y, w, h]) => {
      ctx.fillRect(x * (W / 600), y * (H / 500), w * (W / 600), h * (H / 500));
    });

    const cx = W * 0.5;
    const cy = H * 0.48;
    const grd = ctx.createRadialGradient(cx, cy, 0, cx, cy, 80);
    grd.addColorStop(0, 'rgba(232,80,26,0.3)');
    grd.addColorStop(1, 'rgba(232,80,26,0)');
    ctx.fillStyle = grd;
    ctx.fillRect(cx - 80, cy - 80, 160, 160);

    ctx.beginPath(); ctx.arc(cx, cy, 12, 0, Math.PI * 2); ctx.fillStyle = '#e8501a'; ctx.fill();
    ctx.beginPath(); ctx.arc(cx, cy, 7, 0, Math.PI * 2); ctx.fillStyle = '#fff'; ctx.fill();

    const now = Date.now() / 1000;
    const pulse = (Math.sin(now * 2) * 0.5 + 0.5);
    ctx.beginPath(); ctx.arc(cx, cy, 18 + pulse * 15, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(232,80,26,${0.5 - pulse * 0.4})`;
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = '#e8501a';
    ctx.font = 'bold 11px Barlow Condensed, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('THE GYM DOWNTOWN', cx, cy - 22);
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ctx.font = '9px Barlow, sans-serif';
    ctx.fillText('Kolipora Khanyar, Srinagar', cx, cy - 10);

    requestAnimationFrame(drawMap);
  }

  resize();
  window.addEventListener('resize', resize);
}

function initScrollReveal() {
  const reveals = document.querySelectorAll('.reveal');
  if (!reveals.length) return;

  const observer = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('visible');
        observer.unobserve(e.target);
      }
    });
  }, { threshold: 0.1 });

  reveals.forEach(el => observer.observe(el));
}

function initTabSwitching() {
  document.querySelectorAll('.tab-trigger').forEach(btn => {
    btn.addEventListener('click', event => {
      event.preventDefault();
      document.querySelectorAll('.tab-trigger').forEach(b => b.classList.remove('active'));
      document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
      btn.classList.add('active');
      const panel = document.getElementById('tab-' + btn.dataset.tab);
      if (panel) {
        panel.classList.add('active');
        panel.querySelectorAll('.reveal').forEach(el => {
          const observer = new IntersectionObserver(entries => {
            entries.forEach(e => {
              if (e.isIntersecting) {
                e.target.classList.add('visible');
                observer.unobserve(e.target);
              }
            });
          }, { threshold: 0.1 });
          observer.observe(el);
        });
      }
      const tabsTop = document.querySelector('.tabs-nav-container');
      if (tabsTop) tabsTop.scrollIntoView({ behavior: 'smooth' });
    });
  });
}

document.addEventListener('DOMContentLoaded', () => {
  initHeroScene();
  initShowcaseScene();
  initMapCanvas();
  initScrollReveal();
  initTabSwitching();
});