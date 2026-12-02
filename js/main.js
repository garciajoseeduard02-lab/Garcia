/**
 * JOSE E. GARCIA — Portfolio Engine & Interactive Media Systems
 * Interactive Canvas, Particle Field, Digital Media Lab, Web Audio Synth
 */

document.addEventListener('DOMContentLoaded', () => {
  initRedWaveBackground();
  initHeroCanvas();
  initLabCanvas();
  initNavScroll();
  initFilters();
  initLightbox();
  initEmailCopy();
  initLiveClock();
  initAudioSynth();
  init3DViewer();
  initArtworkWidget();
  initVinylPlayer();
  initDragonFire();
});

/* ==========================================================================
   01. HERO CANVAS: NEO-BLUE CONSTELLATION & PARTICLE MESH
   ========================================================================== */
function initHeroCanvas() {
  const canvas = document.getElementById('hero-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let width, height;
  let particles = [];
  const maxDistance = 140;
  const particleCount = window.innerWidth < 768 ? 45 : 90;

  const mouse = { x: null, y: null, radius: 160 };

  function resize() {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
    createParticles();
  }

  function createParticles() {
    particles = [];
    for (let i = 0; i < particleCount; i++) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.75,
        vy: (Math.random() - 0.5) * 0.75,
        radius: Math.random() * 1.8 + 0.8,
        alpha: Math.random() * 0.6 + 0.2
      });
    }
  }

  window.addEventListener('resize', resize);
  window.addEventListener('mousemove', (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
  });
  window.addEventListener('mouseleave', () => {
    mouse.x = null;
    mouse.y = null;
  });

  resize();

  function animate() {
    ctx.clearRect(0, 0, width, height);

    // Update and draw particles
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];

      p.x += p.vx;
      p.y += p.vy;

      if (p.x < 0 || p.x > width) p.vx *= -1;
      if (p.y < 0 || p.y > height) p.vy *= -1;

      // Mouse repulsion/interaction
      if (mouse.x !== null) {
        const dx = mouse.x - p.x;
        const dy = mouse.y - p.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < mouse.radius) {
          const force = (mouse.radius - dist) / mouse.radius;
          p.x -= (dx / dist) * force * 2.5;
          p.y -= (dy / dist) * force * 2.5;
        }
      }

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(0, 240, 255, ${p.alpha})`;
      ctx.shadowBlur = 8;
      ctx.shadowColor = '#00f0ff';
      ctx.fill();
      ctx.shadowBlur = 0;

      // Connect near neighbors
      for (let j = i + 1; j < particles.length; j++) {
        const p2 = particles[j];
        const dx = p.x - p2.x;
        const dy = p.y - p2.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < maxDistance) {
          const edgeAlpha = (1 - dist / maxDistance) * 0.22;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p2.x, p2.y);
          ctx.strokeStyle = `rgba(0, 240, 255, ${edgeAlpha})`;
          ctx.lineWidth = 0.85;
          ctx.stroke();
        }
      }
    }

    requestAnimationFrame(animate);
  }

  animate();
}

/* ==========================================================================
   02. DIGITAL MEDIA LAB // INTERACTIVE GENERATIVE SANDBOX
   ========================================================================== */
function initLabCanvas() {
  const canvas = document.getElementById('lab-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const parent = canvas.parentElement;

  let width, height;
  let mode = 'NEO_FLOW'; // Modes: 'NEO_FLOW', 'CYBER_MATRIX', 'AUDIO_PULSE'
  let speed = 1.0;
  let density = 60;
  let luminescence = 1.0;
  let time = 0;
  let ripple = null;

  let labParticles = [];

  function resize() {
    width = canvas.width = parent.clientWidth;
    height = canvas.height = parent.clientHeight;
    initModeParticles();
  }

  function initModeParticles() {
    labParticles = [];
    const count = Math.floor(density * (width / 500));
    for (let i = 0; i < count; i++) {
      labParticles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 2,
        vy: (Math.random() - 0.5) * 2,
        angle: Math.random() * Math.PI * 2,
        speed: Math.random() * 2 + 1,
        size: Math.random() * 2.5 + 1,
        hue: Math.random() * 40 + 175, // 175-215 (Cyan to Neo Blue)
        history: []
      });
    }
  }

  window.addEventListener('resize', resize);
  resize();

  // Mode Preset Controls
  const presetBtns = document.querySelectorAll('.preset-btn');
  presetBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      presetBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      mode = btn.getAttribute('data-mode');
      document.getElementById('lab-mode-display').textContent = `MODE: ${mode}`;
      initModeParticles();
      playTone(440, 0.08);
    });
  });

  // Slider Controls
  const speedSlider = document.getElementById('speed-slider');
  const densitySlider = document.getElementById('density-slider');
  const glowSlider = document.getElementById('glow-slider');

  if (speedSlider) {
    speedSlider.addEventListener('input', (e) => {
      speed = parseFloat(e.target.value);
    });
  }
  if (densitySlider) {
    densitySlider.addEventListener('input', (e) => {
      density = parseInt(e.target.value);
      initModeParticles();
    });
  }
  if (glowSlider) {
    glowSlider.addEventListener('input', (e) => {
      luminescence = parseFloat(e.target.value);
    });
  }

  // Interactive Click Ripple Effect
  canvas.addEventListener('click', (e) => {
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.x;
    const y = e.clientY - rect.y;
    ripple = { x, y, radius: 0, maxRadius: 180, alpha: 1 };
    playTone(660, 0.12);
  });

  function render() {
    time += 0.015 * speed;

    // Dark semi-transparent clear for motion trails
    ctx.fillStyle = mode === 'NEO_FLOW' ? 'rgba(1, 2, 4, 0.22)' : 'rgba(1, 2, 4, 0.4)';
    ctx.fillRect(0, 0, width, height);

    if (ripple) {
      ripple.radius += 5 * speed;
      ripple.alpha = 1 - ripple.radius / ripple.maxRadius;
      ctx.beginPath();
      ctx.arc(ripple.x, ripple.y, ripple.radius, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(0, 240, 255, ${ripple.alpha * luminescence})`;
      ctx.lineWidth = 2;
      ctx.shadowBlur = 15;
      ctx.shadowColor = '#00f0ff';
      ctx.stroke();
      ctx.shadowBlur = 0;

      if (ripple.radius >= ripple.maxRadius) {
        ripple = null;
      }
    }

    if (mode === 'NEO_FLOW') {
      // Flowfield simulation
      for (let p of labParticles) {
        const noiseAngle = Math.sin(p.x * 0.005 + time) + Math.cos(p.y * 0.005 + time) * Math.PI;
        p.vx = Math.cos(noiseAngle) * p.speed * speed;
        p.vy = Math.sin(noiseAngle) * p.speed * speed;

        p.x += p.vx;
        p.y += p.vy;

        if (p.x < 0) p.x = width;
        if (p.x > width) p.x = 0;
        if (p.y < 0) p.y = height;
        if (p.y > height) p.y = 0;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * (luminescence * 0.8), 0, Math.PI * 2);
        ctx.fillStyle = `hsla(${p.hue}, 100%, 65%, ${0.8 * luminescence})`;
        ctx.shadowBlur = 10 * luminescence;
        ctx.shadowColor = '#00f0ff';
        ctx.fill();
        ctx.shadowBlur = 0;
      }
    } else if (mode === 'CYBER_MATRIX') {
      // Geometric Cybernetic Grid
      const step = 40;
      ctx.strokeStyle = `rgba(0, 240, 255, ${0.12 * luminescence})`;
      ctx.lineWidth = 1;

      for (let x = 0; x < width; x += step) {
        for (let y = 0; y < height; y += step) {
          const wave = Math.sin((x + y) * 0.02 + time * 3) * 6;
          const nodeX = x + wave;
          const nodeY = y + wave;

          ctx.beginPath();
          ctx.arc(nodeX, nodeY, 1.5, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(0, 240, 255, ${0.5 * luminescence})`;
          ctx.fill();

          if (x + step < width) {
            ctx.beginPath();
            ctx.moveTo(nodeX, nodeY);
            ctx.lineTo(nodeX + step, nodeY);
            ctx.stroke();
          }
          if (y + step < height) {
            ctx.beginPath();
            ctx.moveTo(nodeX, nodeY);
            ctx.lineTo(nodeX, nodeY + step);
            ctx.stroke();
          }
        }
      }
    } else if (mode === 'AUDIO_PULSE') {
      // Circular Audio Spectrum Simulation
      const centerX = width / 2;
      const centerY = height / 2;
      const bars = 64;
      const radius = Math.min(width, height) * 0.22;

      for (let i = 0; i < bars; i++) {
        const angle = (i / bars) * Math.PI * 2;
        const freqAmp = Math.abs(Math.sin(i * 0.4 + time * 4)) * 60 * luminescence;
        const x1 = centerX + Math.cos(angle) * radius;
        const y1 = centerY + Math.sin(angle) * radius;
        const x2 = centerX + Math.cos(angle) * (radius + freqAmp);
        const y2 = centerY + Math.sin(angle) * (radius + freqAmp);

        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.strokeStyle = `hsla(${180 + i * 2}, 100%, 65%, ${0.75 * luminescence})`;
        ctx.lineWidth = 3;
        ctx.shadowBlur = 8;
        ctx.shadowColor = '#00f0ff';
        ctx.stroke();
        ctx.shadowBlur = 0;
      }

      ctx.beginPath();
      ctx.arc(centerX, centerY, radius * 0.85, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(0, 240, 255, ${0.4 * luminescence})`;
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }

    requestAnimationFrame(render);
  }

  render();
}

/* ==========================================================================
   03. NAVIGATION & SCROLL TRACKER
   ========================================================================== */
function initNavScroll() {
  const nav = document.querySelector('.site-nav');
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-links a');
  const menuToggle = document.querySelector('.mobile-menu-toggle');
  const navLinksContainer = document.querySelector('.nav-links');

  if (menuToggle && navLinksContainer) {
    menuToggle.addEventListener('click', () => {
      navLinksContainer.classList.toggle('mobile-open');
    });
    navLinks.forEach(link => {
      link.addEventListener('click', () => {
        navLinksContainer.classList.remove('mobile-open');
      });
    });
  }

  window.addEventListener('scroll', () => {
    if (window.scrollY > 40) {
      nav.classList.add('scrolled');
    } else {
      nav.classList.remove('scrolled');
    }

    let currentSection = '';
    const scrollPos = window.scrollY + 200;

    sections.forEach(section => {
      const top = section.offsetTop;
      const height = section.offsetHeight;
      if (scrollPos >= top && scrollPos < top + height) {
        currentSection = section.getAttribute('id');
      }
    });

    navLinks.forEach(link => {
      link.classList.remove('active');
      if (link.getAttribute('href') === `#${currentSection}`) {
        link.classList.add('active');
      }
    });
  });
}

/* ==========================================================================
   04. PROJECT FILTER SYSTEM
   ========================================================================== */
function initFilters() {
  const filterBtns = document.querySelectorAll('.filter-btn');
  const projectCards = document.querySelectorAll('.project-card');

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const filter = btn.getAttribute('data-filter');
      playTone(520, 0.06);

      projectCards.forEach(card => {
        const category = card.getAttribute('data-category') || '';
        const cats = category.split(' ');
        if (filter === 'all' || cats.includes(filter)) {
          card.style.display = 'flex';
          setTimeout(() => {
            card.style.opacity = '1';
            card.style.transform = 'translateY(0)';
          }, 20);
        } else {
          card.style.opacity = '0';
          card.style.transform = 'translateY(15px)';
          setTimeout(() => {
            card.style.display = 'none';
          }, 250);
        }
      });
    });
  });
}

