/**
 * ==========================================================================
 * MAIN JAVASCRIPT - Gonzalo Roberto Vargas Alpas Landing Page
 * ==========================================================================
 * Responsibilities:
 * 1. Staggered construction montage animation on page load
 * 2. Copy email to clipboard with toast notification
 * 3. Interactive 3D isometric scene parallax (pointer move)
 * 4. Dynamic footer year updater
 * 5. Accessibility and keyboard interactions
 */

document.addEventListener('DOMContentLoaded', () => {
  initDynamicYear();
  initCopyActions();
  initSceneParallax();
  initMontageAnimation();
});

/**
 * 1. Dynamic Footer Year
 */
function initDynamicYear() {
  const yearElement = document.getElementById('current-year');
  if (yearElement) {
    yearElement.textContent = new Date().getFullYear();
  }
}

/**
 * 2. Copy Actions (Email) with Visual Toast Feedback
 */
function initCopyActions() {
  const copyBtn = document.querySelector('.contact-card__copy-btn');
  const toast = document.getElementById('toast-notification');
  let toastTimer = null;

  if (!copyBtn || !toast) return;

  copyBtn.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();

    const emailToCopy = 'gonzalo.vargas.alpas@gmail.com';

    navigator.clipboard.writeText(emailToCopy).then(() => {
      showToast('¡Correo copiado al portapapeles!');
    }).catch(() => {
      // Fallback
      const tempInput = document.createElement('input');
      tempInput.value = emailToCopy;
      document.body.appendChild(tempInput);
      tempInput.select();
      document.execCommand('copy');
      document.body.removeChild(tempInput);
      showToast('¡Correo copiado al portapapeles!');
    });
  });

  function showToast(message) {
    const toastText = toast.querySelector('.toast__text');
    if (toastText) toastText.textContent = message;

    toast.classList.add('show');
    clearTimeout(toastTimer);

    toastTimer = setTimeout(() => {
      toast.classList.remove('show');
    }, 2800);
  }
}

/**
 * 3. Interactive 3D Isometric Scene Parallax
 */
function initSceneParallax() {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReducedMotion) return;

  const stage = document.querySelector('.scene-stage');
  const viewport = document.querySelector('.scene-viewport');

  if (!stage || !viewport) return;

  // Track mouse coordinates for smooth tilt interpolation
  let mouseX = 0;
  let mouseY = 0;
  let currentTiltX = 60;
  let currentTiltZ = -45;
  let isHovering = false;
  let animFrameId = null;

  viewport.addEventListener('mouseenter', () => {
    isHovering = true;
    requestAnimationFrame(updateTilt);
  });

  viewport.addEventListener('mouseleave', () => {
    isHovering = false;
    // Return smoothly to default isometric angles
    currentTiltX = 60;
    currentTiltZ = -45;
    stage.style.transform = `rotateX(${currentTiltX}deg) rotateZ(${currentTiltZ}deg)`;
  });

  viewport.addEventListener('mousemove', (e) => {
    const rect = viewport.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5; // -0.5 to 0.5
    const y = (e.clientY - rect.top) / rect.height - 0.5;

    mouseX = x;
    mouseY = y;
  });

  function updateTilt() {
    if (!isHovering) return;

    const targetTiltX = 60 - mouseY * 15;
    const targetTiltZ = -45 + mouseX * 20;

    currentTiltX += (targetTiltX - currentTiltX) * 0.1;
    currentTiltZ += (targetTiltZ - currentTiltZ) * 0.1;

    // Apply scale for mobile or tablet if needed
    const isMobile = window.innerWidth < 768;
    const isTablet = window.innerWidth >= 768 && window.innerWidth < 1024;
    const scale = isMobile ? 0.68 : (isTablet ? 0.85 : 1);

    stage.style.transform = `scale(${scale}) rotateX(${currentTiltX}deg) rotateZ(${currentTiltZ}deg)`;

    animFrameId = requestAnimationFrame(updateTilt);
  }
}

/**
 * 4. Staggered Construction Montage Animation on Initial Load
 */
function initMontageAnimation() {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReducedMotion) return;

  const animSequence = [
    { selector: '.logo-wrapper', delay: 100 },
    { selector: '.hero-kicker-wrapper', delay: 250 },
    { selector: '.word--gonzalo', delay: 350 },
    { selector: '.word--roberto', delay: 450 },
    { selector: '.word--vargas', delay: 550 },
    { selector: '.word--alpas', delay: 650 },
    { selector: '.academic-badge', delay: 750, stagger: 100 },
    { selector: '.contact-card', delay: 950, stagger: 120 },
    { selector: '.isometric-scene-section', delay: 1100 }
  ];

  // Set initial hidden styling via JS so JS-disabled browsers still render content
  animSequence.forEach(item => {
    const elements = document.querySelectorAll(item.selector);
    elements.forEach((el, index) => {
      el.style.opacity = '0';
      el.style.transform = 'translateY(18px)';
      el.style.transition = 'opacity 0.5s cubic-bezier(0.34, 1.56, 0.64, 1), transform 0.5s cubic-bezier(0.34, 1.56, 0.64, 1)';
      
      const totalDelay = item.delay + (item.stagger ? item.stagger * index : 0);
      
      setTimeout(() => {
        el.style.opacity = '1';
        el.style.transform = 'translateY(0)';
      }, totalDelay);
    });
  });
}
