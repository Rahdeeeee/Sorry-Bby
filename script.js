/* =====================================================
   ELEMENTS
===================================================== */
const page1     = document.getElementById('page1');
const page2     = document.getElementById('page2');
const card1     = document.getElementById('card1');
const btnArea   = document.getElementById('btnArea');
const yesBtn    = document.getElementById('yesBtn');
const noBtn     = document.getElementById('noBtn');
const bgDecor   = document.getElementById('bgDecor');
const confettiCanvas = document.getElementById('confettiCanvas');

/* =====================================================
   1) FLOATING HEARTS / SPARKLES BACKGROUND
   (very slow, ambient, generated continuously)
===================================================== */
const DECOR_SYMBOLS = ['💙', '✨', '🩵', '💫'];

function spawnFloatingItem() {
  const el = document.createElement('span');
  el.className = 'float-heart';
  el.textContent = DECOR_SYMBOLS[Math.floor(Math.random() * DECOR_SYMBOLS.length)];

  const left = Math.random() * 100;               // vw
  const size = 14 + Math.random() * 16;            // px
  const duration = 12 + Math.random() * 10;        // s
  const drift = (Math.random() * 80 - 40) + 'px';  // horizontal drift
  const opacity = 0.25 + Math.random() * 0.35;

  el.style.left = left + 'vw';
  el.style.setProperty('--fh-size', size + 'px');
  el.style.setProperty('--fh-dur', duration + 's');
  el.style.setProperty('--fh-delay', '0s');
  el.style.setProperty('--fh-drift', drift);
  el.style.setProperty('--fh-opacity', opacity);

  bgDecor.appendChild(el);

  // clean up after it finishes floating up
  setTimeout(() => el.remove(), duration * 1000 + 500);
}

// gently seed the background, then keep a slow trickle going
for (let i = 0; i < 8; i++) {
  setTimeout(spawnFloatingItem, i * 900);
}
setInterval(spawnFloatingItem, 1600);


/* =====================================================
   2) "ENGGAK 😤" BUTTON — DODGES THE USER'S TOUCH
===================================================== */
function moveNoButton() {
  const areaRect = btnArea.getBoundingClientRect();
  const btnRect  = noBtn.getBoundingClientRect();

  const areaWidth  = btnArea.clientWidth;
  const areaHeight = btnArea.clientHeight;
  const btnWidth   = btnRect.width;
  const btnHeight  = btnRect.height;

  // on the very first dodge, switch the button to absolute positioning
  // anchored to its current spot, so the jump doesn't teleport it
  if (!noBtn.classList.contains('is-roaming')) {
    const currentLeft = noBtn.offsetLeft;
    const currentTop  = noBtn.offsetTop;
    noBtn.classList.add('is-roaming');
    noBtn.style.left = currentLeft + 'px';
    noBtn.style.top  = currentTop + 'px';
    // force reflow so the transition applies to the NEXT move, not this jump
    void noBtn.offsetWidth;
  }

  const maxX = Math.max(areaWidth  - btnWidth,  0);
  const maxY = Math.max(areaHeight - btnHeight, 0);

  const randomX = Math.random() * maxX;
  const randomY = Math.random() * maxY;

  noBtn.style.left = randomX + 'px';
  noBtn.style.top  = randomY + 'px';

  // a tiny cute wiggle every time it escapes
  noBtn.style.transform = 'scale(0.92) rotate(' + (Math.random() * 16 - 8) + 'deg)';
  clearTimeout(moveNoButton._wiggleTimeout);
  moveNoButton._wiggleTimeout = setTimeout(() => {
    noBtn.style.transform = 'scale(1) rotate(0deg)';
  }, 220);
}

// desktop: dodge as soon as the cursor gets close
noBtn.addEventListener('mouseenter', moveNoButton);
// mobile: dodge on the first touch, before a click can register
noBtn.addEventListener('touchstart', (e) => {
  e.preventDefault();
  moveNoButton();
}, { passive: false });
// safety net: if it's somehow clicked anyway, just make it run again
noBtn.addEventListener('click', moveNoButton);


/* =====================================================
   3) "IYA, AKU MAAFIN 💙" BUTTON — GROWS WITH EVERY CLICK
===================================================== */
const MAX_GROW_CLICKS = 5;   // how many clicks it takes to reach full size
const MAX_SCALE = 1.9;       // largest the button is allowed to get
let yesClickCount = 0;

