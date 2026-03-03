/* ============================================================
   LOBRICARS PRO SYSTEM — compartido_entre_paginas.js v7.0
   Core: nav responsivo, menú hamburguesa, auth, toast, modal
   ============================================================ */

'use strict';

class LobricarsApp {
  constructor() {
    this.version = '7.0';
    this.toast = null;
    this.modal = null;
    this.currentUser = null;
    this.init();
  }

  init() {
    this.initToast();
    this.initModal();
    this.loadUserSession();
    this.initNavigation();
    this.initMobileMenu();
    this.initAuthButtons();
    this.initScrollEffects();
    this.initPageLoader();
  }

  // ===== PAGE LOADER =====
  initPageLoader() {
    const loader = document.getElementById('pageLoader');
    if (!loader) return;

    // Esconder al cargar
    const hide = () => {
      setTimeout(() => loader.classList.remove('active'), 300);
    };

    if (document.readyState === 'complete') {
      hide();
    } else {
      window.addEventListener('load', hide);
      // Fallback por si load no dispara
      setTimeout(hide, 1500);
    }

    // Mostrar al navegar
    document.addEventListener('click', (e) => {
      const link = e.target.closest('a[href]');
      if (!link) return;
      const href = link.getAttribute('href');
      if (!href || href.startsWith('#') || href.startsWith('http') || href.startsWith('javascript')) return;
      const cur = window.location.pathname.split('/').pop() || 'index.html';
      if (href === cur) return;
      loader.classList.add('active');
    });

    window.addEventListener('pageshow', () => loader.classList.remove('active'));
  }

  // ===== NAVEGACIÓN =====
  initNavigation() {
    const nav = document.querySelector('.nav');
    if (!nav) return;

    // Scroll effect
    const handleScroll = () => {
      nav.classList.toggle('scrolled', window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    // Marcar enlace activo
    const cur = window.location.pathname.split('/').pop() || 'index.html';
    document.querySelectorAll('.nav-link').forEach(link => {
      const href = link.getAttribute('href');
      link.classList.toggle('active', href === cur);
    });

    // Ocultar link admin si no es admin
    const userData = this.currentUser;
    if (!userData || userData.role !== 'admin') {
      document.querySelectorAll('.nav-link[href="admin.html"]').forEach(l => {
        l.style.display = 'none';
      });
    }
  }

  // ===== MENÚ HAMBURGUESA (MÓVIL) =====
  initMobileMenu() {
    const nav = document.querySelector('.nav');
    if (!nav) return;

    // Crear botón hamburguesa si no existe
    if (!nav.querySelector('.nav-toggle')) {
      const toggle = document.createElement('button');
      toggle.className = 'nav-toggle';
      toggle.setAttribute('aria-label', 'Menú');
      toggle.innerHTML = '<span></span><span></span><span></span>';
      nav.appendChild(toggle);
    }

    // Crear menú móvil si no existe
    if (!document.querySelector('.nav-mobile-menu')) {
      const navLinks = nav.querySelector('.nav-links');
      const navActions = nav.querySelector('.nav-actions');

      const mobileMenu = document.createElement('div');
      mobileMenu.className = 'nav-mobile-menu';

      // Copiar links
      if (navLinks) {
        const linksClone = navLinks.cloneNode(true);
        linksClone.querySelectorAll('li').forEach(li => {
          const a = li.querySelector('a');
          if (a) {
            a.className = 'nav-link';
            mobileMenu.appendChild(a.cloneNode(true));
          }
        });
      }

      // Botones auth móvil
      const mobileActions = document.createElement('div');
      mobileActions.className = 'nav-mobile-actions';
      mobileMenu.appendChild(mobileActions);

      document.body.insertBefore(mobileMenu, document.body.firstChild.nextSibling);

      // Toggle
      const toggle = nav.querySelector('.nav-toggle');
      toggle.addEventListener('click', () => {
        const isOpen = mobileMenu.classList.toggle('open');
        toggle.classList.toggle('open', isOpen);
        document.body.style.overflow = isOpen ? 'hidden' : '';
      });

      // Cerrar al hacer click en link
      mobileMenu.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', () => {
          mobileMenu.classList.remove('open');
          toggle.classList.remove('open');
          document.body.style.overflow = '';
        });
      });

