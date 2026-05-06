'use strict';

/* ─── Config ─────────────────────────────────────────────────────── */
const CFG = {
  number: '5521964238864',
  msgs: {
    hero:    'Olá, Vinicius! Vim pelo site e gostaria de emitir meu Certificado Digital. Pode me ajudar?',
    urgency: 'Olá, Vinicius! Preciso de um Certificado Digital com URGÊNCIA. Pode me atender?',
    cta:     'Olá, Vinicius! Quero emitir meu Certificado Digital pela Notum. Pode me ajudar?',
    footer:  'Olá, Vinicius! Vim pelo site da Notum Digital e gostaria de mais informações.',
    cert:    p => `Olá, Vinicius! Tenho interesse no ${p}. Pode me ajudar com a emissão?`,
  }
};

function waUrl(msg) {
  return `https://wa.me/${CFG.number}?text=${encodeURIComponent(msg)}`;
}

/* ─── WhatsApp Links ─────────────────────────────────────────────── */
function initWaLinks() {
  const idMap = {
    heroWa:    waUrl(CFG.msgs.hero),
    helperWa:  waUrl(CFG.msgs.hero),
    urgencyWa: waUrl(CFG.msgs.urgency),
    ctaWa:     waUrl(CFG.msgs.cta),
    footerWa:  waUrl(CFG.msgs.footer),
    waFloat:   waUrl(CFG.msgs.hero),
  };
  Object.entries(idMap).forEach(([id, url]) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.addEventListener('click', e => { e.preventDefault(); window.open(url, '_blank', 'noopener'); });
  });
  document.querySelectorAll('[data-produto]').forEach(btn => {
    btn.addEventListener('click', e => {
      e.preventDefault();
      window.open(waUrl(CFG.msgs.cert(btn.dataset.produto)), '_blank', 'noopener');
    });
  });
}

