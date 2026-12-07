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
  initPaperPeel();
  initDemosHub();
  initEmailCopy();
  initLiveClock();
  initAudioSynth();
  init3DViewer();
  initArtworkWidget();
  initVinylPlayer();
  initDragonFire();
  initHubDragons();
  initScrollTypewriterAndPopups();
});

/* ==========================================================================
   01. HERO CANVAS: EMERALD-GREEN CONSTELLATION & PARTICLE MESH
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
      ctx.fillStyle = `rgba(16, 185, 129, ${p.alpha})`;
      ctx.shadowBlur = 8;
      ctx.shadowColor = '#10b981';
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
          ctx.strokeStyle = `rgba(16, 185, 129, ${edgeAlpha})`;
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
        hue: Math.random() * 25 + 145, // 145-170 (Emerald Green)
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
      ctx.strokeStyle = `rgba(16, 185, 129, ${ripple.alpha * luminescence})`;
      ctx.lineWidth = 2;
      ctx.shadowBlur = 15;
      ctx.shadowColor = '#10b981';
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
        ctx.fillStyle = `hsla(${p.hue}, 88%, 55%, ${0.8 * luminescence})`;
        ctx.shadowBlur = 10 * luminescence;
        ctx.shadowColor = '#10b981';
        ctx.fill();
        ctx.shadowBlur = 0;
      }
    } else if (mode === 'CYBER_MATRIX') {
      // Geometric Cybernetic Grid
      const step = 40;
      ctx.strokeStyle = `rgba(16, 185, 129, ${0.12 * luminescence})`;
      ctx.lineWidth = 1;

      for (let x = 0; x < width; x += step) {
        for (let y = 0; y < height; y += step) {
          const wave = Math.sin((x + y) * 0.02 + time * 3) * 6;
          const nodeX = x + wave;
          const nodeY = y + wave;

          ctx.beginPath();
          ctx.arc(nodeX, nodeY, 1.5, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(16, 185, 129, ${0.5 * luminescence})`;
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
        ctx.strokeStyle = `hsla(${144 + (i % 24)}, 85%, 54%, ${0.75 * luminescence})`;
        ctx.lineWidth = 3;
        ctx.shadowBlur = 8;
        ctx.shadowColor = '#10b981';
        ctx.stroke();
        ctx.shadowBlur = 0;
      }

      ctx.beginPath();
      ctx.arc(centerX, centerY, radius * 0.85, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(16, 185, 129, ${0.4 * luminescence})`;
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
      if (
        e.target.closest('.artwork-view-switcher') ||
        e.target.closest('.fullscreen-exit-btn') ||
        e.target.closest('.paper-peel-handle') ||
        e.target.closest('.paper-stage-actions')
      ) return;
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
    soundToggle.style.color = soundEnabled ? 'var(--emerald-green)' : 'var(--text-muted)';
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
      if (viewport2D) {
        viewport2D.classList.add('active');
        const peelStage = viewport2D.querySelector('.paper-peel-stage.scroll-pop-media');
        if (peelStage && !peelStage.classList.contains('is-popped')) {
          requestAnimationFrame(() => peelStage.classList.add('is-popped'));
        }
      }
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
      orbitToggle.style.background = modelViewer.autoRotate ? 'rgba(16, 185, 129, 0.12)' : 'rgba(255, 200, 0, 0.2)';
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
          ? `hsla(${146 + (i % 18) * 1.2}, 85%, 52%, 0.88)`
          : 'rgba(16, 185, 129, 0.24)';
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
   BOTTOM DRAGON LAIR // CLIMBING CHINESE DRAGON BREATHING FIRE
   ========================================================================== */