      // Cerrar con ESC
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && mobileMenu.classList.contains('open')) {
          mobileMenu.classList.remove('open');
          toggle.classList.remove('open');
          document.body.style.overflow = '';
        }
      });
    }
  }

  // ===== AUTH BUTTONS =====
  initAuthButtons() {
    this.updateAuthButtons();
  }

  updateAuthButtons() {
    const user = this.currentUser;
    const navActions = document.querySelector('.nav-actions');
    const mobileActions = document.querySelector('.nav-mobile-actions');

    const getContent = () => {
      if (user) {
        return {
          desktop: `
            <div class="user-menu">
              <div class="user-avatar" id="user-avatar-btn" title="${user.name}">
                ${(user.avatar || user.name.charAt(0)).toUpperCase()}
              </div>
              <div class="user-dropdown" id="user-dropdown">
                <div class="user-info">
                  <strong>${user.name}</strong>
                  <small>${user.role === 'admin' ? '🛡️ Administrador' : '👤 Cliente'}</small>
                </div>
                <button class="dropdown-item" onclick="App.logout()">↩ Cerrar Sesión</button>
              </div>
            </div>
          `,
          mobile: `
            <span style="color:#a0a0a0;font-size:0.85rem;flex:1;">${user.name}</span>
            <button class="btn btn-ghost" style="font-size:0.78rem;padding:0.45rem 0.8rem;" onclick="App.logout()">Salir</button>
          `
        };
      } else {
        return {
          desktop: `
            <button class="btn btn-ghost" onclick="App.openRegisterModal()">Registrarse</button>
            <button class="btn btn-primary" onclick="App.openLoginModal()">Iniciar Sesión</button>
          `,
          mobile: `
            <button class="btn btn-ghost" style="flex:1;" onclick="App.openRegisterModal();App.closeMobileMenu()">Registrarse</button>
            <button class="btn btn-primary" style="flex:1;" onclick="App.openLoginModal();App.closeMobileMenu()">Ingresar</button>
          `
        };
      }
    };

    const content = getContent();
    if (navActions) navActions.innerHTML = content.desktop;
    if (mobileActions) mobileActions.innerHTML = content.mobile;

    // Ocultar/mostrar admin link según rol
    document.querySelectorAll('.nav-link[href="admin.html"]').forEach(l => {
      l.style.display = (user && user.role === 'admin') ? '' : 'none';
    });

    // Re-bind avatar click
    const avatarBtn = document.getElementById('user-avatar-btn');
    if (avatarBtn) {
      avatarBtn.addEventListener('click', () => this.toggleUserMenu());
    }
  }

  closeMobileMenu() {
    const menu = document.querySelector('.nav-mobile-menu');
    const toggle = document.querySelector('.nav-toggle');
    if (menu) menu.classList.remove('open');
    if (toggle) toggle.classList.remove('open');
    document.body.style.overflow = '';
  }

  toggleUserMenu() {
    const dropdown = document.getElementById('user-dropdown');
    if (!dropdown) return;
    dropdown.classList.toggle('show');

    const close = (e) => {
      if (!e.target.closest('.user-menu')) {
        dropdown.classList.remove('show');
        document.removeEventListener('click', close);
      }
    };
    setTimeout(() => document.addEventListener('click', close), 100);
  }

  loadUserSession() {
    const saved = sessionStorage.getItem('lobricars_user');
    if (saved) {
      try { this.currentUser = JSON.parse(saved); } catch(e) {}
    }
  }

  logout() {
    this.currentUser = null;
    sessionStorage.removeItem('lobricars_user');
    this.updateAuthButtons();
    this.toast.success('Sesión cerrada correctamente');
    if (window.location.pathname.includes('admin.html')) {
      setTimeout(() => window.location.href = 'index.html', 800);
    }
  }

  openLoginModal()    { this.modal.open('modal-login'); }
  openRegisterModal() { this.modal.open('modal-register'); }

  // ===== TOAST =====
  initToast() {
    let container = null;

    const getContainer = () => {
      if (!container) {
        container = document.createElement('div');
        container.style.cssText = `
          position:fixed; top:80px; right:16px; z-index:100000;
          display:flex; flex-direction:column; gap:8px;
          max-width: calc(100vw - 32px);
        `;
        document.body.appendChild(container);
      }
      return container;
    };

    const colors = { success:'#10b981', error:'#ef4444', warning:'#f59e0b', info:'#3b82f6' };
    const icons  = { success:'✓', error:'✗', warning:'⚠', info:'ℹ' };

    const show = (message, type = 'info', duration = 4000) => {
      const c = getContainer();
      const toast = document.createElement('div');
      const color = colors[type];
      toast.style.cssText = `
        min-width:260px; max-width:340px; padding:0.9rem 1rem;
        background:#1a1a1a; border-left:4px solid ${color};
        border-radius:10px; color:white;
        box-shadow:0 8px 24px rgba(0,0,0,0.4);
        display:flex; align-items:center; gap:0.8rem;
        animation:slideInRight 0.3s ease;
        position:relative; overflow:hidden;
        font-family:'Inter',sans-serif; font-size:0.9rem;
      `;
      toast.innerHTML = `
        <div style="width:28px;height:28px;border-radius:50%;background:${color}20;color:${color};display:flex;align-items:center;justify-content:center;font-weight:bold;flex-shrink:0;">${icons[type]}</div>
        <div style="flex:1;">${message}</div>
        <button style="background:transparent;border:none;color:#666;cursor:pointer;font-size:1.1rem;padding:0 4px;line-height:1;" onclick="this.closest('div[style]').remove()">×</button>
        <div style="position:absolute;bottom:0;left:0;height:3px;width:100%;background:${color}30;">
          <div style="height:100%;background:${color};animation:shrink ${duration}ms linear forwards;transform-origin:left;"></div>
        </div>
      `;
      c.appendChild(toast);

      // Animaciones CSS inline
      if (!document.getElementById('toast-keyframes')) {
        const s = document.createElement('style');
        s.id = 'toast-keyframes';
        s.textContent = `
          @keyframes slideInRight { from{transform:translateX(110%);opacity:0} to{transform:translateX(0);opacity:1} }
          @keyframes shrink { from{transform:scaleX(1)} to{transform:scaleX(0)} }
        `;
        document.head.appendChild(s);
      }

      setTimeout(() => {
        if (toast.parentNode) {
          toast.style.animation = 'slideInRight 0.3s ease reverse';
          setTimeout(() => toast.remove(), 280);
        }
      }, duration);
    };

    this.toast = {
      show,
      success: (m, d) => show(m, 'success', d),
      error:   (m, d) => show(m, 'error', d),
      warning: (m, d) => show(m, 'warning', d),
      info:    (m, d) => show(m, 'info', d),
    };
  }

  // ===== MODAL =====
  initModal() {
    this.modal = {
      _backdrop: null,

      _getBackdrop() {
        if (!this._backdrop) {
          this._backdrop = document.querySelector('.modal-backdrop');
          if (this._backdrop) {
            this._backdrop.addEventListener('click', () => this.closeAll());
          }
        }
        return this._backdrop;
      },

      open(id) {
        this.closeAll();
        const modal = document.getElementById(id);
        if (!modal) return;
        modal.classList.add('open');
        const bd = this._getBackdrop();
        if (bd) bd.classList.add('show');
        document.body.style.overflow = 'hidden';
        setTimeout(() => {
          const inp = modal.querySelector('input:not([type="hidden"]):not([disabled])');
          if (inp) inp.focus();
        }, 300);
      },

      close(id) {
        const modal = document.getElementById(id);
        if (modal) modal.classList.remove('open');
        if (!document.querySelector('.modal.open')) {
          const bd = this._getBackdrop();
          if (bd) bd.classList.remove('show');
          document.body.style.overflow = '';
        }
      },

      closeAll() {
        document.querySelectorAll('.modal.open').forEach(m => m.classList.remove('open'));
        const bd = this._getBackdrop();
        if (bd) bd.classList.remove('show');
        document.body.style.overflow = '';
      },

      shake(id) {
        const modal = document.getElementById(id);
        if (modal) {
          modal.classList.add('shake');
          setTimeout(() => modal.classList.remove('shake'), 500);
        }
      }
    };

    // Cerrar con ESC
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') this.modal.closeAll();
    });
  }

  // ===== SCROLL EFFECTS =====
  initScrollEffects() {
    if (!('IntersectionObserver' in window)) return;

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('fade-in');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1 });

    document.querySelectorAll('[data-animate]').forEach(el => {
      el.style.opacity = '0';
      el.style.transform = 'translateY(20px)';
      el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
      observer.observe(el);
    });
  }

  // ===== UTILITIES =====
  validateEmail(email) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email); }
  validatePhone(phone) { return /^[\d\s+\-()]{7,}$/.test(phone); }

  showLoading(btn, text = 'Procesando...') {
    if (!btn) return;
    btn.disabled = true;
    btn.dataset.orig = btn.textContent;
    btn.textContent = text;
    btn.style.opacity = '0.7';
  }
  hideLoading(btn) {
    if (!btn) return;
    btn.disabled = false;
    btn.textContent = btn.dataset.orig || '';
    btn.style.opacity = '';
  }

  formatDate(str) {
    if (!str) return '';
    return new Date(str + 'T12:00:00').toLocaleDateString('es', { day:'2-digit', month:'long', year:'numeric' });
  }

  debounce(fn, wait) {
    let t;
    return (...args) => { clearTimeout(t); t = setTimeout(() => fn(...args), wait); };
  }
}