/* ─── Hero Canvas — rede de partículas sobre fundo branco ─────────── */
function initHeroCanvas() {
  const canvas = document.getElementById('heroCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  let W, H;
  const mouse = { x: -999, y: -999 };
  let particles = [];

  function resize() {
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
    spawnParticles();
  }

  function spawnParticles() {
    const count = Math.round((W * H) / 14000);
    particles = Array.from({ length: count }, () => ({
      x:  Math.random() * W,
      y:  Math.random() * H,
      vx: (Math.random() - .5) * .35,
      vy: (Math.random() - .5) * .35,
      r:  Math.random() * 1.5 + .8,
    }));
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);

    /* move particles */
    particles.forEach(p => {
      p.x += p.vx;
      p.y += p.vy;
      if (p.x < 0) p.x = W;
      if (p.x > W) p.x = 0;
      if (p.y < 0) p.y = H;
      if (p.y > H) p.y = 0;
    });

    /* connect nearby */
    const LINK = 120;
    for (let i = 0; i < particles.length; i++) {
      const a = particles[i];
      for (let j = i + 1; j < particles.length; j++) {
        const b  = particles[j];
        const dx = a.x - b.x, dy = a.y - b.y;
        const d  = Math.sqrt(dx * dx + dy * dy);
        if (d < LINK) {
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.strokeStyle = `rgba(29,78,216,${.06 * (1 - d / LINK)})`;
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      }
    }

    /* draw dots */
    particles.forEach(p => {
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(29,78,216,.14)';
      ctx.fill();
    });

    /* mouse interaction — pull nearby particles */
    if (mouse.x > 0) {
      particles.forEach(p => {
        const dx = mouse.x - p.x, dy = mouse.y - p.y;
        const d  = Math.sqrt(dx * dx + dy * dy);
        if (d < 180 && d > 0) {
          const force = (1 - d / 180) * .015;
          p.vx += dx * force;
          p.vy += dy * force;
          /* cap velocity */
          const spd = Math.sqrt(p.vx * p.vx + p.vy * p.vy);
          if (spd > 1.4) { p.vx = p.vx / spd * 1.4; p.vy = p.vy / spd * 1.4; }
        }
      });

      /* glow under mouse */
      const g = ctx.createRadialGradient(mouse.x, mouse.y, 0, mouse.x, mouse.y, 200);
      g.addColorStop(0, 'rgba(29,78,216,.06)');
      g.addColorStop(1, 'rgba(29,78,216,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(mouse.x, mouse.y, 200, 0, Math.PI * 2);
      ctx.fill();
    }

    requestAnimationFrame(draw);
  }

  resize();
  window.addEventListener('resize', resize, { passive: true });
  window.addEventListener('mousemove', e => { mouse.x = e.clientX; mouse.y = e.clientY; }, { passive: true });
  draw();
}

/* ─── CTA Canvas ─────────────────────────────────────────────────── */
function initCtaCanvas() {
  const canvas = document.getElementById('ctaCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let W, H, t = 0;
  const blobs = [
    { ox: .15, oy: .3,  r: 280, ph: 0,   sp: .5 },
    { ox: .85, oy: .65, r: 240, ph: 2.1, sp: .65 },
    { ox: .5,  oy: .5,  r: 180, ph: 4.2, sp: .4  },
  ];
  function resize() { W = canvas.width = canvas.offsetWidth; H = canvas.height = canvas.offsetHeight; }
  function draw() {
    ctx.clearRect(0, 0, W, H);
    blobs.forEach(b => {
      const x = b.ox * W + Math.sin(t * b.sp + b.ph) * 55;
      const y = b.oy * H + Math.cos(t * b.sp * .9 + b.ph) * 32;
      const r = b.r + Math.sin(t * .3 + b.ph) * 20;
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, 'rgba(99,102,241,.09)');
      g.addColorStop(.5, 'rgba(59,130,246,.05)');
      g.addColorStop(1, 'rgba(59,130,246,0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    });
    t += .006;
    requestAnimationFrame(draw);
  }
  resize();
  window.addEventListener('resize', resize, { passive: true });
  draw();
}

/* ─── Cartão 3D — segue o mouse ──────────────────────────────────── */
function initCertMockup() {
  const card  = document.getElementById('certCard3d');
  const shine = document.getElementById('certShine');
  if (!card) return;

  const BASE_RX = 8, BASE_RY = -18;

  window.addEventListener('mousemove', e => {
    const cx = window.innerWidth  / 2;
    const cy = window.innerHeight / 2;
    const dx = (e.clientX - cx) / cx;
    const dy = (e.clientY - cy) / cy;

    card.style.transform =
      `rotateX(${BASE_RX - dy * 14}deg) rotateY(${BASE_RY + dx * 20}deg)`;

    if (shine) {
      const sx = 30 + dx * 40;
      const sy = 30 + dy * 40;
      shine.style.background =
        `radial-gradient(circle at ${sx}% ${sy}%, rgba(255,255,255,.22) 0%, transparent 58%)`;
    }
  });

  /* reset ao tirar o mouse da janela */
  document.addEventListener('mouseleave', () => {
    card.style.transform = `rotateX(${BASE_RX}deg) rotateY(${BASE_RY}deg)`;
  });
}

/* ─── Scroll Reveal ──────────────────────────────────────────────── */
function initReveal() {
  const els = document.querySelectorAll('.reveal');
  if (!els.length) return;
  const obs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      e.target.classList.add('in');
      obs.unobserve(e.target);
    });
  }, { threshold: .1, rootMargin: '0px 0px -40px 0px' });
  els.forEach(el => obs.observe(el));
}

/* ─── Counters ───────────────────────────────────────────────────── */
function initCounters() {
  const els = document.querySelectorAll('.counter[data-target]');
  if (!els.length) return;
  const obs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      const el     = e.target;
      const target = parseFloat(el.dataset.target);
      const suffix = el.dataset.suffix ?? '';
      const isInt  = Number.isInteger(target);
      const dur    = 1500;
      const start  = performance.now();
      (function tick(now) {
        const p    = Math.min((now - start) / dur, 1);
        const ease = 1 - Math.pow(1 - p, 4);
        el.textContent = (isInt ? Math.round(target * ease) : (target * ease).toFixed(1)) + suffix;
        if (p < 1) requestAnimationFrame(tick);
      })(start);
      obs.unobserve(el);
    });
  }, { threshold: .6 });
  els.forEach(el => obs.observe(el));
}

