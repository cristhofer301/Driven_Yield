/* ============================================================
   LOBRICARS PRO SYSTEM — servicios.js v6.0
   Services page with filters and search
   ============================================================ */

'use strict';

class ServicesPage {
  constructor() {
    this.services = [];
    this.currentFilter = 'todos';
    this.searchQuery = '';
    this.init();
  }

  init() {
    this.cacheElements();
    this.initFilters();
    this.initSearch();
    this.initCards();
    this.loadServices();
  }

  cacheElements() {
    this.grid = document.getElementById('services-grid');
    this.filterTags = document.querySelectorAll('.filter-tag');
    this.searchInput = document.querySelector('.search-box input');
    this.resultCount = document.querySelector('.result-count');
  }

  loadServices() {
    this.services = Array.from(document.querySelectorAll('.service-card')).map((card, index) => ({
      element: card,
      id: `service-${index}`,
      category: card.dataset.category || 'general',
      title: card.querySelector('h3')?.textContent || '',
      price: this.parsePrice(card.querySelector('.card-price')?.textContent || '0'),
      description: card.querySelector('p')?.textContent || ''
    }));

    this.updateResultCount(this.services.length);
  }

  parsePrice(priceText) {
    const match = priceText.match(/\d+/);
    return match ? parseInt(match[0]) : 0;
  }

  // ===== FILTERS =====
  initFilters() {
    this.filterTags.forEach(tag => {
      tag.addEventListener('click', () => {
        const filter = tag.dataset.filter;
        this.setActiveFilter(tag);
        this.currentFilter = filter;
        this.filterServices(filter);
      });
    });
  }

  setActiveFilter(activeTag) {
    this.filterTags.forEach(tag => tag.classList.remove('active'));
    activeTag.classList.add('active');
  }

  filterServices(category) {
    let visibleCount = 0;
    let delay = 0;

    this.services.forEach(service => {
      const shouldShow = category === 'todos' || service.category === category;

      if (shouldShow) {
        visibleCount++;
        this.animateCardIn(service.element, delay);
        delay += 0.05;
      } else {
        this.animateCardOut(service.element);
      }
    });

    this.updateResultCount(visibleCount);
  }

  animateCardIn(card, delay) {
    setTimeout(() => {
      card.style.display = '';
      card.style.opacity = '1';
      card.style.transform = 'translateY(0) scale(1)';
    }, delay * 1000);
  }

  animateCardOut(card) {
    card.style.opacity = '0';
    card.style.transform = 'translateY(20px) scale(0.95)';
    setTimeout(() => {
      card.style.display = 'none';
    }, 300);
  }

  // ===== SEARCH =====
  initSearch() {
    if (!this.searchInput) return;

    const debouncedSearch = this.debounce(() => {
      this.performSearch();
    }, 300);

    this.searchInput.addEventListener('input', (e) => {
      this.searchQuery = e.target.value.toLowerCase().trim();
      debouncedSearch();
    });
  }

  performSearch() {
    let visibleCount = 0;

    this.services.forEach(service => {
      const matchesSearch = !this.searchQuery || 
        service.title.toLowerCase().includes(this.searchQuery) ||
        service.description.toLowerCase().includes(this.searchQuery);

      const matchesFilter = this.currentFilter === 'todos' || 
        service.category === this.currentFilter;

      const shouldShow = matchesSearch && matchesFilter;

      if (shouldShow) {
        visibleCount++;
        service.element.style.display = '';
        service.element.style.opacity = '1';
        service.element.style.transform = 'translateY(0)';
        
        if (this.searchQuery) {
          this.highlightText(service.element, this.searchQuery);
        }
      } else {
        service.element.style.opacity = '0';
        service.element.style.transform = 'translateY(20px)';
        setTimeout(() => {
          service.element.style.display = 'none';
        }, 300);
      }
    });

    this.updateResultCount(visibleCount);
    this.toggleEmptyState(visibleCount);
  }

  highlightText(card, query) {
    const title = card.querySelector('h3');
    if (!title) return;

    const originalText = title.textContent;
    const regex = new RegExp(`(${query})`, 'gi');
    title.innerHTML = originalText.replace(regex, '<span class="highlight">$1</span>');
  }

  updateResultCount(count) {
    if (this.resultCount) {
      this.resultCount.textContent = `${count} servicio${count !== 1 ? 's' : ''} encontrado${count !== 1 ? 's' : ''}`;
    }
  }

  toggleEmptyState(visibleCount) {
    let emptyState = document.getElementById('no-results');
    
    if (visibleCount === 0 && this.searchQuery) {
      if (!emptyState) {
        emptyState = document.createElement('div');
        emptyState.id = 'no-results';
        emptyState.className = 'no-results';
        emptyState.innerHTML = `
          <i>🔍</i>
          <h3>Sin resultados</h3>
          <p>No encontramos servicios que coincidan con "${this.searchQuery}"</p>
        `;
        this.grid.appendChild(emptyState);
      }
    } else if (emptyState) {
      emptyState.remove();
    }
  }

  // ===== CARD INTERACTIONS =====
  initCards() {
    document.querySelectorAll('.service-card').forEach(card => {
      this.initCardHover(card);
      this.initScheduleButton(card);
    });
  }

  initCardHover(card) {
    let timeout;

    card.addEventListener('mousemove', (e) => {
      if (timeout) cancelAnimationFrame(timeout);
      
      timeout = requestAnimationFrame(() => {
        const rect = card.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        
        card.style.transform = `
          perspective(1000px)
          rotateY(${x * 8}deg)
          rotateX(${-y * 6}deg)
          translateY(-8px)
          scale(1.02)
        `;
      });
    });

    card.addEventListener('mouseleave', () => {
      if (timeout) cancelAnimationFrame(timeout);
      card.style.transform = '';
    });
  }

  initScheduleButton(card) {
    const scheduleBtn = card.querySelector('.btn-schedule');
    if (!scheduleBtn) return;

    scheduleBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const serviceName = card.querySelector('h3')?.textContent;
      App.toast.info(`Agendando: ${serviceName}`, 3000);
      
      setTimeout(() => {
        window.location.href = 'agendar.html';
      }, 500);
    });
  }

  // ===== UTILITIES =====
  debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
      const later = () => {
        clearTimeout(timeout);
        func(...args);
      };
      clearTimeout(timeout);
      timeout = setTimeout(later, wait);
    };
  }
}

// Initialize
document.addEventListener('DOMContentLoaded', () => {
  window.servicesPage = new ServicesPage();
});