/* ============================================================
   TERNAK PINTAR — reports.js
   Comprehensive reports with date filters, charts, print & CSV.
   ============================================================ */

(function () {
  'use strict';

  const state = {
    tab: 'population',
    from: '',
    to: ''
  };

  const ReportsModule = window.ReportsModule = {
    render: function () {
      const root = document.getElementById('view-reports');

      // Default date range — last 90 days
      const today = new Date();
      const defFrom = new Date(today); defFrom.setDate(defFrom.getDate() - 90);
      if (!state.from) state.from = defFrom.toISOString().slice(0,10);
      if (!state.to) state.to = today.toISOString().slice(0,10);

      root.innerHTML =
        '<div class="page-head">' +
          '<div><h2>Laporan & Analitik</h2><p class="desc">Laporan komprehensif peternakan dengan filter dan ekspor</p></div>' +
          '<div class="page-head-actions">' +
            '<button class="btn btn-outline" id="printReportBtn"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/></svg> Cetak</button>' +
          '</div>' +
        '</div>' +

        '<!-- Date filter -->' +
        '<div class="card mb-4">' +
          '<div class="flex-between" style="flex-wrap:wrap;gap:var(--space-3);">' +
            '<div class="flex gap-3" style="align-items:center;flex-wrap:wrap;">' +
              '<label class="text-sm font-bold">Rentang Tanggal:</label>' +
              '<div class="flex gap-2" style="align-items:center;">' +
                '<input type="date" id="fromDate" value="' + state.from + '" style="padding:8px 12px;border:1px solid var(--color-border);border-radius:var(--radius-sm);font-size:0.86rem;" />' +
                '<span class="text-muted">—</span>' +
                '<input type="date" id="toDate" value="' + state.to + '" style="padding:8px 12px;border:1px solid var(--color-border);border-radius:var(--radius-sm);font-size:0.86rem;" />' +
              '</div>' +
              '<button class="btn btn-primary" id="applyRange" style="padding:8px 14px;font-size:0.86rem;">Terapkan</button>' +
            '</div>' +
            '<div class="filter-chips">' +
              '<button class="chip" data-range="7">7 Hari</button>' +
              '<button class="chip" data-range="30">30 Hari</button>' +
              '<button class="chip active" data-range="90">90 Hari</button>' +
              '<button class="chip" data-range="365">1 Tahun</button>' +
            '</div>' +
          '</div>' +
        '</div>' +

        '<!-- Report tabs -->' +
        '<div class="filter-chips mb-4">' +
          reportTab('population', 'Populasi Ternak') +
          reportTab('health', 'Kesehatan') +
          reportTab('production', 'Produksi') +
          reportTab('feed', 'Konsumsi Pakan') +
          reportTab('finance', 'Keuangan') +
          reportTab('activities', 'Aktivitas') +
        '</div>' +

        '<div id="reportContent">' + this.renderReport() + '</div>';

      // Bind
      const fromInput = document.getElementById('fromDate');
      const toInput = document.getElementById('toDate');
      const applyBtn = document.getElementById('applyRange');
      if (applyBtn) applyBtn.addEventListener('click', function () {
        state.from = fromInput.value; state.to = toInput.value;
        ReportsModule.render();
      });
      root.querySelectorAll('[data-range]').forEach(function (b) {
        b.addEventListener('click', function () {
          const days = parseInt(b.getAttribute('data-range'), 10);
          const t = new Date(); const f = new Date(t); f.setDate(f.getDate() - days);
          state.from = f.toISOString().slice(0,10); state.to = t.toISOString().slice(0,10);
          ReportsModule.render();
        });
      });
      root.querySelectorAll('[data-tab]').forEach(function (b) {
        b.addEventListener('click', function () { state.tab = b.getAttribute('data-tab'); ReportsModule.render(); });
      });
      const pb = document.getElementById('printReportBtn');
      if (pb) pb.addEventListener('click', function () { window.print(); });
    },

    renderReport: function () {
      const reports = {
        population: this.populationReport,
        health: this.healthReport,
        production: this.productionReport,
        feed: this.feedReport,
        finance: this.financeReport,
        activities: this.activitiesReport
      };
      const fn = reports[state.tab];
      return fn ? fn.call(this) : '<p>Laporan tidak ditemukan.</p>';
    },

    /* ---------- Population ---------- */
    populationReport: function () {
      const all = Storage.get(Storage.KEYS.livestock) || [];
      const cats = {}; const conditions = {};
      all.forEach(function (l) {
        cats[l.category] = (cats[l.category] || 0) + 1;
        conditions[l.condition] = (conditions[l.condition] || 0) + 1;
      });

      return summaryHeader('Laporan Populasi Ternak', 'Total ' + all.length + ' ekor pada ' + Object.keys(cats).length + ' kategori') +
        '<div class="two-col mb-5">' +
          '<div class="card"><div class="card-head"><h3>Populasi per Kategori</h3></div><div class="chart-wrap"><canvas id="repPopCat"></canvas></div></div>' +
          '<div class="card"><div class="card-head"><h3>Distribusi Kondisi</h3></div><div class="chart-wrap"><canvas id="repPopCond"></canvas></div></div>' +
        '</div>' +
        summaryTable('Rincian Populasi', [
          ['Kategori', 'Jumlah', 'Persentase'],
          ...Object.keys(cats).map(function (c) { return [c, cats[c], Math.round(cats[c] / all.length * 100) + '%']; })
        ]) +
        '<div class="form-actions mt-4"><button class="btn btn-outline" id="repExport"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg> Ekspor CSV</button></div>' +
        '<script>setTimeout(function() { ReportsModule.drawPopCharts(); }, 50);<\/script>';
    },

    drawPopCharts: function () {
      const all = Storage.get(Storage.KEYS.livestock) || [];
      const cats = {}; const conds = {};
      all.forEach(function (l) { cats[l.category] = (cats[l.category] || 0) + 1; conds[l.condition] = (conds[l.condition] || 0) + 1; });
      const c1 = document.getElementById('repPopCat');
      if (c1) App.charts.repPopCat = new Chart(c1, {
        type: 'bar', data: { labels: Object.keys(cats), datasets: [{ data: Object.values(cats), backgroundColor: ['#315C43', '#E49A50', '#8FA98B', '#4A89B5'], borderRadius: 8 }] },
        options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true, ticks: { precision: 0 } } } }
      });
      const c2 = document.getElementById('repPopCond');
      if (c2) App.charts.repPopCond = new Chart(c2, {
        type: 'doughnut', data: { labels: Object.keys(conds), datasets: [{ data: Object.values(conds), backgroundColor: ['#3D9B68', '#D95C5C', '#E6A23C', '#4A89B5'], borderWidth: 0 }] },
        options: { responsive: true, maintainAspectRatio: false, cutout: '62%', plugins: { legend: { position: 'bottom', labels: { boxWidth: 10, padding: 10, font: { size: 11 } } } } }
      });
      const eb = document.getElementById('repExport');
      if (eb) eb.addEventListener('click', function () {
        App.exportCSV('laporan-populasi-' + new Date().toISOString().slice(0,10) + '.csv', all.map(function (l) {
          return { id: l.id, animalId: l.animalId, name: l.name, category: l.category, breed: l.breed, gender: l.gender, birthDate: l.birthDate, weight: l.weight, condition: l.condition };
        }));
      });
    },

    /* ---------- Health ---------- */
    healthReport: function () {
      const all = (Storage.get(Storage.KEYS.health) || []).filter(function (h) {
        const d = new Date(h.date);
        return d >= new Date(state.from) && d <= new Date(state.to + 'T23:59:59');
      });
      const byStatus = {}; const byVet = {};
      let totalCost = 0;
      all.forEach(function (h) {
        byStatus[h.status] = (byStatus[h.status] || 0) + 1;
        if (h.veterinarian) byVet[h.veterinarian] = (byVet[h.veterinarian] || 0) + 1;
        totalCost += Number(h.cost || 0);
      });

      return summaryHeader('Laporan Kesehatan Ternak', all.length + ' catatan dalam rentang tanggal') +
        '<div class="bento mb-5">' +
          statBox('green', 'Sehat', byStatus['Sehat'] || 0) +
          statBox('red', 'Sakit', byStatus['Sakit'] || 0) +
          statBox('orange', 'Pemulihan', byStatus['Pemulihan'] || 0) +
          statBox('blue', 'Total Biaya', window.formatRupiah(totalCost)) +
        '</div>' +
        summaryTable('Rincian per Dokter Hewan', [
          ['Dokter Hewan', 'Jumlah Pemeriksaan'],
          ...Object.keys(byVet).map(function (v) { return [v, byVet[v]]; }),
          ...(Object.keys(byVet).length === 0 ? [['—', '—']] : [])
        ]) +
        (all.length ? '<div class="card mt-4"><div class="card-head"><h3>Catatan Kesehatan dalam Rentang</h3></div><div class="table-scroll"><table class="data"><thead><tr><th>Tanggal</th><th>Ternak</th><th>Status</th><th>Diagnosis</th><th>Biaya</th></tr></thead><tbody>' +
          all.slice(0, 20).map(function (h) { return '<tr><td>' + window.formatDate(h.date) + '</td><td>' + App.escapeHtml(h.livestockName || '-') + '</td><td>' + App.escapeHtml(h.status) + '</td><td>' + App.escapeHtml(h.diagnosis || '-') + '</td><td>' + window.formatRupiah(h.cost) + '</td></tr>'; }).join('') +
          '</tbody></table></div></div>' : '') +
        '<div class="form-actions mt-4"><button class="btn btn-outline" onclick="App.exportCSV(\'laporan-kesehatan-' + new Date().toISOString().slice(0,10) + '.csv\', ' + JSON.stringify(all.map(function(h){return{date:h.date,livestock:h.livestockName,status:h.status,diagnosis:h.diagnosis,vet:h.veterinarian,cost:h.cost}})).replace(/"/g,'&quot;') + ')">Ekspor CSV</button></div>';
    },

    /* ---------- Production ---------- */
    productionReport: function () {
      const all = (Storage.get(Storage.KEYS.production) || []).filter(function (p) {
        const d = new Date(p.date);
        return d >= new Date(state.from) && d <= new Date(state.to + 'T23:59:59');
      });
      const byType = {}; const byCat = {};
      let totalQty = 0;
      all.forEach(function (p) {
        byType[p.type] = (byType[p.type] || 0) + Number(p.quantity);
        byCat[p.category] = (byCat[p.category] || 0) + 1;
        totalQty += Number(p.quantity);
      });

      return summaryHeader('Laporan Produksi', all.length + ' catatan · total ' + totalQty + ' unit') +
        '<div class="bento mb-5">' +
          statBox('orange', 'Total Produksi', totalQty) +
          statBox('green', 'Catatan', all.length) +
          statBox('blue', 'Kategori', Object.keys(byCat).length) +
          statBox('sage', 'Rata-rata', all.length ? (totalQty / all.length).toFixed(1) : 0) +
        '</div>' +
        '<div class="card mb-4"><div class="card-head"><h3>Tren Produksi</h3></div><div class="chart-wrap"><canvas id="repProdChart"></canvas></div></div>' +
        summaryTable('Produksi per Jenis', [
          ['Jenis Produksi', 'Total Jumlah'],
          ...Object.keys(byType).map(function (t) { return [t, byType[t]]; })
        ]) +
        '<script>setTimeout(function() { ReportsModule.drawProdChart(); }, 50);<\/script>';
    },

    drawProdChart: function () {
      const all = (Storage.get(Storage.KEYS.production) || []).filter(function (p) {
        const d = new Date(p.date);
        return d >= new Date(state.from) && d <= new Date(state.to + 'T23:59:59');
      });
      // Group by day
      const map = {};
      all.forEach(function (p) { map[p.date] = (map[p.date] || 0) + Number(p.quantity); });
      const dates = Object.keys(map).sort();
      const ctx = document.getElementById('repProdChart');
      if (ctx) App.charts.repProd = new Chart(ctx, {
        type: 'line',
        data: { labels: dates.map(function (d) { return window.formatDate(d); }), datasets: [{ data: dates.map(function (d) { return map[d]; }), borderColor: '#E49A50', backgroundColor: 'rgba(228,154,80,0.15)', borderWidth: 2.5, fill: true, tension: 0.35, pointRadius: 2 }] },
        options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true, ticks: { precision: 0 } }, x: { grid: { display: false }, ticks: { maxTicksLimit: 10 } } } }
      });
    },

    /* ---------- Feed ---------- */
    feedReport: function () {
      const all = (Storage.get(Storage.KEYS.feed) || []).filter(function (f) {
        const d = new Date(f.date);
        return d >= new Date(state.from) && d <= new Date(state.to + 'T23:59:59');
      });
      const byType = {}; const byCat = {};
      let totalQty = 0;
      all.forEach(function (f) {
        byType[f.feedType] = (byType[f.feedType] || 0) + Number(f.quantity);
        byCat[f.livestockCategory] = (byCat[f.livestockCategory] || 0) + 1;
        totalQty += Number(f.quantity);
      });
      const inv = Storage.get(Storage.KEYS.feedInventory) || [];
      const invValue = inv.reduce(function (s, i) { return s + Number(i.stock) * Number(i.pricePerUnit || 0); }, 0);
      const lowStock = inv.filter(function (i) { return Number(i.stock) <= Number(i.minStock); });

      return summaryHeader('Laporan Konsumsi Pakan', all.length + ' catatan pemberian · total ' + totalQty + ' unit') +
        '<div class="bento mb-5">' +
          statBox('green', 'Total Pakan Diberikan', totalQty) +
          statBox('blue', 'Catatan', all.length) +
          statBox('orange', 'Nilai Inventaris', window.formatRupiah(invValue)) +
          statBox(lowStock.length ? 'red' : 'green', 'Stok Menipis', lowStock.length) +
        '</div>' +
        summaryTable('Pemberian Pakan per Jenis', [
          ['Jenis Pakan', 'Total Jumlah'],
          ...Object.keys(byType).map(function (t) { return [t, byType[t]]; })
        ]) +
        '<div class="card mt-4"><div class="card-head"><h3>Status Inventaris Saat Ini</h3></div><div class="table-scroll"><table class="data"><thead><tr><th>Nama</th><th>Stok</th><th>Minimum</th><th>Harga/Satuan</th><th>Status</th></tr></thead><tbody>' +
          inv.map(function (i) { return '<tr><td>' + App.escapeHtml(i.name) + '</td><td>' + i.stock + ' ' + App.escapeHtml(i.unit) + '</td><td>' + i.minStock + '</td><td>' + window.formatRupiah(i.pricePerUnit) + '</td><td>' + (Number(i.stock) <= Number(i.minStock) ? '<span class="badge red">Menipis</span>' : '<span class="badge green">Aman</span>') + '</td></tr>'; }).join('') +
          '</tbody></table></div></div>';
    },

    /* ---------- Finance ---------- */
    financeReport: function () {
      const all = (Storage.get(Storage.KEYS.finance) || []).filter(function (f) {
        const d = new Date(f.date);
        return d >= new Date(state.from) && d <= new Date(state.to + 'T23:59:59');
      });
      const inc = all.filter(f => f.type === 'pemasukan');
      const exp = all.filter(f => f.type === 'pengeluaran');
      const totalInc = inc.reduce((s,f) => s + Number(f.amount), 0);
      const totalExp = exp.reduce((s,f) => s + Number(f.amount), 0);

      const expByCat = {};
      exp.forEach(function (f) { expByCat[f.category] = (expByCat[f.category] || 0) + Number(f.amount); });

      return summaryHeader('Laporan Keuangan', all.length + ' transaksi dalam rentang tanggal') +
        '<div class="bento mb-5">' +
          statBox('green', 'Pemasukan', window.formatRupiah(totalInc)) +
          statBox('red', 'Pengeluaran', window.formatRupiah(totalExp)) +
          statBox((totalInc - totalExp) >= 0 ? 'green' : 'red', 'Profit', window.formatRupiah(totalInc - totalExp)) +
          statBox('blue', 'Margin', totalInc > 0 ? Math.round((totalInc - totalExp) / totalInc * 100) + '%' : '0%') +
        '</div>' +
        '<div class="card mb-4"><div class="card-head"><h3>Tren Keuangan</h3></div><div class="chart-wrap"><canvas id="repFinChart"></canvas></div></div>' +
        summaryTable('Pengeluaran per Kategori', [
          ['Kategori', 'Total'],
          ...Object.keys(expByCat).sort(function (a, b) { return expByCat[b] - expByCat[a]; }).map(function (c) { return [c, window.formatRupiah(expByCat[c])]; })
        ]) +
        '<div class="form-actions mt-4"><button class="btn btn-outline" onclick="App.exportCSV(\'laporan-keuangan-' + new Date().toISOString().slice(0,10) + '.csv\', ' + JSON.stringify(all.map(function(f){return{date:f.date,type:f.type,category:f.category,description:f.description,amount:f.amount}})).replace(/"/g,'&quot;') + ')">Ekspor CSV</button></div>' +
        '<script>setTimeout(function() { ReportsModule.drawFinChart(); }, 50);<\/script>';
    },

    drawFinChart: function () {
      const all = (Storage.get(Storage.KEYS.finance) || []).filter(function (f) {
        const d = new Date(f.date);
        return d >= new Date(state.from) && d <= new Date(state.to + 'T23:59:59');
      });
      // Group by month
      const incMap = {}; const expMap = {}; const monthSet = {};
      all.forEach(function (f) {
        const d = new Date(f.date);
        const key = d.toLocaleDateString('id-ID', { month: 'short', year: '2-digit' });
        monthSet[key] = true;
        if (f.type === 'pemasukan') incMap[key] = (incMap[key] || 0) + Number(f.amount);
        else expMap[key] = (expMap[key] || 0) + Number(f.amount);
      });
      const labels = Object.keys(monthSet);
      const ctx = document.getElementById('repFinChart');
      if (ctx) App.charts.repFin = new Chart(ctx, {
        type: 'bar',
        data: { labels: labels, datasets: [
          { label: 'Pemasukan', data: labels.map(function (l) { return incMap[l] || 0; }), backgroundColor: '#3D9B68', borderRadius: 6 },
          { label: 'Pengeluaran', data: labels.map(function (l) { return expMap[l] || 0; }), backgroundColor: '#D95C5C', borderRadius: 6 }
        ]},
        options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'bottom', labels: { boxWidth: 10, padding: 10, font: { size: 11 } } } }, scales: { y: { beginAtZero: true, ticks: { callback: function (v) { return v >= 1000000 ? 'Rp ' + (v/1000000).toFixed(1) + 'jt' : (v >= 1000 ? 'Rp ' + (v/1000).toFixed(0) + 'rb' : 'Rp ' + v); } } }, x: { grid: { display: false } } } }
      });
    },

    /* ---------- Activities ---------- */
    activitiesReport: function () {
      const all = (Storage.get(Storage.KEYS.activities) || []).filter(function (a) {
        const d = new Date(a.date);
        return d >= new Date(state.from) && d <= new Date(state.to + 'T23:59:59');
      });
      const byType = {};
      all.forEach(function (a) { byType[a.type] = (byType[a.type] || 0) + 1; });

      return summaryHeader('Laporan Aktivitas Peternakan', all.length + ' aktivitas dalam rentang tanggal') +
        '<div class="bento mb-5">' +
          statBox('green', 'Total Aktivitas', all.length) +
          statBox('blue', 'Jenis Aktivitas', Object.keys(byType).length) +
          statBox('orange', 'Rentang', Math.ceil((new Date(state.to) - new Date(state.from)) / 86400000) + ' hari') +
          statBox('sage', 'Rata-rata', Math.round(all.length / Math.max(1, Math.ceil((new Date(state.to) - new Date(state.from)) / 86400000)) * 10) / 10 + ' /hari') +
        '</div>' +
        summaryTable('Aktivitas per Jenis', [
          ['Jenis Aktivitas', 'Jumlah'],
          ...Object.keys(byType).sort(function (a, b) { return byType[b] - byType[a]; }).map(function (t) { return [t, byType[t]]; })
        ]) +
        (all.length ? '<div class="card mt-4"><div class="card-head"><h3>Daftar Aktivitas</h3></div><div class="table-scroll"><table class="data"><thead><tr><th>Tanggal</th><th>Jenis</th><th>Deskripsi</th><th>Pelaksana</th></tr></thead><tbody>' +
          all.slice(0, 30).map(function (a) { return '<tr><td>' + window.formatDate(a.date) + '</td><td>' + App.escapeHtml(a.type) + '</td><td>' + App.escapeHtml(a.description) + '</td><td>' + App.escapeHtml(a.performedBy || '-') + '</td></tr>'; }).join('') +
          '</tbody></table></div></div>' : '') +
        '<div class="form-actions mt-4"><button class="btn btn-outline" onclick="App.exportCSV(\'laporan-aktivitas-' + new Date().toISOString().slice(0,10) + '.csv\', ' + JSON.stringify(all.map(function(a){return{date:a.date,type:a.type,description:a.description,performedBy:a.performedBy}})).replace(/"/g,'&quot;') + ')">Ekspor CSV</button></div>';
    }
  };

  function reportTab(key, label) {
    return '<button class="chip ' + (state.tab === key ? 'active' : '') + '" data-tab="' + key + '">' + label + '</button>';
  }

  function summaryHeader(title, subtitle) {
    return '<div class="card mb-4" style="background:linear-gradient(135deg,var(--color-primary) 0%,var(--color-primary-dark) 100%);color:#fff;border:none;"><div style="position:relative;z-index:1;"><h2 style="color:#fff;font-size:1.3rem;">' + title + '</h2><p style="color:rgba(255,255,255,0.85);font-size:0.9rem;margin-top:4px;">' + subtitle + '</p><p style="color:rgba(255,255,255,0.6);font-size:0.78rem;margin-top:8px;">Periode: ' + window.formatDate(state.from) + ' — ' + window.formatDate(state.to) + '</p></div></div>';
  }

  function statBox(color, label, value) {
    return '<div class="stat-card"><div class="stat-top"><div class="stat-ico ' + color + '"></div></div><div class="stat-value" style="font-size:1.4rem;">' + value + '</div><div class="stat-label">' + label + '</div></div>';
  }

  function summaryTable(title, rows) {
    if (!rows || rows.length < 2) return '<div class="card mb-4"><div class="card-head"><h3>' + title + '</h3></div><p class="text-muted text-sm" style="padding:var(--space-4);">Tidak ada data dalam rentang tanggal ini.</p></div>';
    const head = rows[0];
    const body = rows.slice(1);
    return '<div class="card mb-4"><div class="card-head"><h3>' + title + '</h3><span class="badge plain">' + body.length + ' baris</span></div><div class="table-scroll"><table class="data"><thead><tr>' + head.map(function (h) { return '<th>' + App.escapeHtml(h) + '</th>'; }).join('') + '</tr></thead><tbody>' +
      body.map(function (r) { return '<tr>' + r.map(function (c) { return '<td>' + App.escapeHtml(String(c)) + '</td>'; }).join('') + '</tr>'; }).join('') +
      '</tbody></table></div></div>';
  }
})();
