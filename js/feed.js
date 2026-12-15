/* ============================================================
   TERNAK PINTAR — feed.js
   CRUD for feed records + inventory management.
   ============================================================ */

(function () {
  'use strict';

  const FEED_CATEGORIES = ['Sapi', 'Kambing', 'Domba', 'Ayam'];
  const UNITS = ['kg', 'liter', 'butir', 'karung'];
  const INV_CATEGORIES = ['Hijauan', 'Konsentrat', 'Pakan Jadi', 'Suplemen', 'Lainnya'];
  const state = { search: '', category: 'all', tab: 'logs', editingId: null, editingInvId: null };

  const FeedModule = window.FeedModule = {
    render: function () {
      const root = document.getElementById('view-feed');
      const logs = Storage.get(Storage.KEYS.feed) || [];
      const inventory = Storage.get(Storage.KEYS.feedInventory) || [];

      const filteredLogs = logs.filter(function (f) {
        if (state.category !== 'all' && f.livestockCategory !== state.category) return false;
        if (state.search) {
          const q = state.search.toLowerCase();
          const hay = [f.feedType, f.notes, f.livestockCategory].join(' ').toLowerCase();
          if (hay.indexOf(q) === -1) return false;
        }
        return true;
      }).sort(function (a, b) { return new Date(b.date) - new Date(a.date); });

      const totalToday = logs.filter(function (f) { return f.date === new Date().toISOString().slice(0,10); })
        .reduce(function (s, f) { return s + Number(f.quantity); }, 0);
      const lowStock = inventory.filter(function (i) { return Number(i.stock) <= Number(i.minStock); });
      const invValue = inventory.reduce(function (s, i) { return s + (Number(i.stock) * Number(i.pricePerUnit || 0)); }, 0);

      root.innerHTML =
        '<div class="page-head">' +
          '<div><h2>Manajemen Pakan</h2><p class="desc">Catat pemberian pakan dan kelola inventaris stok</p></div>' +
          '<div class="page-head-actions">' +
            (state.tab === 'logs'
              ? '<button class="btn btn-outline" id="exportFeedBtn"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg> Ekspor CSV</button>' +
                '<button class="btn btn-primary" id="addFeedBtn"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg> Catat Pakan</button>'
              : '<button class="btn btn-primary" id="addInvBtn"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg> Tambah Item Inventaris</button>'
            ) +
          '</div>' +
        '</div>' +

        '<div class="bento mb-5">' +
          statCard('green', 'Pakan Hari Ini', totalToday, 'unit', '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 22s4-2 10-2 10 2 10 2"/><path d="M7 22V8"/></svg>') +
          statCard('blue', 'Total Catatan Pakan', logs.length, 'catatan', '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/></svg>') +
          statCard(lowStock.length ? 'red' : 'green', 'Stok Menipis', lowStock.length, 'item', '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21V11l-8-8-8 8v10"/></svg>') +
          statCard('orange', 'Nilai Inventaris', window.formatRupiah(invValue), '', '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>') +
        '</div>' +

        '<!-- Tab switcher -->' +
        '<div class="filter-chips mb-4">' +
          '<button class="chip ' + (state.tab === 'logs' ? 'active' : '') + '" data-tab="logs">Catatan Pemberian Pakan (' + logs.length + ')</button>' +
          '<button class="chip ' + (state.tab === 'inventory' ? 'active' : '') + '" data-tab="inventory">Inventaris Stok (' + inventory.length + ')</button>' +
        '</div>' +

        (state.tab === 'logs' ? renderLogs(filteredLogs, logs) : renderInventory(inventory, lowStock));

      // Bind tabs
      root.querySelectorAll('[data-tab]').forEach(function (b) {
        b.addEventListener('click', function () { state.tab = b.getAttribute('data-tab'); FeedModule.render(); });
      });

      // Bind search/filter
      if (state.tab === 'logs') {
        const si = document.getElementById('feedSearch');
        if (si) si.addEventListener('input', function (e) { state.search = e.target.value; FeedModule.render(); });
        root.querySelectorAll('[data-cat]').forEach(function (c) {
          c.addEventListener('click', function () { state.category = c.getAttribute('data-cat'); FeedModule.render(); });
        });
        const ab = document.getElementById('addFeedBtn');
        if (ab) ab.addEventListener('click', function () { FeedModule.openAddLog(); });
        const eb = document.getElementById('exportFeedBtn');
        if (eb) eb.addEventListener('click', function () {
          App.exportCSV('catatan-pakan-' + new Date().toISOString().slice(0,10) + '.csv', filteredLogs.map(function (f) {
            return { id: f.id, date: f.date, livestockCategory: f.livestockCategory, feedType: f.feedType, quantity: f.quantity, unit: f.unit, notes: f.notes };
          }));
        });
      } else {
        const ab = document.getElementById('addInvBtn');
        if (ab) ab.addEventListener('click', function () { FeedModule.openAddInv(); });
      }

      root.querySelectorAll('[data-action]').forEach(function (b) {
        b.addEventListener('click', function () {
          const a = b.getAttribute('data-action'); const id = b.getAttribute('data-id');
          if (a === 'edit-log') FeedModule.openEditLog(id);
          else if (a === 'del-log') FeedModule.confirmDeleteLog(id);
          else if (a === 'edit-inv') FeedModule.openEditInv(id);
          else if (a === 'del-inv') FeedModule.confirmDeleteInv(id);
          else if (a === 'restock') FeedModule.openRestock(id);
        });
      });
    },

    /* ---------- Logs ---------- */
    openAddLog: function () { state.editingId = null; this.openLogForm(null); },
    openEditLog: function (id) {
      const f = Storage.find(Storage.KEYS.feed, id);
      if (!f) return;
      state.editingId = id;
      this.openLogForm(f);
    },

    openLogForm: function (item) {
      const isEdit = !!item;
      App.modal({
        title: isEdit ? 'Edit Catatan Pakan' : 'Catat Pemberian Pakan',
        body:
          '<form id="feedForm" novalidate><div class="form-section">' +
            '<div class="form-grid">' +
              '<div class="field"><label for="date">Tanggal <span class="req">*</span></label><input type="date" id="date" value="' + (item ? item.date : new Date().toISOString().slice(0,10)) + '" required /></div>' +
              selectField('livestockCategory', 'Kategori Ternak', FEED_CATEGORIES, item ? item.livestockCategory : 'Sapi', true) +
              '<div class="field"><label for="feedType">Jenis Pakan <span class="req">*</span></label><input type="text" id="feedType" value="' + App.escapeHtml(item ? item.feedType || '' : '') + '" placeholder="Contoh: Rumput Gajah" required /></div>' +
              '<div class="field"><label for="quantity">Jumlah <span class="req">*</span></label><input type="number" id="quantity" min="0" step="0.1" value="' + (item ? item.quantity : '') + '" placeholder="0" required /></div>' +
              selectField('unit', 'Satuan', UNITS, item ? item.unit : 'kg', true) +
              '<div class="field full"><label for="notes">Catatan</label><textarea id="notes" placeholder="Catatan tambahan…">' + App.escapeHtml(item ? item.notes || '' : '') + '</textarea></div>' +
            '</div>' +
          '</div>' +
          '<div class="form-actions"><button type="button" class="btn btn-outline" id="feedCancel">Batal</button><button type="submit" class="btn btn-primary">' + (isEdit ? 'Simpan' : 'Catat Pakan') + '</button></div></form>',
        onOpen: function () {
          document.getElementById('feedCancel').addEventListener('click', function () { App.closeModal(); });
          document.getElementById('feedForm').addEventListener('submit', function (e) { e.preventDefault(); FeedModule.saveLog(); });
        }
      });
    },

    saveLog: function () {
      const data = {
        date: document.getElementById('date').value,
        livestockCategory: document.getElementById('livestockCategory').value,
        feedType: document.getElementById('feedType').value.trim(),
        quantity: parseFloat(document.getElementById('quantity').value) || 0,
        unit: document.getElementById('unit').value,
        notes: document.getElementById('notes').value.trim()
      };
      if (!data.date || !data.feedType || data.quantity <= 0) {
        window.showToast('Lengkapi tanggal, jenis pakan, dan jumlah.', 'error'); return;
      }

      if (state.editingId) {
        Storage.update(Storage.KEYS.feed, state.editingId, data);
        window.showToast('Catatan pakan diperbarui.', 'success');
      } else {
        data.id = 'FD-' + Date.now().toString(36).toUpperCase();
        const today = new Date().toISOString();
        data.createdAt = today; data.updatedAt = today;
        const items = Storage.get(Storage.KEYS.feed) || [];
        items.push(data);
        Storage.write(Storage.KEYS.feed, items);
        // Deduct inventory if matching item exists
        const inv = Storage.get(Storage.KEYS.feedInventory) || [];
        const match = inv.find(function (i) { return i.name.toLowerCase() === data.feedType.toLowerCase(); });
        if (match && match.unit === data.unit) {
          match.stock = Math.max(0, Number(match.stock) - Number(data.quantity));
          match.updatedAt = new Date().toISOString();
          Storage.write(Storage.KEYS.feedInventory, inv);
        }
        logActivity('Pemberian Pakan', 'Pakan ' + data.feedType + ' (' + data.quantity + ' ' + data.unit + ') untuk ' + data.livestockCategory, 'Peternak');
        window.showToast('Catatan pakan ditambahkan.', 'success');
      }
      App.closeModal();
      FeedModule.render();
    },

    confirmDeleteLog: function (id) {
      const f = Storage.find(Storage.KEYS.feed, id);
      if (!f) return;
      App.confirm({
        title: 'Hapus Catatan Pakan?',
        text: 'Catatan pemberian pakan ' + App.escapeHtml(f.feedType) + ' akan dihapus.',
        onConfirm: function () {
          Storage.remove(Storage.KEYS.feed, id);
          window.showToast('Catatan pakan dihapus.', 'success');
          FeedModule.render();
        }
      });
    },

    /* ---------- Inventory ---------- */
    openAddInv: function () { state.editingInvId = null; this.openInvForm(null); },
    openEditInv: function (id) {
      const i = Storage.find(Storage.KEYS.feedInventory, id);
      if (!i) return;
      state.editingInvId = id;
      this.openInvForm(i);
    },

    openInvForm: function (item) {
      const isEdit = !!item;
      App.modal({
        title: isEdit ? 'Edit Item Inventaris' : 'Tambah Item Inventaris',
        body:
          '<form id="invForm" novalidate><div class="form-section">' +
            '<div class="form-grid">' +
              '<div class="field"><label for="name">Nama Pakan <span class="req">*</span></label><input type="text" id="name" value="' + App.escapeHtml(item ? item.name || '' : '') + '" placeholder="Contoh: Rumput Gajah" required /></div>' +
              selectField('category', 'Kategori Pakan', INV_CATEGORIES, item ? item.category : 'Hijauan', true) +
              '<div class="field"><label for="stock">Stok Saat Ini <span class="req">*</span></label><input type="number" id="stock" min="0" step="0.1" value="' + (item ? item.stock : 0) + '" required /></div>' +
              '<div class="field"><label for="minStock">Stok Minimum</label><input type="number" id="minStock" min="0" step="0.1" value="' + (item ? item.minStock : 0) + '" placeholder="Peringatan jika di bawah ini" /></div>' +
              selectField('unit', 'Satuan', UNITS, item ? item.unit : 'kg', true) +
              '<div class="field"><label for="pricePerUnit">Harga per Satuan (Rp)</label><input type="number" id="pricePerUnit" min="0" step="100" value="' + (item ? item.pricePerUnit || 0 : 0) + '" /></div>' +
              '<div class="field full"><label for="supplier">Pemasok</label><input type="text" id="supplier" value="' + App.escapeHtml(item ? item.supplier || '' : '') + '" placeholder="Nama pemasok / toko" /></div>' +
            '</div>' +
          '</div>' +
          '<div class="form-actions"><button type="button" class="btn btn-outline" id="invCancel">Batal</button><button type="submit" class="btn btn-primary">' + (isEdit ? 'Simpan' : 'Tambah') + '</button></div></form>',
        onOpen: function () {
          document.getElementById('invCancel').addEventListener('click', function () { App.closeModal(); });
          document.getElementById('invForm').addEventListener('submit', function (e) { e.preventDefault(); FeedModule.saveInv(); });
        }
      });
    },

    saveInv: function () {
      const data = {
        name: document.getElementById('name').value.trim(),
        category: document.getElementById('category').value,
        stock: parseFloat(document.getElementById('stock').value) || 0,
        minStock: parseFloat(document.getElementById('minStock').value) || 0,
        unit: document.getElementById('unit').value,
        pricePerUnit: parseFloat(document.getElementById('pricePerUnit').value) || 0,
        supplier: document.getElementById('supplier').value.trim(),
        updatedAt: new Date().toISOString()
      };
      if (!data.name) { window.showToast('Nama pakan wajib diisi.', 'error'); return; }

      const items = Storage.get(Storage.KEYS.feedInventory) || [];
      if (state.editingInvId) {
        const idx = items.findIndex(function (i) { return i.id === state.editingInvId; });
        if (idx !== -1) { items[idx] = Object.assign({}, items[idx], data); Storage.write(Storage.KEYS.feedInventory, items); }
        window.showToast('Item inventaris diperbarui.', 'success');
      } else {
        data.id = 'FI-' + Date.now().toString(36).toUpperCase();
        items.push(data);
        Storage.write(Storage.KEYS.feedInventory, items);
        window.showToast('Item inventaris ditambahkan.', 'success');
      }
      App.closeModal();
      FeedModule.render();
    },

    openRestock: function (id) {
      const i = Storage.find(Storage.KEYS.feedInventory, id);
      if (!i) return;
      App.modal({
        title: 'Tambah Stok — ' + i.name,
        small: true,
        body:
          '<form id="restockForm"><div style="text-align:center;margin-bottom:var(--space-4);">' +
            '<div class="text-muted text-sm">Stok saat ini</div>' +
            '<div style="font-family:var(--font-heading);font-weight:800;font-size:1.8rem;color:var(--color-primary);">' + i.stock + ' ' + i.unit + '</div>' +
          '</div>' +
          '<div class="field"><label for="addQty">Jumlah Penambahan <span class="req">*</span></label><input type="number" id="addQty" min="0" step="0.1" placeholder="0" required autofocus /></div>' +
          '<div class="field"><label for="addCost">Biaya Pembelian (Rp)</label><input type="number" id="addCost" min="0" step="1000" placeholder="0" /></div>' +
          '<div class="form-actions"><button type="button" class="btn btn-outline" id="restockCancel">Batal</button><button type="submit" class="btn btn-primary">Tambah Stok</button></div></form>',
        onOpen: function () {
          document.getElementById('restockCancel').addEventListener('click', function () { App.closeModal(); });
          document.getElementById('restockForm').addEventListener('submit', function (e) {
            e.preventDefault();
            const add = parseFloat(document.getElementById('addQty').value) || 0;
            const cost = parseFloat(document.getElementById('addCost').value) || 0;
            if (add <= 0) { window.showToast('Jumlah harus lebih dari 0.', 'error'); return; }
            i.stock = Number(i.stock) + add;
            i.updatedAt = new Date().toISOString();
            const items = Storage.get(Storage.KEYS.feedInventory) || [];
            const idx = items.findIndex(function (x) { return x.id === i.id; });
            if (idx !== -1) { items[idx] = i; Storage.write(Storage.KEYS.feedInventory, items); }
            if (cost > 0) {
              logFinance('pengeluaran', 'Pembelian Pakan', 'Restock ' + i.name + ' (+' + add + ' ' + i.unit + ')', cost);
            }
            logActivity('Pemberian Pakan', 'Restock stok pakan ' + i.name + ' (+' + add + ' ' + i.unit + ')', 'Peternak');
            window.showToast('Stok ' + i.name + ' berhasil ditambah.', 'success');
            App.closeModal();
            FeedModule.render();
          });
        }
      });
    },

    confirmDeleteInv: function (id) {
      const i = Storage.find(Storage.KEYS.feedInventory, id);
      if (!i) return;
      App.confirm({
        title: 'Hapus Item Inventaris?',
        text: '"' + i.name + '" akan dihapus dari inventaris.',
        onConfirm: function () {
          Storage.remove(Storage.KEYS.feedInventory, id);
          window.showToast('Item inventaris dihapus.', 'success');
          FeedModule.render();
        }
      });
    }
  };

  function renderLogs(filtered, all) {
    return '<div class="table-wrap">' +
      '<div class="table-toolbar">' +
        '<div class="search"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg><input type="search" id="feedSearch" placeholder="Cari jenis pakan…" value="' + App.escapeHtml(state.search) + '" /></div>' +
        '<div class="filter-chips">' +
          '<button class="chip ' + (state.category === 'all' ? 'active' : '') + '" data-cat="all">Semua</button>' +
          FEED_CATEGORIES.map(function (c) { return '<button class="chip ' + (state.category === c ? 'active' : '') + '" data-cat="' + c + '">' + c + '</button>'; }).join('') +
        '</div>' +
      '</div>' +
      (filtered.length === 0
        ? emptyState('catatan pakan')
        : '<div class="table-scroll"><table class="data"><thead><tr><th>Tanggal</th><th>Kategori</th><th>Jenis Pakan</th><th>Jumlah</th><th>Catatan</th><th style="text-align:right;">Aksi</th></tr></thead><tbody>' +
          filtered.map(function (f) {
            return '<tr><td>' + window.formatDate(f.date) + '</td><td><span class="badge plain">' + App.escapeHtml(f.livestockCategory) + '</span></td>' +
              '<td><div class="cell-name">' + App.escapeHtml(f.feedType) + '</div></td>' +
              '<td><strong>' + f.quantity + '</strong> ' + App.escapeHtml(f.unit) + '</td>' +
              '<td class="cell-sub">' + App.escapeHtml(f.notes || '-') + '</td>' +
              '<td><div class="row-actions">' +
                '<button class="row-action edit" data-action="edit-log" data-id="' + f.id + '" aria-label="Edit"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg></button>' +
                '<button class="row-action del" data-action="del-log" data-id="' + f.id + '" aria-label="Hapus"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/></svg></button>' +
              '</div></td></tr>';
          }).join('') + '</tbody></table></div>' +
          '<div class="table-foot"><span>Menampilkan ' + filtered.length + ' dari ' + all.length + ' catatan</span></div>'
      ) +
    '</div>';
  }

  function renderInventory(inv, lowStock) {
    return (lowStock.length ? '<div class="card mb-4" style="background:var(--color-danger-bg);border-color:rgba(217,92,92,0.25);"><div class="card-head"><h3 style="color:var(--color-danger);">Stok Menipis</h3></div><div class="list">' +
      lowStock.map(function (i) {
        return '<div class="list-item"><div class="li-ico red"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/></svg></div><div class="li-body"><div class="li-title">' + App.escapeHtml(i.name) + '</div><div class="li-meta">Sisa ' + i.stock + ' ' + i.unit + ' · Minimum ' + i.minStock + ' ' + i.unit + '</div></div><button class="btn btn-primary" style="padding:6px 14px;font-size:0.82rem;" data-action="restock" data-id="' + i.id + '">Restock</button></div>';
      }).join('') + '</div></div>' : '') +
      '<div class="table-wrap">' +
      (inv.length === 0
        ? emptyState('item inventaris')
        : '<div class="table-scroll"><table class="data"><thead><tr><th>Nama Pakan</th><th>Kategori</th><th>Stok</th><th>Minimum</th><th>Harga/Satuan</th><th>Pemasok</th><th>Status</th><th style="text-align:right;">Aksi</th></tr></thead><tbody>' +
          inv.map(function (i) {
            const low = Number(i.stock) <= Number(i.minStock);
            return '<tr><td><div class="cell-name">' + App.escapeHtml(i.name) + '</div></td>' +
              '<td><span class="badge plain">' + App.escapeHtml(i.category) + '</span></td>' +
              '<td><strong>' + i.stock + '</strong> ' + App.escapeHtml(i.unit) + '</td>' +
              '<td>' + i.minStock + ' ' + App.escapeHtml(i.unit) + '</td>' +
              '<td>' + window.formatRupiah(i.pricePerUnit) + '</td>' +
              '<td class="cell-sub">' + App.escapeHtml(i.supplier || '-') + '</td>' +
              '<td>' + (low ? '<span class="badge red">Menipis</span>' : '<span class="badge green">Aman</span>') + '</td>' +
              '<td><div class="row-actions">' +
                '<button class="row-action view" data-action="restock" data-id="' + i.id + '" aria-label="Tambah stok" title="Tambah Stok"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg></button>' +
                '<button class="row-action edit" data-action="edit-inv" data-id="' + i.id + '" aria-label="Edit"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg></button>' +
                '<button class="row-action del" data-action="del-inv" data-id="' + i.id + '" aria-label="Hapus"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/></svg></button>' +
              '</div></td></tr>';
          }).join('') + '</tbody></table></div>' +
          '<div class="table-foot"><span>' + inv.length + ' item dalam inventaris</span><span>Nilai total: ' + window.formatRupiah(inv.reduce(function (s,i) { return s + Number(i.stock) * Number(i.pricePerUnit || 0); }, 0)) + '</span></div>'
      ) +
    '</div>';
  }

  function statCard(color, label, value, unit, icon) {
    return '<div class="stat-card"><div class="stat-top"><div class="stat-ico ' + color + '">' + icon + '</div></div>' +
      '<div class="stat-value">' + value + (unit ? ' <span style="font-size:0.9rem;font-weight:600;color:var(--color-text-muted);">' + unit + '</span>' : '') + '</div>' +
      '<div class="stat-label">' + label + '</div></div>';
  }

  function selectField(id, label, options, value, required) {
    return '<div class="field"><label for="' + id + '">' + label + (required ? ' <span class="req">*</span>' : '') + '</label>' +
      '<select id="' + id + '">' + options.map(function (o) { return '<option value="' + o + '"' + (o === value ? ' selected' : '') + '>' + o + '</option>'; }).join('') + '</select></div>';
  }

  function emptyState(what) {
    return '<div class="empty-state"><div class="empty-ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 22s4-2 10-2 10 2 10 2"/><path d="M7 22V8a3 3 0 0 1 3-3h4a3 3 0 0 1 3 3v14"/></svg></div><h4>Belum ada ' + what + '</h4><p>Tambahkan data untuk mulai melacak pakan ternak Anda.</p></div>';
  }

  function logActivity(type, description, performedBy) {
    const items = Storage.get(Storage.KEYS.activities) || [];
    const today = new Date().toISOString().slice(0,10);
    items.push({ id: 'AC-' + Date.now().toString(36), date: today, type: type, description: description, performedBy: performedBy || 'Peternak', createdAt: today, updatedAt: today });
    Storage.write(Storage.KEYS.activities, items);
  }

  function logFinance(type, category, description, amount) {
    const items = Storage.get(Storage.KEYS.finance) || [];
    const today = new Date().toISOString();
    items.push({ id: 'FN-' + Date.now().toString(36), date: today.slice(0,10), type: type, category: category, description: description, amount: amount, createdAt: today, updatedAt: today });
    Storage.write(Storage.KEYS.finance, items);
  }
})();