function initDragonFire() {
  const section = document.getElementById('dragon-lair');
  const canvas = document.getElementById('dragon-canvas');
  if (!section || !canvas) return;
  const ctx = canvas.getContext('2d');

  let W = section.clientWidth || window.innerWidth;
  let H = section.clientHeight || 460;
  let time = 0;
  let roarBoost = 0;
  const fireParticles = [];
  const sparkParticles = [];

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = section.clientWidth || window.innerWidth;
    H = section.clientHeight || 460;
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

  function spawnFire(mouthX, mouthY, fireAngle, s, intensity) {
    const flameCount = Math.floor(5 + intensity * 9);
    for (let i = 0; i < flameCount; i++) {
      const spread = (Math.random() - 0.5) * (0.28 + intensity * 0.24);
      const angle = fireAngle + spread;
      const speed = (6.5 + Math.random() * 7.2) * s * (0.58 + intensity * 0.65);
      fireParticles.push({
        x: mouthX + (Math.random() - 0.5) * 6 * s,
        y: mouthY + (Math.random() - 0.5) * 6 * s,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: (10 + Math.random() * 14) * s * (0.72 + intensity * 0.45),
        maxLife: 24 + Math.random() * 24 + intensity * 14,
        life: 0,
        turbulence: (Math.random() - 0.5) * 0.35,
        phase: Math.random() * Math.PI * 2
      });
    }

    const sparkCount = Math.floor(2 + intensity * 3);
    for (let i = 0; i < sparkCount; i++) {
      const angle = fireAngle + (Math.random() - 0.5) * 0.48;
      const speed = (9.0 + Math.random() * 10.0) * s * (0.6 + intensity * 0.6);
      sparkParticles.push({
        x: mouthX,
        y: mouthY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: (1.4 + Math.random() * 2.2) * s,
        maxLife: 32 + Math.random() * 34,
        life: 0
      });
    }
  }

  function drawClawedLimb(x1, y1, mx, my, x2, y2, s, isFore, flipClaws) {
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // Muscular limb (Crimson Red with Dark Purple accents)
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.quadraticCurveTo(mx, my, x2, y2);
    ctx.strokeStyle = '#4c0519';
    ctx.lineWidth = (isFore ? 13 : 15) * s;
    ctx.stroke();

    ctx.strokeStyle = '#be123c';
    ctx.lineWidth = (isFore ? 7 : 9) * s;
    ctx.stroke();

    // Elbow / wrist flame tuft (Dark Purple)
    ctx.beginPath();
    ctx.moveTo(mx, my);
    ctx.lineTo(mx - 14 * s * (flipClaws ? -1 : 1), my + 12 * s);
    ctx.lineTo(mx - 4 * s * (flipClaws ? -1 : 1), my + 4 * s);
    ctx.closePath();
    ctx.fillStyle = '#581c87';
    ctx.fill();

    // 4-5 sharp gripping talons
    const dir = flipClaws ? -1 : 1;
    [-10, -4, 3, 9].forEach((offset, idx) => {
      const tx = x2 + offset * 0.55 * s;
      const ty = y2 + (idx - 1.5) * 3.5 * s;
      ctx.beginPath();
      ctx.moveTo(x2, y2);
      ctx.quadraticCurveTo(tx + 9 * s * dir, ty - 5 * s, tx + 13 * s * dir, ty + 3 * s);
      ctx.strokeStyle = '#e9d5ff';
      ctx.lineWidth = 2.0 * s;
      ctx.stroke();
    });
    ctx.restore();
  }

  function drawChineseDragon(pillarX, baseY, s, t, intensity, jawOpen) {
    ctx.save();

    // --- 0. Towering Dark Obsidian Mountain Crag that the Dragon Climbs ---
    const cragTopY = baseY - 375 * s;
    const cragGrad = ctx.createLinearGradient(pillarX - 90 * s, cragTopY, pillarX + 90 * s, baseY);
    cragGrad.addColorStop(0, '#1a0b24');
    cragGrad.addColorStop(0.45, '#0d0614');
    cragGrad.addColorStop(1, '#040205');

    ctx.beginPath();
    ctx.moveTo(pillarX - 135 * s, H);
    ctx.lineTo(pillarX - 96 * s, baseY - 80 * s);
    ctx.lineTo(pillarX - 74 * s, baseY - 190 * s);
    ctx.lineTo(pillarX - 58 * s, baseY - 295 * s);
    ctx.lineTo(pillarX - 18 * s, cragTopY);
    ctx.lineTo(pillarX + 26 * s, cragTopY + 34 * s);
    ctx.lineTo(pillarX + 44 * s, baseY - 245 * s);
    ctx.lineTo(pillarX + 68 * s, baseY - 140 * s);
    ctx.lineTo(pillarX + 108 * s, baseY - 40 * s);
    ctx.lineTo(pillarX + 150 * s, H);
    ctx.closePath();
    ctx.fillStyle = cragGrad;
    ctx.fill();
    ctx.strokeStyle = 'rgba(147, 51, 234, 0.35)';
    ctx.lineWidth = 1.4;
    ctx.stroke();

    // Crag edge crimson-purple highlight
    ctx.beginPath();
    ctx.moveTo(pillarX - 18 * s, cragTopY);
    ctx.lineTo(pillarX + 26 * s, cragTopY + 34 * s);
    ctx.lineTo(pillarX + 44 * s, baseY - 245 * s);
    ctx.strokeStyle = `rgba(220, 20, 60, ${0.35 + intensity * 0.45})`;
    ctx.lineWidth = 2.0 * s;
    ctx.stroke();

    // --- 1. Climbing Serpentine Spine (Tail at bottom -> S-coiling UP the crag -> Head at top) ---
    const N = 46;
    const spine = [];
    for (let i = 0; i <= N; i++) {
      const u = i / N;
      const climbY = baseY - (10 + u * 308) * s + Math.sin(t * 2.6 - u * 4.5) * 3.5 * s;
      const coilX =
        Math.sin(u * Math.PI * 2.35 - 0.6) * (54 - u * 18) * s +
        Math.sin(u * 9.0 - t * 3.4) * (5.5 + (1 - u) * 3.5) * s +
        u * 48 * s;
      const sx = pillarX - 18 * s + coilX;
      const radius = (4 + Math.sin(Math.pow(u, 0.72) * Math.PI) * 18 + (u > 0.7 ? (1 - u) * 8 : 0)) * s;
      spine.push({ x: sx, y: climbY, r: radius, u });
    }

    // Back limbs
    const hindAttach = spine[14];
    const foreAttachBack = spine[31];
    const climbStrideA = Math.sin(t * 2.8) * 10 * s;
    const climbStrideB = Math.cos(t * 2.8) * 10 * s;

    drawClawedLimb(
      hindAttach.x - 6 * s,
      hindAttach.y,
      hindAttach.x - 44 * s,
      hindAttach.y - 18 * s + climbStrideA * 0.5,
      pillarX - 54 * s,
      hindAttach.y - 42 * s + climbStrideA,
      s,
      false,
      false
    );

    drawClawedLimb(
      foreAttachBack.x - 4 * s,
      foreAttachBack.y,
      foreAttachBack.x - 36 * s,
      foreAttachBack.y - 24 * s + climbStrideB * 0.5,
      pillarX - 42 * s,
      foreAttachBack.y - 52 * s + climbStrideB,
      s,
      true,
      false
    );

    // --- 2. Flaming Crimson & Dark-Purple Tail Plume ---
    const t0 = spine[0];
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(t0.x, t0.y);
    ctx.quadraticCurveTo(t0.x - 30 * s, t0.y + 12 * s, t0.x - 52 * s, t0.y - 6 * s + Math.sin(t * 4) * 5 * s);
    ctx.quadraticCurveTo(t0.x - 24 * s, t0.y - 10 * s, t0.x, t0.y - 3 * s);
    ctx.closePath();
    const tailPlumeGrad = ctx.createLinearGradient(t0.x - 52 * s, t0.y, t0.x, t0.y);
    tailPlumeGrad.addColorStop(0, '#6b21a8');
    tailPlumeGrad.addColorStop(1, '#dc143c');
    ctx.fillStyle = tailPlumeGrad;
    ctx.fill();
    ctx.restore();

    // --- 3. Serpentine Body Segments (Crimson Red with Dark Purple Accents) ---
    for (let i = 0; i < N; i++) {
      const p1 = spine[i];
      const p2 = spine[i + 1];
      const dx = p2.x - p1.x;
      const dy = p2.y - p1.y;
      const len = Math.hypot(dx, dy) || 1;
      const nx = -dy / len;
      const ny = dx / len;

      ctx.beginPath();
      ctx.moveTo(p1.x + nx * p1.r, p1.y + ny * p1.r);
      ctx.lineTo(p2.x + nx * p2.r, p2.y + ny * p2.r);
      ctx.lineTo(p2.x - nx * p2.r, p2.y - ny * p2.r);
      ctx.lineTo(p1.x - nx * p1.r, p1.y - ny * p1.r);
      ctx.closePath();

      const segGrad = ctx.createLinearGradient(
        p1.x - nx * p1.r,
        p1.y - ny * p1.r,
        p1.x + nx * p1.r,
        p1.y + ny * p1.r
      );
      segGrad.addColorStop(0, '#2e0845');
      segGrad.addColorStop(0.35, i % 2 === 0 ? '#991b1b' : '#b91c1c');
      segGrad.addColorStop(0.78, '#dc143c');
      segGrad.addColorStop(1, '#f43f5e');
      ctx.fillStyle = segGrad;
      ctx.fill();

      // Dark Purple ventral belly scale band
      ctx.beginPath();
      ctx.moveTo(p1.x - nx * p1.r * 0.95, p1.y - ny * p1.r * 0.95);
      ctx.lineTo(p2.x - nx * p2.r * 0.95, p2.y - ny * p2.r * 0.95);
      ctx.strokeStyle = p1.u > 0.65
        ? `rgba(168, 85, 247, ${0.55 + intensity * 0.35})`
        : 'rgba(107, 33, 168, 0.78)';
      ctx.lineWidth = 2.8 * s;
      ctx.stroke();

      // Scale arc detail
      if (i % 2 === 0 && i > 3) {
        ctx.beginPath();
        ctx.arc((p1.x + p2.x) * 0.5, (p1.y + p2.y) * 0.5, p1.r * 0.45, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(255, 80, 100, 0.32)';
        ctx.lineWidth = 1.0 * s;
        ctx.stroke();
      }

      // Dark Purple dorsal ridge spines
      if (i % 2 === 1 && i > 2) {
        const spBaseX = p1.x + nx * p1.r * 0.9;
        const spBaseY = p1.y + ny * p1.r * 0.9;
        const spTipX = spBaseX + (nx * 11 - (dx / len) * 6) * s;
        const spTipY = spBaseY + (ny * 11 - (dy / len) * 6) * s;
        ctx.beginPath();
        ctx.moveTo(spBaseX - (dx / len) * 4 * s, spBaseY - (dy / len) * 4 * s);
        ctx.lineTo(spTipX, spTipY);
        ctx.lineTo(spBaseX + (dx / len) * 4 * s, spBaseY + (dy / len) * 4 * s);
        ctx.closePath();
        ctx.fillStyle = p1.u > 0.72 ? '#7e22ce' : '#4c1d95';
        ctx.fill();
        ctx.strokeStyle = 'rgba(216, 180, 254, 0.35)';
        ctx.lineWidth = 0.7;
        ctx.stroke();
      }
    }

    // Front gripping climbing limbs
    const hindFront = spine[18];
    const foreFront = spine[35];

    drawClawedLimb(
      hindFront.x + 8 * s,
      hindFront.y,
      hindFront.x + 40 * s,
      hindFront.y - 20 * s + climbStrideB * 0.5,
      pillarX + 40 * s,
      hindFront.y - 46 * s + climbStrideB,
      s,
      false,
      true
    );

    drawClawedLimb(
      foreFront.x + 6 * s,
      foreFront.y,
      foreFront.x + 42 * s,
      foreFront.y - 26 * s + climbStrideA * 0.5,
      pillarX + 34 * s,
      foreFront.y - 54 * s + climbStrideA,
      s,
      true,
      true
    );

    // --- 4. Crimson & Dark-Purple Chinese Dragon Head ---
    const neckTop = spine[N];
    const headX = neckTop.x + 12 * s;
    const headY = neckTop.y - 10 * s;
    const headTilt = -0.24 - intensity * 0.1;

    const mxLocal = 38;
    const myLocal = 5;
    const mouthX = headX + (mxLocal * Math.cos(headTilt) - myLocal * Math.sin(headTilt)) * s;
    const mouthY = headY + (mxLocal * Math.sin(headTilt) + myLocal * Math.cos(headTilt)) * s;
    const fireAngle = headTilt + 0.05;

    ctx.save();
    ctx.translate(headX, headY);
    ctx.scale(s, s);
    ctx.rotate(headTilt);

    // Flowing Wild Dark-Purple & Crimson Neck Mane
    ctx.beginPath();
    ctx.moveTo(-6, -12);
    ctx.lineTo(-42, -32);
    ctx.lineTo(-26, -16);
    ctx.lineTo(-52, -16);
    ctx.lineTo(-28, -2);
    ctx.lineTo(-48, 12);
    ctx.lineTo(-18, 12);
    ctx.lineTo(-34, 28);
    ctx.lineTo(-6, 16);
    ctx.closePath();
    const maneGrad = ctx.createLinearGradient(-52, -25, -4, 15);
    maneGrad.addColorStop(0, '#3b0764');
    maneGrad.addColorStop(0.5, '#6b21a8');
    maneGrad.addColorStop(1, '#be123c');
    ctx.fillStyle = maneGrad;
    ctx.fill();

    // Branching Stag Antlers (Dark Purple with Lavender Highlights)
    ctx.strokeStyle = '#7e22ce';
    ctx.lineCap = 'round';
    ctx.lineWidth = 3.6;
    ctx.beginPath();
    ctx.moveTo(-4, -14);
    ctx.quadraticCurveTo(-24, -40, -56, -54);
    ctx.moveTo(-24, -36);
    ctx.quadraticCurveTo(-20, -56, -34, -68);
    ctx.moveTo(-38, -46);
    ctx.quadraticCurveTo(-48, -62, -64, -66);
    ctx.stroke();

    ctx.strokeStyle = '#d8b4fe';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(2, -14);
    ctx.quadraticCurveTo(-16, -36, -42, -48);
    ctx.moveTo(-18, -32);
    ctx.quadraticCurveTo(-12, -48, -24, -58);
    ctx.stroke();

    // Glowing Throat Fire Core
    const throatGlow = ctx.createRadialGradient(28, 5, 1, 30, 5, 28);
    throatGlow.addColorStop(0, `rgba(255, 255, 255, ${0.75 + intensity * 0.25})`);
    throatGlow.addColorStop(0.35, `rgba(16, 185, 129, ${0.65 + intensity * 0.35})`);
    throatGlow.addColorStop(1, 'rgba(107, 33, 168, 0)');
    ctx.fillStyle = throatGlow;
    ctx.beginPath();
    ctx.arc(30, 5, 28, 0, Math.PI * 2);
    ctx.fill();

    // Articulated Lower Jaw
    ctx.save();
    ctx.translate(2, 7);
    ctx.rotate(jawOpen);

    ctx.beginPath();
    ctx.moveTo(-6, -3);
    ctx.lineTo(54, 1);
    ctx.quadraticCurveTo(58, 8, 46, 11);
    ctx.quadraticCurveTo(18, 13, -8, 10);
    ctx.closePath();
    ctx.fillStyle = '#881337';
    ctx.fill();
    ctx.strokeStyle = `rgba(168, 85, 247, ${0.5 + intensity * 0.4})`;
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // Dark-purple chin beard
    ctx.beginPath();
    ctx.moveTo(18, 11);
    ctx.lineTo(-10, 24);
    ctx.lineTo(4, 11);
    ctx.closePath();
    ctx.fillStyle = '#581c87';
    ctx.fill();

    // Lower fangs
    ctx.fillStyle = '#f3e8ff';
    [16, 28, 40, 49].forEach((fx, idx) => {
      const fh = idx === 3 ? 8 : 5.5;
      ctx.beginPath();
      ctx.moveTo(fx - 2.3, 0);
      ctx.lineTo(fx, -fh);
      ctx.lineTo(fx + 2.3, 0);
      ctx.closePath();
      ctx.fill();
    });
    ctx.restore();

    // Upper Skull & Snout (Crimson Red with Dark Purple Trim)
    ctx.beginPath();
    ctx.moveTo(-12, 4);
    ctx.quadraticCurveTo(-8, -16, 12, -18);
    ctx.lineTo(28, -14);
    ctx.lineTo(50, -11);
    ctx.quadraticCurveTo(62, -20, 68, -12);
    ctx.quadraticCurveTo(72, -4, 65, 4);
    ctx.lineTo(10, 4);
    ctx.closePath();

    const skullGrad = ctx.createLinearGradient(-10, -18, 70, 5);
    skullGrad.addColorStop(0, '#581c87');
    skullGrad.addColorStop(0.35, '#991b1b');
    skullGrad.addColorStop(0.75, '#dc143c');
    skullGrad.addColorStop(1, '#f43f5e');
    ctx.fillStyle = skullGrad;
    ctx.fill();
    ctx.strokeStyle = `rgba(192, 132, 252, ${0.5 + intensity * 0.4})`;
    ctx.lineWidth = 1.3;
    ctx.stroke();

    // Dark-Purple Flame Eyebrow Crest
    ctx.beginPath();
    ctx.moveTo(4, -15);
    ctx.lineTo(-8, -25);
    ctx.lineTo(8, -20);
    ctx.lineTo(20, -24);
    ctx.lineTo(24, -14);
    ctx.closePath();
    ctx.fillStyle = '#4c1d95';
    ctx.fill();

    // Upper fangs
    ctx.fillStyle = '#f3e8ff';
    [18, 30, 42, 54, 62].forEach((fx, idx) => {
      const fh = idx >= 3 ? 8 : 5.5;
      ctx.beginPath();
      ctx.moveTo(fx - 2.3, 3.5);
      ctx.lineTo(fx, 3.5 + fh);
      ctx.lineTo(fx + 2.3, 3.5);
      ctx.closePath();
      ctx.fill();
    });

    // Long Flowing Whiskers (Purple-lit)
    const wWave1 = Math.sin(t * 4.2) * 14;
    const wWave2 = Math.cos(t * 3.8) * 12;
    ctx.save();
    ctx.strokeStyle = 'rgba(192, 132, 252, 0.88)';
    ctx.lineWidth = 1.9;
    ctx.beginPath();
    ctx.moveTo(58, -6);
    ctx.bezierCurveTo(32, -32 + wWave1 * 0.5, -18, -36 + wWave1, -68, -20 - wWave1 * 0.7);
    ctx.moveTo(56, -2);
    ctx.bezierCurveTo(26, 20 + wWave2 * 0.5, -18, 28 + wWave2, -62, 16 - wWave2 * 0.6);
    ctx.stroke();
    ctx.restore();

    // Fierce Glowing Eye
    ctx.save();
    ctx.shadowColor = '#10b981';
    ctx.shadowBlur = 14;
    ctx.beginPath();
    ctx.moveTo(10, -8);
    ctx.quadraticCurveTo(18, -14, 26, -8);
    ctx.quadraticCurveTo(18, -3, 10, -8);
    ctx.closePath();
    ctx.fillStyle = '#34d399';
    ctx.fill();

    ctx.beginPath();
    ctx.arc(18, -8, 2.4, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.restore();

    ctx.restore();
    ctx.restore();

    return { mouthX, mouthY, fireAngle };
  }

  function drawFireBreath(mouthX, mouthY, fireAngle, s, intensity) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';

    const jetLen = (230 + intensity * 310) * s;
    const endX = mouthX + Math.cos(fireAngle) * jetLen;
    const endY = mouthY + Math.sin(fireAngle) * jetLen;

    // 1. Continuous plasma flame core jet
    const jetGrad = ctx.createLinearGradient(mouthX, mouthY, endX, endY);
    jetGrad.addColorStop(0, `rgba(255, 255, 255, ${0.78 * intensity + 0.15})`);
    jetGrad.addColorStop(0.2, `rgba(110, 231, 183, ${0.65 * intensity + 0.1})`);
    jetGrad.addColorStop(0.55, `rgba(16, 185, 129, ${0.35 * intensity})`);
    jetGrad.addColorStop(1, 'rgba(5, 150, 105, 0)');

    const nx = -Math.sin(fireAngle);
    const ny = Math.cos(fireAngle);
    const midX = (mouthX + endX) * 0.5;
    const midY = (mouthY + endY) * 0.5;
    const widthMid = (22 + intensity * 30) * s;

    ctx.beginPath();
    ctx.moveTo(mouthX - nx * 5 * s, mouthY - ny * 5 * s);
    ctx.quadraticCurveTo(midX - nx * widthMid, midY - ny * widthMid, endX, endY);
    ctx.quadraticCurveTo(midX + nx * widthMid, midY + ny * widthMid, mouthX + nx * 6 * s, mouthY + ny * 6 * s);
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
      p.vy -= 0.06 * s; // rising heat buoyancy
      p.vx *= 0.992;

      const radius = p.size * (0.65 + progress * 2.15);
      const alpha = (1 - progress) * (0.5 + intensity * 0.35);

      const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, radius);
      if (progress < 0.22) {
        g.addColorStop(0, `rgba(236, 253, 245, ${alpha})`);
        g.addColorStop(0.45, `rgba(52, 211, 153, ${alpha * 0.85})`);
        g.addColorStop(1, 'rgba(5, 150, 105, 0)');
      } else if (progress < 0.58) {
        g.addColorStop(0, `rgba(52, 211, 153, ${alpha * 0.9})`);
        g.addColorStop(0.5, `rgba(16, 185, 129, ${alpha * 0.6})`);
        g.addColorStop(1, 'rgba(4, 120, 87, 0)');
      } else {
        g.addColorStop(0, `rgba(5, 150, 105, ${alpha * 0.7})`);
        g.addColorStop(0.6, `rgba(6, 95, 70, ${alpha * 0.35})`);
        g.addColorStop(1, 'rgba(2, 44, 34, 0)');
      }

      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(p.x, p.y, radius, 0, Math.PI * 2);
      ctx.fill();
    }

    // 3. Flying emerald fire sparks & embers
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
      sp.vy -= 0.045 * s;

      const alpha = (1 - progress) * 0.95;
      ctx.fillStyle = progress < 0.4
        ? `rgba(167, 243, 208, ${alpha})`
        : `rgba(16, 185, 129, ${alpha})`;
      ctx.beginPath();
      ctx.arc(sp.x, sp.y, sp.size * (1 - progress * 0.5), 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  function animate() {
    time += 0.016;
    roarBoost = Math.max(0, roarBoost - 0.012);

    const waveCycle = (Math.sin(time * 0.95) + 1) * 0.5;
    const rawIntensity = 0.4 + Math.pow(waveCycle, 1.3) * 0.6;
    const intensity = Math.min(1.0, Math.max(rawIntensity, roarBoost));
    const jawOpen = 0.24 + intensity * 0.40;

    const s = Math.max(0.55, Math.min(1.12, Math.min(H / 415, W / 740)));
    const pillarX = Math.max(120 * s, Math.min(W * 0.25, 310));
    const baseY = H - 8 * s;

    ctx.clearRect(0, 0, W, H);

    const { mouthX, mouthY, fireAngle } = drawChineseDragon(pillarX, baseY, s, time, intensity, jawOpen);
    spawnFire(mouthX, mouthY, fireAngle, s, intensity);
    drawFireBreath(mouthX, mouthY, fireAngle, s, intensity);

    requestAnimationFrame(animate);
  }

  animate();
}

/* ==========================================================================
   DEMOS HUB // 3D ROTATING DOORS + SPACEBAR STOP/PLAY + PER-IMAGE POP-UPS
   ========================================================================== */
function initDemosHub() {
  const carousel = document.getElementById('revolving-carousel');
  const stage = document.getElementById('revolving-stage');
  const doors = Array.from(document.querySelectorAll('.revolving-door'));
  const pills = Array.from(document.querySelectorAll('.demo-index-pill'));
  const prevBtn = document.getElementById('demos-prev-btn');
  const nextBtn = document.getElementById('demos-next-btn');
  const toggleBtn = document.getElementById('demos-toggle-btn');
  const statusPill = document.getElementById('demos-status-pill');
  const statusText = document.getElementById('demos-spin-status');
  const windowsLayer = document.getElementById('demo-windows-layer');

  if (!carousel || !doors.length) return;

  const total = doors.length;
  const stepAngle = 360 / total;
  let currentAngle = 0;
  let targetAngle = null;
  let isRotating = true;
  let isMouseDragging = false;
  let dragVelocity = 0;
  let topWindowZ = 1205;
  let openedCount = 0;

  function getRadius() {
    return window.innerWidth <= 768 ? 155 : 225;
  }

  function layoutDoors() {
    const r = getRadius();
    doors.forEach((door, i) => {
      door.style.transform = `rotateY(${i * stepAngle}deg) translateZ(${r}px)`;
    });
  }
  layoutDoors();
  window.addEventListener('resize', layoutDoors);

  function updateRotationUI() {
    if (statusPill) statusPill.classList.toggle('paused', !isRotating);
    if (statusText) {
      statusText.textContent = isRotating
        ? 'DOORS: [ROTATING] — DRAG WITH MOUSE OR PRESS SPACEBAR'
        : 'DOORS: [STOPPED] — DRAG WITH MOUSE OR PRESS SPACEBAR';
    }
    if (toggleBtn) {
      toggleBtn.textContent = isRotating ? 'STOP [SPACE]' : 'ROTATE [SPACE]';
      toggleBtn.classList.toggle('is-paused', !isRotating);
    }
  }

  function toggleRotation() {
    isRotating = !isRotating;
    targetAngle = null;
    updateRotationUI();
    if (typeof playTone === 'function') {
      playTone(isRotating ? 660 : 420, 0.06);
    }
  }

  function getFrontDoorIndex() {
    const normalized = (((-currentAngle) % 360) + 360) % 360;
    return Math.round(normalized / stepAngle) % total;
  }

  function rotateToDoor(index) {
    const curIdx = getFrontDoorIndex();
    let delta = index - curIdx;
    if (delta > total / 2) delta -= total;
    if (delta < -total / 2) delta += total;
    targetAngle = currentAngle - delta * stepAngle;
    isRotating = false;
    updateRotationUI();
  }

  function stepDoor(dir) {
    const curIdx = getFrontDoorIndex();
    const nextIdx = (curIdx + dir + total) % total;
    rotateToDoor(nextIdx);
    if (typeof playTone === 'function') playTone(560, 0.05);
  }

  if (toggleBtn) toggleBtn.addEventListener('click', toggleRotation);
  if (prevBtn) prevBtn.addEventListener('click', () => stepDoor(-1));
  if (nextBtn) nextBtn.addEventListener('click', () => stepDoor(1));

  pills.forEach(pill => {
    pill.addEventListener('click', () => {
      const idx = parseInt(pill.getAttribute('data-door-target') || '0', 10);
      rotateToDoor(idx);
      if (typeof playTone === 'function') playTone(580, 0.05);
    });
    pill.addEventListener('dblclick', () => {
      const idx = parseInt(pill.getAttribute('data-door-target') || '0', 10);
      const door = doors[idx];
      if (door) openDemoWindowFromDoor(door);
    });
  });

  // Spacebar pauses / resumes rotating doors
  window.addEventListener('keydown', (e) => {
    if (e.code === 'Space' || e.key === ' ') {
      const active = document.activeElement;
      const tag = active ? active.tagName : '';
      if (
        tag === 'INPUT' ||
        tag === 'TEXTAREA' ||
        tag === 'SELECT' ||
        (active && (active.isContentEditable || active.id === 'vinyl-record'))
      ) {
        return;
      }
      const lightbox = document.getElementById('lightbox-modal');
      if (lightbox && lightbox.classList.contains('open')) return;

      e.preventDefault();
      toggleRotation();
    } else if (e.key === 'Escape' && windowsLayer) {
      const openWins = Array.from(windowsLayer.querySelectorAll('.demo-pop-window'));
      if (openWins.length) {
        openWins.sort((a, b) => parseInt(b.style.zIndex || '0', 10) - parseInt(a.style.zIndex || '0', 10));
        openWins[0].remove();
      }
    }
  });

  // Own floating pop-up window for each different demo image
  function focusWindow(win) {
    if (!windowsLayer) return;
    windowsLayer.querySelectorAll('.demo-pop-window').forEach(w => w.classList.remove('is-focused'));
    topWindowZ += 1;
    win.style.zIndex = String(topWindowZ);
    win.classList.add('is-focused');
  }

  function makeDraggable(win, handle) {
    let dragging = false;
    let startX = 0;
    let startY = 0;
    let origLeft = 0;
    let origTop = 0;

    handle.addEventListener('pointerdown', (e) => {
      if (e.target.closest('button')) return;
      dragging = true;
      focusWindow(win);
      const rect = win.getBoundingClientRect();
      startX = e.clientX;
      startY = e.clientY;
      origLeft = rect.left;
      origTop = rect.top;
      handle.setPointerCapture(e.pointerId);
    });

    handle.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const maxX = Math.max(0, window.innerWidth - win.offsetWidth);
      const maxY = Math.max(0, window.innerHeight - win.offsetHeight);
      const nextLeft = Math.max(0, Math.min(maxX, origLeft + (e.clientX - startX)));
      const nextTop = Math.max(0, Math.min(maxY, origTop + (e.clientY - startY)));
      win.style.left = `${nextLeft}px`;
      win.style.top = `${nextTop}px`;
    });

    handle.addEventListener('pointerup', () => {
      dragging = false;
    });
  }

  function openDemoWindowFromDoor(door) {
    if (!windowsLayer || !door) return;
    const now = Date.now();
    if (door._lastOpenedAt && now - door._lastOpenedAt < 250) return;
    door._lastOpenedAt = now;

    const id = door.getAttribute('data-demo-id') || 'demo';
    const src = door.getAttribute('data-demo-src') || '';
    const title = door.getAttribute('data-demo-title') || 'Demo Image';
    const res = door.getAttribute('data-demo-res') || 'PNG';
    const desc = door.getAttribute('data-demo-desc') || '';

    const existing = windowsLayer.querySelector(`.demo-pop-window[data-demo-window-id="${id}"]`);
    if (existing) {
      focusWindow(existing);
      if (typeof playTone === 'function') playTone(740, 0.06);
      return;
    }

    const win = document.createElement('div');
    win.className = 'demo-pop-window';
    win.setAttribute('data-demo-window-id', id);
    win.setAttribute('role', 'dialog');
    win.setAttribute('aria-label', `${title} Pop-Up Window`);

    const winW = Math.min(680, window.innerWidth - 32);
    const stagger = (openedCount % 5) * 26;
    openedCount += 1;
    const initLeft = Math.max(16, Math.min(window.innerWidth - winW - 16, Math.round((window.innerWidth - winW) / 2 + stagger - 40)));
    const initTop = Math.max(24, Math.min(window.innerHeight - 360, 68 + stagger));
    win.style.left = `${initLeft}px`;
    win.style.top = `${initTop}px`;

    win.innerHTML = `
      <div class="demo-pop-header">
        <span class="demo-pop-title">// DEMO WINDOW: ${title}</span>
        <div class="demo-pop-actions">
          <button type="button" class="demo-pop-btn demo-pop-zoom">ZOOM: [FIT]</button>
          <button type="button" class="demo-pop-close" aria-label="Close ${title} Window">&times;</button>
        </div>
      </div>
      <div class="demo-pop-body">
        <img src="${src}" alt="${title}" draggable="false" />
      </div>
      <div class="demo-pop-footer">
        <span>${desc}</span>
        <span>${res} // DRAG HEADER // ESC TO CLOSE</span>
      </div>
    `;

    windowsLayer.appendChild(win);
    focusWindow(win);

    const header = win.querySelector('.demo-pop-header');
    const closeBtn = win.querySelector('.demo-pop-close');
    const zoomBtn = win.querySelector('.demo-pop-zoom');
    const body = win.querySelector('.demo-pop-body');

    win.addEventListener('pointerdown', () => focusWindow(win));
    if (header) makeDraggable(win, header);
    if (closeBtn) closeBtn.addEventListener('click', () => win.remove());
    if (zoomBtn && body) {
      zoomBtn.addEventListener('click', () => {
        const zoomed = body.classList.toggle('zoomed');
        zoomBtn.textContent = zoomed ? 'ZOOM: [145%]' : 'ZOOM: [FIT]';
      });
    }

    if (typeof playTone === 'function') playTone(760, 0.08);
  }

  doors.forEach(door => {
    door.addEventListener('dblclick', (e) => {
      e.preventDefault();
      e.stopPropagation();
      openDemoWindowFromDoor(door);
    });
  });

  // Mouse drag rotation & reliable double-click/double-tap on the rotating doors stage
  if (stage) {
    let dragStartX = 0;
    let dragStartY = 0;
    let dragStartAngle = 0;
    let lastClientX = 0;
    let didDrag = false;
    let pointerCaptured = false;
    let downDoor = null;
    let lastTapTime = 0;
    let lastTapDoor = null;
    let lastTapX = 0;
    let lastTapY = 0;

    stage.addEventListener('dblclick', (e) => {
      const door = e.target && e.target.closest ? e.target.closest('.revolving-door') : null;
      if (door) {
        e.preventDefault();
        e.stopPropagation();
        openDemoWindowFromDoor(door);
      }
    });

    stage.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      isMouseDragging = true;
      didDrag = false;
      pointerCaptured = false;
      dragStartX = e.clientX;
      dragStartY = e.clientY;
      lastClientX = e.clientX;
      dragStartAngle = currentAngle;
      dragVelocity = 0;
      targetAngle = null;
      downDoor = e.target && e.target.closest ? e.target.closest('.revolving-door') : null;
    });

    stage.addEventListener('pointermove', (e) => {
      if (!isMouseDragging) return;
      const totalDx = e.clientX - dragStartX;
      const totalDy = e.clientY - dragStartY;
      if (!didDrag && Math.hypot(totalDx, totalDy) > 6) {
        didDrag = true;
        stage.classList.add('is-dragging');
        if (isRotating) {
          isRotating = false;
          updateRotationUI();
        }
        // Only capture the pointer once an actual drag starts so simple clicks/dblclicks hit the door element
        if (!pointerCaptured && stage.setPointerCapture) {
          try {
            stage.setPointerCapture(e.pointerId);
            pointerCaptured = true;
          } catch (_) {}
        }
      }
      if (didDrag) {
        const stepDx = e.clientX - lastClientX;
        dragVelocity = stepDx * 0.35;
        currentAngle = dragStartAngle + totalDx * 0.45;
      }
      lastClientX = e.clientX;
    });

    function endStageDrag(e) {
      if (!isMouseDragging) return;
      isMouseDragging = false;
      stage.classList.remove('is-dragging');
      if (pointerCaptured && stage.releasePointerCapture && e && e.pointerId !== undefined) {
        try { stage.releasePointerCapture(e.pointerId); } catch (_) {}
      }
      pointerCaptured = false;

      if (e && e.type === 'pointerup' && !didDrag) {
        const targetDoor = downDoor || (e.target && e.target.closest ? e.target.closest('.revolving-door') : null);
        const now = Date.now();
        if (
          targetDoor &&
          lastTapDoor === targetDoor &&
          now - lastTapTime <= 450 &&
          Math.hypot(e.clientX - lastTapX, e.clientY - lastTapY) <= 36
        ) {
          lastTapTime = 0;
          lastTapDoor = null;
          openDemoWindowFromDoor(targetDoor);
          return;
        }
        lastTapTime = now;
        lastTapDoor = targetDoor;
        lastTapX = e.clientX;
        lastTapY = e.clientY;
      }
    }

    stage.addEventListener('pointerup', endStageDrag);
    stage.addEventListener('pointercancel', endStageDrag);
  }

  // Animation loop for smooth 3D rotating doors
  function animateDoors() {
    if (!isMouseDragging) {
      if (Math.abs(dragVelocity) > 0.03) {
        currentAngle += dragVelocity;
        dragVelocity *= 0.93;
      } else {
        dragVelocity = 0;
        if (isRotating) {
          currentAngle -= 0.28;
        } else if (targetAngle !== null) {
          const diff = targetAngle - currentAngle;
          currentAngle += diff * 0.12;
          if (Math.abs(diff) < 0.08) {
            currentAngle = targetAngle;
            targetAngle = null;
          }
        }
      }
    }

    carousel.style.transform = `rotateY(${currentAngle}deg)`;

    const frontIdx = getFrontDoorIndex();
    doors.forEach((d, idx) => d.classList.toggle('is-front', idx === frontIdx));
    pills.forEach((p, idx) => p.classList.toggle('active', idx === frontIdx));

    requestAnimationFrame(animateDoors);
  }

  updateRotationUI();
  animateDoors();
}

