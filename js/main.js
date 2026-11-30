/**
 * JOSE E. GARCIA — Portfolio Engine & Interactive Media Systems
 * Interactive Canvas, Particle Field, Digital Media Lab, Web Audio Synth
 */

document.addEventListener('DOMContentLoaded', () => {
  initHoloBackground();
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
   HOTWAVE HOLOGRAPHIC BACKGROUND — Scroll-Reactive Iridescent Canvas
   ========================================================================== */
function initHoloBackground() {
  const canvas = document.getElementById('holo-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  // --- State ---
  let W = window.innerWidth, H = window.innerHeight;
  let currentHue = 200;      // current interpolated hue (0-360)
  let targetHue  = 200;      // scroll-driven target hue
  let time = 0;

  // Hotwave color stops that cycle as user scrolls:
  // top → electric cyan  |  25% → magenta/rose  |  50% → electric green
  // 75% → gold/amber     |  bottom → violet
  const HUE_STOPS = [200, 320, 140, 45, 280];

  // ---- Resize ----
  function resize() {
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener('resize', resize);

  // ---- Scroll → hue mapping ----
  function onScroll() {
    const scrollMax = document.documentElement.scrollHeight - window.innerHeight;
    const pct = scrollMax > 0 ? window.scrollY / scrollMax : 0; // 0..1

    // Interpolate between hue stops
    const seg   = pct * (HUE_STOPS.length - 1);
    const lo    = Math.floor(seg);
    const hi    = Math.min(lo + 1, HUE_STOPS.length - 1);
    const t     = seg - lo;

    // Shortest-path hue interpolation
    let h0 = HUE_STOPS[lo], h1 = HUE_STOPS[hi];
    let diff = ((h1 - h0 + 540) % 360) - 180;
    targetHue = ((h0 + diff * t) + 360) % 360;

    // Update CSS custom property for the rest of the UI
    document.documentElement.style.setProperty('--hw-hue', Math.round(targetHue));

    // Update sidebar scroll indicator if present
    const pills = document.querySelectorAll('#holo-scroll-label span');
    const activePill = Math.round(pct * (pills.length - 1));
    pills.forEach((p, i) => p.classList.toggle('active', i === activePill));
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll(); // init

  // ---- Build sidebar scroll indicator ----
  const indicator = document.createElement('div');
  indicator.id = 'holo-scroll-label';
  const INDICATOR_COUNT = 12;
  for (let i = 0; i < INDICATOR_COUNT; i++) {
    const s = document.createElement('span');
    const h = (i / INDICATOR_COUNT) * 360;
    s.style.background = `hsl(${h}, 90%, 65%)`;
    if (i === 0) s.classList.add('active');
    indicator.appendChild(s);
  }
  document.body.appendChild(indicator);

  // ---- Draw holographic canvas ----
  //  Layers:
  //  1. Dark base  2. Plasma blobs  3. Scan-line shimmer  4. Foil diffraction
  function draw() {
    time += 0.008;

    // Smooth hue interpolation (ease toward target)
    currentHue += (targetHue - currentHue) * 0.04;

    ctx.clearRect(0, 0, W, H);

    // --- 1. Deep background ---
    ctx.fillStyle = '#020204';
    ctx.fillRect(0, 0, W, H);

    // --- 2. Plasma blobs (3 animated radial gradients) ---
    const blobs = [
      { x: 0.2, y: 0.15, r: 0.55, hOff: 0   },
      { x: 0.8, y: 0.6,  r: 0.45, hOff: 110 },
      { x: 0.5, y: 0.9,  r: 0.50, hOff: 220 },
    ];

    blobs.forEach((b, i) => {
      const bx = (b.x + Math.sin(time * 0.5 + i * 2.1) * 0.08) * W;
      const by = (b.y + Math.cos(time * 0.4 + i * 1.7) * 0.07) * H;
      const br = b.r * Math.max(W, H);
      const bh = (currentHue + b.hOff) % 360;

      const g = ctx.createRadialGradient(bx, by, 0, bx, by, br);
      g.addColorStop(0,    `hsla(${bh}, 90%, 60%, 0.10)`);
      g.addColorStop(0.4,  `hsla(${(bh+40)%360}, 85%, 55%, 0.06)`);
      g.addColorStop(1,    `hsla(${(bh+90)%360}, 70%, 40%, 0)`);

      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
    });

    // --- 3. Hotwave diagonal shimmer bands ---
    const bandCount = 6;
    for (let i = 0; i < bandCount; i++) {
      const phase = (time * 18 + i * (H / bandCount)) % (H + 200) - 100;
      const bh    = (currentHue + i * 40) % 360;
      const alpha = 0.025 + 0.015 * Math.sin(time * 1.2 + i);

      const g = ctx.createLinearGradient(0, phase - 60, W, phase + 60);
      g.addColorStop(0,    'transparent');
      g.addColorStop(0.3,  `hsla(${bh}, 100%, 72%, ${alpha})`);
      g.addColorStop(0.5,  `hsla(${(bh+30)%360}, 100%, 78%, ${alpha * 1.4})`);
      g.addColorStop(0.7,  `hsla(${(bh+60)%360}, 100%, 72%, ${alpha})`);
      g.addColorStop(1,    'transparent');

      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
    }

    // --- 4. Foil diffraction grid (fine horizontal lines) ---
    ctx.save();
    for (let y = 0; y < H; y += 3) {
      const linePct = y / H;
      const lh = (currentHue + linePct * 180 + time * 15) % 360;
      const alpha = 0.012 + 0.006 * Math.sin(time * 2 + y * 0.04);
      ctx.strokeStyle = `hsla(${lh}, 90%, 70%, ${alpha})`;
      ctx.lineWidth = 0.5;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
      ctx.stroke();
    }
    ctx.restore();

    // --- 5. Edge vignette to keep content readable ---
    const vg = ctx.createRadialGradient(W/2, H/2, H*0.2, W/2, H/2, H*0.9);
    vg.addColorStop(0, 'transparent');
    vg.addColorStop(1, 'rgba(2,2,4,0.70)');
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, W, H);

    requestAnimationFrame(draw);
  }

  draw();
}