// ===== INICIALIZAR =====
const App = new LobricarsApp();
window.App = App;

// Funciones globales de compatibilidad
window.openLoginModal    = () => App.openLoginModal();
window.openRegisterModal = () => App.openRegisterModal();
window.closeLoginModal   = () => App.modal.close('modal-login');
window.closeRegisterModal= () => App.modal.close('modal-register');
window.switchLoginTab    = (tab) => {
  const adminTab   = document.getElementById('tab-admin');
  const clienteTab = document.getElementById('tab-cliente');
  const hint       = document.getElementById('demo-hint');
  const userInp    = document.getElementById('login-username');
  const passInp    = document.getElementById('login-password');

  if (tab === 'admin') {
    adminTab?.classList.add('active');
    clienteTab?.classList.remove('active');
    if (userInp) userInp.value = 'admin';
    if (passInp) passInp.value = 'admin123';
    if (hint) hint.innerHTML = '⚠️ Demo admin: <strong>admin</strong> / <strong>admin123</strong>';
  } else {
    clienteTab?.classList.add('active');
    adminTab?.classList.remove('active');
    if (userInp) userInp.value = 'cliente';
    if (passInp) passInp.value = 'cliente123';
    if (hint) hint.innerHTML = '⚠️ Demo cliente: <strong>cliente</strong> / <strong>cliente123</strong>';
  }
};

