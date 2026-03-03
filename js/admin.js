/* ============================================================
   LOBRICARS PRO SYSTEM — admin.js v6.0
   Admin panel with CRUD operations
   ============================================================ */

'use strict';

class AdminPanel {
  constructor() {
    this.citas = [];
    this.currentFilter = 'todas';
    this.editingId = null;
    this.init();
  }

  init() {
    this.cacheElements();
    this.loadData();
    this.initFilters();
    this.initModal();
    this.initTable();
    this.initExport();
    this.initKeyboardShortcuts();
  }

  cacheElements() {
    this.stats = {
      total: document.getElementById('total'),
      pendientes: document.getElementById('pendientes'),
      confirmadas: document.getElementById('confirmadas'),
      completadas: document.getElementById('completadas'),
      canceladas: document.getElementById('canceladas')
    };
    
    this.table = document.getElementById('citas-table');
    this.tableBody = document.getElementById('table-body');
    this.emptyState = document.getElementById('empty-state');
    this.filterTags = document.querySelectorAll('.filter-tag');
    this.searchInput = document.getElementById('table-search');
    this.modal = document.getElementById('modal-cita');
    this.modalTitle = document.getElementById('modal-cita-title');
    this.modalSubmit = document.getElementById('modal-cita-submit');
    this.newCitaBtn = document.getElementById('new-cita-btn');
    this.exportBtn = document.getElementById('export-csv');
  }

  // ===== DATA MANAGEMENT =====
  loadData() {
    try {
      const saved = localStorage.getItem('lobricars_citas');
      this.citas = saved ? JSON.parse(saved) : this.getSampleData();
      this.saveData();
      this.renderStats();
      this.renderTable();
    } catch (error) {
      console.error('Error loading data:', error);
      this.citas = this.getSampleData();
      this.saveData();
    }
  }

  saveData() {
    localStorage.setItem('lobricars_citas', JSON.stringify(this.citas));
  }

  getSampleData() {
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    return [
      {
        id: Date.now() - 86400000,
        cliente: 'Juan Pérez',
        email: 'juan@email.com',
        servicio: 'Cambio de Aceite',
        fecha: this.formatDateForInput(today),
        hora: '10:00',
        estado: 'confirmada'
      },
      {
        id: Date.now() - 43200000,
        cliente: 'María González',
        email: 'maria@email.com',
        servicio: 'Frenos Completos',
        fecha: this.formatDateForInput(tomorrow),
        hora: '14:30',
        estado: 'pendiente'
      }
    ];
  }

  formatDateForInput(date) {
    return date.toISOString().split('T')[0];
  }

  // ===== STATS =====
  renderStats() {
    const counts = {
      total: this.citas.length,
      pendientes: this.citas.filter(c => c.estado === 'pendiente').length,
      confirmadas: this.citas.filter(c => c.estado === 'confirmada').length,
      completadas: this.citas.filter(c => c.estado === 'completada').length,
      canceladas: this.citas.filter(c => c.estado === 'cancelada').length
    };

    Object.keys(counts).forEach(key => {
      if (this.stats[key]) {
        this.stats[key].textContent = counts[key];
      }
    });
  }

  // ===== TABLE RENDERING =====
  renderTable() {
    const filtered = this.getFilteredData();
    
    if (filtered.length === 0) {
      this.showEmptyState();
      return;
    }

    this.hideEmptyState();
    this.tableBody.innerHTML = filtered.map((cita, index) => this.renderRow(cita, index)).join('');
  }

  getFilteredData() {
    let filtered = this.currentFilter === 'todas' 
      ? this.citas 
      : this.citas.filter(c => c.estado === this.currentFilter);

    if (this.searchInput && this.searchInput.value.trim()) {
      const query = this.searchInput.value.toLowerCase().trim();
      filtered = filtered.filter(c => 
        c.cliente.toLowerCase().includes(query) ||
        c.servicio.toLowerCase().includes(query)
      );
    }

    return filtered.sort((a, b) => new Date(b.fecha) - new Date(a.fecha));
  }