/* ==========================================================================
   05. POP-UP WINDOW MODAL (3D PROJECT.GLB & 2D IMAGE PROJECT)
   ========================================================================== */
function initLightbox() {
  const modal = document.getElementById('lightbox-modal');
  const modalImg = document.getElementById('lightbox-img');
  const modalTitle = document.getElementById('lightbox-title');
  const modalDetails = document.getElementById('lightbox-details');
  const closeBtn = document.getElementById('lightbox-close-btn') || document.querySelector('.lightbox-close');

  const panel3D = document.getElementById('popup-3d-panel');
  const panel2D = document.getElementById('popup-2d-panel');
  const tab3D = document.getElementById('popup-tab-3d');
  const tab2D = document.getElementById('popup-tab-2d');
  const popupModelViewer = document.getElementById('popup-model-viewer');
  const popupRotateToggle = document.getElementById('popup-rotate-toggle');
  const popupOrbitBtns = document.querySelectorAll('.popup-orbit-btn');
  const popupImgWrap = document.getElementById('popup-img-wrap');
  const popupZoomBtn = document.getElementById('popup-img-zoom-btn');

  if (!modal) return;

  let activeMode = '3d';

  function setPopupMode(mode, customSrc, customTitle, customMeta) {
    activeMode = mode === '2d' ? '2d' : '3d';

    if (panel3D && panel2D) {
      panel3D.classList.toggle('active', activeMode === '3d');
      panel2D.classList.toggle('active', activeMode === '2d');
    }
    if (tab3D && tab2D) {
      tab3D.classList.toggle('active', activeMode === '3d');
      tab2D.classList.toggle('active', activeMode === '2d');
    }

    if (activeMode === '3d') {
      if (modalTitle) modalTitle.textContent = customTitle || '// POP-UP: Project.glb (PAINTERLY 3D)';
      if (modalDetails) {
        modalDetails.innerHTML = customMeta || '<span>FORMAT: GLB 2.0 // PAINTERLY OIL-ON-CANVAS TEXTURES</span><span>DRAG TO ROTATE // SCROLL TO ZOOM // ESC TO CLOSE</span>';
      }
    } else {
      if (modalImg) modalImg.src = customSrc || 'Image/image project.png';
      if (popupImgWrap) popupImgWrap.classList.remove('zoomed');
      if (popupZoomBtn) popupZoomBtn.textContent = 'ZOOM: [FIT]';
      if (modalTitle) modalTitle.textContent = customTitle || '// POP-UP: image project.png (2D ARTWORK)';
      if (modalDetails) {
        modalDetails.innerHTML = customMeta || '<span>FORMAT: PNG ARCHIVE // 1322 x 1132 PX</span><span>CLICK ZOOM TO INSPECT DETAIL // ESC TO CLOSE</span>';
      }
    }
  }

  function openMediaPopup(mode, customSrc, customTitle, customMeta) {
    setPopupMode(mode, customSrc, customTitle, customMeta);
    modal.classList.add('open');
    document.body.classList.add('has-fullscreen-modal');
    if (typeof playTone === 'function') playTone(mode === '3d' ? 760 : 620, 0.08);
  }

  function closePopup() {
    modal.classList.remove('open');
    document.body.classList.remove('has-fullscreen-modal');
  }

  window.openMediaPopup = openMediaPopup;

  if (tab3D) {
    tab3D.addEventListener('click', () => {
      setPopupMode('3d');
      if (typeof playTone === 'function') playTone(720, 0.05);
    });
  }

  if (tab2D) {
    tab2D.addEventListener('click', () => {
      setPopupMode('2d');
      if (typeof playTone === 'function') playTone(580, 0.05);
    });
  }

  // Direct Asset Launcher Cards (Double-Click to Pop-Up)
  document.querySelectorAll('[data-popup-trigger]').forEach(btn => {
    btn.addEventListener('dblclick', (e) => {
      e.preventDefault();
      e.stopPropagation();
      const targetMode = btn.getAttribute('data-popup-trigger') || '3d';
      openMediaPopup(targetMode);
    });
  });

  // Widget Pop-Up Button (opens whichever stage view is currently active)
  const widgetPopupBtn = document.getElementById('widget-popup-btn');
  if (widgetPopupBtn) {
    widgetPopupBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const vp2D = document.getElementById('viewport-2d');
      const is2D = vp2D && vp2D.classList.contains('active');
      openMediaPopup(is2D ? '2d' : '3d');
    });
  }

  // Double-Clicking the Side Preview (image project.png) opens Pop-Up Window
  const sideImagePreview = document.getElementById('side-image-preview');
  if (sideImagePreview) {
    sideImagePreview.addEventListener('dblclick', (e) => {
      e.preventDefault();
      e.stopPropagation();
      openMediaPopup('2d');
    });
  }

  // Double-Clicking the 2D Image Viewport (image project.png) opens Pop-Up Window
  const viewport2D = document.getElementById('viewport-2d');
  if (viewport2D) {
    viewport2D.addEventListener('dblclick', (e) => {
      if (e.target.closest('.artwork-view-switcher') || e.target.closest('.fullscreen-exit-btn')) return;
      e.preventDefault();
      openMediaPopup('2d');
    });
  }

  // Double-Clicking the 3D Model (Project.glb) opens Pop-Up Window
  const stageModelViewer = document.getElementById('artwork-model-viewer');
  const viewport3D = document.getElementById('viewport-3d');
  if (stageModelViewer) {
    stageModelViewer.addEventListener('dblclick', (e) => {
      e.preventDefault();
      e.stopPropagation();
      openMediaPopup('3d');
    });
  }
  if (viewport3D) {
    viewport3D.addEventListener('dblclick', (e) => {
      if (e.target.closest('.model-ctrl-pills') || e.target.closest('.artwork-view-switcher') || e.target.closest('.fullscreen-exit-btn')) return;
      e.preventDefault();
      openMediaPopup('3d');
    });
  }

  // Pop-Up 3D Model Orbit & Rotate Controls
  popupOrbitBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      popupOrbitBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      if (popupModelViewer) {
        const orbit = btn.getAttribute('data-orbit');
        const target = btn.getAttribute('data-target');
        if (orbit) popupModelViewer.cameraOrbit = orbit;
        if (target) popupModelViewer.cameraTarget = target;
      }
      if (typeof playTone === 'function') playTone(640, 0.05);
    });
  });

  if (popupRotateToggle && popupModelViewer) {
    popupRotateToggle.addEventListener('click', () => {
      popupModelViewer.autoRotate = !popupModelViewer.autoRotate;
      popupRotateToggle.textContent = popupModelViewer.autoRotate ? 'ROTATE: [ON]' : 'ROTATE: [OFF]';
      popupRotateToggle.classList.toggle('active', popupModelViewer.autoRotate);
      if (typeof playTone === 'function') playTone(780, 0.06);
    });
  }

  // Pop-Up 2D Image Zoom Toggle
  if (popupZoomBtn && popupImgWrap) {
    popupZoomBtn.addEventListener('click', () => {
      const zoomed = popupImgWrap.classList.toggle('zoomed');
      popupZoomBtn.textContent = zoomed ? 'ZOOM: [135%]' : 'ZOOM: [FIT]';
      if (typeof playTone === 'function') playTone(600, 0.05);
    });
  }

  // Legacy [data-lightbox] trigger support
  const triggerLinks = document.querySelectorAll('[data-lightbox]');
  triggerLinks.forEach(item => {
    item.addEventListener('click', (e) => {
      e.preventDefault();
      const src = item.getAttribute('data-src') || item.getAttribute('href');
      const title = item.getAttribute('data-title') || 'Digital Media Asset';
      const meta = item.getAttribute('data-meta') || 'Format: Digital Asset // Resolution: High-DPI';
      openMediaPopup('2d', src, `// PREVIEW: ${title}`, `<span>${meta}</span>`);
    });
  });

  if (closeBtn) {
    closeBtn.addEventListener('click', closePopup);
  }

  modal.addEventListener('click', (e) => {
    if (e.target === modal) {
      closePopup();
    }
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.classList.contains('open')) {
      closePopup();
    }
  });
}

