/* ============================================================
   TERNAK PINTAR — finance.js
   CRUD for income/expense transactions + monthly summary.
   ============================================================ */

(function () {
  'use strict';

  const INCOME_CATS = ['Penjualan Ternak', 'Penjualan Telur', 'Penjualan Susu', 'Penjualan Pupuk', 'Jasa Peternakan', 'Lainnya'];
  const EXPENSE_CATS = ['Pembelian Ternak', 'Pembelian Pakan', 'Obat & Medis', 'Operasional', 'Upah & Gaji', 'Perawatan Kandang', 'Lainnya'];
  const state = { search: '', type: 'all', editingId: null };

  const FinanceModule = window.FinanceModule = {
    render: function () {
      const root = document.getElementById('view-finance');
      const all = Storage.get(Storage.KEYS.finance) || [];

      const filtered = all.filter(function (f) {
        if (state.type !== 'all' && f.type !== state.type) return false;
        if (state.search) {
          const q = state.search.toLowerCase();
          const hay = [f.description, f.category, f.type].join(' ').toLowerCase();
          if (hay.indexOf(q) === -1) return false;
        }
        return true;
      }).sort(function (a, b) { return new Date(b.date) - new Date(a.date); });

      const today = new Date();
      const thisMonth = today.getMonth(); const thisYear = today.getFullYear();

      const totalIncome = all.filter(f => f.type === 'pemasukan').reduce((s,f) => s + Number(f.amount), 0);
      const totalExpense = all.filter(f => f.type === 'pengeluaran').reduce((s,f) => s + Number(f.amount), 0);

      const monthIncome = all.filter(function (f) { const d = new Date(f.date); return f.type === 'pemasukan' && d.getMonth() === thisMonth && d.getFullYear() === thisYear; }).reduce((s,f) => s + Number(f.amount), 0);
      const monthExpense = all.filter(function (f) { const d = new Date(f.date); return f.type === 'pengeluaran' && d.getMonth() === thisMonth && d.getFullYear() === thisYear; }).reduce((s,f) => s + Number(f.amount), 0);

      // Chart — 6 months trend
      const labels = []; const incData = []; const expData = [];
      for (let i = 5; i >= 0; i--) {
        const d = new Date(thisYear, thisMonth - i, 1);
        labels.push(d.toLocaleDateString('id-ID', { month: 'short' }));
        incData.push(all.filter(function (f) { const fd = new Date(f.date); return f.type === 'pemasukan' && fd.getMonth() === d.getMonth() && fd.getFullYear() === d.getFullYear(); }).reduce((s,f) => s + Number(f.amount), 0));
        expData.push(all.filter(function (f) { const fd = new Date(f.date); return f.type === 'pengeluaran' && fd.getMonth() === d.getMonth() && fd.getFullYear() === d.getFullYear(); }).reduce((s,f) => s + Number(f.amount), 0));
      }

      // Category breakdown (expense)
      const expByCat = {};
      all.filter(f => f.type === 'pengeluaran').forEach(function (f) { expByCat[f.category] = (expByCat[f.category] || 0) + Number(f.amount); });
      const expCats = Object.keys(expByCat).sort(function (a, b) { return expByCat[b] - expByCat[a]; });

      root.innerHTML =
        '<div class="page-head">' +
          '<div><h2>Keuangan Peternakan</h2><p class="desc">Pemasukan, pengeluaran, dan profit peternakan</p></div>' +
          '<div class="page-head-actions">' +
            '<button class="btn btn-outline" id="exportFinBtn"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg> Ekspor CSV</button>' +
            '<button class="btn btn-primary" id="addFinBtn"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg> Catat Transaksi</button>' +
          '</div>' +
        '</div>' +

        '<div class="bento mb-5">' +
          statCard('green', 'Total Pemasukan', formatShort(totalIncome), '', 'Sepanjang waktu', '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/></svg>') +
          statCard('red', 'Total Pengeluaran', formatShort(totalExpense), '', 'Sepanjang waktu', '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="23 18 13.5 8.5 8.5 13.5 1 6"/><polyline points="17 18 23 18 23 12"/></svg>') +
          statCard((totalIncome - totalExpense) >= 0 ? 'green' : 'red', 'Profit Total', formatShort(totalIncome - totalExpense), '', (totalIncome - totalExpense) >= 0 ? 'Surplus' : 'Defisit', '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>') +
          statCard('blue', 'Transaksi', all.length, 'catatan', 'Pemasukan + pengeluaran', '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>') +
        '</div>' +

        '<div class="two-col mb-5">' +
          '<div class="card"><div class="card-head"><h3>Tren Keuangan (6 Bulan)</h3></div><div class="chart-wrap"><canvas id="finTrendChart"></canvas></div></div>' +
          '<div class="card"><div class="card-head"><h3>Pengeluaran per Kategori</h3></div>' +
            (expCats.length
              ? '<div class="chart-wrap"><canvas id="finCatChart"></canvas></div>'
              : '<div class="empty-state" style="padding:var(--space-6);"><div class="empty-ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/></svg></div><p>Belum ada pengeluaran.</p></div>'
            ) +
          '</div>' +
        '</div>' +

        '<div class="card mb-5" style="background:var(--color-surface-alt);">' +
          '<div class="card-head"><h3>Ringkasan Bulan Ini</h3><span class="badge plain">' + today.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' }) + '</span></div>' +
          '<div class="bento">' +
            '<div class="stat-card" style="border:none;background:transparent;padding:0;"><div class="stat-label">Pemasukan</div><div class="stat-value text-success">' + window.formatRupiah(monthIncome) + '</div></div>' +
            '<div class="stat-card" style="border:none;background:transparent;padding:0;"><div class="stat-label">Pengeluaran</div><div class="stat-value text-danger">' + window.formatRupiah(monthExpense) + '</div></div>' +
            '<div class="stat-card" style="border:none;background:transparent;padding:0;"><div class="stat-label">Profit</div><div class="stat-value ' + (monthIncome - monthExpense >= 0 ? 'text-success' : 'text-danger') + '">' + window.formatRupiah(monthIncome - monthExpense) + '</div></div>' +
            '<div class="stat-card" style="border:none;background:transparent;padding:0;"><div class="stat-label">Margin</div><div class="stat-value">' + (monthIncome > 0 ? Math.round((monthIncome - monthExpense) / monthIncome * 100) : 0) + '%</div></div>' +
          '</div>' +
        '</div>' +

        '<div class="table-wrap">' +
          '<div class="table-toolbar">' +
            '<div class="search"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg><input type="search" id="finSearch" placeholder="Cari deskripsi, kategori…" value="' + App.escapeHtml(state.search) + '" /></div>' +
            '<div class="filter-chips">' +
              '<button class="chip ' + (state.type === 'all' ? 'active' : '') + '" data-type="all">Semua (' + all.length + ')</button>' +
              '<button class="chip ' + (state.type === 'pemasukan' ? 'active' : '') + '" data-type="pemasukan">Pemasukan (' + all.filter(f => f.type === 'pemasukan').length + ')</button>' +
              '<button class="chip ' + (state.type === 'pengeluaran' ? 'active' : '') + '" data-type="pengeluaran">Pengeluaran (' + all.filter(f => f.type === 'pengeluaran').length + ')</button>' +
            '</div>' +
          '</div>' +
          (filtered.length === 0
            ? emptyState()
            : '<div class="table-scroll"><table class="data"><thead><tr><th>Tanggal</th><th>Deskripsi</th><th>Kategori</th><th>Jenis</th><th style="text-align:right;">Jumlah</th><th style="text-align:right;">Aksi</th></tr></thead><tbody>' +
              filtered.map(function (f) {
                return '<tr><td>' + window.formatDate(f.date) + '</td>' +
                  '<td><div class="cell-name">' + App.escapeHtml(f.description) + '</div></td>' +
                  '<td><span class="badge plain">' + App.escapeHtml(f.category) + '</span></td>' +
                  '<td>' + (f.type === 'pemasukan' ? '<span class="badge green">Pemasukan</span>' : '<span class="badge red">Pengeluaran</span>') + '</td>' +
                  '<td style="text-align:right;font-family:var(--font-heading);font-weight:700;color:' + (f.type === 'pemasukan' ? 'var(--color-success)' : 'var(--color-danger)') + ';">' + (f.type === 'pemasukan' ? '+' : '-') + window.formatRupiah(f.amount) + '</td>' +
                  '<td><div class="row-actions">' +
                    '<button class="row-action edit" data-action="edit" data-id="' + f.id + '" aria-label="Edit"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg></button>' +
                    '<button class="row-action del" data-action="delete" data-id="' + f.id + '" aria-label="Hapus"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/></svg></button>' +
                  '</div></td></tr>';
              }).join('') + '</tbody></table></div>' +
              '<div class="table-foot"><span>Menampilkan ' + filtered.length + ' dari ' + all.length + ' transaksi</span><span>Total: ' + window.formatRupiah(filtered.reduce(function (s,f) { return s + (f.type === 'pemasukan' ? Number(f.amount) : -Number(f.amount)); }, 0)) + '</span></div>'
          ) +
        '</div>';

      // Bind
      const si = document.getElementById('finSearch');
      if (si) si.addEventListener('input', function (e) { state.search = e.target.value; FinanceModule.render(); });
      root.querySelectorAll('[data-type]').forEach(function (c) { c.addEventListener('click', function () { state.type = c.getAttribute('data-type'); FinanceModule.render(); }); });
      const ab = document.getElementById('addFinBtn');
      if (ab) ab.addEventListener('click', function () { FinanceModule.openAdd(); });
      const eb = document.getElementById('exportFinBtn');
      if (eb) eb.addEventListener('click', function () {
        App.exportCSV('keuangan-' + new Date().toISOString().slice(0,10) + '.csv', filtered.map(function (f) { return { id: f.id, date: f.date, type: f.type, category: f.category, description: f.description, amount: f.amount }; }));
      });
      root.querySelectorAll('[data-action]').forEach(function (b) {
        b.addEventListener('click', function () {
          const a = b.getAttribute('data-action'); const id = b.getAttribute('data-id');
          if (a === 'edit') FinanceModule.openEdit(id);
          else if (a === 'delete') FinanceModule.confirmDelete(id);
        });
      });

      // Charts
      const trendCtx = document.getElementById('finTrendChart');
      if (trendCtx) {
        App.charts.finTrend = new Chart(trendCtx, {
          type: 'bar',
          data: { labels: labels, datasets: [
            { label: 'Pemasukan', data: incData, backgroundColor: '#3D9B68', borderRadius: 6, barThickness: 14 },
            { label: 'Pengeluaran', data: expData, backgroundColor: '#D95C5C', borderRadius: 6, barThickness: 14 }
          ]},
          options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'bottom', labels: { boxWidth: 10, padding: 10, font: { size: 11 } } } }, scales: { y: { beginAtZero: true, ticks: { callback: function (v) { return v >= 1000000 ? 'Rp ' + (v/1000000).toFixed(1) + 'jt' : (v >= 1000 ? 'Rp ' + (v/1000).toFixed(0) + 'rb' : 'Rp ' + v); } } }, x: { grid: { display: false } } } }
        });
      }
      const catCtx = document.getElementById('finCatChart');
      if (catCtx && expCats.length) {
        App.charts.finCat = new Chart(catCtx, {
          type: 'doughnut',
          data: { labels: expCats, datasets: [{ data: expCats.map(function (c) { return expByCat[c]; }), backgroundColor: ['#315C43', '#E49A50', '#8FA98B', '#4A89B5', '#E6A23C', '#D95C5C', '#B9C9B5', '#7B61FF'], borderWidth: 0 }] },
          options: { responsive: true, maintainAspectRatio: false, cutout: '62%', plugins: { legend: { position: 'bottom', labels: { boxWidth: 10, padding: 10, font: { size: 11 } } } } }
        });
      }
    },

    openAdd: function () { state.editingId = null; this.openForm(null); },
    openEdit: function (id) {
      const f = Storage.find(Storage.KEYS.finance, id);
      if (!f) return;
      state.editingId = id;
      this.openForm(f);
    },

    openForm: function (item) {
      const isEdit = !!item;
      const initialType = item ? item.type : 'pemasukan';
      App.modal({
        title: isEdit ? 'Edit Transaksi' : 'Catat Transaksi',
        body:
          '<form id="finForm" novalidate><div class="form-section">' +
            '<div class="form-grid">' +
              '<div class="field"><label for="type">Jenis Transaksi <span class="req">*</span></label><select id="type">' +
                '<option value="pemasukan"' + (initialType === 'pemasukan' ? ' selected' : '') + '>Pemasukan</option>' +
                '<option value="pengeluaran"' + (initialType === 'pengeluaran' ? ' selected' : '') + '>Pengeluaran</option>' +
              '</select></div>' +
              '<div class="field"><label for="date">Tanggal <span class="req">*</span></label><input type="date" id="date" value="' + (item ? item.date : new Date().toISOString().slice(0,10)) + '" required /></div>' +
              '<div class="field full"><label for="category">Kategori <span class="req">*</span></label><select id="category">' +
                (initialType === 'pemasukan' ? INCOME_CATS : EXPENSE_CATS).map(function (c) {
                  return '<option value="' + c + '"' + (item && item.category === c ? ' selected' : '') + '>' + c + '</option>';
                }).join('') +
              '</select></div>' +
              '<div class="field full"><label for="description">Deskripsi <span class="req">*</span></label><input type="text" id="description" value="' + App.escapeHtml(item ? item.description || '' : '') + '" placeholder="Contoh: Penjualan telur ke warung Bu Yati" required /></div>' +
              '<div class="field"><label for="amount">Jumlah (Rp) <span class="req">*</span></label><input type="number" id="amount" min="0" step="1000" value="' + (item ? item.amount : '') + '" placeholder="0" required /></div>' +
            '</div>' +
          '</div>' +
          '<div class="form-actions"><button type="button" class="btn btn-outline" id="finCancel">Batal</button><button type="submit" class="btn btn-primary">' + (isEdit ? 'Simpan' : 'Catat') + '</button></div></form>',
        onOpen: function () {
          document.getElementById('finCancel').addEventListener('click', function () { App.closeModal(); });
          // Update category options when type changes
          document.getElementById('type').addEventListener('change', function (e) {
            const cats = e.target.value === 'pemasukan' ? INCOME_CATS : EXPENSE_CATS;
            const sel = document.getElementById('category');
            sel.innerHTML = cats.map(function (c) { return '<option value="' + c + '">' + c + '</option>'; }).join('');
          });
          document.getElementById('finForm').addEventListener('submit', function (e) { e.preventDefault(); FinanceModule.save(); });
        }
      });
    },

    save: function () {
      const data = {
        date: document.getElementById('date').value,
        type: document.getElementById('type').value,
        category: document.getElementById('category').value,
        description: document.getElementById('description').value.trim(),
        amount: parseFloat(document.getElementById('amount').value) || 0
      };
      if (!data.date || !data.description || data.amount <= 0) {
        window.showToast('Lengkapi tanggal, deskripsi, dan jumlah.', 'error'); return;
      }

      if (state.editingId) {
        Storage.update(Storage.KEYS.finance, state.editingId, data);
        window.showToast('Transaksi diperbarui.', 'success');
      } else {
        data.id = 'FN-' + Date.now().toString(36).toUpperCase();
        const today = new Date().toISOString();
        data.createdAt = today; data.updatedAt = today;
        const items = Storage.get(Storage.KEYS.finance) || [];
        items.push(data);
        Storage.write(Storage.KEYS.finance, items);
        // Auto-log activity
        const actType = data.type === 'pemasukan'
          ? (data.category === 'Penjualan Ternak' ? 'Penjualan Ternak' : data.category === 'Penjualan Telur' ? 'Penjualan Telur' : 'Lainnya')
          : (data.category === 'Pembelian Ternak' ? 'Pembelian Ternak' : data.category === 'Pembelian Pakan' ? 'Pemberian Pakan' : 'Lainnya');
        logActivity(actType, data.description + ' (' + window.formatRupiah(data.amount) + ')', 'Pemilik');
        window.showToast('Transaksi ' + (data.type === 'pemasukan' ? 'pemasukan' : 'pengeluaran') + ' ditambahkan.', 'success');
      }
      App.closeModal();
      FinanceModule.render();
    },

    confirmDelete: function (id) {
      const f = Storage.find(Storage.KEYS.finance, id);
      if (!f) return;
      App.confirm({
        title: 'Hapus Transaksi?',
        text: '"' + App.escapeHtml(f.description) + '" akan dihapus dari catatan keuangan.',
        onConfirm: function () {
          Storage.remove(Storage.KEYS.finance, id);
          window.showToast('Transaksi dihapus.', 'success');
          FinanceModule.render();
        }
      });
    }
  };

  function statCard(color, label, value, unit, hint, icon) {
    return '<div class="stat-card"><div class="stat-top"><div class="stat-ico ' + color + '">' + icon + '</div></div>' +
      '<div class="stat-value">' + value + '</div>' +
      '<div class="stat-label">' + label + '</div>' +
      (hint ? '<div class="text-xs text-muted mt-2">' + hint + '</div>' : '') +
    '</div>';
  }

  function formatShort(n) {
    n = Number(n) || 0;
    if (Math.abs(n) >= 1000000000) return 'Rp ' + (n / 1000000000).toFixed(1) + ' M';
    if (Math.abs(n) >= 1000000) return 'Rp ' + (n / 1000000).toFixed(1) + ' jt';
    if (Math.abs(n) >= 1000) return 'Rp ' + (n / 1000).toFixed(0) + ' rb';
    return 'Rp ' + n;
  }

  function emptyState() {
    return '<div class="empty-state"><div class="empty-ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg></div><h4>Belum ada transaksi</h4><p>Catat pemasukan dan pengeluaran untuk memantau profitabilitas peternakan.</p></div>';
  }

  function logActivity(type, description, performedBy) {
    const items = Storage.get(Storage.KEYS.activities) || [];
    const today = new Date().toISOString().slice(0,10);
    items.push({ id: 'AC-' + Date.now().toString(36), date: today, type: type, description: description, performedBy: performedBy || 'Pemilik', createdAt: today, updatedAt: today });
    Storage.write(Storage.KEYS.activities, items);
  }
})();
