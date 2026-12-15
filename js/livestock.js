/* ============================================================
   TERNAK PINTAR — livestock.js
   Full CRUD for livestock records.
   ============================================================ */

(function () {
  'use strict';

  const CATEGORIES = ['Sapi', 'Kambing', 'Domba', 'Ayam'];
  const CONDITIONS = ['Sehat', 'Sakit', 'Pemulihan', 'Karantina'];
  const GENDERS = ['Jantan', 'Betina', 'Campuran'];

  const state = { search: '', category: 'all', editingId: null, viewDetailId: null };

  const LivestockModule = window.LivestockModule = {
    render: function () {
      const root = document.getElementById('view-livestock');
      const all = Storage.get(Storage.KEYS.livestock) || [];

      const filtered = all.filter(function (l) {
        if (state.category !== 'all' && l.category !== state.category) return false;
        if (state.search) {
          const q = state.search.toLowerCase();
          const hay = [l.animalId, l.name, l.breed, l.category, l.condition, l.notes].join(' ').toLowerCase();
          if (hay.indexOf(q) === -1) return false;
        }
        return true;
      });

      const counts = {
        Sapi: all.filter(l => l.category === 'Sapi').length,
        Kambing: all.filter(l => l.category === 'Kambing').length,
        Domba: all.filter(l => l.category === 'Domba').length,
        Ayam: all.filter(l => l.category === 'Ayam').length
      };

      root.innerHTML =
        '<div class="page-head">' +
          '<div><h2>Data Ternak</h2><p class="desc">Total ' + all.length + ' ekor · ' + Object.keys(counts).filter(k => counts[k]).length + ' kategori aktif</p></div>' +
          '<div class="page-head-actions">' +
            '<button class="btn btn-outline" id="exportLivestockBtn"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg> Ekspor CSV</button>' +
            '<button class="btn btn-primary" id="addLivestockBtn"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg> Tambah Ternak</button>' +
          '</div>' +
        '</div>' +

        '<div class="bento mb-5">' +
          statCard('green', 'Total Populasi', all.length, 'ekor', '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 13c0-3 2-5 5-5h2c3 0 5 2 5 5 0 3-2 5-5 5h-2c-3 0-5-2-5-5z"/></svg>') +
          statCard('green', 'Sehat', all.filter(l => l.condition === 'Sehat').length, 'ekor', '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>') +
          statCard('red', 'Sakit / Pemulihan', all.filter(l => l.condition === 'Sakit' || l.condition === 'Pemulihan').length, 'ekor', '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg>') +
          statCard('orange', 'Berat Total', all.reduce((s,l) => s + Number(l.weight || 0), 0).toFixed(1), 'kg', '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6-6 6 6"/><path d="M3 9h18v6a6 6 0 0 1-6 6H9a6 6 0 0 1-6-6V9z"/></svg>') +
        '</div>' +

        '<div class="table-wrap">' +
          '<div class="table-toolbar">' +
            '<div class="search">' +
              '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>' +
              '<input type="search" id="livestockSearch" placeholder="Cari nama, ID, breed…" value="' + App.escapeHtml(state.search) + '" />' +
            '</div>' +
            '<div class="filter-chips" id="livestockFilters">' +
              '<button class="chip ' + (state.category === 'all' ? 'active' : '') + '" data-cat="all">Semua (' + all.length + ')</button>' +
              CATEGORIES.map(function (c) {
                return '<button class="chip ' + (state.category === c ? 'active' : '') + '" data-cat="' + c + '" ' + (counts[c] === 0 ? 'disabled style="opacity:0.5;cursor:not-allowed;"' : '') + '>' + c + ' (' + counts[c] + ')</button>';
              }).join('') +
            '</div>' +
          '</div>' +

          (filtered.length === 0
            ? emptyState()
            : '<div class="table-scroll"><table class="data"><thead><tr>' +
              '<th>ID</th><th>Nama / ID Ternak</th><th>Kategori</th><th>Breed</th><th>Jenis Kelamin</th><th>Berat</th><th>Kondisi</th><th style="text-align:right;">Aksi</th>' +
              '</tr></thead><tbody>' +
              filtered.map(rowTemplate).join('') +
              '</tbody></table></div>' +
              '<div class="table-foot"><span>Menampilkan ' + filtered.length + ' dari ' + all.length + ' ternak</span><span>Terakhir diperbarui: ' + window.formatDateTime(new Date().toISOString()) + '</span></div>'
          ) +
        '</div>';

      // Bind
      const searchInput = document.getElementById('livestockSearch');
      if (searchInput) searchInput.addEventListener('input', function (e) { state.search = e.target.value; LivestockModule.render(); searchInput.focus(); });

      root.querySelectorAll('#livestockFilters .chip').forEach(function (chip) {
        chip.addEventListener('click', function () {
          if (chip.disabled) return;
          state.category = chip.getAttribute('data-cat');
          LivestockModule.render();
        });
      });

      const addBtn = document.getElementById('addLivestockBtn');
      if (addBtn) addBtn.addEventListener('click', function () { LivestockModule.openAdd(); });

      const exportBtn = document.getElementById('exportLivestockBtn');
      if (exportBtn) exportBtn.addEventListener('click', function () {
        App.exportCSV('data-ternak-' + new Date().toISOString().slice(0,10) + '.csv', filtered.map(function (l) {
          return { id: l.id, animalId: l.animalId, name: l.name, category: l.category, breed: l.breed, gender: l.gender, birthDate: l.birthDate, weight: l.weight, purchaseDate: l.purchaseDate, condition: l.condition, notes: l.notes };
        }));
      });

      root.querySelectorAll('[data-action]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          const action = btn.getAttribute('data-action');
          const id = btn.getAttribute('data-id');
          if (action === 'view') LivestockModule.viewDetail(id);
          else if (action === 'edit') LivestockModule.openEdit(id);
          else if (action === 'delete') LivestockModule.confirmDelete(id);
        });
      });

      App.refreshBadges();
    },

    openAdd: function () {
      state.editingId = null;
      this.openForm(null);
    },

    openEdit: function (id) {
      const item = Storage.find(Storage.KEYS.livestock, id);
      if (!item) { window.showToast('Data tidak ditemukan.', 'error'); return; }
      state.editingId = id;
      this.openForm(item);
    },

    openForm: function (item) {
      const isEdit = !!item;
      App.modal({
        title: isEdit ? 'Edit Data Ternak' : 'Tambah Ternak Baru',
        large: true,
        body:
          '<form id="livestockForm" novalidate>' +
            (isEdit ? '' : '<div class="form-section"><h4>Identitas Ternak</h4><p class="sec-desc">Isi informasi dasar untuk mengidentifikasi ternak.</p></div>') +
            '<div class="form-grid" style="padding: 0 var(--space-5) var(--space-4);">' +
              field('animalId', 'ID Ternak', 'text', item ? item.animalId : '', 'Contoh: SAPI-001', true) +
              field('name', 'Nama Ternak', 'text', item ? item.name : '', 'Nama panggilan atau nomor', false) +
              selectField('category', 'Kategori', CATEGORIES, item ? item.category : 'Sapi', true) +
              field('breed', 'Breed / Ras', 'text', item ? item.breed : '', 'Contoh: Limousin, Etawa', false) +
              selectField('gender', 'Jenis Kelamin', GENDERS, item ? item.gender : 'Jantan', true) +
              field('birthDate', 'Tanggal Lahir / Estimasi', 'date', item ? item.birthDate : '', '', false) +
              field('weight', 'Berat (kg)', 'number', item ? item.weight : '', 'Contoh: 420', false, '0.1', '0.1') +
              field('purchaseDate', 'Tanggal Pembelian', 'date', item ? item.purchaseDate : new Date().toISOString().slice(0,10), '', false) +
              selectField('condition', 'Kondisi', CONDITIONS, item ? item.condition : 'Sehat', true) +
            '</div>' +
            '<div class="form-section"><h4>Catatan Tambahan</h4><p class="sec-desc">Informasi tambahan yang relevan.</p>' +
              '<div class="form-grid" style="padding-top:0;">' +
                '<div class="field full"><label for="notes">Catatan</label><textarea id="notes" placeholder="Keterangan tambahan tentang ternak…">' + App.escapeHtml(item ? item.notes || '' : '') + '</textarea></div>' +
              '</div>' +
            '</div>' +
            '<div class="form-actions" style="padding: var(--space-4) var(--space-5);">' +
              '<button type="button" class="btn btn-outline" id="livestockCancel">Batal</button>' +
              '<button type="submit" class="btn btn-primary" id="livestockSave">' + (isEdit ? 'Simpan Perubahan' : 'Tambah Ternak') + '</button>' +
            '</div>' +
          '</form>',
        onOpen: function () {
          document.getElementById('livestockCancel').addEventListener('click', function () { App.closeModal(); });
          const form = document.getElementById('livestockForm');
          form.addEventListener('submit', function (e) {
            e.preventDefault();
            LivestockModule.save();
          });
        }
      });
    },

    save: function () {
      const data = {
        animalId: document.getElementById('animalId').value.trim(),
        name: document.getElementById('name').value.trim(),
        category: document.getElementById('category').value,
        breed: document.getElementById('breed').value.trim(),
        gender: document.getElementById('gender').value,
        birthDate: document.getElementById('birthDate').value,
        weight: parseFloat(document.getElementById('weight').value) || 0,
        purchaseDate: document.getElementById('purchaseDate').value,
        condition: document.getElementById('condition').value,
        notes: document.getElementById('notes').value.trim(),
        photo: ''
      };

      // Validate
      const errors = [];
      if (!data.animalId) errors.push('ID ternak wajib diisi.');
      if (!data.category) errors.push('Kategori wajib dipilih.');
      if (!data.gender) errors.push('Jenis kelamin wajib dipilih.');
      if (data.weight < 0) errors.push('Berat tidak boleh negatif.');

      // Unique animalId
      const existing = Storage.get(Storage.KEYS.livestock) || [];
      const dup = existing.find(function (l) { return l.animalId === data.animalId && l.id !== state.editingId; });
      if (dup) errors.push('ID ternak "' + data.animalId + '" sudah digunakan.');

      if (errors.length) {
        window.showToast(errors[0], 'error');
        return;
      }

      if (state.editingId) {
        const updated = Storage.update(Storage.KEYS.livestock, state.editingId, data);
        if (updated) {
          // Sync health records that reference this livestock name
          const health = Storage.get(Storage.KEYS.health) || [];
          health.forEach(function (h) {
            if (h.livestockId === state.editingId) {
              Storage.update(Storage.KEYS.health, h.id, { livestockName: data.name + ' (' + data.category + ')' });
            }
          });
          window.showToast('Data ternak berhasil diperbarui.', 'success');
        }
      } else {
        data.id = generateId('LS');
        const today = new Date().toISOString();
        data.createdAt = today; data.updatedAt = today;
        existing.push(data);
        Storage.write(Storage.KEYS.livestock, existing);
        window.showToast('Ternak baru "' + data.animalId + '" berhasil ditambahkan.', 'success');

        // Auto log activity
        logActivity('Pembelian Ternak', 'Ternak baru ditambahkan: ' + data.animalId + ' (' + data.category + ')', 'Pemilik');
      }

      App.closeModal();
      LivestockModule.render();
    },

    viewDetail: function (id) {
      const l = Storage.find(Storage.KEYS.livestock, id);
      if (!l) { window.showToast('Data tidak ditemukan.', 'error'); return; }
      const health = (Storage.get(Storage.KEYS.health) || []).filter(h => h.livestockId === id);
      const production = (Storage.get(Storage.KEYS.production) || []).filter(p => p.livestockId === id);

      const ageStr = l.birthDate ? calcAge(l.birthDate) : '-';
      const badge = conditionBadge(l.condition);

      App.modal({
        title: 'Detail Ternak',
        large: true,
        body:
          '<div style="display:flex;gap:var(--space-4);align-items:flex-start;margin-bottom:var(--space-5);">' +
            '<div class="cell-photo" style="width:64px;height:64px;border-radius:12px;font-size:1.4rem;">' + animalEmoji(l.category) + '</div>' +
            '<div style="flex:1;">' +
              '<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">' +
                '<h3 style="font-size:1.2rem;">' + App.escapeHtml(l.name || l.animalId) + '</h3>' +
                badge +
              '</div>' +
              '<p class="text-muted text-sm mt-2">ID: <strong style="color:var(--color-primary);">' + App.escapeHtml(l.animalId) + '</strong> · ' + App.escapeHtml(l.category) + ' · ' + App.escapeHtml(l.breed || '-') + '</p>' +
            '</div>' +
            '<div class="flex gap-2">' +
              '<button class="btn btn-outline" id="detailEdit">Edit</button>' +
              '<button class="btn btn-primary" style="background:var(--color-danger);" id="detailDel">Hapus</button>' +
            '</div>' +
          '</div>' +

          '<div class="form-grid" style="margin-bottom: var(--space-4);">' +
            detailCell('Kategori', l.category) +
            detailCell('Breed', l.breed || '-') +
            detailCell('Jenis Kelamin', l.gender) +
            detailCell('Tanggal Lahir', l.birthDate ? window.formatDate(l.birthDate) : '-') +
            detailCell('Estimasi Umur', ageStr) +
            detailCell('Berat', l.weight + ' kg') +
            detailCell('Tanggal Pembelian', l.purchaseDate ? window.formatDate(l.purchaseDate) : '-') +
            detailCell('Kondisi', l.condition) +
          '</div>' +

          (l.notes ? '<div class="card" style="background:var(--color-surface-alt);margin-bottom:var(--space-4);"><div class="text-sm font-bold mb-2">Catatan</div><p class="text-sm">' + App.escapeHtml(l.notes) + '</p></div>' : '') +

          '<div class="two-col even">' +
            '<div class="card" style="padding:0;">' +
              '<div class="card-head" style="padding:var(--space-4);"><h3 style="font-size:0.95rem;">Riwayat Kesehatan (' + health.length + ')</h3></div>' +
              (health.length ? '<div class="list">' + health.slice(0,3).map(function (h) {
                return '<div class="list-item"><div class="li-ico ' + (h.status === 'Sehat' ? 'green' : h.status === 'Sakit' ? 'red' : 'orange') + '"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg></div><div class="li-body"><div class="li-title">' + App.escapeHtml(h.diagnosis || h.status) + '</div><div class="li-meta">' + window.formatDate(h.date) + '</div></div></div>';
              }).join('') + '</div>' : '<p class="text-sm text-muted" style="padding:var(--space-4);">Belum ada riwayat kesehatan.</p>') +
            '</div>' +
            '<div class="card" style="padding:0;">' +
              '<div class="card-head" style="padding:var(--space-4);"><h3 style="font-size:0.95rem;">Catatan Produksi (' + production.length + ')</h3></div>' +
              (production.length ? '<div class="list">' + production.slice(0,3).map(function (p) {
                return '<div class="list-item"><div class="li-ico sage"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg></div><div class="li-body"><div class="li-title">' + App.escapeHtml(p.type) + ': ' + p.quantity + ' ' + App.escapeHtml(p.unit) + '</div><div class="li-meta">' + window.formatDate(p.date) + '</div></div></div>';
              }).join('') + '</div>' : '<p class="text-sm text-muted" style="padding:var(--space-4);">Belum ada catatan produksi.</p>') +
            '</div>' +
          '</div>',

        onOpen: function () {
          const ed = document.getElementById('detailEdit');
          if (ed) ed.addEventListener('click', function () { App.closeModal(); setTimeout(function () { LivestockModule.openEdit(id); }, 200); });
          const dl = document.getElementById('detailDel');
          if (dl) dl.addEventListener('click', function () { App.closeModal(); setTimeout(function () { LivestockModule.confirmDelete(id); }, 200); });
        }
      });
    },

    confirmDelete: function (id) {
      const l = Storage.find(Storage.KEYS.livestock, id);
      if (!l) return;
      App.confirm({
        title: 'Hapus Ternak?',
        text: 'Ternak "' + (l.name || l.animalId) + '" akan dihapus permanen beserta catatan terkait.',
        okText: 'Ya, Hapus',
        onConfirm: function () {
          Storage.remove(Storage.KEYS.livestock, id);
          // Remove related health, production
          ['health', 'production'].forEach(function (k) {
            const items = Storage.get(Storage.KEYS[k]) || [];
            Storage.write(Storage.KEYS[k], items.filter(function (x) { return x.livestockId !== id; }));
          });
          window.showToast('Ternak "' + (l.name || l.animalId) + '" berhasil dihapus.', 'success');
          LivestockModule.render();
        }
      });
    }
  };

  /* ---------- Helpers ---------- */
  function statCard(color, label, value, unit, icon) {
    return '<div class="stat-card"><div class="stat-top"><div class="stat-ico ' + color + '">' + icon + '</div></div>' +
      '<div class="stat-value">' + value + ' <span style="font-size:0.9rem;font-weight:600;color:var(--color-text-muted);">' + unit + '</span></div>' +
      '<div class="stat-label">' + label + '</div></div>';
  }

  function rowTemplate(l) {
    return '<tr>' +
      '<td class="cell-id">' + App.escapeHtml(l.animalId) + '</td>' +
      '<td><div class="flex gap-3" style="align-items:center;"><div class="cell-photo">' + animalEmoji(l.category) + '</div><div><div class="cell-name">' + App.escapeHtml(l.name || '-') + '</div><div class="cell-sub">' + App.escapeHtml(l.breed || '-') + '</div></div></div></td>' +
      '<td><span class="badge plain">' + App.escapeHtml(l.category) + '</span></td>' +
      '<td>' + App.escapeHtml(l.breed || '-') + '</td>' +
      '<td>' + App.escapeHtml(l.gender) + '</td>' +
      '<td>' + (l.weight || 0) + ' kg</td>' +
      '<td>' + conditionBadge(l.condition) + '</td>' +
      '<td><div class="row-actions">' +
        '<button class="row-action view" data-action="view" data-id="' + l.id + '" aria-label="Lihat detail"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg></button>' +
        '<button class="row-action edit" data-action="edit" data-id="' + l.id + '" aria-label="Edit"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg></button>' +
        '<button class="row-action del" data-action="delete" data-id="' + l.id + '" aria-label="Hapus"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg></button>' +
      '</div></td>' +
    '</tr>';
  }

  function conditionBadge(c) {
    const map = { 'Sehat': 'green', 'Sakit': 'red', 'Pemulihan': 'orange', 'Karantina': 'orange' };
    return '<span class="badge ' + (map[c] || 'gray') + '">' + App.escapeHtml(c) + '</span>';
  }

  function animalEmoji(cat) {
    return { 'Sapi': '🐂', 'Kambing': '🐐', 'Domba': '🐑', 'Ayam': '🐔' }[cat] || '🐾';
  }

  function calcAge(birth) {
    const b = new Date(birth);
    const now = new Date();
    const months = (now.getFullYear() - b.getFullYear()) * 12 + (now.getMonth() - b.getMonth());
    if (months <= 0) return '< 1 bulan';
    if (months < 12) return months + ' bulan';
    const years = Math.floor(months / 12);
    const rem = months % 12;
    return years + ' tahun' + (rem ? ' ' + rem + ' bln' : '');
  }

  function emptyState() {
    return '<div class="empty-state"><div class="empty-ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 13c0-3 2-5 5-5h2c3 0 5 2 5 5 0 3-2 5-5 5h-2c-3 0-5-2-5-5z"/></svg></div><h4>Belum ada data ternak</h4><p>Tambahkan ternak pertama Anda untuk mulai mengelola populasi peternakan.</p><button class="btn btn-primary" onclick="LivestockModule.openAdd()"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg> Tambah Ternak</button></div>';
  }

  function field(id, label, type, value, placeholder, required, step, min) {
    return '<div class="field"><label for="' + id + '">' + label + (required ? ' <span class="req">*</span>' : '') + '</label>' +
      '<input id="' + id + '" type="' + type + '" value="' + App.escapeHtml(value || '') + '" placeholder="' + App.escapeHtml(placeholder || '') + '"' + (step ? ' step="' + step + '"' : '') + (min !== undefined ? ' min="' + min + '"' : '') + ' />' +
      '<span class="field-error">Wajib diisi.</span></div>';
  }

  function selectField(id, label, options, value, required) {
    return '<div class="field"><label for="' + id + '">' + label + (required ? ' <span class="req">*</span>' : '') + '</label>' +
      '<select id="' + id + '">' + options.map(function (o) { return '<option value="' + o + '"' + (o === value ? ' selected' : '') + '>' + o + '</option>'; }).join('') + '</select></div>';
  }

  function detailCell(label, value) {
    return '<div class="card" style="background:var(--color-surface-alt);padding:var(--space-3);border:1px solid var(--color-border-soft);"><div class="text-xs text-muted" style="text-transform:uppercase;letter-spacing:0.06em;">' + App.escapeHtml(label) + '</div><div class="font-bold" style="margin-top:4px;">' + App.escapeHtml(String(value || '-')) + '</div></div>';
  }

  function generateId(prefix) {
    const items = Storage.get(Storage.KEYS.livestock) || [];
    const nums = items.map(function (l) {
      const m = (l.id || '').match(/(\d+)$/);
      return m ? parseInt(m[1], 10) : 0;
    });
    const next = (nums.length ? Math.max.apply(null, nums) : 0) + 1;
    return prefix + '-' + String(next).padStart(3, '0');
  }

  function logActivity(type, description, performedBy) {
    const items = Storage.get(Storage.KEYS.activities) || [];
    const today = new Date().toISOString().slice(0, 10);
    items.push({
      id: 'AC-' + Date.now().toString(36),
      date: today, type: type, description: description, performedBy: performedBy || 'Pemilik',
      createdAt: today, updatedAt: today
    });
    Storage.write(Storage.KEYS.activities, items);
  }
})();
