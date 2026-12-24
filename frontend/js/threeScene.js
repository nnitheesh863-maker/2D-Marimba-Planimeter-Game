/* ==========================================================================
   G1700: Marimba Planimeter — Glowing 3D Amphitheater Scene (Three.js r186)
   Uses threejs-fundamentals, threejs-animation, threejs-lighting, threejs-materials
   ========================================================================== */

const hasGSAP = typeof window.gsap !== 'undefined';
const reduceMotion = Boolean(
  window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches
);

// Offscreen radial gradient texture used for the central planimeter's additive glow sprite
function createGlowTexture(innerColor, midColor) {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const g = c.getContext('2d');
  const grad = g.createRadialGradient(64, 64, 4, 64, 64, 62);
  grad.addColorStop(0, innerColor);
  grad.addColorStop(0.35, midColor);
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 128, 128);
  return c;
}

async function initGlowingThreeScene() {
  const canvas = document.getElementById('three-bg-canvas');
  if (!canvas) return;

  try {
    const THREE = await import('three');

    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance'
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.32;

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x09050b, 0.036);

    const camera = new THREE.PerspectiveCamera(48, window.innerWidth / window.innerHeight, 0.1, 120);
    camera.position.set(0, 5.4, 11.2);
    camera.lookAt(0, 0.5, 0);

    // Optional UnrealBloomPass for radiant glowing neon/gold highlights; falls back cleanly to standard WebGLRenderer
    let composer = null;
    try {
      const [{ EffectComposer }, { RenderPass }, { UnrealBloomPass }, { OutputPass }] = await Promise.all([
        import('three/addons/postprocessing/EffectComposer.js'),
        import('three/addons/postprocessing/RenderPass.js'),
        import('three/addons/postprocessing/UnrealBloomPass.js'),
        import('three/addons/postprocessing/OutputPass.js')
      ]);
      composer = new EffectComposer(renderer);
      composer.addPass(new RenderPass(scene, camera));
      const bloom = new UnrealBloomPass(
        new THREE.Vector2(window.innerWidth, window.innerHeight),
        0.65, // strength
        0.52, // radius
        0.66  // threshold
      );
      composer.addPass(bloom);
      composer.addPass(new OutputPass());
    } catch (_) {
      composer = null;
    }

    // Multi-color Neon & Brass Lighting Rig
    const hemi = new THREE.HemisphereLight(0xe0f7ff, 0x1a0b24, 1.1);
    const keyLight = new THREE.DirectionalLight(0xffe7c2, 2.5);
    keyLight.position.set(6, 12, 7);

    const cyanLight = new THREE.PointLight(0x00f5d4, 130, 30, 2);
    cyanLight.position.set(-5.8, 3.6, -2.5);

    const magentaLight = new THREE.PointLight(0xff3b6b, 120, 28, 2);
    magentaLight.position.set(5.5, 3.4, -2.0);

    const goldLight = new THREE.PointLight(0xffd166, 135, 28, 2);
    goldLight.position.set(0, 4.2, 4.5);

    scene.add(hemi, keyLight, cyanLight, magentaLight, goldLight);

    const amphitheater = new THREE.Group();
    scene.add(amphitheater);

    // Dark obsidian amphitheater disc with glowing rim
    const floor = new THREE.Mesh(
      new THREE.CylinderGeometry(8.8, 9.4, 0.36, 56),
      new THREE.MeshStandardMaterial({ color: 0x120918, roughness: 0.6, metalness: 0.3 })
    );
    floor.position.y = -1.25;
    amphitheater.add(floor);

    // Six glowing amphitheater perimeter resonator pillars
    const pillarMat = new THREE.MeshStandardMaterial({ color: 0x24132d, roughness: 0.4, metalness: 0.45 });
    const collarMat = new THREE.MeshStandardMaterial({ color: 0x00f5d4, emissive: 0x00f5d4, emissiveIntensity: 1.8 });
    for (let p = 0; p < 6; p++) {
      const ang = (p / 6) * Math.PI * 2 + 0.3;
      const colGroup = new THREE.Group();
      colGroup.position.set(Math.sin(ang) * 7.6, 0.1, Math.cos(ang) * 7.6);
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 2.7, 14), pillarMat);
      const collar = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.035, 10, 28), collarMat);
      collar.rotation.x = Math.PI / 2;
      collar.position.y = 1.1;
      colGroup.add(shaft, collar);
      amphitheater.add(colGroup);
    }

    // Glowing Concentric Tidal & Harmonic Rings
    const tideRings = [];
    const ringColors = [0x00f5d4, 0xa855f7, 0xffd166, 0xff3b6b];
    for (let i = 0; i < 4; i++) {
      const mat = new THREE.MeshStandardMaterial({
        color: ringColors[i],
        emissive: ringColors[i],
        emissiveIntensity: 1.5,
        roughness: 0.2,
        metalness: 0.7,
        transparent: true,
        opacity: 0.65 - i * 0.1
      });
      const ring = new THREE.Mesh(new THREE.TorusGeometry(2.9 + i * 1.35, 0.048, 14, 80), mat);
      ring.rotation.x = Math.PI / 2;
      ring.position.y = -0.92 + i * 0.08;
      amphitheater.add(ring);
      tideRings.push(ring);
    }

    // 18 Glowing Marimba Bars arranged in a Percussion Amphitheater Arc
    const bars = [];
    const glowPalette = [0xff3b6b, 0xff8c42, 0xffd166, 0x00f5d4, 0x38bdf8, 0xa855f7];
    const brassMat = new THREE.MeshStandardMaterial({
      color: 0xffd166,
      emissive: 0x6b4506,
      emissiveIntensity: 0.4,
      metalness: 0.88,
      roughness: 0.18
    });

    const barCount = 18;
    for (let i = 0; i < barCount; i++) {
      const t = i / (barCount - 1) - 0.5;
      const angle = t * Math.PI * 1.24;
      const radius = 4.9;
      const barLen = 1.75 - Math.abs(t) * 0.68;
      const accentHex = glowPalette[i % glowPalette.length];

      const holder = new THREE.Group();
      holder.position.set(Math.sin(angle) * radius, 0.15, Math.cos(angle) * radius * 0.82 - 0.35);
      holder.rotation.y = angle;

      const barMat = new THREE.MeshStandardMaterial({
        color: 0x2d1728,
        emissive: accentHex,
        emissiveIntensity: 0.32,
        roughness: 0.35,
        metalness: 0.25
      });
      const barMesh = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.15, barLen), barMat);
      holder.add(barMesh);

      // Glowing neon inlay strip along top of each marimba bar
      const stripMat = new THREE.MeshStandardMaterial({
        color: accentHex,
        emissive: accentHex,
        emissiveIntensity: 1.85,
        roughness: 0.15
      });
      const strip = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.03, barLen * 0.86), stripMat);
      strip.position.y = 0.085;
      holder.add(strip);

      // Brass resonator pipe underneath
      const pipe = new THREE.Mesh(
        new THREE.CylinderGeometry(0.1, 0.1, 0.85 + (1 - Math.abs(t)) * 0.75, 14),
        brassMat
      );
      pipe.position.y = -0.62;
      holder.add(pipe);

      amphitheater.add(holder);
      bars.push({ holder, barMat, stripMat, accentHex, strike: 0, baseY: 0.15 });
    }

    // Central Glowing 3D Planimeter Gyroscope & Mallet Arm
    const planimeterRig = new THREE.Group();
    planimeterRig.position.set(0, 0.85, 0);
    scene.add(planimeterRig);

    const poleHub = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.38, 0.75, 24), brassMat);
    planimeterRig.add(poleHub);

    // Glowing halo sprite at center pole
    const haloTex = new THREE.CanvasTexture(createGlowTexture('rgba(0,245,212,0.9)', 'rgba(168,85,247,0.35)'));
    const haloSprite = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: haloTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })
    );
    haloSprite.scale.set(2.4, 2.4, 1);
    haloSprite.position.y = 0.2;
    planimeterRig.add(haloSprite);

    const armPivot = new THREE.Group();
    planimeterRig.add(armPivot);

    const armBar = new THREE.Mesh(new THREE.BoxGeometry(2.9, 0.08, 0.1), brassMat);
    armBar.position.x = 1.45;
    armPivot.add(armBar);

    const wheelGroup = new THREE.Group();
    wheelGroup.position.set(2.9, 0.08, 0);
    armPivot.add(wheelGroup);

    const cyanRingMat = new THREE.MeshStandardMaterial({
      color: 0x00f5d4,
      emissive: 0x00f5d4,
      emissiveIntensity: 1.9,
      roughness: 0.15,
      metalness: 0.6
    });
    const wheelRim = new THREE.Mesh(new THREE.TorusGeometry(0.44, 0.065, 16, 42), cyanRingMat);
    wheelRim.rotation.y = Math.PI / 2;
    wheelGroup.add(wheelRim);

    const malletOrb = new THREE.Mesh(
      new THREE.SphereGeometry(0.22, 24, 24),
      new THREE.MeshStandardMaterial({
        color: 0xffd166,
        emissive: 0xff8c42,
        emissiveIntensity: 1.6,
        roughness: 0.18
      })
    );
    malletOrb.position.y = 0.36;
    wheelGroup.add(malletOrb);

    // Floating Gyroscope Orbit Rings
    const gyroOuter = new THREE.Mesh(
      new THREE.TorusGeometry(1.7, 0.032, 12, 64),
      new THREE.MeshStandardMaterial({ color: 0xa855f7, emissive: 0xa855f7, emissiveIntensity: 1.6 })
    );
    gyroOuter.rotation.x = Math.PI / 3;
    planimeterRig.add(gyroOuter);

    // Floating orbital mallet strikers hovering over the amphitheater ring
    const orbitalMallets = [];
    for (let m = 0; m < 3; m++) {
      const mMat = new THREE.MeshStandardMaterial({
        color: glowPalette[(m * 2) % glowPalette.length],
        emissive: glowPalette[(m * 2) % glowPalette.length],
        emissiveIntensity: 1.7
      });
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.16, 18, 18), mMat);
      amphitheater.add(head);
      orbitalMallets.push({ mesh: head, offset: (m * Math.PI * 2) / 3 });
    }

    // Radiant Multi-Color Particle Field
    const pCount = 280;
    const pPos = new Float32Array(pCount * 3);
    const pCol = new Float32Array(pCount * 3);
    const cTmp = new THREE.Color();
    for (let i = 0; i < pCount; i++) {
      pPos[i * 3] = (Math.random() - 0.5) * 18;
      pPos[i * 3 + 1] = Math.random() * 7 - 1.2;
      pPos[i * 3 + 2] = (Math.random() - 0.5) * 16;
      cTmp.setHex(glowPalette[i % glowPalette.length]);
      pCol[i * 3] = cTmp.r;
      pCol[i * 3 + 1] = cTmp.g;
      pCol[i * 3 + 2] = cTmp.b;
    }
    const partGeo = new THREE.BufferGeometry();
    partGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
    partGeo.setAttribute('color', new THREE.BufferAttribute(pCol, 3));
    const dust = new THREE.Points(
      partGeo,
      new THREE.PointsMaterial({ size: 0.095, vertexColors: true, transparent: true, opacity: 0.85 })
    );
    scene.add(dust);

    // Camera parallax & mode control
    const camOffset = { x: 0, y: 0, zoom: 11.2, elev: 5.4 };
    let mode = 'loading';

    const pxTo = hasGSAP ? window.gsap.quickTo(camOffset, 'x', { duration: 0.65, ease: 'power3.out' }) : () => {};
    const pyTo = hasGSAP ? window.gsap.quickTo(camOffset, 'y', { duration: 0.65, ease: 'power3.out' }) : () => {};

    window.addEventListener('pointermove', (e) => {
      if (mode !== 'landing' || reduceMotion) return;
      const nx = (e.clientX / window.innerWidth - 0.5) * 2;
      const ny = (e.clientY / window.innerHeight - 0.5) * 2;
      pxTo(nx * 1.5);
      pyTo(-ny * 0.8);
    });

    window.__setThreeMode = (nextMode) => {
      mode = nextMode;
      if (nextMode === 'landing' && hasGSAP) {
        window.gsap.to(camOffset, { zoom: 8.6, elev: 4.0, duration: 1.2, ease: 'power3.inOut' });
      }
    };

    window.__strikeThreeBar = (idx) => {
      const b = bars[idx % bars.length];
      if (b) b.strike = 1;
    };

    const timer = new THREE.Timer();
    timer.connect(document);

    function animate() {
      timer.update();
      if (mode === 'paused') return;
      const motionScale = reduceMotion ? 0.25 : 1;
      const delta = Math.min(timer.getDelta(), 0.05) * motionScale;
      const elapsed = timer.getElapsed() * motionScale;

      if (mode === 'loading') {
        armPivot.rotation.y += delta * 2.4;
        wheelRim.rotation.x += delta * 5.8;
        amphitheater.rotation.y = elapsed * 0.42;
        camera.position.set(
          Math.sin(elapsed * 0.65) * 7.9,
          3.9 + Math.sin(elapsed * 1.1) * 0.5,
          Math.cos(elapsed * 0.65) * 7.9
        );
        camera.lookAt(0, 0.35, 0);
      } else {
        armPivot.rotation.y += delta * 0.95;
        wheelRim.rotation.x += delta * 2.8;
        amphitheater.rotation.y = Math.sin(elapsed * 0.2) * 0.3;
        camera.position.set(
          camOffset.x + 1.0 + Math.sin(elapsed * 0.35) * 0.35,
          camOffset.elev + camOffset.y + Math.cos(elapsed * 0.45) * 0.12,
          camOffset.zoom
        );
        camera.lookAt(0, 0.35, 0);
      }

      gyroOuter.rotation.z += delta * 0.9;
      gyroOuter.rotation.y += delta * 0.5;

      orbitalMallets.forEach((om, idx) => {
        const ang = elapsed * 0.75 + om.offset;
        om.mesh.position.set(Math.sin(ang) * 4.7, 0.95 + Math.abs(Math.sin(elapsed * 2.4 + idx)) * 0.55, Math.cos(ang) * 3.8);
      });

      // Cascading neon marimba bar ripple
      bars.forEach((b, i) => {
        const wave = Math.max(0, Math.sin(elapsed * 2.8 - i * 0.45));
        if (b.strike > 0.01) {
          b.strike *= 0.88;
          b.holder.position.y = b.baseY - b.strike * 0.24;
          b.barMat.emissiveIntensity = 0.5 + b.strike * 1.8;
          b.stripMat.emissiveIntensity = 2.0 + b.strike * 2.5;
        } else {
          b.holder.position.y = b.baseY + Math.sin(elapsed * 1.8 + i * 0.35) * 0.04;
          b.barMat.emissiveIntensity = 0.25 + wave * 0.45;
          b.stripMat.emissiveIntensity = 1.2 + wave * 1.2;
        }
      });

      tideRings.forEach((r, i) => {
        const pulse = 1 + Math.sin(elapsed * 1.7 - i * 0.85) * 0.05;
        r.scale.set(pulse, pulse, 1);
        r.material.emissiveIntensity = 1.2 + Math.sin(elapsed * 2.1 - i * 0.9) * 0.55;
      });

      const haloScale = 2.4 + Math.sin(elapsed * 2.2) * 0.25;
      haloSprite.scale.set(haloScale, haloScale, 1);

      dust.rotation.y += delta * 0.05;
      if (composer) composer.render();
      else renderer.render(scene, camera);
    }

    renderer.setAnimationLoop(animate);

    const onContextLost = (e) => {
      e.preventDefault();
      renderer.setAnimationLoop(null);
    };
    canvas.addEventListener('webglcontextlost', onContextLost, false);

    window.addEventListener('resize', () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.setSize(window.innerWidth, window.innerHeight);
      if (composer) {
        composer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        composer.setSize(window.innerWidth, window.innerHeight);
      }
    });
  } catch (err) {
    console.warn('3D WebGL fallback active:', err);
    const ctx3 = canvas.getContext('2d');
    if (!ctx3) return;
    let t = 0;
    let mode = 'loading';
    window.__setThreeMode = (m) => { mode = m; };
    window.__strikeThreeBar = () => {};

    const colors = ['#00f5d4', '#ffd166', '#ff3b6b', '#a855f7', '#38bdf8'];
    function drawFallback() {
      if (mode !== 'paused') {
        t += 0.03;
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
        ctx3.clearRect(0, 0, canvas.width, canvas.height);
        const cx = canvas.width / 2;
        const cy = canvas.height * 0.42;
        for (let i = 0; i < 16; i++) {
          const ang = (i / 16) * Math.PI * 2 + t * 0.6;
          const rx = Math.cos(ang) * 200;
          const ry = Math.sin(ang) * 76;
          ctx3.save();
          ctx3.shadowColor = colors[i % colors.length];
          ctx3.shadowBlur = 18;
          ctx3.fillStyle = colors[i % colors.length];
          ctx3.beginPath();
          ctx3.roundRect(cx + rx - 16, cy + ry - 8, 32, 16, 5);
          ctx3.fill();
          ctx3.restore();
        }
      }
      requestAnimationFrame(drawFallback);
    }
    drawFallback();
  }
}

initGlowingThreeScene();