/* ==========================================================================
   HUB DRAGONS // CRIMSON RED & DARK PURPLE CHINESE DRAGONS AT EACH HUB
   ========================================================================== */
function initHubDragons() {
  const hubIds = ['works', 'demos', 'lab', 'capabilities', 'about', 'contact'];
  const entries = [];

  hubIds.forEach((id, idx) => {
    const sec = document.getElementById(id);
    if (!sec) return;
    sec.setAttribute('data-hub-dragon', 'true');
    const canvas = document.createElement('canvas');
    canvas.className = 'hub-dragon-canvas';
    canvas.setAttribute('aria-hidden', 'true');
    sec.appendChild(canvas);
    entries.push({
      sec,
      canvas,
      ctx: canvas.getContext('2d'),
      phase: idx * 1.15,
      visible: true,
      w: 230,
      h: 145
    });
  });

  if (!entries.length) return;

  function resizeAll() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    entries.forEach(item => {
      const w = item.canvas.clientWidth || 230;
      const h = item.canvas.clientHeight || 145;
      item.w = w;
      item.h = h;
      item.canvas.width = Math.floor(w * dpr);
      item.canvas.height = Math.floor(h * dpr);
      item.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    });
  }
  resizeAll();
  window.addEventListener('resize', resizeAll);

  if (typeof IntersectionObserver !== 'undefined') {
    const obs = new IntersectionObserver((items) => {
      items.forEach(entry => {
        const match = entries.find(e => e.sec === entry.target);
        if (match) match.visible = entry.isIntersecting;
      });
    }, { rootMargin: '120px' });
    entries.forEach(e => obs.observe(e.sec));
  }

  let time = 0;

  function drawHubChineseDragon(item) {
    const { ctx, w, h, phase } = item;
    const s = Math.min(w / 230, h / 145);
    const t = time + phase;
    ctx.clearRect(0, 0, w, h);

    // Sinuous Chinese dragon coiling across the top-right corner of the hub
    const N = 26;
    const spine = [];
    for (let i = 0; i <= N; i++) {
      const u = i / N;
      const sx = (26 + u * 145) * s;
      const sy = (108 - u * 56 + Math.sin(u * Math.PI * 2.2 - t * 2.8) * 14) * s;
      const r = (2.5 + Math.sin(Math.pow(u, 0.7) * Math.PI) * 7.5) * s;
      spine.push({ x: sx, y: sy, r, u });
    }

    // Crimson & Dark Purple serpentine body
    for (let i = 0; i < N; i++) {
      const p1 = spine[i];
      const p2 = spine[i + 1];
      const dx = p2.x - p1.x;
      const dy = p2.y - p1.y;
      const len = Math.hypot(dx, dy) || 1;
      const nx = -dy / len;
      const ny = dx / len;

      ctx.beginPath();
      ctx.moveTo(p1.x + nx * p1.r, p1.y + ny * p1.r);
      ctx.lineTo(p2.x + nx * p2.r, p2.y + ny * p2.r);
      ctx.lineTo(p2.x - nx * p2.r, p2.y - ny * p2.r);
      ctx.lineTo(p1.x - nx * p1.r, p1.y - ny * p1.r);
      ctx.closePath();

      const grad = ctx.createLinearGradient(p1.x, p1.y - p1.r, p1.x, p1.y + p1.r);
      grad.addColorStop(0, '#dc143c');
      grad.addColorStop(0.65, '#991b1b');
      grad.addColorStop(1, '#3b0764');
      ctx.fillStyle = grad;
      ctx.fill();

      // Dark purple belly accent
      ctx.beginPath();
      ctx.moveTo(p1.x - nx * p1.r * 0.9, p1.y - ny * p1.r * 0.9);
      ctx.lineTo(p2.x - nx * p2.r * 0.9, p2.y - ny * p2.r * 0.9);
      ctx.strokeStyle = 'rgba(168, 85, 247, 0.65)';
      ctx.lineWidth = 1.4 * s;
      ctx.stroke();

      // Dorsal dark purple ridge spines
      if (i % 2 === 1 && i > 2) {
        const bx = p1.x + nx * p1.r * 0.95;
        const by = p1.y + ny * p1.r * 0.95;
        ctx.beginPath();
        ctx.moveTo(bx - 2 * s, by);
        ctx.lineTo(bx + nx * 5.5 * s, by + ny * 5.5 * s);
        ctx.lineTo(bx + 2 * s, by);
        ctx.closePath();
        ctx.fillStyle = '#6b21a8';
        ctx.fill();
      }
    }

    // Tail plume
    const t0 = spine[0];
    ctx.beginPath();
    ctx.moveTo(t0.x, t0.y);
    ctx.quadraticCurveTo(t0.x - 14 * s, t0.y + 6 * s, t0.x - 20 * s, t0.y - 4 * s);
    ctx.quadraticCurveTo(t0.x - 8 * s, t0.y - 5 * s, t0.x, t0.y - 2 * s);
    ctx.closePath();
    ctx.fillStyle = '#7e22ce';
    ctx.fill();

    // Chinese Dragon Head
    const top = spine[N];
    ctx.save();
    ctx.translate(top.x + 2 * s, top.y);
    ctx.scale(s, s);
    ctx.rotate(-0.18 + Math.sin(t * 2.2) * 0.06);

    // Dark-purple mane
    ctx.beginPath();
    ctx.moveTo(-4, -5);
    ctx.lineTo(-18, -14);
    ctx.lineTo(-10, -3);
    ctx.lineTo(-20, 4);
    ctx.lineTo(-4, 6);
    ctx.closePath();
    ctx.fillStyle = '#581c87';
    ctx.fill();

    // Antlers
    ctx.strokeStyle = '#a855f7';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-2, -6);
    ctx.quadraticCurveTo(-12, -18, -24, -22);
    ctx.moveTo(-11, -15);
    ctx.lineTo(-13, -25);
    ctx.stroke();

    // Crimson snout & open jaw
    ctx.beginPath();
    ctx.moveTo(-5, 2);
    ctx.quadraticCurveTo(-2, -8, 10, -7);
    ctx.lineTo(24, -4);
    ctx.quadraticCurveTo(28, -8, 30, -2);
    ctx.lineTo(24, 3);
    ctx.lineTo(2, 3);
    ctx.closePath();
    ctx.fillStyle = '#dc143c';
    ctx.fill();

    // Lower jaw
    ctx.beginPath();
    ctx.moveTo(0, 4);
    ctx.lineTo(22, 9);
    ctx.lineTo(18, 13);
    ctx.lineTo(-2, 8);
    ctx.closePath();
    ctx.fillStyle = '#881337';
    ctx.fill();

    // Flowing whiskers
    ctx.strokeStyle = 'rgba(216, 180, 254, 0.85)';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(24, -1);
    ctx.quadraticCurveTo(10, -14 + Math.sin(t * 4) * 4, -14, -8);
    ctx.moveTo(23, 2);
    ctx.quadraticCurveTo(8, 12 + Math.cos(t * 4) * 4, -12, 10);
    ctx.stroke();

    // Glowing eye
    ctx.beginPath();
    ctx.arc(8, -3, 1.8, 0, Math.PI * 2);
    ctx.fillStyle = '#f43f5e';
    ctx.fill();

    // Subtle crimson-purple fire puff from jaws
    const puffGrad = ctx.createRadialGradient(26, 5, 1, 34, 5, 16);
    puffGrad.addColorStop(0, 'rgba(244, 63, 94, 0.85)');
    puffGrad.addColorStop(0.5, 'rgba(147, 51, 234, 0.45)');
    puffGrad.addColorStop(1, 'rgba(88, 28, 135, 0)');
    ctx.fillStyle = puffGrad;
    ctx.beginPath();
    ctx.arc(32, 5, 16, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  function animateHubs() {
    time += 0.016;
    entries.forEach(item => {
      if (item.visible) drawHubChineseDragon(item);
    });
    requestAnimationFrame(animateHubs);
  }

  animateHubs();
}

