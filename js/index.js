/* ============================================================
   LOBRICARS PRO SYSTEM — index.js v6.0
   Home page with hero animations and interactions
   ============================================================ */

'use strict';

document.addEventListener('DOMContentLoaded', () => {
  initHeroParallax();
  initStaggerAnimations();
  initServiceCards();
  initScrollReveal();
  initCounters();
  initMobileMenu();
});

// ===== HERO PARALLAX =====
function initHeroParallax() {
  const heroImg = document.querySelector('.hero-image img');
  const heroBadge = document.querySelector('.hero-badge');
  
  if (!heroImg) return;

  window.addEventListener('scroll', () => {
    const scrollY = window.scrollY;
    if (scrollY > 500) return;
    
    heroImg.style.transform = `translateY(${scrollY * 0.1}px)`;
    if (heroBadge) {
      heroBadge.style.transform = `translateY(${scrollY * 0.05}px)`;
    }
  }, { passive: true });
}

// ===== STAGGER ANIMATIONS =====
function initStaggerAnimations() {
  const heroContent = document.querySelector('.hero-content');
  if (!heroContent) return;

  const elements = heroContent.children;
  Array.from(elements).forEach((el, index) => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(30px)';
    
    setTimeout(() => {
      el.style.transition = 'all 0.8s ease';
      el.style.opacity = '1';
      el.style.transform = 'translateY(0)';
    }, 200 + (index * 150));
  });
}

// ===== SERVICE CARDS =====
function initServiceCards() {
  const cards = document.querySelectorAll('.service-preview-card');
  
  cards.forEach((card, index) => {
    card.style.animationDelay = `${index * 0.1}s`;
    
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      
      card.style.transform = `
        perspective(1000px)
        rotateY(${x * 5}deg)
        rotateX(${-y * 3}deg)
        translateY(-8px)
      `;
    });

    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
  });
}

// ===== SCROLL REVEAL =====
function initScrollReveal() {
  if (!('IntersectionObserver' in window)) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.style.opacity = '1';
        entry.target.style.transform = 'translateY(0)';
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.2 });

  document.querySelectorAll('.feature-card, .testimonial-card').forEach(el => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(40px)';
    el.style.transition = 'all 0.6s ease';
    observer.observe(el);
  });
}

// ===== COUNTERS =====
function initCounters() {
  const counters = document.querySelectorAll('[data-count]');
  if (!counters.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animateCounter(entry.target);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });

  counters.forEach(counter => observer.observe(counter));
}

function animateCounter(element) {
  const target = parseInt(element.dataset.count) || 0;
  const duration = 2000;
  const start = parseInt(element.textContent) || 0;
  const startTime = performance.now();

  const updateCounter = (currentTime) => {
    const elapsed = currentTime - startTime;
    const progress = Math.min(elapsed / duration, 1);
    const current = Math.round(start + (target - start) * progress);
    
    element.textContent = current;

    if (progress < 1) {
      requestAnimationFrame(updateCounter);
    }
  };

  requestAnimationFrame(updateCounter);
}

// ===== MOBILE MENU =====
function initMobileMenu() {
  const nav = document.querySelector('.nav');
  if (!nav || window.innerWidth >= 768) return;

  const menuToggle = document.createElement('button');
  menuToggle.className = 'menu-toggle';
  menuToggle.innerHTML = '☰';
  menuToggle.style.cssText = `
    background: transparent;
    border: 1px solid var(--border-red);
    color: var(--primary);
    width: 40px;
    height: 40px;
    border-radius: 8px;
    font-size: 20px;
    cursor: pointer;
  `;

  const navActions = nav.querySelector('.nav-actions');
  navActions.prepend(menuToggle);

  const menu = nav.querySelector('.nav-links');
  let isOpen = false;

  menuToggle.addEventListener('click', () => {
    isOpen = !isOpen;
    
    if (isOpen) {
      menu.style.display = 'flex';
      menu.style.flexDirection = 'column';
      menu.style.position = 'absolute';
      menu.style.top = '70px';
      menu.style.left = '0';
      menu.style.right = '0';
      menu.style.background = 'var(--bg-card)';
      menu.style.padding = '1rem';
      menu.style.borderBottom = '1px solid var(--border-red)';
      menuToggle.innerHTML = '✕';
    } else {
      menu.style.display = '';
      menuToggle.innerHTML = '☰';
    }
  });

  window.addEventListener('resize', () => {
    if (window.innerWidth >= 768 && isOpen) {
      isOpen = false;
      menu.style.display = '';
      menuToggle.innerHTML = '☰';
    }
  });
}