window.handleLogin = () => {
  const username = document.getElementById('login-username')?.value.trim();
  const password = document.getElementById('login-password')?.value;
  const isAdmin  = document.getElementById('tab-admin')?.classList.contains('active');

  if (!username || !password) { App.toast.warning('Completa todos los campos'); return; }

  // Usuarios de demo
  const users = JSON.parse(localStorage.getItem('lobricars_users') || '[]');
  const defaults = [
    { id:1, username:'admin',   password:'admin123',   name:'Administrador', email:'admin@lobricars.com',   role:'admin',  avatar:'A' },
    { id:2, username:'cliente', password:'cliente123', name:'Cliente Demo',  email:'cliente@lobricars.com', role:'client', avatar:'C' },
  ];
  const all = [...defaults, ...users];
  const user = all.find(u => u.username === username && u.password === password);

  if (!user) { App.toast.error('Credenciales incorrectas'); return; }
  if (isAdmin && user.role !== 'admin') { App.toast.error('Acceso solo para administradores'); return; }
  if (!isAdmin && user.role !== 'client') { App.toast.error('Usa la pestaña correcta'); return; }

  const userData = { id:user.id, name:user.name, email:user.email, role:user.role, avatar:user.avatar || user.name.charAt(0).toUpperCase() };
  sessionStorage.setItem('lobricars_user', JSON.stringify(userData));
  App.currentUser = userData;
  App.updateAuthButtons();
  App.modal.close('modal-login');
  App.toast.success(`¡Bienvenido, ${user.name}!`);

  setTimeout(() => {
    window.location.href = user.role === 'admin' ? 'admin.html' : 'index.html';
  }, 900);
};

window.handleRegister = () => {
  const name     = document.getElementById('register-name')?.value.trim();
  const email    = document.getElementById('register-email')?.value.trim();
  const phone    = document.getElementById('register-phone')?.value.trim();
  const username = document.getElementById('register-username')?.value.trim();
  const password = document.getElementById('register-password')?.value;
  const confirm  = document.getElementById('register-confirm')?.value;

  if (!name || !email || !phone || !username || !password || !confirm) {
    App.toast.warning('Completa todos los campos'); return;
  }
  if (password.length < 6)    { App.toast.warning('Contraseña mínimo 6 caracteres'); return; }
  if (password !== confirm)   { App.toast.warning('Las contraseñas no coinciden'); return; }
  if (!App.validateEmail(email)) { App.toast.warning('Email inválido'); return; }

  const users = JSON.parse(localStorage.getItem('lobricars_users') || '[]');
  if (users.some(u => u.username === username)) { App.toast.warning('El usuario ya existe'); return; }

  users.push({ id:Date.now(), name, email, phone, username, password, role:'client', avatar:name.charAt(0).toUpperCase() });
  localStorage.setItem('lobricars_users', JSON.stringify(users));
  App.toast.success('¡Cuenta creada! Ya puedes iniciar sesión.');
  App.modal.close('modal-register');
  setTimeout(() => App.openLoginModal(), 500);
};