/* ==========================================================================
   TAPED PAPER & INTERACTIVE PEEL ENGINE (image project.png)
   ========================================================================== */
function initPaperPeel() {
  const stages = Array.from(document.querySelectorAll('[data-peel-stage]'));
  if (!stages.length) return;

  const controllers = new Map();

  stages.forEach(stage => {
    const frontSheet = stage.querySelector('.paper-front-sheet');
    const curlBack = stage.querySelector('.paper-curl-back');
    const shadow = stage.querySelector('.paper-peel-shadow');
    const handle = stage.querySelector('.paper-peel-handle');
    if (!frontSheet || !curlBack || !handle) return;

    let peel = 0;        // 0 (flat) .. 0.92 (peeled back)
    let targetPeel = 0;
    let angleBias = 0;   // -0.25 .. 0.25 based on drag angle
    let isDragging = false;
    let rafId = null;

    function renderPeel() {
      const w = stage.clientWidth || 400;
      const h = stage.clientHeight || 340;

      if (peel <= 0.004) {
        frontSheet.style.clipPath = 'none';
        curlBack.style.opacity = '0';
        curlBack.style.clipPath = 'none';
        if (shadow) shadow.style.opacity = '0';
        handle.style.opacity = '1';
        return;
      }

      const cutX = Math.min(0.96, Math.max(0.02, peel * (0.94 + angleBias)));
      const cutY = Math.min(0.96, Math.max(0.02, peel * (0.94 - angleBias)));

      const axPct = (1 - cutX) * 100;
      const byPct = (1 - cutY) * 100;

      // Clip front drawing along the fold crease
      frontSheet.style.clipPath = `polygon(0% 0%, 100% 0%, 100% ${byPct}%, ${axPct}% 100%, 0% 100%)`;

      // Compute exact reflection of bottom-right corner (w, h) across fold line A->B
      const ax = w * (1 - cutX);
      const ay = h;
      const bx = w;
      const by = h * (1 - cutY);
      const vx = bx - ax;
      const vy = by - ay;
      const lenSq = vx * vx + vy * vy || 1;
      const t = ((w - ax) * vx + (h - ay) * vy) / lenSq;
      const fx = ax + t * vx;
      const fy = ay + t * vy;
      const cxPct = ((2 * fx - w) / w) * 100;
      const cyPct = ((2 * fy - h) / h) * 100;

      curlBack.style.opacity = '1';
      curlBack.style.clipPath = `polygon(${axPct}% 100%, 100% ${byPct}%, ${cxPct}% ${cyPct}%)`;

      if (shadow) {
        shadow.style.opacity = String(Math.min(0.9, peel * 0.95));
      }
      handle.style.opacity = peel > 0.15 ? '0.2' : '1';
    }

    function stepAnimation() {
      if (!isDragging) {
        const diff = targetPeel - peel;
        if (Math.abs(diff) < 0.003) {
          peel = targetPeel;
          renderPeel();
          rafId = null;
          return;
        }
        peel += diff * 0.16;
        renderPeel();
        rafId = requestAnimationFrame(stepAnimation);
      } else {
        rafId = null;
      }
    }

    function updateButtons() {
      if (!stage.id) return;
      document.querySelectorAll(`[data-peel-toggle="${stage.id}"]`).forEach(btn => {
        const peeled = targetPeel > 0.4;
        btn.textContent = peeled ? 'FLATTEN PAPER' : 'PEEL PAPER';
        btn.classList.toggle('active', peeled);
      });
    }

    function setPeelTarget(val) {
      targetPeel = Math.max(0, Math.min(0.9, val));
      updateButtons();
      if (!rafId) rafId = requestAnimationFrame(stepAnimation);
    }

    function updateFromPointer(clientX, clientY) {
      const rect = stage.getBoundingClientRect();
      const relX = Math.max(0, Math.min(rect.width, clientX - rect.left));
      const relY = Math.max(0, Math.min(rect.height, clientY - rect.top));
      const dx = (rect.width - relX) / (rect.width || 1);
      const dy = (rect.height - relY) / (rect.height || 1);
      peel = Math.max(0.02, Math.min(0.9, (dx + dy) * 0.58));
      targetPeel = peel;
      angleBias = Math.max(-0.22, Math.min(0.22, (dx - dy) * 0.35));
      renderPeel();
      updateButtons();
    }

    handle.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      e.stopPropagation();
      isDragging = true;
      handle.setPointerCapture(e.pointerId);
      updateFromPointer(e.clientX, e.clientY);
    });

    handle.addEventListener('pointermove', (e) => {
      if (!isDragging) return;
      updateFromPointer(e.clientX, e.clientY);
    });

    function endDrag() {
      if (!isDragging) return;
      isDragging = false;
      // Keep peeled open if pulled far enough, otherwise gently flatten back
      setPeelTarget(peel > 0.32 ? Math.max(0.68, peel) : 0);
    }

    handle.addEventListener('pointerup', endDrag);
    handle.addEventListener('pointercancel', endDrag);

    // Subtle initial curl preview when hovering bottom-right corner
    handle.addEventListener('mouseenter', () => {
      if (!isDragging && peel < 0.08) setPeelTarget(0.14);
    });
    handle.addEventListener('mouseleave', () => {
      if (!isDragging && targetPeel < 0.25) setPeelTarget(0);
    });

    controllers.set(stage.id, {
      toggle: () => setPeelTarget(targetPeel > 0.4 ? 0 : 0.78),
      reset: () => setPeelTarget(0)
    });

    window.addEventListener('resize', renderPeel);
    renderPeel();
  });

  document.querySelectorAll('[data-peel-toggle]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const targetId = btn.getAttribute('data-peel-toggle');
      const ctrl = controllers.get(targetId);
      if (ctrl) {
        ctrl.toggle();
        if (typeof playTone === 'function') playTone(520, 0.06);
      }
    });
  });
}