/* ─── FAQ Accordion ──────────────────────────────────────────────── */
function initFaq() {
  document.querySelectorAll('.faq-item').forEach(item => {
    const btn  = item.querySelector('.faq-q');
    const body = item.querySelector('.faq-a');
    if (!btn || !body) return;
    btn.addEventListener('click', () => {
      const isOpen = item.classList.contains('open');
      document.querySelectorAll('.faq-item.open').forEach(open => {
        open.classList.remove('open');
        open.querySelector('.faq-a').style.maxHeight = '';
      });
      if (!isOpen) {
        item.classList.add('open');
        body.style.maxHeight = body.scrollHeight + 'px';
      }
    });
  });
}

/* ─── Nav ────────────────────────────────────────────────────────── */
function initNav() {
  const inner     = document.querySelector('.nav-inner');
  const hamburger = document.getElementById('hamburger');
  const mobileNav = document.getElementById('mobileNav');
  const mobileBg  = document.getElementById('mobileBg');

  window.addEventListener('scroll', () => {
    inner?.classList.toggle('scrolled', window.scrollY > 60);
  }, { passive: true });

  function toggleMenu(open) {
    const state = open !== undefined ? open : !hamburger.classList.contains('open');
    hamburger?.classList.toggle('open', state);
    mobileNav?.classList.toggle('open', state);
    mobileBg?.classList.toggle('open', state);
    document.body.style.overflow = state ? 'hidden' : '';
  }

  hamburger?.addEventListener('click', () => toggleMenu());
  mobileBg?.addEventListener('click',  () => toggleMenu(false));
  mobileNav?.querySelectorAll('a').forEach(a => a.addEventListener('click', () => toggleMenu(false)));

  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const href = a.getAttribute('href');
      if (href === '#') return;
      const target = document.querySelector(href);
      if (target) { e.preventDefault(); target.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
    });
  });
}

/* ─── Tilt nos cards ─────────────────────────────────────────────── */
function initTilt() {
  document.querySelectorAll('.cert-card, .diff-card, .tcard').forEach(card => {
    card.addEventListener('mousemove', e => {
      const r  = card.getBoundingClientRect();
      const dx = ((e.clientX - r.left)  / r.width  - .5) * 2;
      const dy = ((e.clientY - r.top)   / r.height - .5) * 2;
      card.style.transform = `perspective(700px) translateY(-6px) rotateX(${-dy * 3}deg) rotateY(${dx * 4}deg)`;
    });
    card.addEventListener('mouseleave', () => { card.style.transform = ''; });
  });
}

/* ─── Magnetic nos botões principais ────────────────────────────── */
function initMagnetic() {
  document.querySelectorAll('.btn-nav, .wa-float, .btn-primary').forEach(btn => {
    btn.addEventListener('mousemove', e => {
      const r  = btn.getBoundingClientRect();
      const dx = (e.clientX - (r.left + r.width  / 2)) * .24;
      const dy = (e.clientY - (r.top  + r.height / 2)) * .24;
      btn.style.transform = `translate(${dx}px,${dy}px)`;
    });
    btn.addEventListener('mouseleave', () => { btn.style.transform = ''; });
  });
}

/* ─── Trust Bar ──────────────────────────────────────────────────── */
function initTrust() {
  const logos = document.querySelector('.tb-logos');
  if (!logos) return;
  const wrap = logos.closest('.tb-scroll-wrap');
  wrap?.addEventListener('mouseenter', () => logos.style.animationPlayState = 'paused');
  wrap?.addEventListener('mouseleave', () => logos.style.animationPlayState = 'running');
}

/* ─── Init ───────────────────────────────────────────────────────── */
function init() {
  initNav();
  initHeroCanvas();
  initCtaCanvas();
  initCertMockup();
  initReveal();
  initCounters();
  initFaq();
  initWaLinks();
  initTilt();
  initMagnetic();
  initTrust();
}

document.readyState === 'loading'
  ? document.addEventListener('DOMContentLoaded', init)
  : init();