  renderRow(cita, index) {
    const date = new Date(cita.fecha + 'T12:00:00').toLocaleDateString('es');
    const avatarLetter = cita.cliente.charAt(0).toUpperCase();
    
    return `
      <tr data-id="${cita.id}">
        <td>${String(index + 1).padStart(2, '0')}</td>
        <td>
          <div style="display:flex; align-items:center; gap:0.8rem;">
            <div style="width:35px; height:35px; background:var(--primary); border-radius:8px; display:flex; align-items:center; justify-content:center; font-weight:700;">${avatarLetter}</div>
            <div>
              <div style="font-weight:600;">${cita.cliente}</div>
              ${cita.email ? `<div style="font-size:0.8rem; color:var(--text-muted);">${cita.email}</div>` : ''}
            </div>
          </div>
        </td>
        <td>${cita.servicio}</td>
        <td>${date}</td>
        <td>${cita.hora}</td>
        <td><span class="badge badge-${cita.estado}">${cita.estado}</span></td>
        <td>
          <div style="display:flex; gap:0.5rem;">
            <select class="status-select" data-id="${cita.id}">
              <option value="pendiente" ${cita.estado === 'pendiente' ? 'selected' : ''}>Pendiente</option>
              <option value="confirmada" ${cita.estado === 'confirmada' ? 'selected' : ''}>Confirmada</option>
              <option value="completada" ${cita.estado === 'completada' ? 'selected' : ''}>Completada</option>
              <option value="cancelada" ${cita.estado === 'cancelada' ? 'selected' : ''}>Cancelada</option>
            </select>
            <button class="action-btn edit-btn" data-id="${cita.id}" title="Editar">✏️</button>
            <button class="action-btn delete-btn" data-id="${cita.id}" title="Eliminar">🗑️</button>
          </div>
        </td>
      </tr>
    `;
  }

  showEmptyState() {
    this.table.style.display = 'none';
    this.emptyState.style.display = 'flex';
  }

  hideEmptyState() {
    this.table.style.display = 'table';
    this.emptyState.style.display = 'none';
  }

  // ===== FILTERS =====
  initFilters() {
    this.filterTags.forEach(tag => {
      tag.addEventListener('click', () => {
        const filter = tag.dataset.filter;
        this.setActiveFilter(tag);
        this.currentFilter = filter;
        this.renderTable();
      });
    });

    if (this.searchInput) {
      this.searchInput.addEventListener('input', this.debounce(() => {
        this.renderTable();
      }, 300));
    }
  }

  setActiveFilter(activeTag) {
    this.filterTags.forEach(tag => tag.classList.remove('active'));
    activeTag.classList.add('active');
  }

  // ===== CRUD OPERATIONS =====
  addCita() {
    const formData = this.getFormData();
    
    if (!this.validateForm(formData)) {
      App.modal.shake('modal-cita');
      return;
    }

    const newCita = {
      id: Date.now(),
      ...formData
    };

    this.citas.push(newCita);
    this.saveData();
    this.renderStats();
    this.renderTable();
    
    App.modal.close('modal-cita');
    App.toast.success(`Cita agendada para ${formData.cliente}`);
    this.resetForm();
  }

  editCita(id) {
    const cita = this.citas.find(c => c.id === id);
    if (!cita) return;

    this.editingId = id;
    this.populateForm(cita);
    
    this.modalTitle.innerHTML = 'EDITAR <span>CITA</span>';
    this.modalSubmit.textContent = 'GUARDAR CAMBIOS';
    
    App.modal.open('modal-cita');
  }

  updateCita() {
    if (!this.editingId) return;

    const formData = this.getFormData();
    
    if (!this.validateForm(formData)) {
      App.modal.shake('modal-cita');
      return;
    }

    const index = this.citas.findIndex(c => c.id === this.editingId);
    if (index !== -1) {
      this.citas[index] = {
        ...this.citas[index],
        ...formData
      };
    }

    this.saveData();
    this.renderStats();
    this.renderTable();
    
    App.modal.close('modal-cita');
    App.toast.success('Cita actualizada correctamente');
    
    this.cancelEdit();
  }

  updateStatus(id, newStatus) {
    const cita = this.citas.find(c => c.id === id);
    if (!cita) return;

    const oldStatus = cita.estado;
    cita.estado = newStatus;
    
    this.saveData();
    this.renderStats();
    this.renderTable();
    
    App.toast.info(`Estado actualizado: ${oldStatus} → ${newStatus}`);
  }