/* ==========================================================================
   SCROLL-DRIVEN TYPEWRITER TEXT & MEDIA POP-UP REVEAL
   ========================================================================== */
function initScrollTypewriterAndPopups() {
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return;
  }

  // 1. Scroll Pop-Up Media & Images
  const mediaTargets = Array.from(document.querySelectorAll(
    '.project-visual-preview, #artwork-model-viewer, .artwork-main-stage .paper-peel-stage, .side-preview-thumb, .turntable-platter, .lab-viewport'
  ));
  const doorMediaEls = Array.from(document.querySelectorAll('#revolving-stage .door-media'));
  const revolvingStage = document.getElementById('revolving-stage');

  mediaTargets.forEach((el, idx) => {
    el.classList.add('scroll-pop-media');
    if (el.classList.contains('project-visual-preview')) {
      el.style.setProperty('--pop-delay', `${(idx % 3) * 85}ms`);
    }
  });

  doorMediaEls.forEach((el, idx) => {
    el.classList.add('scroll-pop-media');
    el.style.setProperty('--pop-delay', `${idx * 85}ms`);
  });

  function popMediaElement(el) {
    if (!el || el.classList.contains('is-popped')) return;
    requestAnimationFrame(() => el.classList.add('is-popped'));
  }

  function popAllDoors() {
    doorMediaEls.forEach(popMediaElement);
  }

  if (typeof IntersectionObserver !== 'undefined') {
    const mediaObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        const isAbove = !entry.isIntersecting && entry.boundingClientRect.bottom < 0;
        if (entry.isIntersecting || isAbove) {
          if (entry.target === revolvingStage) {
            popAllDoors();
          } else {
            popMediaElement(entry.target);
          }
          mediaObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -30px 0px' });

    mediaTargets.forEach(el => mediaObserver.observe(el));
    if (revolvingStage) mediaObserver.observe(revolvingStage);
  } else {
    mediaTargets.forEach(popMediaElement);
    popAllDoors();
  }

  // 2. Letter-by-Letter Typewriter Reveal (Entry Hero + Scroll Sections)
  function prepareTypeTarget(el) {
    if (!el || el.dataset.typePrepared === '1') return null;
    el.dataset.typePrepared = '1';

    const isPre = el.tagName === 'PRE' || Boolean(el.closest('pre'));
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null);
    const rawNodes = [];
    let node;
    while ((node = walker.nextNode())) {
      rawNodes.push(node);
    }

    const segments = [];
    rawNodes.forEach((n, idx) => {
      let text = n.nodeValue || '';
      if (!isPre) {
        text = text.replace(/\s+/g, ' ');
        if (idx === 0) text = text.replace(/^\s+/, '');
        if (idx === rawNodes.length - 1) text = text.replace(/\s+$/, '');
      }
      if (text.length > 0) {
        segments.push({ node: n, fullText: text });
      } else {
        n.nodeValue = '';
      }
    });

    const totalChars = segments.reduce((sum, s) => sum + s.fullText.length, 0);
    if (!totalChars) return null;

    const rect = el.getBoundingClientRect();
    if (rect.height > 0) {
      el.style.minHeight = `${Math.ceil(rect.height)}px`;
    }

    segments.forEach(s => { s.node.nodeValue = ''; });

    return { el, segments, totalChars, isPre, started: false, done: false };
  }

  function revealImmediate(entry) {
    if (!entry || entry.done) return;
    entry.started = true;
    entry.done = true;
    entry.segments.forEach(s => { s.node.nodeValue = s.fullText; });
    const oldCaret = entry.el.querySelector(':scope > .typing-caret');
    if (oldCaret) oldCaret.remove();
    entry.el.style.minHeight = '';
  }

  function runTypeEntry(entry, msPerChar) {
    return new Promise((resolve) => {
      if (!entry || entry.done) {
        resolve();
        return;
      }
      entry.started = true;

      const caret = document.createElement('span');
      caret.className = 'typing-caret';
      caret.setAttribute('aria-hidden', 'true');
      entry.el.appendChild(caret);

      let segIdx = 0;
      let charIdx = 0;
      let lastTime = performance.now();
      let acc = 0;

      function step(now) {
        if (entry.done) {
          resolve();
          return;
        }

        const dt = Math.min(60, now - lastTime);
        lastTime = now;
        acc += dt;

        while (acc >= msPerChar && segIdx < entry.segments.length) {
          acc -= msPerChar;
          const seg = entry.segments[segIdx];
          charIdx += 1;
          while (charIdx < seg.fullText.length && /\s/.test(seg.fullText[charIdx - 1])) {
            charIdx += 1;
          }
          seg.node.nodeValue = seg.fullText.slice(0, charIdx);
          if (charIdx >= seg.fullText.length) {
            segIdx += 1;
            charIdx = 0;
          }
        }

        if (segIdx >= entry.segments.length) {
          entry.done = true;
          caret.remove();
          entry.el.style.minHeight = '';
          resolve();
          return;
        }

        requestAnimationFrame(step);
      }

      requestAnimationFrame(step);
    });
  }

  function computeCharSpeed(entry) {
    if (entry.isPre) return 5;
    if (entry.totalChars <= 24) return 26;
    if (entry.totalChars <= 60) return 18;
    if (entry.totalChars <= 130) return 12;
    return 8;
  }

  async function typeSequence(entries) {
    for (const entry of entries) {
      if (!entry || entry.done) continue;
      await runTypeEntry(entry, computeCharSpeed(entry));
    }
  }

  function buildGroup(container, selectors) {
    if (!container) return [];
    const items = [];
    selectors.forEach(sel => {
      container.querySelectorAll(sel).forEach(el => {
        const prepared = prepareTypeTarget(el);
        if (prepared) items.push(prepared);
      });
    });
    return items;
  }

  // Hero entry typing sequence (runs immediately on site load)
  const heroEl = document.getElementById('hero');
  const heroPrimarySeq = buildGroup(heroEl, [
    '.status-badge > span:last-child',
    '.hero-title',
    '.hero-subtitle',
    '.hero-desc'
  ]);
  const heroMetrics = buildGroup(heroEl, ['.metric-label']);

  if (heroPrimarySeq.length) {
    typeSequence(heroPrimarySeq);
  }
  heroMetrics.forEach((entry, idx) => {
    setTimeout(() => runTypeEntry(entry, 20), 220 + idx * 90);
  });

  // Scroll-triggered typing groups for sections, cards, about, terminal & contact
  const scrollGroups = [];

  document.querySelectorAll('.section-header').forEach(header => {
    const entries = buildGroup(header, ['.section-num', 'h2', 'p']);
    if (entries.length) scrollGroups.push({ trigger: header, entries, triggered: false });
  });

  document.querySelectorAll('.project-card').forEach(card => {
    const entries = buildGroup(card, ['.project-category', '.project-title', '.project-desc']);
    if (entries.length) scrollGroups.push({ trigger: card, entries, triggered: false });
  });

  if (revolvingStage) {
    const doorTitles = buildGroup(revolvingStage, ['.door-footer h3']);
    if (doorTitles.length) {
      scrollGroups.push({ trigger: revolvingStage, entries: doorTitles, triggered: false, parallel: true });
    }
  }

  document.querySelectorAll('.skill-category-card').forEach(card => {
    const entries = buildGroup(card, ['h3', 'p']);
    if (entries.length) scrollGroups.push({ trigger: card, entries, triggered: false });
  });

  const aboutText = document.querySelector('.about-text');
  if (aboutText) {
    const entries = buildGroup(aboutText, [':scope > p', '.highlight-box h4', '.highlight-box p']);
    if (entries.length) scrollGroups.push({ trigger: aboutText, entries, triggered: false });
  }

  const aboutCode = document.querySelector('.about-card-terminal .terminal-code-body');
  if (aboutCode) {
    const prepared = prepareTypeTarget(aboutCode);
    if (prepared) scrollGroups.push({ trigger: aboutCode, entries: [prepared], triggered: false });
  }

  const contactCard = document.querySelector('.contact-card');
  if (contactCard) {
    const entries = buildGroup(contactCard, ['.mono-label', 'h2', 'p']);
    if (entries.length) scrollGroups.push({ trigger: contactCard, entries, triggered: false });
  }

  const groupByTrigger = new Map();
  scrollGroups.forEach(g => groupByTrigger.set(g.trigger, g));

  function activateGroup(group, immediate) {
    if (!group || group.triggered) return;
    group.triggered = true;
    if (immediate) {
      group.entries.forEach(revealImmediate);
    } else if (group.parallel) {
      group.entries.forEach((entry, idx) => {
        setTimeout(() => runTypeEntry(entry, computeCharSpeed(entry)), idx * 75);
      });
    } else {
      typeSequence(group.entries);
    }
  }

  if (typeof IntersectionObserver !== 'undefined') {
    const textObserver = new IntersectionObserver((obsEntries) => {
      obsEntries.forEach(obsEntry => {
        const group = groupByTrigger.get(obsEntry.target);
        if (!group) return;
        const isAbove = !obsEntry.isIntersecting && obsEntry.boundingClientRect.bottom < 0;
        if (obsEntry.isIntersecting || isAbove) {
          activateGroup(group, isAbove);
          textObserver.unobserve(obsEntry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -30px 0px' });

    scrollGroups.forEach(g => textObserver.observe(g.trigger));
  } else {
    scrollGroups.forEach(g => activateGroup(g, true));
  }
}
