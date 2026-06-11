// ============================================================
// app.js — Utilitários globais e inicialização
// ============================================================

// ---- FORMATADORES ----
function formatCurrency(value) {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  }).format(value);
}

function slugify(text) {
  return text
    .toString()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, '-')
    .replace(/[^\w-]+/g, '')
    .replace(/--+/g, '-')
    .trim();
}

window.formatCurrency = formatCurrency;
window.slugify = slugify;

// ---- TOAST ----
const Toast = {
  show(message, type = 'info', duration = 3500) {
    const container = document.getElementById('toastContainer');
    if (!container) return;

    const icons = {
      success: `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg>`,
      error:   `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>`,
      info:    `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>`
    };

    const toast = document.createElement('div');
    toast.className = `toast toast--${type}`;
    toast.innerHTML = `${icons[type] || icons.info}<span>${message}</span>`;
    container.appendChild(toast);

    setTimeout(() => {
      toast.style.animation = 'toastIn 300ms ease reverse forwards';
      setTimeout(() => toast.remove(), 300);
    }, duration);
  }
};

window.Toast = Toast;

// ---- LAZY LOADING ----
function initLazyImages(root = document) {
  if (!('IntersectionObserver' in window)) {
    root.querySelectorAll('img.lazy').forEach(img => {
      if (img.dataset.src) img.src = img.dataset.src;
      img.classList.add('loaded');
    });
    return;
  }

  const io = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const img = entry.target;
      if (img.dataset.src) {
        img.src = img.dataset.src;
        img.onload = () => img.classList.add('loaded');
        img.onerror = () => { img.src = '/assets/placeholder.jpg'; img.classList.add('loaded'); };
      }
      obs.unobserve(img);
    });
  }, { rootMargin: '200px 0px' });

  root.querySelectorAll('img.lazy').forEach(img => io.observe(img));
}

window.initLazyImages = initLazyImages;

// ---- HEADER SCROLL ----
function initHeaderScroll() {
  const header = document.getElementById('header');
  if (!header) return;
  window.addEventListener('scroll', () => {
    header.classList.toggle('scrolled', window.scrollY > 20);
  }, { passive: true });
}

// ---- MENU MOBILE ----
function initMobileMenu() {
  const toggle   = document.getElementById('mobileMenuToggle');
  const close    = document.getElementById('mobileNavClose');
  const nav      = document.getElementById('mobileNav');
  const overlay  = document.getElementById('mobileNavOverlay');

  if (!toggle || !nav) return;

  function open() {
    nav.classList.add('open');
    overlay?.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeMobile() {
    nav.classList.remove('open');
    overlay?.classList.remove('open');
    document.body.style.overflow = '';
  }

  toggle.addEventListener('click', open);
  close?.addEventListener('click', closeMobile);
  overlay?.addEventListener('click', closeMobile);
}

// ---- BUSCA NO HEADER ----
function initHeaderSearch() {
  const input = document.getElementById('headerSearch');
  if (!input) return;

  let debounceTimer;
  input.addEventListener('keydown', e => {
    if (e.key === 'Enter') {
      const q = input.value.trim();
      if (q) window.location.href = `/produtos.html?busca=${encodeURIComponent(q)}`;
    }
  });

  input.addEventListener('input', () => {
    clearTimeout(debounceTimer);
    // Poderia mostrar autocomplete aqui
  });
}

// ---- NEWSLETTER ----
function initNewsletter() {
  const form = document.getElementById('newsletterForm');
  if (!form) return;

  form.addEventListener('submit', async e => {
    e.preventDefault();
    const email = document.getElementById('newsletterEmail')?.value?.trim();
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      Toast.show('Digite um e-mail válido.', 'error');
      return;
    }

    const btn = form.querySelector('button[type=submit]');
    btn.disabled = true;
    btn.textContent = 'Cadastrando...';

    try {
      await Newsletter.subscribe(email);
      Toast.show('Cadastrado com sucesso! 🎉', 'success');
      form.reset();
    } catch (err) {
      Toast.show(err.message || 'Erro ao cadastrar.', 'error');
    } finally {
      btn.disabled = false;
      btn.textContent = 'Quero receber';
    }
  });
}

// ---- HERO CAROUSEL ----
function initHeroCarousel() {
  const track = document.getElementById('heroTrack');
  if (!track) return;

  const slides = track.querySelectorAll('.hero-carousel__slide');
  if (slides.length <= 1) return;

  let current = 0;

  setInterval(() => {
    current = (current + 1) % slides.length;
    track.style.transform = `translateX(-${current * 100}%)`;
  }, 4000);
}

// ---- ATUALIZA BTN CONTA ----
async function initAccountBtn() {
  const btn = document.getElementById('accountBtn');
  if (!btn) return;
  if (typeof Auth === 'undefined') return;

  try {
    const user = await Auth.getUser();
    if (user) {
      btn.href = '/conta/perfil.html';
      btn.title = 'Minha Conta';
    }
  } catch {}
}

// ---- INIT ----
document.addEventListener('DOMContentLoaded', () => {
  initHeaderScroll();
  initMobileMenu();
  initHeaderSearch();
  initNewsletter();
  initHeroCarousel();
  initAccountBtn();
  initLazyImages();
});