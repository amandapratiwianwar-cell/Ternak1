/* ============================================================
   TERNAK PINTAR — production.js
   CRUD for production records (egg, milk, weight gain, sales).
   ============================================================ */

(function () {
  'use strict';

  const state = { search: '', category: 'all', editingId: null };

  const ProductionModule = window.ProductionModule = {
    render: function () {
      const root = document.getElementById('view-production');
      const all = Storage.get(Storage.KEYS.production) || [];

      const filtered = all.filter(function (p) {
        if (state.category !== 'all' && p.category !== state.category) return false;
        if (state.search) {
          const q = state.search.toLowerCase();
          const hay = [p.livestockName, p.type, p.notes].join(' ').toLowerCase();
          if (hay.indexOf(q) === -1) return false;
        }
        return true;
      }).sort(function (a, b) { return new Date(b.date) - new Date(a.date); });

      // Production types based on category
      const today = new Date();
      const last7 = new Date(today); last7.setDate(last7.getDate() - 7);
      const weekData = all.filter(function (p) { return new Date(p.date) >= last7; });
      const weekQty = weekData.reduce(function (s, p) { return s + Number(p.quantity); }, 0);
      const avgDaily = (weekQty / 7).toFixed(1);

      // Chart data — last 14 days
      const labels = []; const dataByDay = [];
      for (let i = 13; i >= 0; i--) {
        const d = new Date(today); d.setDate(d.getDate() - i);
        const iso = d.toISOString().slice(0,10);
        labels.push(d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' }));
        dataByDay.push(all.filter(function (p) { return p.date === iso; }).reduce(function (s, p) { return s + Number(p.quantity); }, 0));
      }

      root.innerHTML =
        '<div class="page-head">' +
          '<div><h2>Produksi Ternak</h2><p class="desc">' + all.length + ' catatan produksi · ' + weekQty + ' unit dalam 7 hari</p></div>' +
          '<div class="page-head-actions">' +
            '<button class="btn btn-outline" id="exportProdBtn"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg> Ekspor CSV</button>' +
            '<button class="btn btn-primary" id="addProdBtn"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg> Catat Produksi</button>' +
          '</div>' +
        '</div>' +

        '<div class="bento mb-5">' +
          statCard('orange', 'Produksi 7 Hari', weekQty, 'unit', '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>') +
          statCard('green', 'Rata-rata Harian', avgDaily, 'unit/hari', '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 3v18h18"/><path d="M18 17V9M13 17V5M8 17v-3"/></svg>') +
          statCard('blue', 'Total Catatan', all.length, 'catatan', '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/></svg>') +
          statCard('sage', 'Jenis Produksi', countTypes(all), 'jenis', '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/></svg>') +
        '</div>' +

        '<div class="card mb-5">' +
          '<div class="card-head"><h3>Tren Produksi (14 Hari Terakhir)</h3></div>' +
          '<div class="chart-wrap"><canvas id="prodTrendChart"></canvas></div>' +
        '</div>' +

        '<div class="table-wrap">' +
          '<div class="table-toolbar">' +
            '<div class="search"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg><input type="search" id="prodSearch" placeholder="Cari ternak, jenis produksi…" value="' + App.escapeHtml(state.search) + '" /></div>' +
            '<div class="filter-chips">' +
              '<button class="chip ' + (state.category === 'all' ? 'active' : '') + '" data-cat="all">Semua</button>' +
              ['Sapi', 'Kambing', 'Domba', 'Ayam'].map(function (c) {
                const n = all.filter(p => p.category === c).length;
                return '<button class="chip ' + (state.category === c ? 'active' : '') + '" data-cat="' + c + '"' + (n === 0 ? ' disabled style="opacity:0.5;cursor:not-allowed;"' : '') + '>' + c + ' (' + n + ')</button>';
              }).join('') +
            '</div>' +
          '</div>' +
          (filtered.length === 0
            ? emptyState()
            : '<div class="table-scroll"><table class="data"><thead><tr><th>Tanggal</th><th>Ternak</th><th>Kategori</th><th>Jenis Produksi</th><th>Jumlah</th><th>Catatan</th><th style="text-align:right;">Aksi</th></tr></thead><tbody>' +
              filtered.map(function (p) {
                return '<tr><td>' + window.formatDate(p.date) + '</td><td><div class="cell-name">' + App.escapeHtml(p.livestockName || '-') + '</div></td>' +
                  '<td><span class="badge plain">' + App.escapeHtml(p.category) + '</span></td>' +
                  '<td><span class="badge blue">' + App.escapeHtml(p.type) + '</span></td>' +
                  '<td><strong>' + p.quantity + '</strong> ' + App.escapeHtml(p.unit) + '</td>' +
                  '<td class="cell-sub">' + App.escapeHtml(p.notes || '-') + '</td>' +
                  '<td><div class="row-actions">' +
                    '<button class="row-action edit" data-action="edit" data-id="' + p.id + '" aria-label="Edit"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg></button>' +
                    '<button class="row-action del" data-action="delete" data-id="' + p.id + '" aria-label="Hapus"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/></svg></button>' +
                  '</div></td></tr>';
              }).join('') + '</tbody></table></div>' +
              '<div class="table-foot"><span>Menampilkan ' + filtered.length + ' dari ' + all.length + ' catatan</span></div>'
          ) +
        '</div>';

      // Bind
      const si = document.getElementById('prodSearch');
      if (si) si.addEventListener('input', function (e) { state.search = e.target.value; ProductionModule.render(); });
      root.querySelectorAll('[data-cat]').forEach(function (c) { c.addEventListener('click', function () { if (!c.disabled) { state.category = c.getAttribute('data-cat'); ProductionModule.render(); } }); });
      const ab = document.getElementById('addProdBtn');
      if (ab) ab.addEventListener('click', function () { ProductionModule.openAdd(); });
      const eb = document.getElementById('exportProdBtn');
      if (eb) eb.addEventListener('click', function () {
        App.exportCSV('produksi-' + new Date().toISOString().slice(0,10) + '.csv', filtered.map(function (p) { return { id: p.id, date: p.date, livestockId: p.livestockId, livestockName: p.livestockName, category: p.category, type: p.type, quantity: p.quantity, unit: p.unit, notes: p.notes }; }));
      });
      root.querySelectorAll('[data-action]').forEach(function (b) {
        b.addEventListener('click', function () {
          const a = b.getAttribute('data-action'); const id = b.getAttribute('data-id');
          if (a === 'edit') ProductionModule.openEdit(id);
          else if (a === 'delete') ProductionModule.confirmDelete(id);
        });
      });

      // Draw trend chart
      const ctx = document.getElementById('prodTrendChart');
      if (ctx) {
        const c2d = ctx.getContext('2d');
        const grad = c2d.createLinearGradient(0, 0, 0, 220);
        grad.addColorStop(0, 'rgba(49, 92, 67, 0.35)');
        grad.addColorStop(1, 'rgba(49, 92, 67, 0)');
        App.charts.prodTrend = new Chart(ctx, {
          type: 'line',
          data: { labels: labels, datasets: [{ data: dataByDay, borderColor: '#315C43', backgroundColor: grad, borderWidth: 2.5, fill: true, tension: 0.35, pointRadius: 3, pointBackgroundColor: '#315C43', pointHoverRadius: 6 }] },
          options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true, ticks: { precision: 0 } }, x: { grid: { display: false }, ticks: { maxTicksLimit: 7 } } } }
        });
      }
    },

    openAdd: function () { state.editingId = null; this.openForm(null); },
    openEdit: function (id) {
      const p = Storage.find(Storage.KEYS.production, id);
      if (!p) return;
      state.editingId = id;
      this.openForm(p);
    },

    openForm: function (item) {
      const livestock = Storage.get(Storage.KEYS.livestock) || [];
      const isEdit = !!item;
      App.modal({
        title: isEdit ? 'Edit Catatan Produksi' : 'Catat Produksi Ternak',
        body:
          '<form id="prodForm" novalidate><div class="form-section">' +
            '<div class="form-grid">' +
              (livestock.length
                ? '<div class="field"><label for="livestockId">Ternak <span class="req">*</span></label><select id="livestockId">' + livestock.map(function (l) {
                    const sel = item && item.livestockId === l.id;
                    return '<option value="' + l.id + '" data-name="' + App.escapeHtml(l.name + ' (' + l.category + ')') + '" data-cat="' + l.category + '"' + (sel ? ' selected' : '') + '>' + App.escapeHtml(l.animalId + ' — ' + (l.name || 'Tanpa Nama')) + '</option>';
                  }).join('') + '</select></div>'
                : '<div class="field"><label>Ternak <span class="req">*</span></label><input type="text" placeholder="Tambahkan ternak dulu" disabled /></div>'
              ) +
              '<div class="field"><label for="date">Tanggal Produksi <span class="req">*</span></label><input type="date" id="date" value="' + (item ? item.date : new Date().toISOString().slice(0,10)) + '" required /></div>' +
              '<div class="field"><label for="type">Jenis Produksi <span class="req">*</span></label><select id="type">' +
                ['Telur', 'Susu', 'Penambahan Berat', 'Penjualan Ternak', 'Anakan'].map(function (t) {
                  return '<option value="' + t + '"' + (item && item.type === t ? ' selected' : '') + '>' + t + '</option>';
                }).join('') +
              '</select></div>' +
              '<div class="field"><label for="quantity">Jumlah <span class="req">*</span></label><input type="number" id="quantity" min="0" step="0.1" value="' + (item ? item.quantity : '') + '" placeholder="0" required /></div>' +
              selectField('unit', 'Satuan', ['butir', 'liter', 'kg', 'ekor'], item ? item.unit : 'butir', true) +
              '<div class="field full"><label for="notes">Catatan</label><textarea id="notes" placeholder="Catatan tambahan…">' + App.escapeHtml(item ? item.notes || '' : '') + '</textarea></div>' +
            '</div>' +
          '</div>' +
          '<div class="form-actions"><button type="button" class="btn btn-outline" id="prodCancel">Batal</button><button type="submit" class="btn btn-primary">' + (isEdit ? 'Simpan' : 'Catat Produksi') + '</button></div></form>',
        onOpen: function () {
          document.getElementById('prodCancel').addEventListener('click', function () { App.closeModal(); });
          document.getElementById('prodForm').addEventListener('submit', function (e) { e.preventDefault(); ProductionModule.save(); });
        }
      });
    },

    save: function () {
      const sel = document.getElementById('livestockId');
      const opt = sel && sel.options[sel.selectedIndex];
      const livestockId = sel ? sel.value : '';
      const livestockName = opt ? opt.getAttribute('data-name') : '';
      const category = opt ? opt.getAttribute('data-cat') : '';
      if (!livestockId) { window.showToast('Pilih ternak terlebih dahulu.', 'error'); return; }

      const data = {
        livestockId: livestockId,
        livestockName: livestockName,
        category: category,
        date: document.getElementById('date').value,
        type: document.getElementById('type').value,
        quantity: parseFloat(document.getElementById('quantity').value) || 0,
        unit: document.getElementById('unit').value,
        notes: document.getElementById('notes').value.trim()
      };
      if (!data.date || data.quantity <= 0) { window.showToast('Lengkapi tanggal dan jumlah produksi.', 'error'); return; }

      if (state.editingId) {
        Storage.update(Storage.KEYS.production, state.editingId, data);
        window.showToast('Catatan produksi diperbarui.', 'success');
      } else {
        data.id = 'PR-' + Date.now().toString(36).toUpperCase();
        const today = new Date().toISOString();
        data.createdAt = today; data.updatedAt = today;
        const items = Storage.get(Storage.KEYS.production) || [];
        items.push(data);
        Storage.write(Storage.KEYS.production, items);
        logActivity('Lainnya', 'Catatan produksi: ' + data.type + ' ' + data.quantity + ' ' + data.unit + ' (' + data.livestockName + ')', 'Peternak');
        window.showToast('Catatan produksi ditambahkan.', 'success');
      }
      App.closeModal();
      ProductionModule.render();
    },

    confirmDelete: function (id) {
      const p = Storage.find(Storage.KEYS.production, id);
      if (!p) return;
      App.confirm({
        title: 'Hapus Catatan Produksi?',
        text: 'Catatan produksi ' + App.escapeHtml(p.type) + ' akan dihapus.',
        onConfirm: function () {
          Storage.remove(Storage.KEYS.production, id);
          window.showToast('Catatan produksi dihapus.', 'success');
          ProductionModule.render();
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

  function countTypes(all) {
    const set = {}; all.forEach(function (p) { set[p.type] = true; });
    return Object.keys(set).length;
  }

  function emptyState() {
    return '<div class="empty-state"><div class="empty-ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg></div><h4>Belum ada catatan produksi</h4><p>Catat produksi telur, susu, atau perkembangan berat untuk memantau produktivitas ternak.</p></div>';
  }

  function logActivity(type, description, performedBy) {
    const items = Storage.get(Storage.KEYS.activities) || [];
    const today = new Date().toISOString().slice(0,10);
    items.push({ id: 'AC-' + Date.now().toString(36), date: today, type: type, description: description, performedBy: performedBy || 'Peternak', createdAt: today, updatedAt: today });
    Storage.write(Storage.KEYS.activities, items);
  }
})();
