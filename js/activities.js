/* ============================================================
   TERNAK PINTAR — activities.js
   CRUD for farm activities (history + schedule).
   ============================================================ */

(function () {
  'use strict';

  const TYPES = ['Pemberian Pakan', 'Pembersihan Kandang', 'Pemeriksaan Kesehatan', 'Vaksinasi', 'Pembelian Ternak', 'Penjualan Ternak', 'Lainnya'];
  const state = { search: '', type: 'all', editingId: null, view: 'history' };

  const ActivitiesModule = window.ActivitiesModule = {
    render: function () {
      const root = document.getElementById('view-activities');
      const all = Storage.get(Storage.KEYS.activities) || [];

      const today = new Date(); today.setHours(0,0,0,0);
      const filtered = all.filter(function (a) {
        const d = new Date(a.date); d.setHours(0,0,0,0);
        if (state.view === 'history' && d > today) return false;
        if (state.view === 'upcoming' && d < today) return false;
        if (state.type !== 'all' && a.type !== state.type) return false;
        if (state.search) {
          const q = state.search.toLowerCase();
          const hay = [a.description, a.type, a.performedBy].join(' ').toLowerCase();
          if (hay.indexOf(q) === -1) return false;
        }
        return true;
      }).sort(function (a, b) {
        return state.view === 'upcoming' ? new Date(a.date) - new Date(b.date) : new Date(b.date) - new Date(a.date);
      });

      const todayCount = all.filter(function (a) { return a.date === new Date().toISOString().slice(0,10); }).length;
      const upcomingCount = all.filter(function (a) { return new Date(a.date) > today; }).length;
      const last7 = new Date(today); last7.setDate(last7.getDate() - 7);
      const weekCount = all.filter(function (a) { const d = new Date(a.date); return d >= last7 && d <= today; }).length;

      root.innerHTML =
        '<div class="page-head">' +
          '<div><h2>Aktivitas Peternakan</h2><p class="desc">Riwayan dan jadwal aktivitas harian</p></div>' +
          '<div class="page-head-actions">' +
            '<button class="btn btn-outline" id="exportActBtn"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg> Ekspor CSV</button>' +
            '<button class="btn btn-primary" id="addActBtn"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg> Catat Aktivitas</button>' +
          '</div>' +
        '</div>' +

        '<div class="bento mb-5">' +
          statCard('green', 'Aktivitas Hari Ini', todayCount, 'kegiatan', '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>') +
          statCard('blue', 'Minggu Ini', weekCount, 'kegiatan', '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>') +
          statCard('orange', 'Jadwal Mendatang', upcomingCount, 'kegiatan', '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>') +
          statCard('sage', 'Total Aktivitas', all.length, 'catatan', '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16"/></svg>') +
        '</div>' +

        '<div class="filter-chips mb-4">' +
          '<button class="chip ' + (state.view === 'history' ? 'active' : '') + '" data-view="history">Riwayat (' + all.filter(function (a) { return new Date(a.date) <= today; }).length + ')</button>' +
          '<button class="chip ' + (state.view === 'upcoming' ? 'active' : '') + '" data-view="upcoming">Jadwal Mendatang (' + upcomingCount + ')</button>' +
        '</div>' +

        '<div class="table-wrap">' +
          '<div class="table-toolbar">' +
            '<div class="search"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg><input type="search" id="actSearch" placeholder="Cari aktivitas, pelaksana…" value="' + App.escapeHtml(state.search) + '" /></div>' +
            '<div class="filter-chips">' +
              '<button class="chip ' + (state.type === 'all' ? 'active' : '') + '" data-type="all">Semua</button>' +
              TYPES.map(function (t) {
                const n = all.filter(a => a.type === t).length;
                return '<button class="chip ' + (state.type === t ? 'active' : '') + '" data-type="' + t + '"' + (n === 0 ? ' disabled style="opacity:0.5;cursor:not-allowed;"' : '') + '>' + t + ' (' + n + ')</button>';
              }).join('') +
            '</div>' +
          '</div>' +
          (filtered.length === 0
            ? emptyState(state.view === 'upcoming' ? 'jadwal mendatang' : 'riwayat aktivitas')
            : '<div class="table-scroll"><table class="data"><thead><tr><th>Tanggal</th><th>Jenis</th><th>Deskripsi</th><th>Pelaksana</th><th style="text-align:right;">Aksi</th></tr></thead><tbody>' +
              filtered.map(function (a) {
                return '<tr><td><div class="cell-name">' + window.formatDate(a.date) + '</div><div class="cell-sub">' + window.relativeDate(a.date) + '</div></td>' +
                  '<td><span class="badge ' + typeColor(a.type) + '">' + App.escapeHtml(a.type) + '</span></td>' +
                  '<td><div class="cell-name">' + App.escapeHtml(a.description) + '</div></td>' +
                  '<td>' + App.escapeHtml(a.performedBy || '-') + '</td>' +
                  '<td><div class="row-actions">' +
                    '<button class="row-action edit" data-action="edit" data-id="' + a.id + '" aria-label="Edit"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg></button>' +
                    '<button class="row-action del" data-action="delete" data-id="' + a.id + '" aria-label="Hapus"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/></svg></button>' +
                  '</div></td></tr>';
              }).join('') + '</tbody></table></div>' +
              '<div class="table-foot"><span>Menampilkan ' + filtered.length + ' aktivitas</span></div>'
          ) +
        '</div>';

      // Bind
      const si = document.getElementById('actSearch');
      if (si) si.addEventListener('input', function (e) { state.search = e.target.value; ActivitiesModule.render(); });
      root.querySelectorAll('[data-view]').forEach(function (b) { b.addEventListener('click', function () { state.view = b.getAttribute('data-view'); ActivitiesModule.render(); }); });
      root.querySelectorAll('[data-type]').forEach(function (c) { c.addEventListener('click', function () { if (!c.disabled) { state.type = c.getAttribute('data-type'); ActivitiesModule.render(); } }); });
      const ab = document.getElementById('addActBtn');
      if (ab) ab.addEventListener('click', function () { ActivitiesModule.openAdd(); });
      const eb = document.getElementById('exportActBtn');
      if (eb) eb.addEventListener('click', function () {
        App.exportCSV('aktivitas-' + new Date().toISOString().slice(0,10) + '.csv', filtered.map(function (a) { return { id: a.id, date: a.date, type: a.type, description: a.description, performedBy: a.performedBy }; }));
      });
      root.querySelectorAll('[data-action]').forEach(function (b) {
        b.addEventListener('click', function () {
          const a = b.getAttribute('data-action'); const id = b.getAttribute('data-id');
          if (a === 'edit') ActivitiesModule.openEdit(id);
          else if (a === 'delete') ActivitiesModule.confirmDelete(id);
        });
      });
    },

    openAdd: function () { state.editingId = null; this.openForm(null); },
    openEdit: function (id) {
      const a = Storage.find(Storage.KEYS.activities, id);
      if (!a) return;
      state.editingId = id;
      this.openForm(a);
    },

    openForm: function (item) {
      const isEdit = !!item;
      App.modal({
        title: isEdit ? 'Edit Aktivitas' : 'Catat Aktivitas',
        body:
          '<form id="actForm" novalidate><div class="form-section">' +
            '<div class="form-grid">' +
              '<div class="field"><label for="date">Tanggal <span class="req">*</span></label><input type="date" id="date" value="' + (item ? item.date : new Date().toISOString().slice(0,10)) + '" required /></div>' +
              selectField('type', 'Jenis Aktivitas', TYPES, item ? item.type : 'Pemberian Pakan', true) +
              '<div class="field full"><label for="description">Deskripsi <span class="req">*</span></label><textarea id="description" placeholder="Deskripsi aktivitas…" required>' + App.escapeHtml(item ? item.description || '' : '') + '</textarea></div>' +
              '<div class="field"><label for="performedBy">Pelaksana</label><input type="text" id="performedBy" value="' + App.escapeHtml(item ? item.performedBy || '' : '') + '" placeholder="Nama pelaksana" /></div>' +
            '</div>' +
          '</div>' +
          '<div class="form-actions"><button type="button" class="btn btn-outline" id="actCancel">Batal</button><button type="submit" class="btn btn-primary">' + (isEdit ? 'Simpan' : 'Catat') + '</button></div></form>',
        onOpen: function () {
          document.getElementById('actCancel').addEventListener('click', function () { App.closeModal(); });
          document.getElementById('actForm').addEventListener('submit', function (e) { e.preventDefault(); ActivitiesModule.save(); });
        }
      });
    },

    save: function () {
      const data = {
        date: document.getElementById('date').value,
        type: document.getElementById('type').value,
        description: document.getElementById('description').value.trim(),
        performedBy: document.getElementById('performedBy').value.trim() || 'Pemilik'
      };
      if (!data.date || !data.description) { window.showToast('Lengkapi tanggal dan deskripsi.', 'error'); return; }

      if (state.editingId) {
        Storage.update(Storage.KEYS.activities, state.editingId, data);
        window.showToast('Aktivitas diperbarui.', 'success');
      } else {
        data.id = 'AC-' + Date.now().toString(36).toUpperCase();
        const today = new Date().toISOString();
        data.createdAt = today; data.updatedAt = today;
        const items = Storage.get(Storage.KEYS.activities) || [];
        items.push(data);
        Storage.write(Storage.KEYS.activities, items);
        window.showToast('Aktivitas dicatat.', 'success');
      }
      App.closeModal();
      ActivitiesModule.render();
    },

    confirmDelete: function (id) {
      const a = Storage.find(Storage.KEYS.activities, id);
      if (!a) return;
      App.confirm({
        title: 'Hapus Aktivitas?',
        text: 'Catatan aktivitas ini akan dihapus permanen.',
        onConfirm: function () {
          Storage.remove(Storage.KEYS.activities, id);
          window.showToast('Aktivitas dihapus.', 'success');
          ActivitiesModule.render();
        }
      });
    }
  };

  function statCard(color, label, value, unit, icon) {
    return '<div class="stat-card"><div class="stat-top"><div class="stat-ico ' + color + '">' + icon + '</div></div>' +
      '<div class="stat-value">' + value + (unit ? ' <span style="font-size:0.9rem;font-weight:600;color:var(--color-text-muted);">' + unit + '</span>' : '') + '</div>' +
      '<div class="stat-label">' + label + '</div></div>';
  }

  function selectField(id, label, options, value, required) {
    return '<div class="field"><label for="' + id + '">' + label + (required ? ' <span class="req">*</span>' : '') + '</label>' +
      '<select id="' + id + '">' + options.map(function (o) { return '<option value="' + o + '"' + (o === value ? ' selected' : '') + '>' + o + '</option>'; }).join('') + '</select></div>';
  }

  function typeColor(t) {
    const map = {
      'Pemberian Pakan': 'green',
      'Pembersihan Kandang': 'plain',
      'Pemeriksaan Kesehatan': 'blue',
      'Vaksinasi': 'orange',
      'Pembelian Ternak': 'blue',
      'Penjualan Ternak': 'green',
      'Lainnya': 'gray'
    };
    return map[t] || 'gray';
  }

  function emptyState(what) {
    return '<div class="empty-state"><div class="empty-ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg></div><h4>Tidak ada ' + what + '</h4><p>Catat aktivitas harian untuk melacak seluruh pekerjaan peternakan.</p></div>';
  }
})();
