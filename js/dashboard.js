/* ============================================================
   TERNAK PINTAR — dashboard.js
   App shell controller: view routing, modal/confirm helpers,
   plus Dashboard Overview rendering (stats + charts + lists).
   Exposes window.App as the shared application controller.
   ============================================================ */

(function () {
  'use strict';

  /* ---------- App controller ---------- */
  const App = window.App = {
    currentView: null,
    charts: {},

    views: {
      dashboard: { title: 'Dashboard', subtitle: 'Ringkasan kondisi peternakan hari ini' },
      livestock: { title: 'Data Ternak', subtitle: 'Kelola seluruh populasi ternak Anda' },
      health: { title: 'Kesehatan Ternak', subtitle: 'Pemantauan kesehatan dan riwayat medis' },
      feed: { title: 'Manajemen Pakan', subtitle: 'Pemberian pakan dan inventaris stok' },
      production: { title: 'Produksi', subtitle: 'Catatan produksi dan tren produktivitas' },
      finance: { title: 'Keuangan', subtitle: 'Pemasukan, pengeluaran, dan profit' },
      activities: { title: 'Aktivitas Peternakan', subtitle: 'Riwayat kegiatan harian' },
      reports: { title: 'Laporan & Analitik', subtitle: 'Laporan komprehensif peternakan' },
      articles: { title: 'Artikel', subtitle: 'Kelola artikel untuk situs publik' },
      settings: { title: 'Pengaturan', subtitle: 'Preferensi aplikasi dan data' }
    },

    switchView: function (view) {
      if (!this.views[view]) view = 'dashboard';
      this.currentView = view;

      // Toggle sections
      document.querySelectorAll('.view').forEach(function (sec) {
        sec.classList.add('hidden');
      });
      const target = document.getElementById('view-' + view);
      if (target) {
        target.classList.remove('hidden');
        target.classList.add('view-enter');
        setTimeout(function () { target.classList.remove('view-enter'); }, 320);
      }

      // Update topbar
      const meta = this.views[view];
      document.getElementById('viewTitle').textContent = meta.title;
      document.getElementById('viewSubtitle').textContent = meta.subtitle;

      // Update active nav
      document.querySelectorAll('.nav-item[data-view]').forEach(function (btn) {
        btn.classList.toggle('active', btn.getAttribute('data-view') === view);
      });

      // Close mobile sidebar
      const sb = document.getElementById('sidebar');
      const bd = document.getElementById('sidebarBackdrop');
      if (sb) sb.classList.remove('open');
      if (bd) bd.classList.remove('show');

      // Render
      this.render(view);

      // Hash
      if (window.location.hash !== '#' + view) {
        history.replaceState(null, '', '#' + view);
      }
      // Scroll content to top
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },

    render: function (view) {
      // Destroy existing charts to avoid canvas reuse errors
      Object.values(this.charts).forEach(function (c) { try { c.destroy(); } catch (e) {} });
      this.charts = {};

      const renderers = {
        dashboard: function () { DashboardView.render(); },
        livestock: function () { if (window.LivestockModule) window.LivestockModule.render(); },
        health: function () { if (window.HealthModule) window.HealthModule.render(); },
        feed: function () { if (window.FeedModule) window.FeedModule.render(); },
        production: function () { if (window.ProductionModule) window.ProductionModule.render(); },
        finance: function () { if (window.FinanceModule) window.FinanceModule.render(); },
        activities: function () { if (window.ActivitiesModule) window.ActivitiesModule.render(); },
        reports: function () { if (window.ReportsModule) window.ReportsModule.render(); },
        articles: function () { if (window.ArticlesModule) window.ArticlesModule.render(); },
        settings: function () { DashboardView.renderSettings(); }
      };
      const fn = renderers[view];
      if (typeof fn === 'function') {
        try { fn(); } catch (e) { console.error('Render error for view', view, e); }
      }
      // Re-render lucide icons if present
      if (window.lucide) { try { window.lucide.createIcons(); } catch (e) {} }
    },

    /* ---------- Modal ---------- */
    modal: function (opts) {
      const overlay = document.getElementById('appModal');
      const title = document.getElementById('appModalTitle');
      const body = document.getElementById('appModalBody');
      const dialog = document.getElementById('appModalDialog');
      title.textContent = opts.title || '';
      dialog.classList.toggle('modal-lg', !!opts.large);
      dialog.classList.toggle('modal-xl', !!opts.xlarge);
      dialog.classList.toggle('modal-sm', !!opts.small);
      body.innerHTML = opts.body || '';
      overlay.classList.add('open');
      overlay.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
      if (typeof opts.onOpen === 'function') opts.onOpen();
      // Store close handler
      this._modalOnClose = opts.onClose;
    },

    closeModal: function () {
      const overlay = document.getElementById('appModal');
      overlay.classList.remove('open');
      overlay.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
      if (typeof this._modalOnClose === 'function') {
        const fn = this._modalOnClose;
        this._modalOnClose = null;
        fn();
      }
    },

    alert: function (opts) {
      this.modal({
        title: opts.title || 'Informasi',
        body: (opts.icon || '') + '<p style="text-align:center;color:var(--color-text-muted);margin-bottom:var(--space-5);">' + (opts.body || '') + '</p>' +
          '<div style="text-align:center;"><button class="btn btn-primary" id="alertOk">' + (opts.okText || 'Tutup') + '</button></div>',
        onOpen: function () {
          const ok = document.getElementById('alertOk');
          if (ok) ok.addEventListener('click', function () { App.closeModal(); });
        }
      });
    },

    confirm: function (opts) {
      const overlay = document.getElementById('confirmModal');
      document.getElementById('confirmTitle').textContent = opts.title || 'Konfirmasi';
      document.getElementById('confirmText').textContent = opts.text || 'Lanjutkan?';
      const okBtn = document.getElementById('confirmOk');
      okBtn.textContent = opts.okText || 'Ya, Hapus';
      okBtn.style.background = opts.danger === false ? 'var(--color-primary)' : 'var(--color-danger)';
      overlay.classList.add('open');
      overlay.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';

      const cancelBtn = document.getElementById('confirmCancel');
      const onOk = function () { cleanup(); if (typeof opts.onConfirm === 'function') opts.onConfirm(); };
      const onCancel = function () { cleanup(); if (typeof opts.onCancel === 'function') opts.onCancel(); };
      function cleanup() {
        overlay.classList.remove('open');
        overlay.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';
        okBtn.removeEventListener('click', onOk);
        cancelBtn.removeEventListener('click', onCancel);
      }
      okBtn.addEventListener('click', onOk);
      cancelBtn.addEventListener('click', onCancel);
    },

    /* ---------- Loading ---------- */
    loading: function (show) {
      const el = document.getElementById('loadingOverlay');
      if (el) el.classList.toggle('show', !!show);
    },

    /* ---------- Refresh nav badges ---------- */
    refreshBadges: function () {
      const ls = (Storage.get(Storage.KEYS.livestock) || []).length;
      const badge = document.getElementById('navLivestockCount');
      if (badge) badge.textContent = ls;

      // Notification dot — show if there are upcoming reminders within 7 days
      const today = new Date(); today.setHours(0,0,0,0);
      const in7 = new Date(today); in7.setDate(in7.getDate() + 7);
      let hasUpcoming = false;
      (Storage.get(Storage.KEYS.activities) || []).forEach(function (a) {
        const d = new Date(a.date);
        if (d >= today && d <= in7) hasUpcoming = true;
      });
      (Storage.get(Storage.KEYS.health) || []).forEach(function (h) {
        if (!h.nextCheck) return;
        const d = new Date(h.nextCheck);
        if (d >= today && d <= in7) hasUpcoming = true;
      });
      const dot = document.getElementById('notifDot');
      if (dot) dot.style.display = hasUpcoming ? 'block' : 'none';
    },

    /* ---------- CSV export ---------- */
    exportCSV: function (filename, rows) {
      if (!rows || !rows.length) { window.showToast('Tidak ada data untuk diekspor.', 'warning'); return; }
      const headers = Object.keys(rows[0]);
      const escape = function (v) {
        if (v == null) return '';
        v = String(v).replace(/"/g, '""');
        return /[",\n]/.test(v) ? '"' + v + '"' : v;
      };
      const csv = [headers.join(',')].concat(rows.map(function (r) {
        return headers.map(function (h) { return escape(r[h]); }).join(',');
      })).join('\n');
      const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename || 'export.csv';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
      window.showToast('CSV berhasil diunduh: ' + (filename || 'export.csv'), 'success');
    },

    /* ---------- HTML escape ---------- */
    escapeHtml: function (s) {
      if (s == null) return '';
      return String(s).replace(/[&<>"']/g, function (c) {
        return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
      });
    }
  };

  /* ---------- Modal wiring ---------- */
  document.getElementById('appModalClose').addEventListener('click', function () { App.closeModal(); });
  document.getElementById('appModal').addEventListener('click', function (e) {
    if (e.target.id === 'appModal') App.closeModal();
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      const m = document.getElementById('appModal');
      const c = document.getElementById('confirmModal');
      if (m.classList.contains('open')) App.closeModal();
      if (c.classList.contains('open')) document.getElementById('confirmCancel').click();
    }
  });

  /* ============================================================
     Dashboard View (Overview)
     ============================================================ */
  const DashboardView = {
    render: function () {
      const root = document.getElementById('view-dashboard');
      const livestock = Storage.get(Storage.KEYS.livestock) || [];
      const health = Storage.get(Storage.KEYS.health) || [];
      const production = Storage.get(Storage.KEYS.production) || [];
      const finance = Storage.get(Storage.KEYS.finance) || [];
      const activities = Storage.get(Storage.KEYS.activities) || [];
      const feed = Storage.get(Storage.KEYS.feed) || [];
      const feedInv = Storage.get(Storage.KEYS.feedInventory) || [];

      const categories = {};
      livestock.forEach(function (l) { categories[l.category] = (categories[l.category] || 0) + 1; });
      const catCount = Object.keys(categories).length;

      const healthy = livestock.filter(function (l) { return l.condition === 'Sehat'; }).length;
      const sick = livestock.filter(function (l) { return l.condition === 'Sakit'; }).length;
      const recovering = livestock.filter(function (l) { return l.condition === 'Pemulihan'; }).length;

      const today = new Date();
      const thisMonth = today.getMonth();
      const thisYear = today.getFullYear();
      const monthIncome = finance.filter(function (f) {
        const d = new Date(f.date);
        return f.type === 'pemasukan' && d.getMonth() === thisMonth && d.getFullYear() === thisYear;
      }).reduce(function (s, f) { return s + Number(f.amount); }, 0);
      const monthExpense = finance.filter(function (f) {
        const d = new Date(f.date);
        return f.type === 'pengeluaran' && d.getMonth() === thisMonth && d.getFullYear() === thisYear;
      }).reduce(function (s, f) { return s + Number(f.amount); }, 0);
      const profit = monthIncome - monthExpense;

      // Production last 7 days count
      const last7 = new Date(today); last7.setDate(last7.getDate() - 7);
      const recentProduction = production.filter(function (p) { return new Date(p.date) >= last7; })
        .reduce(function (s, p) { return s + Number(p.quantity); }, 0);

      const settings = Storage.read(Storage.KEYS.settings) || Storage.defaultSettings();
      const hour = today.getHours();
      const greeting = hour < 11 ? 'Selamat pagi' : hour < 15 ? 'Selamat siang' : hour < 18 ? 'Selamat sore' : 'Selamat malam';

      // Upcoming reminders (next 7 days)
      const today0 = new Date(today); today0.setHours(0,0,0,0);
      const in7d = new Date(today0); in7d.setDate(in7d.getDate() + 7);
      const upcoming = [];
      activities.forEach(function (a) {
        const d = new Date(a.date);
        if (d >= today0 && d <= in7d) upcoming.push({ type: a.type, description: a.description, date: a.date, source: 'Aktivitas' });
      });
      health.forEach(function (h) {
        if (!h.nextCheck) return;
        const d = new Date(h.nextCheck);
        if (d >= today0 && d <= in7d) upcoming.push({ type: 'Pemeriksaan Kesehatan', description: 'Pemeriksaan ' + (h.livestockName || 'ternak'), date: h.nextCheck, source: 'Kesehatan' });
      });
      upcoming.sort(function (a, b) { return new Date(a.date) - new Date(b.date); });

      // Low stock feed
      const lowStock = feedInv.filter(function (f) { return Number(f.stock) <= Number(f.minStock); });

      // Recent activities (past, top 5)
      const recent = activities.filter(function (a) { return new Date(a.date) <= today; })
        .sort(function (a, b) { return new Date(b.date) - new Date(a.date); }).slice(0, 5);

      const animalIcon = {
        'Sapi': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 13c0-3 2-5 5-5h2c3 0 5 2 5 5 0 3-2 5-5 5h-2c-3 0-5-2-5-5z"/><circle cx="9" cy="13" r="1"/><circle cx="15" cy="13" r="1"/><path d="M9 9c-1-1-2-1-3 0M18 9c-1-1-2-1-3 0"/></svg>',
        'Kambing': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 13c0-3 2-5 5-5h0c3 0 5 2 5 5 0 3-2 5-5 5h0c-3 0-5-2-5-5z"/><circle cx="9" cy="13" r="1"/><circle cx="15" cy="13" r="1"/><path d="M7 10l-2-2M17 10l2-2"/></svg>',
        'Domba': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="13" r="5"/><circle cx="9" cy="13" r="0.5"/><circle cx="15" cy="13" r="0.5"/><path d="M9 8c-1-1.5-1-3 0-4M15 8c1-1.5 1-3 0-4"/></svg>',
        'Ayam': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4c-2 0-3 1-3 3 0 1 1 2 2 2M12 4c0-1 1-2 2-2M12 4c2 0 3 1 3 3 0 1-1 2-2 2M9 9c-2 1-3 3-3 5 0 3 3 5 6 5s6-2 6-5c0-2-1-4-3-5"/></svg>'
      };
      const typeIcon = {
        'Pemberian Pakan': 'green',
        'Pembersihan Kandang': 'sage',
        'Pemeriksaan Kesehatan': 'blue',
        'Vaksinasi': 'orange',
        'Pembelian Ternak': 'blue',
        'Penjualan Ternak': 'green',
        'Lainnya': 'sage'
      };

      root.innerHTML =
        '<!-- Welcome -->' +
        '<div class="flex-between mb-5" style="flex-wrap:wrap;gap:var(--space-3);">' +
          '<div>' +
            '<p class="text-muted text-sm">' + greeting + ',</p>' +
            '<h2 style="font-size:1.4rem;letter-spacing:-0.01em;">' + App.escapeHtml(settings.ownerName || 'Pengguna') + ' 👋</h2>' +
            '<p class="text-muted text-sm mt-2">' + window.formatDate(today.toISOString(), { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) + '</p>' +
          '</div>' +
          '<div class="flex gap-2">' +
            '<a href="landing.html" target="_blank" class="btn btn-outline">' +
              '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg> Situs Publik' +
            '</a>' +
            '<button class="btn btn-primary" id="quickAddBtn">' +
              '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>' +
              ' Tambah Ternak' +
            '</button>' +
          '</div>' +
        '</div>' +

        '<!-- Stat cards -->' +
        '<div class="bento">' +
          this.statCard('green', 'Total Populasi Ternak', livestock.length, 'ekor', '+2 bulan ini', 'up', '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 13c0-3 2-5 5-5h2c3 0 5 2 5 5 0 3-2 5-5 5h-2c-3 0-5-2-5-5z"/></svg>') +
          this.statCard('blue', 'Kategori Ternak', catCount, 'jenis', 'Sapi, Kambing, Domba, Ayam', null, '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>') +
          this.statCard('green', 'Ternak Sehat', healthy, 'ekor', Math.round(healthy/Math.max(livestock.length,1)*100) + '% sehat', 'up', '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>') +
          this.statCard('red', 'Ternak Sakit', sick + recovering, 'ekor', sick + ' sakit · ' + recovering + ' pemulihan', 'down', '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg>') +
        '</div>' +

        '<div class="bento">' +
          this.statCard('orange', 'Produksi 7 Hari', recentProduction.toLocaleString('id-ID'), 'unit', 'Telur, susu, berat', null, '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>') +
          this.statCard('green', 'Pemasukan Bulan Ini', window.formatRupiah(monthIncome), '', 'Bulan berjalan', 'up', '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/></svg>') +
          this.statCard('red', 'Pengeluaran Bulan Ini', window.formatRupiah(monthExpense), '', 'Bulan berjalan', 'down', '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="23 18 13.5 8.5 8.5 13.5 1 6"/><polyline points="17 18 23 18 23 12"/></svg>') +
          this.statCard(profit >= 0 ? 'green' : 'red', 'Profit Bulan Ini', window.formatRupiah(profit), '', profit >= 0 ? 'Surplus' : 'Defisit', profit >= 0 ? 'up' : 'down', '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>') +
        '</div>' +

        '<!-- Charts row -->' +
        '<div class="two-col">' +
          '<div class="card">' +
            '<div class="card-head"><h3>Populasi Ternak per Kategori</h3>' +
              '<div class="head-actions"><span class="badge plain">' + livestock.length + ' total</span></div>' +
            '</div>' +
            '<div class="chart-wrap"><canvas id="popChart"></canvas></div>' +
          '</div>' +
          '<div class="card">' +
            '<div class="card-head"><h3>Distribusi Kesehatan</h3></div>' +
            '<div class="chart-wrap short"><canvas id="healthChart"></canvas></div>' +
            '<div class="chart-legend">' +
              '<div class="item"><span class="swatch" style="background:var(--color-success)"></span> Sehat (' + healthy + ')</div>' +
              '<div class="item"><span class="swatch" style="background:var(--color-danger)"></span> Sakit (' + sick + ')</div>' +
              '<div class="item"><span class="swatch" style="background:var(--color-warning)"></span> Pemulihan (' + recovering + ')</div>' +
            '</div>' +
          '</div>' +
        '</div>' +

        '<!-- Production + Finance trend -->' +
        '<div class="two-col">' +
          '<div class="card">' +
            '<div class="card-head"><h3>Tren Produksi (14 Hari)</h3>' +
              '<a href="#" class="head-link" data-jump="production">Detail <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M12 5l7 7-7 7"/></svg></a>' +
            '</div>' +
            '<div class="chart-wrap"><canvas id="prodChart"></canvas></div>' +
          '</div>' +
          '<div class="card">' +
            '<div class="card-head"><h3>Tren Keuangan (6 Bulan)</h3>' +
              '<a href="#" class="head-link" data-jump="finance">Detail <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M12 5l7 7-7 7"/></svg></a>' +
            '</div>' +
            '<div class="chart-wrap"><canvas id="finChart"></canvas></div>' +
          '</div>' +
        '</div>' +

        '<!-- Recent + Reminders -->' +
        '<div class="two-col">' +
          '<div class="card">' +
            '<div class="card-head"><h3>Aktivitas Terbaru</h3>' +
              '<a href="#" class="head-link" data-jump="activities">Semua <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M12 5l7 7-7 7"/></svg></a>' +
            '</div>' +
            (recent.length
              ? '<div class="list">' + recent.map(function (a) {
                  const cls = typeIcon[a.type] || 'sage';
                  return '<div class="list-item">' +
                    '<div class="li-ico ' + cls + '">' + (animalIcon[a.type] || '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>') + '</div>' +
                    '<div class="li-body"><div class="li-title">' + App.escapeHtml(a.description) + '</div><div class="li-meta">' + App.escapeHtml(a.type) + ' · ' + App.escapeHtml(a.performedBy || '') + '</div></div>' +
                    '<div class="li-time">' + window.relativeDate(a.date) + '</div>' +
                  '</div>';
                }).join('') + '</div>'
              : '<div class="empty-state"><div class="empty-ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg></div><h4>Belum ada aktivitas</h4><p>Aktivitas harian akan muncul di sini.</p></div>') +
          '</div>' +
          '<div class="card">' +
            '<div class="card-head"><h3>Pengingat Mendatang</h3>' +
              '<span class="badge plain">' + upcoming.length + ' jadwal</span>' +
            '</div>' +
            (upcoming.length
              ? '<div class="timeline">' + upcoming.slice(0,6).map(function (u) {
                  const cls = u.type === 'Pemeriksaan Kesehatan' ? 'orange' : u.type === 'Vaksinasi' ? 'blue' : u.type === 'Penjualan Ternak' ? 'green' : 'green';
                  return '<div class="timeline-item">' +
                    '<div class="timeline-dot ' + cls + '"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg></div>' +
                    '<div class="timeline-body"><div class="timeline-title">' + App.escapeHtml(u.type) + '</div><div class="timeline-meta">' + App.escapeHtml(u.description) + ' · ' + window.relativeDate(u.date) + '</div></div>' +
                  '</div>';
                }).join('') + '</div>'
              : '<div class="empty-state" style="padding: var(--space-6);"><div class="empty-ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg></div><h4>Tidak ada pengingat</h4><p>Jadwal pakan, vaksinasi, atau pemeriksaan akan muncul di sini.</p></div>') +
            (lowStock.length ? '<div class="divider"></div><div style="display:flex;gap:8px;align-items:flex-start;font-size:0.84rem;color:var(--color-accent-dark);"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg> Stok pakan menipis: ' + lowStock.map(function (f) { return App.escapeHtml(f.name) + ' (' + f.stock + f.unit + ')'; }).join(', ') + '</div>' : '') +
          '</div>' +
        '</div>';

      // Bind quick add
      const qb = document.getElementById('quickAddBtn');
      if (qb) qb.addEventListener('click', function () { App.switchView('livestock'); setTimeout(function () { if (window.LivestockModule) window.LivestockModule.openAdd(); }, 100); });

      // Bind jump links
      root.querySelectorAll('[data-jump]').forEach(function (a) {
        a.addEventListener('click', function (e) { e.preventDefault(); App.switchView(a.getAttribute('data-jump')); });
      });

      // Draw charts
      this.drawCharts(livestock, production, finance);

      // Refresh notification dot
      App.refreshBadges();
    },

    statCard: function (color, label, value, unit, trend, trendDir, icon) {
      return '<div class="stat-card">' +
        '<div class="stat-top">' +
          '<div class="stat-ico ' + color + '">' + icon + '</div>' +
          (trendDir ? '<span class="stat-trend ' + trendDir + '">' +
            (trendDir === 'up'
              ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="18 15 12 9 6 15"/></svg>'
              : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>') +
          '</span>' : '') +
        '</div>' +
        '<div class="stat-value">' + value + (unit ? ' <span style="font-size:0.9rem;font-weight:600;color:var(--color-text-muted);">' + unit + '</span>' : '') + '</div>' +
        '<div class="stat-label">' + label + '</div>' +
        (trend ? '<div class="text-xs text-muted mt-2">' + trend + '</div>' : '') +
      '</div>';
    },

    drawCharts: function (livestock, production, finance) {
      const palette = {
        primary: '#315C43',
        secondary: '#8FA98B',
        accent: '#E49A50',
        success: '#3D9B68',
        warning: '#E6A23C',
        danger: '#D95C5C',
        info: '#4A89B5',
        sage: '#B9C9B5'
      };
      Chart.defaults.font.family = "'Inter', 'Segoe UI', sans-serif";
      Chart.defaults.color = '#788078';

      // 1) Population by category (doughnut)
      const catMap = {};
      livestock.forEach(function (l) { catMap[l.category] = (catMap[l.category] || 0) + 1; });
      const cats = Object.keys(catMap);
      const catColors = [palette.primary, palette.accent, palette.secondary, palette.info, palette.warning, palette.danger];
      const popCtx = document.getElementById('popChart');
      if (popCtx) {
        App.charts.pop = new Chart(popCtx, {
          type: 'doughnut',
          data: {
            labels: cats.length ? cats : ['Tidak ada data'],
            datasets: [{
              data: cats.length ? cats.map(c => catMap[c]) : [1],
              backgroundColor: catColors,
              borderWidth: 0,
              hoverOffset: 6
            }]
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            cutout: '62%',
            plugins: {
              legend: { position: 'bottom', labels: { boxWidth: 10, boxHeight: 10, padding: 12, font: { size: 11 } } }
            }
          }
        });
      }

      // 2) Health distribution (bar)
      const healthy = livestock.filter(l => l.condition === 'Sehat').length;
      const sick = livestock.filter(l => l.condition === 'Sakit').length;
      const recovering = livestock.filter(l => l.condition === 'Pemulihan').length;
      const hCtx = document.getElementById('healthChart');
      if (hCtx) {
        App.charts.health = new Chart(hCtx, {
          type: 'bar',
          data: {
            labels: ['Sehat', 'Sakit', 'Pemulihan'],
            datasets: [{ data: [healthy, sick, recovering], backgroundColor: [palette.success, palette.danger, palette.warning], borderRadius: 8, barThickness: 36 }]
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { display: false } },
            scales: { y: { beginAtZero: true, ticks: { precision: 0 } }, x: { grid: { display: false } } }
          }
        });
      }

      // 3) Production trend (line, last 14 days)
      const today = new Date();
      const days = [];
      const labels = [];
      for (let i = 13; i >= 0; i--) {
        const d = new Date(today); d.setDate(d.getDate() - i);
        const iso = d.toISOString().slice(0,10);
        days.push(iso);
        labels.push(d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' }));
      }
      const prodByDay = days.map(function (iso) {
        return production.filter(function (p) { return p.date === iso; }).reduce(function (s, p) { return s + Number(p.quantity); }, 0);
      });
      const pCtx = document.getElementById('prodChart');
      if (pCtx) {
        const ctx = pCtx.getContext('2d');
        const grad = ctx.createLinearGradient(0, 0, 0, 220);
        grad.addColorStop(0, 'rgba(228, 154, 80, 0.4)');
        grad.addColorStop(1, 'rgba(228, 154, 80, 0)');
        App.charts.prod = new Chart(pCtx, {
          type: 'line',
          data: {
            labels: labels,
            datasets: [{ data: prodByDay, borderColor: palette.accent, backgroundColor: grad, borderWidth: 2.5, fill: true, tension: 0.35, pointRadius: 0, pointHoverRadius: 5, pointBackgroundColor: palette.accent }]
          },
          options: {
            responsive: true, maintainAspectRatio: false,
            plugins: { legend: { display: false } },
            scales: { y: { beginAtZero: true, ticks: { precision: 0 } }, x: { grid: { display: false }, ticks: { maxTicksLimit: 7 } } }
          }
        });
      }

      // 4) Finance trend (last 6 months)
      const months = [];
      const monthLabels = [];
      for (let i = 5; i >= 0; i--) {
        const d = new Date(today.getFullYear(), today.getMonth() - i, 1);
        months.push(d);
        monthLabels.push(d.toLocaleDateString('id-ID', { month: 'short' }));
      }
      const incByMonth = months.map(function (m) {
        return finance.filter(function (f) { const d = new Date(f.date); return f.type === 'pemasukan' && d.getMonth() === m.getMonth() && d.getFullYear() === m.getFullYear(); }).reduce(function (s, f) { return s + Number(f.amount); }, 0);
      });
      const expByMonth = months.map(function (m) {
        return finance.filter(function (f) { const d = new Date(f.date); return f.type === 'pengeluaran' && d.getMonth() === m.getMonth() && d.getFullYear() === m.getFullYear(); }).reduce(function (s, f) { return s + Number(f.amount); }, 0);
      });
      const fCtx = document.getElementById('finChart');
      if (fCtx) {
        App.charts.fin = new Chart(fCtx, {
          type: 'bar',
          data: {
            labels: monthLabels,
            datasets: [
              { label: 'Pemasukan', data: incByMonth, backgroundColor: palette.success, borderRadius: 6, barThickness: 14 },
              { label: 'Pengeluaran', data: expByMonth, backgroundColor: palette.danger, borderRadius: 6, barThickness: 14 }
            ]
          },
          options: {
            responsive: true, maintainAspectRatio: false,
            plugins: { legend: { position: 'bottom', labels: { boxWidth: 10, boxHeight: 10, padding: 12, font: { size: 11 } } } },
            scales: { y: { beginAtZero: true, ticks: { callback: v => 'Rp ' + (v >= 1000000 ? (v/1000000).toFixed(1) + 'jt' : (v >= 1000 ? (v/1000).toFixed(0) + 'rb' : v)) } }, x: { grid: { display: false } } }
          }
        });
      }
    },

    /* ---------- Settings view ---------- */
    renderSettings: function () {
      const root = document.getElementById('view-settings');
      const s = Storage.read(Storage.KEYS.settings) || Storage.defaultSettings();
      root.innerHTML =
        '<div class="page-head"><div><h2>Pengaturan</h2><p class="desc">Kelola preferensi aplikasi dan data peternakan.</p></div></div>' +

        '<div class="card mb-4">' +
          '<div class="card-head"><h3>Profil Peternakan</h3></div>' +
          '<div class="form-grid">' +
            '<div class="field"><label for="setName">Nama Peternakan</label><input id="setName" value="' + App.escapeHtml(s.farmName) + '"/></div>' +
            '<div class="field"><label for="setOwner">Nama Pemilik</label><input id="setOwner" value="' + App.escapeHtml(s.ownerName) + '"/></div>' +
            '<div class="field"><label for="setEmail">Email</label><input id="setEmail" type="email" value="' + App.escapeHtml(s.email) + '"/></div>' +
            '<div class="field"><label for="setPhone">Telepon</label><input id="setPhone" value="' + App.escapeHtml(s.phone) + '"/></div>' +
            '<div class="field full"><label for="setAddress">Alamat</label><textarea id="setAddress">' + App.escapeHtml(s.address) + '</textarea></div>' +
          '</div>' +
          '<div class="form-actions"><button class="btn btn-outline" id="cancelSettings">Batal</button><button class="btn btn-primary" id="saveSettings">Simpan Perubahan</button></div>' +
        '</div>' +

        '<div class="card mb-4">' +
          '<div class="card-head"><h3>Data & Penyimpanan</h3></div>' +
          '<div class="settings-grid">' +
            '<div class="card" style="background: var(--color-surface-alt); border: 1px solid var(--color-border-soft); padding: var(--space-4);">' +
              '<div class="text-sm font-bold mb-2">Total Ternak</div>' +
              '<div style="font-family:var(--font-heading);font-weight:800;font-size:1.6rem;color:var(--color-primary);">' + (Storage.get(Storage.KEYS.livestock) || []).length + '</div>' +
            '</div>' +
            '<div class="card" style="background: var(--color-surface-alt); border: 1px solid var(--color-border-soft); padding: var(--space-4);">' +
              '<div class="text-sm font-bold mb-2">Total Aktivitas</div>' +
              '<div style="font-family:var(--font-heading);font-weight:800;font-size:1.6rem;color:var(--color-primary);">' + (Storage.get(Storage.KEYS.activities) || []).length + '</div>' +
            '</div>' +
            '<div class="card" style="background: var(--color-surface-alt); border: 1px solid var(--color-border-soft); padding: var(--space-4);">' +
              '<div class="text-sm font-bold mb-2">Total Artikel</div>' +
              '<div style="font-family:var(--font-heading);font-weight:800;font-size:1.6rem;color:var(--color-primary);">' + (Storage.get(Storage.KEYS.articles) || []).length + '</div>' +
            '</div>' +
            '<div class="card" style="background: var(--color-surface-alt); border: 1px solid var(--color-border-soft); padding: var(--space-4);">' +
              '<div class="text-sm font-bold mb-2">Penyimpanan</div>' +
              '<div style="font-family:var(--font-heading);font-weight:800;font-size:1rem;color:var(--color-primary);">localStorage Browser</div>' +
            '</div>' +
          '</div>' +
          '<div class="divider"></div>' +
          '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:var(--space-3);">' +
            '<div><div class="text-sm font-bold mb-2">Reset Data Demo</div><p class="text-xs text-muted">Menghapus semua perubahan dan memulihkan data demo awal. Tindakan ini tidak dapat dibatalkan.</p></div>' +
            '<button class="btn btn-outline" id="resetDataBtn" style="color: var(--color-danger); border-color: var(--color-danger);">Reset Data Demo</button>' +
          '</div>' +
        '</div>' +

        '<div class="card">' +
          '<div class="card-head"><h3>Catatan Keamanan</h3></div>' +
          '<p class="text-sm text-muted">Aplikasi ini menggunakan autentikasi demo berbasis browser dan localStorage. Data tidak terenkripsi dan tidak cocok untuk produksi nyata. Untuk penggunaan produksi, sambungkan ke backend dengan otentikasi yang aman.</p>' +
        '</div>';

      const saveBtn = document.getElementById('saveSettings');
      if (saveBtn) saveBtn.addEventListener('click', function () {
        const updated = {
          farmName: document.getElementById('setName').value.trim() || s.farmName,
          ownerName: document.getElementById('setOwner').value.trim() || s.ownerName,
          email: document.getElementById('setEmail').value.trim() || s.email,
          phone: document.getElementById('setPhone').value.trim() || s.phone,
          address: document.getElementById('setAddress').value.trim() || s.address
        };
        const cur = Storage.read(Storage.KEYS.settings) || {};
        Storage.write(Storage.KEYS.settings, Object.assign({}, cur, updated));
        // Update user too
        const u = Auth.getUser() || {};
        u.name = updated.ownerName;
        u.email = updated.email;
        Storage.write(Storage.KEYS.user, u);
        document.getElementById('sidebarUserName').textContent = u.name;
        document.getElementById('sidebarUserEmail').textContent = u.email;
        document.getElementById('sidebarAvatar').textContent = (u.name || 'P').charAt(0).toUpperCase();
        window.showToast('Pengaturan berhasil disimpan.', 'success');
      });

      const cancelBtn = document.getElementById('cancelSettings');
      if (cancelBtn) cancelBtn.addEventListener('click', function () { DashboardView.renderSettings(); });

      const resetBtn = document.getElementById('resetDataBtn');
      if (resetBtn) resetBtn.addEventListener('click', function () {
        App.confirm({
          title: 'Reset Semua Data?',
          text: 'Seluruh data demo akan dikembalikan ke kondisi awal. Perubahan yang Anda buat akan hilang.',
          okText: 'Ya, Reset',
          onConfirm: function () {
            Storage.resetAll();
            window.showToast('Data demo berhasil direset.', 'success');
            App.switchView('dashboard');
          }
        });
      });
    }
  };

  window.DashboardView = DashboardView;
})();