/* ==========================================================================
   06. COPY EMAIL & TOAST NOTIFICATION
   ========================================================================== */
function initEmailCopy() {
  const copyBtn = document.getElementById('copy-email-btn');
  const toast = document.getElementById('toast-msg');
  const emailText = 'garcia.jose.eduardo02@gmail.com';

  if (!copyBtn || !toast) return;

  copyBtn.addEventListener('click', () => {
    navigator.clipboard.writeText(emailText).then(() => {
      showToast(`Copied to clipboard: ${emailText}`);
      playTone(740, 0.1);
    }).catch(() => {
      showToast(`Contact: ${emailText}`);
    });
  });

  function showToast(message) {
    toast.textContent = message;
    toast.classList.add('show');
    setTimeout(() => {
      toast.classList.remove('show');
    }, 3200);
  }
}

/* ==========================================================================
   07. LIVE CLOCK (UTC & LOCAL TIME)
   ========================================================================== */
function initLiveClock() {
  const clockEl = document.getElementById('live-clock');
  if (!clockEl) return;

  function update() {
    const now = new Date();
    const utcHours = String(now.getUTCHours()).padStart(2, '0');
    const utcMins = String(now.getUTCMinutes()).padStart(2, '0');
    const utcSs = String(now.getUTCSeconds()).padStart(2, '0');
    clockEl.textContent = `UTC ${utcHours}:${utcMins}:${utcSs} // SYS: ONLINE`;
  }

  update();
  setInterval(update, 1000);
}

/* ==========================================================================
   08. WEB AUDIO SYNTHESIZER (SUBTLE CYBERNETIC SOUNDS)
   ========================================================================== */
let audioCtx = null;
let soundEnabled = true;

function initAudioSynth() {
  const soundToggle = document.getElementById('sound-toggle');
  if (!soundToggle) return;

  soundToggle.addEventListener('click', () => {
    soundEnabled = !soundEnabled;
    soundToggle.textContent = soundEnabled ? 'AUDIO: [ON]' : 'AUDIO: [OFF]';
    soundToggle.style.color = soundEnabled ? 'var(--neo-blue)' : 'var(--text-muted)';
    if (soundEnabled) playTone(880, 0.08);
  });
}

function playTone(freq, duration) {
  if (!soundEnabled) return;
  try {
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume();
    }
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, audioCtx.currentTime);

    gain.gain.setValueAtTime(0.04, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + duration);

    osc.connect(gain);
    gain.connect(audioCtx.destination);

    osc.start();
    osc.stop(audioCtx.currentTime + duration);
  } catch (err) {
    // AudioContext blocked or unsupported
  }
}

/* ==========================================================================
   09. 3D MODEL VIEWER CONTROLS & CAMERA PRESETS
   ========================================================================== */
function init3DViewer() {
  const viewer = document.getElementById('artwork-model-viewer') || document.getElementById('portfolio-model-viewer');
  if (!viewer) return;

  const modelBtns = document.querySelectorAll('.model-btn[data-orbit]');
  const rotateBtn = document.getElementById('toggle-rotate-btn');

  modelBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      modelBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const orbit = btn.getAttribute('data-orbit');
      const target = btn.getAttribute('data-target');

      if (orbit) viewer.cameraOrbit = orbit;
      if (target) viewer.cameraTarget = target;

      if (typeof playTone === 'function') playTone(640, 0.05);
    });
  });

  if (rotateBtn) {
    rotateBtn.addEventListener('click', () => {
      viewer.autoRotate = !viewer.autoRotate;
      rotateBtn.textContent = viewer.autoRotate ? 'ROTATE: [ON]' : 'ROTATE: [OFF]';
      rotateBtn.classList.toggle('active', viewer.autoRotate);
      if (typeof playTone === 'function') playTone(780, 0.06);
    });
  }
}

/* ==========================================================================
   10. SIDE-DOCKED 3D WIDGET WITH FULLSCREEN & 3D/2D SWITCHER
   ========================================================================== */
function initArtworkWidget() {
  const container = document.getElementById('artwork-stage-container');
  const mainStage = container ? container.querySelector('.artwork-main-stage') : null;
  const widget = document.getElementById('artwork-moving-widget');
  const telemetry = document.getElementById('widget-telemetry-text');
  const fullscreenBtn = document.getElementById('widget-fullscreen-btn');
  const cardFullscreenTrigger = document.getElementById('card-fullscreen-trigger');
  const fullscreenExitBtn = document.getElementById('fullscreen-exit-btn');
  const orbitToggle = document.getElementById('widget-orbit-toggle');
  const viewToggle = document.getElementById('widget-view-toggle');
  const stageTag = document.getElementById('widget-stage-tag');
  const reticle = document.getElementById('artwork-reticle');
  const reticleCoord = document.getElementById('reticle-coord');

  const viewport3D = document.getElementById('viewport-3d');
  const viewport2D = document.getElementById('viewport-2d');
  const tabBtns = document.querySelectorAll('.view-tab-btn');
  const modelViewer = document.getElementById('artwork-model-viewer');
  const rotateBtn = document.getElementById('toggle-rotate-btn');

  if (!container || !widget) return;

  let currentView = '3d';

  // View Switcher Function
  function setView(view) {
    currentView = view;
    if (view === '3d') {
      if (viewport3D) viewport3D.classList.add('active');
      if (viewport2D) viewport2D.classList.remove('active');
      tabBtns.forEach(btn => btn.classList.toggle('active', btn.getAttribute('data-target-view') === '3d'));
      if (stageTag) stageTag.textContent = '✦ 3D OBJECT WIDGET';
      if (telemetry) telemetry.textContent = 'DOCK: SIDE RAIL // LIVE 3D';
      if (reticleCoord) reticleCoord.textContent = 'TARGET: [3D OBJECT]';
    } else {
      if (viewport3D) viewport3D.classList.remove('active');
      if (viewport2D) viewport2D.classList.add('active');
      tabBtns.forEach(btn => btn.classList.toggle('active', btn.getAttribute('data-target-view') === '2d'));
      if (stageTag) stageTag.textContent = '✦ 2D ARTWORK WIDGET';
      if (telemetry) telemetry.textContent = 'DOCK: SIDE RAIL // 2D ART';
      if (reticleCoord) reticleCoord.textContent = 'TARGET: [2D IMAGE]';
    }
    if (typeof playTone === 'function') playTone(view === '3d' ? 840 : 620, 0.05);
  }

  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      setView(btn.getAttribute('data-target-view'));
    });
  });

  if (viewToggle) {
    viewToggle.addEventListener('click', (e) => {
      e.stopPropagation();
      setView(currentView === '3d' ? '2d' : '3d');
    });
  }

  // Fullscreen Management
  function openFullscreen() {
    if (currentView !== '3d') setView('3d');

    if (container.requestFullscreen) {
      container.requestFullscreen().catch(() => {
        container.classList.add('fullscreen-active');
        document.body.classList.add('has-fullscreen-modal');
      });
    } else if (container.webkitRequestFullscreen) {
      container.webkitRequestFullscreen();
    }
    container.classList.add('fullscreen-active');
    document.body.classList.add('has-fullscreen-modal');
    if (typeof playTone === 'function') playTone(980, 0.08);
  }

  function closeFullscreen() {
    if (document.fullscreenElement || document.webkitFullscreenElement) {
      if (document.exitFullscreen) {
        document.exitFullscreen().catch(() => {});
      } else if (document.webkitExitFullscreen) {
        document.webkitExitFullscreen();
      }
    }
    container.classList.remove('fullscreen-active');
    document.body.classList.remove('has-fullscreen-modal');
    if (typeof playTone === 'function') playTone(440, 0.06);
  }

  if (fullscreenBtn) {
    fullscreenBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (container.classList.contains('fullscreen-active') || document.fullscreenElement) {
        closeFullscreen();
      } else {
        openFullscreen();
      }
    });
  }

  if (cardFullscreenTrigger) {
    cardFullscreenTrigger.addEventListener('click', (e) => {
      e.preventDefault();
      openFullscreen();
    });
  }

  if (fullscreenExitBtn) {
    fullscreenExitBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      closeFullscreen();
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && (container.classList.contains('fullscreen-active') || document.fullscreenElement)) {
      closeFullscreen();
    }
  });

  document.addEventListener('fullscreenchange', () => {
    if (!document.fullscreenElement) {
      container.classList.remove('fullscreen-active');
      document.body.classList.remove('has-fullscreen-modal');
    }
  });

  // Side Widget Auto-Rotate Toggle (synced with 3D model-viewer)
  if (orbitToggle && modelViewer) {
    orbitToggle.addEventListener('click', (e) => {
      e.stopPropagation();
      modelViewer.autoRotate = !modelViewer.autoRotate;
      orbitToggle.textContent = modelViewer.autoRotate ? 'AUTO: ON' : 'AUTO: OFF';
      orbitToggle.style.background = modelViewer.autoRotate ? 'rgba(0, 240, 255, 0.12)' : 'rgba(255, 200, 0, 0.2)';
      if (rotateBtn) {
        rotateBtn.textContent = modelViewer.autoRotate ? 'ROTATE: [ON]' : 'ROTATE: [OFF]';
        rotateBtn.classList.toggle('active', modelViewer.autoRotate);
      }
      if (typeof playTone === 'function') playTone(modelViewer.autoRotate ? 700 : 400, 0.05);
    });
  }

  // Interactive Crosshair Reticle inside the main stage
  const reticleHost = mainStage || container;
  reticleHost.addEventListener('mousemove', (e) => {
    const rect = reticleHost.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;

    if (reticle) {
      reticle.style.transform = `translate(${mouseX}px, ${mouseY}px)`;
      if (reticleCoord) {
        reticleCoord.textContent = `TARGET: [${Math.round(mouseX)}, ${Math.round(mouseY)}]`;
      }
    }
  });
}