function growYesButton() {
  yesClickCount = Math.min(yesClickCount + 1, MAX_GROW_CLICKS);

  const progress = yesClickCount / MAX_GROW_CLICKS;           // 0 → 1
  const scale = 1 + progress * (MAX_SCALE - 1);

  yesBtn.style.transform = `scale(${scale.toFixed(3)})`;

  // little happy bounce on every click
  yesBtn.animate(
    [{ transform: `scale(${(scale * 1.08).toFixed(3)})` }, { transform: `scale(${scale.toFixed(3)})` }],
    { duration: 260, easing: 'cubic-bezier(.34,1.6,.64,1)' }
  );

  if (yesClickCount >= MAX_GROW_CLICKS) {
    yesBtn.disabled = true; // stop further growth/clicks once it's "full"
    setTimeout(() => {
      launchConfetti();
      showPage2();
    }, 450);
  }
}

yesBtn.addEventListener('click', growYesButton);


/* =====================================================
   4) PAGE TRANSITION — PAGE 1 → PAGE 2 (no reload)
===================================================== */
function showPage2() {
  page1.classList.add('page--leaving');

  setTimeout(() => {
    page1.classList.remove('page--active', 'page--leaving');
    page1.style.display = 'none';

    page2.classList.add('page--entering');
  }, 430);
}


/* =====================================================
   5) CONFETTI BURST (canvas, no external libraries)
===================================================== */
const ctx = confettiCanvas.getContext('2d');
let confettiPieces = [];
let confettiRunning = false;

function resizeConfettiCanvas() {
  confettiCanvas.width = window.innerWidth;
  confettiCanvas.height = window.innerHeight;
}
window.addEventListener('resize', resizeConfettiCanvas);
resizeConfettiCanvas();

const CONFETTI_COLORS = ['#4d8ffb', '#a9c9ff', '#ffd6e8', '#ffe9b8', '#ffffff'];

function launchConfetti() {
  const pieceCount = 90;
  confettiPieces = [];

  for (let i = 0; i < pieceCount; i++) {
    confettiPieces.push({
      x: window.innerWidth / 2 + (Math.random() * 140 - 70),
      y: window.innerHeight * 0.4,
      vx: (Math.random() - 0.5) * 9,
      vy: -(Math.random() * 9 + 4),
      size: 5 + Math.random() * 5,
      color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
      rotation: Math.random() * 360,
      rotationSpeed: (Math.random() - 0.5) * 12,
      gravity: 0.28 + Math.random() * 0.12,
      life: 0,
      maxLife: 110 + Math.random() * 40
    });
  }

  if (!confettiRunning) {
    confettiRunning = true;
    requestAnimationFrame(animateConfetti);
  }
}

function animateConfetti() {
  ctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);

  let stillAlive = false;

  confettiPieces.forEach((p) => {
    if (p.life >= p.maxLife) return;
    stillAlive = true;

    p.vy += p.gravity * 0.05;
    p.x += p.vx;
    p.y += p.vy;
    p.rotation += p.rotationSpeed;
    p.life += 1;

    const fade = 1 - p.life / p.maxLife;

    ctx.save();
    ctx.globalAlpha = Math.max(fade, 0);
    ctx.translate(p.x, p.y);
    ctx.rotate((p.rotation * Math.PI) / 180);
    ctx.fillStyle = p.color;
    ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6);
    ctx.restore();
  });

  if (stillAlive) {
    requestAnimationFrame(animateConfetti);
  } else {
    confettiRunning = false;
    ctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
  }
}


/* =====================================================
   6) PHOTO FALLBACK
   If assets/foto.jpg hasn't been added yet, show a friendly
   placeholder instead of a broken image icon.
===================================================== */
const photoImg = document.getElementById('photoImg');
const photoFrame = document.getElementById('photoFrame');

photoImg.addEventListener('error', () => {
  photoFrame.classList.add('photo-frame--empty');
  photoImg.style.display = 'none';
  const placeholder = document.createElement('div');
  placeholder.style.cssText = 'font-family:Poppins,sans-serif;font-size:12.5px;color:#8a8494;text-align:center;padding:16px;';
  placeholder.innerHTML = '📷<br>taruh foto kamu di<br><code>assets/foto.jpg</code>';
  photoFrame.appendChild(placeholder);
});