  deleteCita(id) {
    const index = this.citas.findIndex(c => c.id === id);
    if (index !== -1) {
      const cliente = this.citas[index].cliente;
      this.citas.splice(index, 1);
      this.saveData();
      this.renderStats();
      this.renderTable();
      App.toast.info(`Cita de ${cliente} eliminada`);
    }
  }

  confirmDelete(id) {
    const cita = this.citas.find(c => c.id === id);
    if (!cita) return;

    if (confirm(`¿Eliminar cita de ${cita.cliente}?`)) {
      this.deleteCita(id);
    }
  }

  cancelEdit() {
    this.editingId = null;
    this.resetForm();
    this.modalTitle.innerHTML = 'NUEVA <span>CITA</span>';
    this.modalSubmit.textContent = '+ AGREGAR CITA';
  }

  // ===== FORM HANDLING =====
  getFormData() {
    return {
      cliente: document.getElementById('input-cliente')?.value.trim() || '',
      email: document.getElementById('input-email')?.value.trim() || '',
      servicio: document.getElementById('input-servicio')?.value || '',
      fecha: document.getElementById('input-fecha')?.value || '',
      hora: document.getElementById('input-hora')?.value || '',
      estado: document.getElementById('input-estado')?.value || 'pendiente'
    };
  }

  populateForm(cita) {
    document.getElementById('input-cliente').value = cita.cliente || '';
    document.getElementById('input-email').value = cita.email || '';
    document.getElementById('input-servicio').value = cita.servicio || '';
    document.getElementById('input-fecha').value = cita.fecha || '';
    document.getElementById('input-hora').value = cita.hora || '';
    document.getElementById('input-estado').value = cita.estado || 'pendiente';
  }

  resetForm() {
    document.getElementById('input-cliente').value = '';
    document.getElementById('input-email').value = '';
    document.getElementById('input-servicio').value = '';
    document.getElementById('input-fecha').value = '';
    document.getElementById('input-hora').value = '';
    document.getElementById('input-estado').value = 'pendiente';
  }

  validateForm(data) {
    if (!data.cliente || !data.servicio || !data.fecha || !data.hora) {
      return false;
    }
    return true;
  }

  // ===== MODAL =====
  initModal() {
    this.newCitaBtn?.addEventListener('click', () => {
      this.cancelEdit();
      App.modal.open('modal-cita');
    });

    this.modalSubmit?.addEventListener('click', () => {
      if (this.editingId) {
        this.updateCita();
      } else {
        this.addCita();
      }
    });

    // Attach table events
    document.addEventListener('click', (e) => {
      if (e.target.classList.contains('edit-btn')) {
        const id = parseInt(e.target.dataset.id);
        this.editCita(id);
      }
      if (e.target.classList.contains('delete-btn')) {
        const id = parseInt(e.target.dataset.id);
        this.confirmDelete(id);
      }
      if (e.target.classList.contains('status-select')) {
        const id = parseInt(e.target.dataset.id);
        this.updateStatus(id, e.target.value);
      }
    });
  }

  // ===== EXPORT =====
  initExport() {
    this.exportBtn?.addEventListener('click', () => this.exportCSV());
  }

  exportCSV() {
    if (this.citas.length === 0) {
      App.toast.warning('No hay citas para exportar');
      return;
    }

    const headers = ['ID', 'Cliente', 'Email', 'Servicio', 'Fecha', 'Hora', 'Estado'];
    const rows = this.citas.map(c => [
      c.id,
      c.cliente,
      c.email || '',
      c.servicio,
      c.fecha,
      c.hora,
      c.estado
    ]);

    const csv = [headers, ...rows]
      .map(row => row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(','))
      .join('\n');

    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    
    link.href = url;
    link.download = `lobricars_citas_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
    
    URL.revokeObjectURL(url);
    App.toast.success(`${this.citas.length} citas exportadas`);
  }

  // ===== KEYBOARD SHORTCUTS =====
  initKeyboardShortcuts() {
    document.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'n') {
        e.preventDefault();
        this.newCitaBtn?.click();
      }
      if (e.key === 'Escape') {
        App.modal.closeAll();
      }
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
  window.adminPanel = new AdminPanel();
});