/* ==========================================================================
   11. VINYL RECORD MUSIC PLAYER & LIVE FREQUENCY VISUALIZER
   ========================================================================== */
function initVinylPlayer() {
  const deck = document.getElementById('vinyl-music-deck');
  const audio = document.getElementById('portfolio-audio');
  const record = document.getElementById('vinyl-record');
  const vinylLabel = document.getElementById('vinyl-label');
  const labelTitle = document.getElementById('vinyl-label-title');
  const statusText = document.getElementById('vinyl-status-text');
  const trackTitleEl = document.getElementById('vinyl-track-title');
  const trackSubtitleEl = document.getElementById('vinyl-track-subtitle');
  const playBtn = document.getElementById('vinyl-play-btn');
  const playIcon = document.getElementById('vinyl-play-icon');
  const playLabel = document.getElementById('vinyl-play-label');
  const prevBtn = document.getElementById('vinyl-prev-btn');
  const nextBtn = document.getElementById('vinyl-next-btn');
  const seekSlider = document.getElementById('vinyl-seek-slider');
  const volumeSlider = document.getElementById('vinyl-volume-slider');
  const currentTimeEl = document.getElementById('vinyl-time-current');
  const totalTimeEl = document.getElementById('vinyl-time-total');
  const trackPills = document.querySelectorAll('.vinyl-track-pill');
  const eqCanvas = document.getElementById('vinyl-eq-canvas');

  if (!deck || !audio) return;

  const tracks = [
    {
      title: '01 // Midnight Signals',
      shortTitle: 'MIDNIGHT SIGNALS',
      subtitle: 'Warm electric piano, sub-bass & ambient vinyl texture — Jose E. Garcia',
      src: 'audio/midnight-signals.m4a',
      theme: '',
      durationLabel: '00:24'
    },
    {
      title: '02 // Neo Horizon',
      shortTitle: 'NEO HORIZON',
      subtitle: 'Cybernetic synthwave pulse & harmonic arpeggios — Jose E. Garcia',
      src: 'audio/neo-horizon.m4a',
      theme: 'theme-horizon',
      durationLabel: '00:20'
    },
    {
      title: '03 // Painterly Drift',
      shortTitle: 'PAINTERLY DRIFT',
      subtitle: 'Gallery ambient pads & shimmering glass bells — Jose E. Garcia',
      src: 'audio/painterly-drift.m4a',
      theme: 'theme-painterly',
      durationLabel: '00:27'
    },
    {
      title: '04 // Neon Pocket Drums',
      shortTitle: 'NEON POCKET DRUMS',
      subtitle: 'Breakbeat pocket groove, funky Rhodes & electric bass — Jose E. Garcia',
      src: 'audio/neon-pocket-drums.m4a',
      theme: 'theme-drums',
      durationLabel: '00:20'
    },
    {
      title: '05 // Blue Note Jazz',
      shortTitle: 'BLUE NOTE JAZZ',
      subtitle: 'Swung 12-bar jazz quartet: upright bass, horn, vibes & brush kit — Jose E. Garcia',
      src: 'audio/blue-note-jazz.m4a',
      theme: 'theme-jazz',
      durationLabel: '00:26'
    },
    {
      title: '06 // Electric Guitar Session',
      shortTitle: 'ELECTRIC GUITAR',
      subtitle: 'Neo-soul blues overdrive: rhythm crunch, lead expression & full band — Jose E. Garcia',
      src: 'audio/electric-guitar-session.m4a',
      theme: 'theme-guitar',
      durationLabel: '00:19'
    }
  ];

  let currentTrackIndex = 0;
  let isPlaying = false;
  let isSeeking = false;
  let musicCtx = null;
  let analyser = null;
  let freqData = null;

  function formatTime(secs) {
    if (!Number.isFinite(secs) || secs < 0) return '00:00';
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }

  function setupAnalyser() {
    if (analyser) return;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      musicCtx = new Ctx();
      const source = musicCtx.createMediaElementSource(audio);
      analyser = musicCtx.createAnalyser();
      analyser.fftSize = 64;
      source.connect(analyser);
      analyser.connect(musicCtx.destination);
      freqData = new Uint8Array(analyser.frequencyBinCount);
    } catch (err) {
      analyser = null;
    }
  }

  function updateUIState(playing) {
    isPlaying = playing;
    deck.classList.toggle('is-playing', playing);
    if (playIcon) playIcon.innerHTML = playing ? '&#10074;&#10074;' : '&#9654;';
    if (playLabel) playLabel.textContent = playing ? 'PAUSE RECORD' : 'SPIN RECORD';
    if (statusText) {
      statusText.textContent = playing ? '33⅓ RPM // SPINNING' : 'STANDBY // CLICK RECORD TO PLAY';
    }
  }

  function loadTrack(index, autoplay = false) {
    currentTrackIndex = (index + tracks.length) % tracks.length;
    const t = tracks[currentTrackIndex];

    audio.src = t.src;
    audio.load();

    if (trackTitleEl) trackTitleEl.textContent = t.title;
    if (trackSubtitleEl) trackSubtitleEl.textContent = t.subtitle;
    if (labelTitle) labelTitle.textContent = t.shortTitle;
    if (totalTimeEl) totalTimeEl.textContent = t.durationLabel;
    if (currentTimeEl) currentTimeEl.textContent = '00:00';
    if (seekSlider) seekSlider.value = '0';

    if (vinylLabel) {
      vinylLabel.classList.remove('theme-horizon', 'theme-painterly', 'theme-drums', 'theme-jazz', 'theme-guitar');
      if (t.theme) vinylLabel.classList.add(t.theme);
    }

    trackPills.forEach((pill, i) => {
      pill.classList.toggle('active', i === currentTrackIndex);
    });

    if (autoplay) {
      playTrack();
    }
  }

  function playTrack() {
    setupAnalyser();
    if (musicCtx && musicCtx.state === 'suspended') {
      musicCtx.resume().catch(() => {});
    }
    audio.play().then(() => {
      updateUIState(true);
    }).catch(() => {
      updateUIState(false);
    });
  }

  function pauseTrack() {
    audio.pause();
    updateUIState(false);
  }

  function togglePlay() {
    if (isPlaying) {
      pauseTrack();
    } else {
      playTrack();
    }
  }

  if (playBtn) playBtn.addEventListener('click', togglePlay);
  if (record) {
    record.addEventListener('click', togglePlay);
    record.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        togglePlay();
      }
    });
  }

  if (prevBtn) {
    prevBtn.addEventListener('click', () => {
      loadTrack(currentTrackIndex - 1, true);
    });
  }

  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      loadTrack(currentTrackIndex + 1, true);
    });
  }

  trackPills.forEach(pill => {
    pill.addEventListener('click', () => {
      const idx = parseInt(pill.getAttribute('data-track-index') || '0', 10);
      loadTrack(idx, true);
    });
  });

  if (volumeSlider) {
    audio.volume = parseFloat(volumeSlider.value);
    volumeSlider.addEventListener('input', (e) => {
      audio.volume = parseFloat(e.target.value);
    });
  }

  audio.addEventListener('loadedmetadata', () => {
    if (totalTimeEl && Number.isFinite(audio.duration)) {
      totalTimeEl.textContent = formatTime(audio.duration);
    }
  });

  audio.addEventListener('timeupdate', () => {
    if (isSeeking || !Number.isFinite(audio.duration) || audio.duration === 0) return;
    const pct = (audio.currentTime / audio.duration) * 100;
    if (seekSlider) seekSlider.value = String(pct);
    if (currentTimeEl) currentTimeEl.textContent = formatTime(audio.currentTime);
  });

  if (seekSlider) {
    seekSlider.addEventListener('pointerdown', () => { isSeeking = true; });
    seekSlider.addEventListener('input', () => {
      if (!Number.isFinite(audio.duration)) return;
      const t = (parseFloat(seekSlider.value) / 100) * audio.duration;
      if (currentTimeEl) currentTimeEl.textContent = formatTime(t);
    });
    seekSlider.addEventListener('change', () => {
      if (Number.isFinite(audio.duration)) {
        audio.currentTime = (parseFloat(seekSlider.value) / 100) * audio.duration;
      }
      isSeeking = false;
    });
  }

  audio.addEventListener('pause', () => {
    if (isPlaying) updateUIState(false);
  });

  audio.addEventListener('play', () => {
    if (!isPlaying) updateUIState(true);
  });

  // Live Frequency Equalizer Renderer
  if (eqCanvas) {
    const eqCtx = eqCanvas.getContext('2d');
    let phase = 0;

    function resizeEq() {
      eqCanvas.width = eqCanvas.clientWidth || 400;
      eqCanvas.height = eqCanvas.clientHeight || 54;
    }
    window.addEventListener('resize', resizeEq);
    resizeEq();

    function drawEq() {
      const w = eqCanvas.width;
      const h = eqCanvas.height;
      eqCtx.clearRect(0, 0, w, h);

      const bars = 28;
      const gap = 4;
      const barW = Math.max(3, (w - gap * (bars + 1)) / bars);
      phase += isPlaying ? 0.12 : 0.02;

      if (analyser && freqData && isPlaying) {
        analyser.getByteFrequencyData(freqData);
      }

      for (let i = 0; i < bars; i++) {
        let norm = 0.08;
        if (isPlaying) {
          if (analyser && freqData) {
            const bin = Math.min(freqData.length - 1, Math.floor((i / bars) * freqData.length));
            norm = Math.max(0.12, freqData[bin] / 255);
          } else {
            norm = 0.25 + 0.65 * Math.abs(Math.sin(phase + i * 0.42) * Math.cos(phase * 0.6 - i * 0.2));
          }
        } else {
          norm = 0.08 + 0.04 * Math.sin(phase + i * 0.5);
        }

        const barH = Math.max(4, norm * (h - 10));
        const x = gap + i * (barW + gap);
        const y = h - barH - 4;

        eqCtx.fillStyle = isPlaying
          ? `hsla(${184 + i * 1.4}, 100%, 60%, 0.88)`
          : 'rgba(0, 240, 255, 0.24)';
        eqCtx.fillRect(x, y, barW, barH);
      }

      requestAnimationFrame(drawEq);
    }

    drawEq();
  }
}


