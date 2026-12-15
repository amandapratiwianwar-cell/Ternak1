/* ============================================================
   TERNAK PINTAR — health.js
   CRUD for livestock health records.
   ============================================================ */

(function () {
  'use strict';

  const STATUSES = ['Sehat', 'Sakit', 'Pemulihan'];
  const state = { search: '', status: 'all', editingId: null };

  const HealthModule = window.HealthModule = {
    render: function () {
      const root = document.getElementById('view-health');
      const all = Storage.get(Storage.KEYS.health) || [];
      const livestock = Storage.get(Storage.KEYS.livestock) || [];

      const filtered = all.filter(function (h) {
        if (state.status !== 'all' && h.status !== state.status) return false;
        if (state.search) {
          const q = state.search.toLowerCase();
          const hay = [h.livestockName, h.diagnosis, h.symptoms, h.treatment, h.veterinarian].join(' ').toLowerCase();
          if (hay.indexOf(q) === -1) return false;
        }
        return true;
      }).sort(function (a, b) { return new Date(b.date) - new Date(a.date); });

      const healthy = livestock.filter(l => l.condition === 'Sehat').length;
      const sick = livestock.filter(l => l.condition === 'Sakit').length;
      const recovering = livestock.filter(l => l.condition === 'Pemulihan').length;

      // Upcoming check
      const today = new Date(); today.setHours(0,0,0,0);
      const upcoming = all.filter(function (h) { return h.nextCheck && new Date(h.nextCheck) >= today; })
        .sort(function (a, b) { return new Date(a.nextCheck) - new Date(b.nextCheck); });

      root.innerHTML =
        '<div class="page-head">' +
          '<div><h2>Kesehatan Ternak</h2><p class="desc">' + all.length + ' catatan medis · ' + upcoming.length + ' pemeriksaan mendatang</p></div>' +
          '<div class="page-head-actions">' +
            '<button class="btn btn-primary" id="addHealthBtn"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg> Catat Kesehatan</button>' +
          '</div>' +
        '</div>' +

        '<div class="bento mb-5">' +
          statCard('green', 'Sehat', healthy, 'ekor', '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>') +
          statCard('red', 'Sakit', sick, 'ekor', '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg>') +
          statCard('orange', 'Pemulihan', recovering, 'ekor', '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/></svg>') +
          statCard('blue', 'Pemeriksaan Mendatang', upcoming.length, 'jadwal', '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>') +
        '</div>' +

        (upcoming.length ? '<div class="card mb-4" style="background:var(--color-warning-bg);border-color:rgba(230,162,60,0.25);"><div class="card-head"><h3 style="color:var(--color-accent-dark);">Pengingat Pemeriksaan Mendatang</h3></div><div class="list">' +
          upcoming.slice(0,4).map(function (h) {
            return '<div class="list-item"><div class="li-ico orange"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/></svg></div><div class="li-body"><div class="li-title">' + App.escapeHtml(h.livestockName || 'Ternak') + '</div><div class="li-meta">' + App.escapeHtml(h.diagnosis || 'Pemeriksaan lanjutan') + '</div></div><div class="li-time">' + window.relativeDate(h.nextCheck) + '</div></div>';
          }).join('') + '</div></div>' : '') +

        '<div class="table-wrap">' +
          '<div class="table-toolbar">' +
            '<div class="search">' +
              '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>' +
              '<input type="search" id="healthSearch" placeholder="Cari ternak, diagnosis, dokter…" value="' + App.escapeHtml(state.search) + '" />' +
            '</div>' +
            '<div class="filter-chips" id="healthFilters">' +
              '<button class="chip ' + (state.status === 'all' ? 'active' : '') + '" data-status="all">Semua</button>' +
              STATUSES.map(function (s) {
                const n = all.filter(h => h.status === s).length;
                return '<button class="chip ' + (state.status === s ? 'active' : '') + '" data-status="' + s + '">' + s + ' (' + n + ')</button>';
              }).join('') +
            '</div>' +
          '</div>' +

          (filtered.length === 0
            ? emptyState()
            : '<div class="table-scroll"><table class="data"><thead><tr>' +
              '<th>Tanggal</th><th>Ternak</th><th>Status</th><th>Diagnosis</th><th>Dokter Hewan</th><th>Biaya</th><th>Pemeriksaan Berikutnya</th><th style="text-align:right;">Aksi</th>' +
              '</tr></thead><tbody>' +
              filtered.map(rowTemplate).join('') +
              '</tbody></table></div>' +
              '<div class="table-foot"><span>Menampilkan ' + filtered.length + ' dari ' + all.length + ' catatan</span></div>'
          ) +
        '</div>';

      const si = document.getElementById('healthSearch');
      if (si) si.addEventListener('input', function (e) { state.search = e.target.value; HealthModule.render(); si.focus(); });

      root.querySelectorAll('#healthFilters .chip').forEach(function (c) {
        c.addEventListener('click', function () { state.status = c.getAttribute('data-status'); HealthModule.render(); });
      });

      const ab = document.getElementById('addHealthBtn');
      if (ab) ab.addEventListener('click', function () { HealthModule.openAdd(); });

      root.querySelectorAll('[data-action]').forEach(function (b) {
        b.addEventListener('click', function () {
          const a = b.getAttribute('data-action'); const id = b.getAttribute('data-id');
          if (a === 'edit') HealthModule.openEdit(id);
          else if (a === 'delete') HealthModule.confirmDelete(id);
        });
      });
    },

    openAdd: function () { state.editingId = null; this.openForm(null); },

    openEdit: function (id) {
      const h = Storage.find(Storage.KEYS.health, id);
      if (!h) return;
      state.editingId = id;
      this.openForm(h);
    },

    openForm: function (item) {
      const livestock = Storage.get(Storage.KEYS.livestock) || [];
      const isEdit = !!item;
      App.modal({
        title: isEdit ? 'Edit Catatan Kesehatan' : 'Catat Kesehatan Ternak',
        large: true,
        body:
          '<form id="healthForm" novalidate>' +
            '<div class="form-section"><h4>Informasi Pemeriksaan</h4><p class="sec-desc">Catat hasil pemeriksaan dan kondisi ternak.</p>' +
              '<div class="form-grid">' +
                (livestock.length
                  ? '<div class="field"><label for="livestockId">Ternak <span class="req">*</span></label><select id="livestockId">' + livestock.map(function (l) {
                      const sel = item && item.livestockId === l.id;
                      return '<option value="' + l.id + '" data-name="' + App.escapeHtml(l.name + ' (' + l.category + ')') + '"' + (sel ? ' selected' : '') + '>' + App.escapeHtml(l.animalId + ' — ' + (l.name || 'Tanpa Nama')) + '</option>';
                    }).join('') + '</select></div>'
                  : '<div class="field"><label for="livestockId">Ternak <span class="req">*</span></label><input type="text" placeholder="Tambahkan ternak dulu di modul Data Ternak" disabled /></div>'
                ) +
                '<div class="field"><label for="date">Tanggal Pemeriksaan <span class="req">*</span></label><input type="date" id="date" value="' + (item ? item.date : new Date().toISOString().slice(0,10)) + '" required /></div>' +
                selectField('status', 'Status Kesehatan', STATUSES, item ? item.status : 'Sakit', true) +
                '<div class="field"><label for="veterinarian">Dokter Hewan</label><input type="text" id="veterinarian" value="' + App.escapeHtml(item ? item.veterinarian || '' : '') + '" placeholder="Nama dokter hewan" /></div>' +
              '</div>' +
            '</div>' +
            '<div class="form-section"><h4>Detail Medis</h4>' +
              '<div class="form-grid">' +
                '<div class="field full"><label for="symptoms">Gejala</label><textarea id="symptoms" placeholder="Gejala yang diamati…">' + App.escapeHtml(item ? item.symptoms || '' : '') + '</textarea></div>' +
                '<div class="field full"><label for="diagnosis">Diagnosis</label><input type="text" id="diagnosis" value="' + App.escapeHtml(item ? item.diagnosis || '' : '') + '" placeholder="Hasil diagnosis" /></div>' +
                '<div class="field full"><label for="treatment">Pengobatan / Tindakan</label><textarea id="treatment" placeholder="Tindakan yang dilakukan…">' + App.escapeHtml(item ? item.treatment || '' : '') + '</textarea></div>' +
                '<div class="field"><label for="cost">Biaya (Rp)</label><input type="number" id="cost" min="0" step="1000" value="' + (item ? item.cost || 0 : 0) + '" /></div>' +
                '<div class="field"><label for="nextCheck">Pemeriksaan Berikutnya</label><input type="date" id="nextCheck" value="' + (item ? item.nextCheck || '' : '') + '" /></div>' +
              '</div>' +
            '</div>' +
            '<div class="form-actions"><button type="button" class="btn btn-outline" id="healthCancel">Batal</button><button type="submit" class="btn btn-primary">' + (isEdit ? 'Simpan Perubahan' : 'Simpan Catatan') + '</button></div>' +
          '</form>',
        onOpen: function () {
          document.getElementById('healthCancel').addEventListener('click', function () { App.closeModal(); });
          document.getElementById('healthForm').addEventListener('submit', function (e) { e.preventDefault(); HealthModule.save(); });
        }
      });
    },

    save: function () {
      const sel = document.getElementById('livestockId');
      const opt = sel && sel.options[sel.selectedIndex];
      const livestockId = sel ? sel.value : '';
      const livestockName = opt ? opt.getAttribute('data-name') : '';
      if (!livestockId) { window.showToast('Pilih ternak terlebih dahulu.', 'error'); return; }
      const date = document.getElementById('date').value;
      if (!date) { window.showToast('Tanggal wajib diisi.', 'error'); return; }

      const data = {
        livestockId: livestockId,
        livestockName: livestockName,
        date: date,
        status: document.getElementById('status').value,
        symptoms: document.getElementById('symptoms').value.trim(),
        diagnosis: document.getElementById('diagnosis').value.trim(),
        treatment: document.getElementById('treatment').value.trim(),
        veterinarian: document.getElementById('veterinarian').value.trim(),
        cost: parseFloat(document.getElementById('cost').value) || 0,
        nextCheck: document.getElementById('nextCheck').value
      };

      // Update livestock condition based on latest health record
      const livestock = Storage.get(Storage.KEYS.livestock) || [];
      const idx = livestock.findIndex(function (l) { return l.id === livestockId; });
      if (idx !== -1) {
        livestock[idx].condition = data.status;
        livestock[idx].updatedAt = new Date().toISOString();
        Storage.write(Storage.KEYS.livestock, livestock);
      }

      if (state.editingId) {
        Storage.update(Storage.KEYS.health, state.editingId, data);
        window.showToast('Catatan kesehatan diperbarui.', 'success');
      } else {
        data.id = 'HL-' + Date.now().toString(36).toUpperCase();
        const items = Storage.get(Storage.KEYS.health) || [];
        const today = new Date().toISOString();
        data.createdAt = today; data.updatedAt = today;
        items.push(data);
        Storage.write(Storage.KEYS.health, items);

        // Auto log activity + finance
        logActivity('Pemeriksaan Kesehatan', 'Pemeriksaan ' + data.livestockName + ': ' + (data.diagnosis || data.status), data.veterinarian || 'Peternak');
        if (data.cost > 0) {
          logFinance('pengeluaran', 'Obat & Medis', 'Pengobatan ' + data.livestockName, data.cost, data.date);
        }
        window.showToast('Catatan kesehatan ditambahkan.', 'success');
      }

      App.closeModal();
      HealthModule.render();
    },

    confirmDelete: function (id) {
      const h = Storage.find(Storage.KEYS.health, id);
      if (!h) return;
      App.confirm({
        title: 'Hapus Catatan Kesehatan?',
        text: 'Catatan pemeriksaan untuk ' + (h.livestockName || 'ternak ini') + ' akan dihapus.',
        onConfirm: function () {
          Storage.remove(Storage.KEYS.health, id);
          window.showToast('Catatan kesehatan dihapus.', 'success');
          HealthModule.render();
        }
      });
    }
  };

  function statCard(color, label, value, unit, icon) {
    return '<div class="stat-card"><div class="stat-top"><div class="stat-ico ' + color + '">' + icon + '</div></div>' +
      '<div class="stat-value">' + value + ' <span style="font-size:0.9rem;font-weight:600;color:var(--color-text-muted);">' + unit + '</span></div>' +
      '<div class="stat-label">' + label + '</div></div>';
  }

  function rowTemplate(h) {
    const cls = h.status === 'Sehat' ? 'green' : h.status === 'Sakit' ? 'red' : 'orange';
    return '<tr>' +
      '<td>' + window.formatDate(h.date) + '</td>' +
      '<td><div class="cell-name">' + App.escapeHtml(h.livestockName || '-') + '</div></td>' +
      '<td><span class="badge ' + cls + '">' + App.escapeHtml(h.status) + '</span></td>' +
      '<td><div class="cell-name">' + App.escapeHtml(h.diagnosis || '-') + '</div><div class="cell-sub">' + App.escapeHtml((h.symptoms || '').slice(0,60)) + (h.symptoms && h.symptoms.length > 60 ? '…' : '') + '</div></td>' +
      '<td>' + App.escapeHtml(h.veterinarian || '-') + '</td>' +
      '<td>' + window.formatRupiah(h.cost) + '</td>' +
      '<td>' + (h.nextCheck ? window.relativeDate(h.nextCheck) : '-') + '</td>' +
      '<td><div class="row-actions">' +
        '<button class="row-action edit" data-action="edit" data-id="' + h.id + '" aria-label="Edit"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg></button>' +
        '<button class="row-action del" data-action="delete" data-id="' + h.id + '" aria-label="Hapus"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/></svg></button>' +
      '</div></td>' +
    '</tr>';
  }

  function selectField(id, label, options, value, required) {
    return '<div class="field"><label for="' + id + '">' + label + (required ? ' <span class="req">*</span>' : '') + '</label>' +
      '<select id="' + id + '">' + options.map(function (o) { return '<option value="' + o + '"' + (o === value ? ' selected' : '') + '>' + o + '</option>'; }).join('') + '</select></div>';
  }

  function emptyState() {
    return '<div class="empty-state"><div class="empty-ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg></div><h4>Belum ada catatan kesehatan</h4><p>Mulai catat hasil pemeriksaan ternak untuk memantau kesehatan secara menyeluruh.</p></div>';
  }

  function logActivity(type, description, performedBy) {
    const items = Storage.get(Storage.KEYS.activities) || [];
    const today = new Date().toISOString().slice(0,10);
    items.push({ id: 'AC-' + Date.now().toString(36), date: today, type: type, description: description, performedBy: performedBy || 'Pemilik', createdAt: today, updatedAt: today });
    Storage.write(Storage.KEYS.activities, items);
  }

  function logFinance(type, category, description, amount, date) {
    const items = Storage.get(Storage.KEYS.finance) || [];
    items.push({ id: 'FN-' + Date.now().toString(36), date: date || new Date().toISOString().slice(0,10), type: type, category: category, description: description, amount: amount, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() });
    Storage.write(Storage.KEYS.finance, items);
  }
})();