/* ==========================================================================
   RED & BLACK MOVING WAVES WALLPAPER — Autonomous Flowing Canvas Background
   ========================================================================== */
function initRedWaveBackground() {
  const canvas = document.getElementById('red-wave-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  let W = window.innerWidth;
  let H = window.innerHeight;
  let time = 0;

  // Layered waves: alternating glowing red crests over deep pitch-black swells
  const waves = [
    { yRatio: 0.16, amp1: 34, amp2: 18, freq1: 0.0028, freq2: 0.0061, speed1: 0.55, speed2: 0.85, phase: 0.0, crestAlpha: 0.55, redTop: 'rgba(130, 6, 18, 0.55)', redMid: 'rgba(55, 0, 8, 0.72)' },
    { yRatio: 0.28, amp1: 42, amp2: 22, freq1: 0.0024, freq2: 0.0052, speed1: -0.48, speed2: 0.72, phase: 1.4, crestAlpha: 0.65, redTop: 'rgba(185, 12, 28, 0.62)', redMid: 'rgba(72, 0, 10, 0.80)' },
    { yRatio: 0.41, amp1: 48, amp2: 26, freq1: 0.0021, freq2: 0.0048, speed1: 0.62, speed2: -0.64, phase: 2.7, crestAlpha: 0.78, redTop: 'rgba(225, 18, 38, 0.68)', redMid: 'rgba(92, 0, 14, 0.84)' },
    { yRatio: 0.54, amp1: 52, amp2: 24, freq1: 0.0026, freq2: 0.0056, speed1: -0.58, speed2: 0.90, phase: 3.9, crestAlpha: 0.85, redTop: 'rgba(245, 22, 42, 0.72)', redMid: 'rgba(105, 2, 16, 0.86)' },
    { yRatio: 0.67, amp1: 46, amp2: 28, freq1: 0.0020, freq2: 0.0044, speed1: 0.72, speed2: -0.78, phase: 5.1, crestAlpha: 0.90, redTop: 'rgba(255, 28, 48, 0.75)', redMid: 'rgba(110, 0, 15, 0.90)' },
    { yRatio: 0.79, amp1: 40, amp2: 20, freq1: 0.0029, freq2: 0.0063, speed1: -0.68, speed2: 0.82, phase: 0.9, crestAlpha: 0.80, redTop: 'rgba(205, 14, 32, 0.70)', redMid: 'rgba(65, 0, 10, 0.92)' },
    { yRatio: 0.90, amp1: 32, amp2: 16, freq1: 0.0033, freq2: 0.0070, speed1: 0.80, speed2: -0.95, phase: 2.2, crestAlpha: 0.70, redTop: 'rgba(165, 8, 22, 0.68)', redMid: 'rgba(35, 0, 5, 0.95)' }
  ];

  // Subtle floating crimson embers in the dark backdrop
  const embers = Array.from({ length: 28 }, () => ({
    x: Math.random(),
    y: Math.random(),
    r: Math.random() * 1.6 + 0.6,
    vy: Math.random() * 0.00045 + 0.00018,
    vx: (Math.random() - 0.5) * 0.00025,
    alpha: Math.random() * 0.45 + 0.15,
    phase: Math.random() * Math.PI * 2
  }));

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth;
    H = window.innerHeight;
    canvas.width = Math.floor(W * dpr);
    canvas.height = Math.floor(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize();
  window.addEventListener('resize', resize);

  function evalWaveY(w, x, t) {
    const base = w.yRatio * H + Math.sin(t * 0.45 + w.phase) * 14;
    return (
      base +
      Math.sin(x * w.freq1 + t * w.speed1 + w.phase) * w.amp1 +
      Math.cos(x * w.freq2 - t * w.speed2 + w.phase * 1.6) * w.amp2 +
      Math.sin(x * (w.freq1 * 0.55) - t * (w.speed1 * 0.65) + w.phase * 0.7) * (w.amp2 * 0.65)
    );
  }

  function draw() {
    time += 0.014;

    // 1. Pitch-black base with subtle deep crimson top-to-bottom depth
    const baseGrad = ctx.createLinearGradient(0, 0, 0, H);
    baseGrad.addColorStop(0, '#020001');
    baseGrad.addColorStop(0.5, '#070002');
    baseGrad.addColorStop(1, '#010001');
    ctx.fillStyle = baseGrad;
    ctx.fillRect(0, 0, W, H);

    // 2. Ambient moving crimson glow pockets behind the waves
    for (let i = 0; i < 3; i++) {
      const gx = (0.2 + i * 0.3 + Math.sin(time * 0.35 + i * 2.1) * 0.12) * W;
      const gy = (0.3 + i * 0.22 + Math.cos(time * 0.28 + i * 1.7) * 0.1) * H;
      const gr = Math.max(W, H) * 0.45;
      const glow = ctx.createRadialGradient(gx, gy, 0, gx, gy, gr);
      glow.addColorStop(0, 'rgba(180, 10, 26, 0.16)');
      glow.addColorStop(0.5, 'rgba(90, 0, 12, 0.08)');
      glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, W, H);
    }

    // 3. Layered Red & Black Rolling Waves
    const step = Math.max(12, Math.floor(W / 90));
    waves.forEach((w, idx) => {
      const pts = [];
      let minY = H;
      for (let x = 0; x <= W + step; x += step) {
        const y = evalWaveY(w, x, time);
        if (y < minY) minY = y;
        pts.push({ x, y });
      }

      // Fill wave body: glowing red crest fading down into deep pitch-black wave trough
      ctx.beginPath();
      ctx.moveTo(0, pts[0].y);
      for (let i = 1; i < pts.length; i++) {
        const prev = pts[i - 1];
        const curr = pts[i];
        const midX = (prev.x + curr.x) * 0.5;
        const midY = (prev.y + curr.y) * 0.5;
        ctx.quadraticCurveTo(prev.x, prev.y, midX, midY);
      }
      ctx.lineTo(W, H);
      ctx.lineTo(0, H);
      ctx.closePath();

      const fillHeight = Math.max(140, H * 0.28);
      const grad = ctx.createLinearGradient(0, minY, 0, Math.min(H, minY + fillHeight));
      grad.addColorStop(0, w.redTop);
      grad.addColorStop(0.26, w.redMid);
      grad.addColorStop(0.68, 'rgba(14, 1, 4, 0.94)');
      grad.addColorStop(1, '#020001');
      ctx.fillStyle = grad;
      ctx.fill();

      // Glowing red wave crest line
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(0, pts[0].y);
      for (let i = 1; i < pts.length; i++) {
        const prev = pts[i - 1];
        const curr = pts[i];
        const midX = (prev.x + curr.x) * 0.5;
        const midY = (prev.y + curr.y) * 0.5;
        ctx.quadraticCurveTo(prev.x, prev.y, midX, midY);
      }
      ctx.strokeStyle = `rgba(255, 36, 56, ${w.crestAlpha})`;
      ctx.lineWidth = idx % 2 === 0 ? 1.8 : 2.4;
      ctx.shadowColor = 'rgba(255, 20, 42, 0.85)';
      ctx.shadowBlur = 14;
      ctx.stroke();
      ctx.restore();
    });

    // 4. Drifting crimson ember motes
    embers.forEach((e) => {
      e.y -= e.vy;
      e.x += e.vx + Math.sin(time + e.phase) * 0.00012;
      if (e.y < -0.02) {
        e.y = 1.02;
        e.x = Math.random();
      }
      if (e.x < 0) e.x = 1;
      if (e.x > 1) e.x = 0;

      const pulse = 0.65 + 0.35 * Math.sin(time * 2.5 + e.phase);
      ctx.beginPath();
      ctx.arc(e.x * W, e.y * H, e.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255, 50, 70, ${e.alpha * pulse})`;
      ctx.fill();
    });

    requestAnimationFrame(draw);
  }

  draw();
}

/* ==========================================================================
   BOTTOM DRAGON LAIR // ANIMATED DRAGON BREATHING BLUE FIRE
   ========================================================================== */
function initDragonFire() {
  const section = document.getElementById('dragon-lair');
  const canvas = document.getElementById('dragon-canvas');
  if (!section || !canvas) return;
  const ctx = canvas.getContext('2d');

  let W = section.clientWidth || window.innerWidth;
  let H = section.clientHeight || 340;
  let time = 0;
  let roarBoost = 0;
  const fireParticles = [];
  const sparkParticles = [];

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = section.clientWidth || window.innerWidth;
    H = section.clientHeight || 340;
    canvas.width = Math.floor(W * dpr);
    canvas.height = Math.floor(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize();
  window.addEventListener('resize', resize);
  if (typeof ResizeObserver !== 'undefined') {
    new ResizeObserver(resize).observe(section);
  }

  section.addEventListener('click', () => {
    roarBoost = 1.0;
    if (typeof playTone === 'function') {
      playTone(110, 0.25, 'sawtooth', 0.08);
    }
  });

  function spawnFire(mouthX, mouthY, s, intensity) {
    const flameCount = Math.floor(4 + intensity * 8);
    for (let i = 0; i < flameCount; i++) {
      const spread = (Math.random() - 0.44) * (0.28 + intensity * 0.24);
      const speed = (6.2 + Math.random() * 6.8) * s * (0.55 + intensity * 0.65);
      fireParticles.push({
        x: mouthX + (Math.random() - 0.5) * 6 * s,
        y: mouthY + (Math.random() - 0.5) * 5 * s,
        vx: Math.cos(spread) * speed,
        vy: Math.sin(spread) * speed,
        size: (10 + Math.random() * 14) * s * (0.7 + intensity * 0.45),
        maxLife: 24 + Math.random() * 24 + intensity * 14,
        life: 0,
        turbulence: (Math.random() - 0.5) * 0.32,
        phase: Math.random() * Math.PI * 2
      });
    }

    const sparkCount = Math.floor(1 + intensity * 3);
    for (let i = 0; i < sparkCount; i++) {
      const spread = (Math.random() - 0.48) * 0.45;
      const speed = (8.5 + Math.random() * 9.5) * s * (0.6 + intensity * 0.6);
      sparkParticles.push({
        x: mouthX,
        y: mouthY,
        vx: Math.cos(spread) * speed,
        vy: Math.sin(spread) * speed,
        size: (1.3 + Math.random() * 2.2) * s,
        maxLife: 30 + Math.random() * 35,
        life: 0
      });
    }
  }

  function drawDragon(baseX, baseY, s, t, intensity, jawOpen) {
    const headBob = Math.sin(t * 2.2) * 3.2 - intensity * 2.0;
    const headForward = intensity * 4.5;
    const wingFlap = Math.sin(t * 1.55) * 10 + intensity * 5;
    const tailWave = Math.sin(t * 2.0) * 8;

    const headX = baseX + (66 + headForward) * s;
    const headY = baseY + (-132 + headBob) * s;
    const headTilt = -0.07 - intensity * 0.09;

    // Exact mouth coordinates inside open jaws
    const mxLocal = 34;
    const myLocal = 7;
    const mouthX = headX + (mxLocal * Math.cos(headTilt) - myLocal * Math.sin(headTilt)) * s;
    const mouthY = headY + (mxLocal * Math.sin(headTilt) + myLocal * Math.cos(headTilt)) * s;

    ctx.save();

    // --- 0. Rocky obsidian ground ledge beneath the dragon ---
    const groundGrad = ctx.createLinearGradient(0, baseY - 12 * s, 0, H);
    groundGrad.addColorStop(0, 'rgba(10, 12, 18, 0.95)');
    groundGrad.addColorStop(1, '#020308');
    ctx.beginPath();
    ctx.moveTo(0, H);
    ctx.lineTo(0, baseY + 6 * s);
    ctx.quadraticCurveTo(baseX - 150 * s, baseY - 6 * s, baseX - 50 * s, baseY + 2 * s);
    ctx.quadraticCurveTo(baseX + 20 * s, baseY - 5 * s, baseX + 115 * s, baseY + 5 * s);
    ctx.lineTo(W, baseY + 12 * s);
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fillStyle = groundGrad;
    ctx.fill();

    // --- 1. Back Wing (darker silhouette behind torso) ---
    ctx.save();
    ctx.translate(baseX, baseY);
    ctx.scale(s, s);

    ctx.beginPath();
    ctx.moveTo(-16, -92);
    ctx.quadraticCurveTo(-55, -172 + wingFlap * 0.6, -112, -208 + wingFlap);
    ctx.lineTo(-162, -148 + wingFlap * 0.7);
    ctx.quadraticCurveTo(-132, -135 + wingFlap * 0.4, -124, -108 + wingFlap * 0.3);
    ctx.quadraticCurveTo(-96, -106, -84, -84);
    ctx.quadraticCurveTo(-58, -78, -32, -52);
    ctx.closePath();
    ctx.fillStyle = '#06070c';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 36, 56, 0.25)';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // --- 2. Sweeping Spiked Tail ---
    ctx.beginPath();
    ctx.moveTo(-48, -34);
    ctx.bezierCurveTo(-90, -18, -138, -2 + tailWave * 0.4, -196, -48 + tailWave * 1.4);
    ctx.lineTo(-214, -58 + tailWave * 1.5);
    ctx.lineTo(-194, -36 + tailWave * 1.3);
    ctx.bezierCurveTo(-132, 12 + tailWave * 0.4, -82, -2, -38, -14);
    ctx.closePath();
    const tailGrad = ctx.createLinearGradient(-210, -50, -30, -10);
    tailGrad.addColorStop(0, '#10131e');
    tailGrad.addColorStop(1, '#090b12');
    ctx.fillStyle = tailGrad;
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 42, 62, 0.32)';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // Dorsal tail spikes
    const tailSpikes = [
      { x: -78, y: -22, dx: -10, dy: -16 },
      { x: -108, y: -15 + tailWave * 0.2, dx: -10, dy: -16 },
      { x: -140, y: -18 + tailWave * 0.45, dx: -12, dy: -15 },
      { x: -170, y: -32 + tailWave * 0.9, dx: -12, dy: -14 }
    ];
    tailSpikes.forEach(sp => {
      ctx.beginPath();
      ctx.moveTo(sp.x - 5, sp.y + 3);
      ctx.lineTo(sp.x + sp.dx, sp.y + sp.dy);
      ctx.lineTo(sp.x + 6, sp.y + 4);
      ctx.closePath();
      ctx.fillStyle = '#181e2c';
      ctx.fill();
    });

    // --- 3. Hind Leg ---
    ctx.beginPath();
    ctx.moveTo(-46, -42);
    ctx.quadraticCurveTo(-14, -36, -16, -18);
    ctx.lineTo(-34, -8);
    ctx.lineTo(-14, 1);
    ctx.lineTo(-42, 1);
    ctx.lineTo(-54, -14);
    ctx.quadraticCurveTo(-60, -28, -46, -42);
    ctx.closePath();
    ctx.fillStyle = '#090b12';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 42, 62, 0.25)';
    ctx.lineWidth = 1;
    ctx.stroke();

    // --- 4. Muscular Torso & Curved S-Neck ---
    const bodyGrad = ctx.createLinearGradient(-45, -135, 75, 0);
    bodyGrad.addColorStop(0, '#090b12');
    bodyGrad.addColorStop(0.55, '#131826');
    bodyGrad.addColorStop(1, '#10182b');

    ctx.beginPath();
    ctx.moveTo(-50, -34);
    ctx.bezierCurveTo(-34, -76, -8, -98, 22, -92);
    ctx.bezierCurveTo(38, -112, 46, -126, 62 + headForward, -134 + headBob);
    ctx.lineTo(76 + headForward, -120 + headBob);
    ctx.bezierCurveTo(60, -96, 54, -70, 42, -46);
    ctx.bezierCurveTo(28, -22, 0, -10, -42, -14);
    ctx.closePath();
    ctx.fillStyle = bodyGrad;
    ctx.fill();

    // Crimson rim-light along dragon spine + blue fire rim along chest
    ctx.strokeStyle = 'rgba(255, 45, 65, 0.35)';
    ctx.lineWidth = 1.4;
    ctx.stroke();

    // Neck & spine dorsal spikes
    const backSpikes = [
      { x: 46 + headForward * 0.6, y: -120 + headBob * 0.7, dx: -16, dy: -12 },
      { x: 34 + headForward * 0.3, y: -102 + headBob * 0.4, dx: -16, dy: -10 },
      { x: 20, y: -88, dx: -15, dy: -12 },
      { x: 2, y: -84, dx: -14, dy: -14 },
      { x: -16, y: -74, dx: -14, dy: -14 },
      { x: -34, y: -56, dx: -13, dy: -13 }
    ];
    backSpikes.forEach(sp => {
      ctx.beginPath();
      ctx.moveTo(sp.x - 4, sp.y + 4);
      ctx.lineTo(sp.x + sp.dx, sp.y + sp.dy);
      ctx.lineTo(sp.x + 5, sp.y - 2);
      ctx.closePath();
      ctx.fillStyle = '#1b2234';
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 50, 70, 0.4)';
      ctx.lineWidth = 0.8;
      ctx.stroke();
    });

    // Glowing Blue Energy Vents along Throat & Chest
    const ventAlpha = 0.35 + intensity * 0.65;
    ctx.save();
    ctx.strokeStyle = `rgba(0, 240, 255, ${ventAlpha})`;
    ctx.shadowColor = '#00f0ff';
    ctx.shadowBlur = 12 * intensity + 4;
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';

    [
      [58 + headForward * 0.7, -108 + headBob * 0.6, 52 + headForward * 0.5, -92 + headBob * 0.4],
      [48 + headForward * 0.4, -84 + headBob * 0.3, 42, -68],
      [38, -58, 30, -44]
    ].forEach(([x1, y1, x2, y2]) => {
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    });
    ctx.restore();

    // --- 5. Clawed Foreleg ---
    ctx.beginPath();
    ctx.moveTo(18, -52);
    ctx.quadraticCurveTo(32, -32, 22, -16);
    ctx.lineTo(36, -4);
    ctx.lineTo(54, 1);
    ctx.lineTo(24, 2);
    ctx.lineTo(8, -14);
    ctx.quadraticCurveTo(4, -34, 18, -52);
    ctx.closePath();
    ctx.fillStyle = '#0d111c';
    ctx.fill();
    ctx.strokeStyle = 'rgba(0, 220, 255, 0.35)';
    ctx.lineWidth = 1.1;
    ctx.stroke();

    // --- 6. Front Dragon Wing (hero silhouette & veins) ---
    const wristX = -46;
    const wristY = -182 + wingFlap * 1.15;
    const tip1X = -148;
    const tip1Y = -194 + wingFlap * 1.3;
    const tip2X = -168;
    const tip2Y = -126 + wingFlap * 0.75;
    const tip3X = -124;
    const tip3Y = -80 + wingFlap * 0.35;

    ctx.beginPath();
    ctx.moveTo(-6, -84);
    ctx.quadraticCurveTo(-24, -142, wristX, wristY);
    ctx.lineTo(tip1X, tip1Y);
    ctx.quadraticCurveTo(-142, -156 + wingFlap, tip2X, tip2Y);
    ctx.quadraticCurveTo(-136, -108 + wingFlap * 0.5, tip3X, tip3Y);
    ctx.quadraticCurveTo(-78, -82, -26, -54);
    ctx.closePath();

    const wingGrad = ctx.createLinearGradient(wristX, wristY, -10, -60);
    wingGrad.addColorStop(0, 'rgba(34, 8, 16, 0.90)');
    wingGrad.addColorStop(0.55, 'rgba(14, 10, 18, 0.92)');
    wingGrad.addColorStop(1, 'rgba(8, 12, 22, 0.95)');
    ctx.fillStyle = wingGrad;
    ctx.fill();

    // Wing bone frame & finger struts
    ctx.strokeStyle = '#242c42';
    ctx.lineWidth = 3.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-6, -84);
    ctx.quadraticCurveTo(-24, -142, wristX, wristY);
    ctx.lineTo(tip1X, tip1Y);
    ctx.moveTo(wristX, wristY);
    ctx.lineTo(tip2X, tip2Y);
    ctx.moveTo(wristX, wristY);
    ctx.lineTo(tip3X, tip3Y);
    ctx.stroke();

    // Wing thumb claw + crimson rim highlight
    ctx.beginPath();
    ctx.moveTo(wristX, wristY);
    ctx.lineTo(wristX + 10, wristY - 14);
    ctx.lineTo(wristX + 5, wristY + 2);
    ctx.closePath();
    ctx.fillStyle = '#94a3b8';
    ctx.fill();

    ctx.restore();

    // --- 7. Detailed Dragon Head & Articulated Jaw ---
    ctx.save();
    ctx.translate(headX, headY);
    ctx.scale(s, s);
    ctx.rotate(headTilt);

    // Swept-back twin horns
    ctx.beginPath();
    ctx.moveTo(-2, -14);
    ctx.quadraticCurveTo(-30, -34, -64, -44);
    ctx.quadraticCurveTo(-34, -22, -10, -4);
    ctx.closePath();
    ctx.fillStyle = '#1d2436';
    ctx.fill();
    ctx.strokeStyle = 'rgba(0, 240, 255, 0.35)';
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(-6, -2);
    ctx.quadraticCurveTo(-26, -12, -46, -18);
    ctx.quadraticCurveTo(-24, -3, -8, 6);
    ctx.closePath();
    ctx.fillStyle = '#151a28';
    ctx.fill();

    // Glowing Blue Inner Throat Fire Source
    const throatGlow = ctx.createRadialGradient(26, 6, 1, 28, 6, 26);
    throatGlow.addColorStop(0, `rgba(255, 255, 255, ${0.7 + intensity * 0.3})`);
    throatGlow.addColorStop(0.35, `rgba(0, 240, 255, ${0.65 + intensity * 0.35})`);
    throatGlow.addColorStop(1, 'rgba(0, 100, 255, 0)');
    ctx.fillStyle = throatGlow;
    ctx.beginPath();
    ctx.arc(28, 6, 26, 0, Math.PI * 2);
    ctx.fill();

    // Lower Jaw (hinged at (2, 7))
    ctx.save();
    ctx.translate(2, 7);
    ctx.rotate(jawOpen);

    ctx.beginPath();
    ctx.moveTo(-6, -3);
    ctx.lineTo(54, 1);
    ctx.lineTo(48, 9);
    ctx.quadraticCurveTo(18, 12, -8, 9);
    ctx.closePath();
    ctx.fillStyle = '#121826';
    ctx.fill();
    ctx.strokeStyle = `rgba(0, 240, 255, ${0.4 + intensity * 0.4})`;
    ctx.lineWidth = 1.1;
    ctx.stroke();

    // Lower fangs
    ctx.fillStyle = '#d8f8ff';
    [18, 30, 42, 50].forEach((fx, idx) => {
      const fh = idx === 3 ? 7 : 5;
      ctx.beginPath();
      ctx.moveTo(fx - 2.2, 0);
      ctx.lineTo(fx, -fh);
      ctx.lineTo(fx + 2.2, 0);
      ctx.closePath();
      ctx.fill();
    });
    ctx.restore();

    // Upper Skull & Snout
    ctx.beginPath();
    ctx.moveTo(-12, 4);
    ctx.quadraticCurveTo(-8, -16, 12, -18);
    ctx.lineTo(24, -14);
    ctx.lineTo(54, -10);
    ctx.lineTo(58, -16); // nasal horn
    ctx.lineTo(62, -8);
    ctx.lineTo(68, 0);   // hooked snout tip
    ctx.lineTo(62, 5);
    ctx.lineTo(10, 4);
    ctx.closePath();

    const skullGrad = ctx.createLinearGradient(-10, -18, 66, 5);
    skullGrad.addColorStop(0, '#121726');
    skullGrad.addColorStop(0.6, '#1a2236');
    skullGrad.addColorStop(1, '#243554');
    ctx.fillStyle = skullGrad;
    ctx.fill();
    ctx.strokeStyle = `rgba(0, 240, 255, ${0.45 + intensity * 0.45})`;
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // Upper fangs
    ctx.fillStyle = '#e6fbff';
    [20, 32, 44, 56, 63].forEach((fx, idx) => {
      const fh = idx >= 3 ? 7.5 : 5;
      ctx.beginPath();
      ctx.moveTo(fx - 2.2, 3.5);
      ctx.lineTo(fx, 3.5 + fh);
      ctx.lineTo(fx + 2.2, 3.5);
      ctx.closePath();
      ctx.fill();
    });

    // Glowing Blue Nostril Flare
    ctx.beginPath();
    ctx.arc(57, -4, 1.8, 0, Math.PI * 2);
    ctx.fillStyle = '#00f0ff';
    ctx.fill();

    // Fierce Glowing Ice-Blue Eye
    ctx.save();
    ctx.shadowColor = '#00f0ff';
    ctx.shadowBlur = 14;
    ctx.beginPath();
    ctx.moveTo(10, -8);
    ctx.quadraticCurveTo(17, -13, 24, -8);
    ctx.quadraticCurveTo(17, -4, 10, -8);
    ctx.closePath();
    ctx.fillStyle = '#6cf7ff';
    ctx.fill();

    // White-hot eye core & vertical slit pupil
    ctx.beginPath();
    ctx.arc(17, -8, 2.3, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.restore();

    ctx.restore();
    ctx.restore();

    return { mouthX, mouthY };
  }

  function drawBlueFireStream(mouthX, mouthY, s, intensity) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';

    // 1. Continuous plasma flame core jet from the dragon's open mouth
    const jetLen = (210 + intensity * 290) * s;
    const jetGrad = ctx.createLinearGradient(mouthX, mouthY, mouthX + jetLen, mouthY + 25 * s);
    jetGrad.addColorStop(0, `rgba(255, 255, 255, ${0.75 * intensity + 0.15})`);
    jetGrad.addColorStop(0.18, `rgba(120, 245, 255, ${0.65 * intensity + 0.1})`);
    jetGrad.addColorStop(0.5, `rgba(0, 175, 255, ${0.35 * intensity})`);
    jetGrad.addColorStop(1, 'rgba(0, 60, 255, 0)');

    ctx.beginPath();
    ctx.moveTo(mouthX, mouthY - 5 * s);
    ctx.quadraticCurveTo(mouthX + jetLen * 0.45, mouthY - (14 + intensity * 22) * s, mouthX + jetLen, mouthY + 18 * s);
    ctx.quadraticCurveTo(mouthX + jetLen * 0.45, mouthY + (22 + intensity * 26) * s, mouthX, mouthY + 7 * s);
    ctx.closePath();
    ctx.fillStyle = jetGrad;
    ctx.fill();

    // 2. Volumetric blue fire particles
    for (let i = fireParticles.length - 1; i >= 0; i--) {
      const p = fireParticles[i];
      p.life += 1;
      if (p.life >= p.maxLife) {
        fireParticles.splice(i, 1);
        continue;
      }

      const progress = p.life / p.maxLife;
      p.x += p.vx;
      p.y += p.vy + Math.sin(time * 8 + p.phase) * p.turbulence * s;
      p.vy -= 0.048 * s; // rising heat buoyancy
      p.vx *= 0.992;

      const radius = p.size * (0.65 + progress * 2.1);
      const alpha = (1 - progress) * (0.48 + intensity * 0.35);

      const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, radius);
      if (progress < 0.22) {
        g.addColorStop(0, `rgba(240, 253, 255, ${alpha})`);
        g.addColorStop(0.45, `rgba(0, 238, 255, ${alpha * 0.85})`);
        g.addColorStop(1, 'rgba(0, 120, 255, 0)');
      } else if (progress < 0.58) {
        g.addColorStop(0, `rgba(60, 230, 255, ${alpha * 0.9})`);
        g.addColorStop(0.5, `rgba(0, 130, 255, ${alpha * 0.6})`);
        g.addColorStop(1, 'rgba(0, 45, 220, 0)');
      } else {
        g.addColorStop(0, `rgba(18, 105, 255, ${alpha * 0.7})`);
        g.addColorStop(0.6, `rgba(12, 42, 190, ${alpha * 0.35})`);
        g.addColorStop(1, 'rgba(5, 15, 90, 0)');
      }

      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(p.x, p.y, radius, 0, Math.PI * 2);
      ctx.fill();
    }

    // 3. Flying blue fire sparks & embers
    for (let i = sparkParticles.length - 1; i >= 0; i--) {
      const sp = sparkParticles[i];
      sp.life += 1;
      if (sp.life >= sp.maxLife) {
        sparkParticles.splice(i, 1);
        continue;
      }
      const progress = sp.life / sp.maxLife;
      sp.x += sp.vx;
      sp.y += sp.vy;
      sp.vy -= 0.035 * s;

      const alpha = (1 - progress) * 0.95;
      ctx.fillStyle = progress < 0.4
        ? `rgba(210, 252, 255, ${alpha})`
        : `rgba(0, 210, 255, ${alpha})`;
      ctx.beginPath();
      ctx.arc(sp.x, sp.y, sp.size * (1 - progress * 0.5), 0, Math.PI * 2);
      ctx.fill();
    }

    // 4. Blue floor illumination under the flame stream
    const floorGlowW = Math.max(260, W - mouthX);
    const floorGlow = ctx.createRadialGradient(
      mouthX + floorGlowW * 0.35,
      H - 6 * s,
      10,
      mouthX + floorGlowW * 0.35,
      H - 6 * s,
      floorGlowW * 0.55
    );
    floorGlow.addColorStop(0, `rgba(0, 220, 255, ${0.14 + intensity * 0.22})`);
    floorGlow.addColorStop(0.5, `rgba(0, 95, 255, ${0.07 + intensity * 0.12})`);
    floorGlow.addColorStop(1, 'rgba(0, 20, 90, 0)');
    ctx.fillStyle = floorGlow;
    ctx.fillRect(mouthX - 40 * s, H - 150 * s, floorGlowW + 80 * s, 150 * s);

    ctx.restore();
  }

  function animate() {
    time += 0.016;
    roarBoost = Math.max(0, roarBoost - 0.012);

    // Smooth autonomous breathing cycle: continuous blue flame surging into full roars
    const waveCycle = (Math.sin(time * 0.95) + 1) * 0.5; // 0..1
    const rawIntensity = 0.38 + Math.pow(waveCycle, 1.35) * 0.62;
    const intensity = Math.min(1.0, Math.max(rawIntensity, roarBoost));
    const jawOpen = 0.22 + intensity * 0.38;

    const s = Math.max(0.55, Math.min(1.15, Math.min(H / 295, W / 720)));
    const baseX = Math.max(135 * s, Math.min(W * 0.25, 310));
    const baseY = H - 18 * s;

    ctx.clearRect(0, 0, W, H);

    const { mouthX, mouthY } = drawDragon(baseX, baseY, s, time, intensity, jawOpen);
    spawnFire(mouthX, mouthY, s, intensity);
    drawBlueFireStream(mouthX, mouthY, s, intensity);

    requestAnimationFrame(animate);
  }

  animate();
}
