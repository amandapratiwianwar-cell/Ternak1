/* ============================================================
   TERNAK PINTAR — storage.js
   Data layer: localStorage wrapper + sample data + reusable CRUD
   Designed so it can later be swapped for a REST API backend.
   ============================================================ */

const Storage = (function () {
  const PREFIX = 'ternakpintar_';
  const VERSION = '1.0.0';
  const VERSION_KEY = PREFIX + 'version';
  const KEYS = {
    auth: PREFIX + 'auth',
    user: PREFIX + 'user',
    livestock: PREFIX + 'livestock',
    health: PREFIX + 'health',
    feed: PREFIX + 'feed',
    feedInventory: PREFIX + 'feed_inventory',
    production: PREFIX + 'production',
    finance: PREFIX + 'finance',
    activities: PREFIX + 'activities',
    articles: PREFIX + 'articles',
    settings: PREFIX + 'settings'
  };

  /* ---------- Low-level helpers ---------- */
  function read(key) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      console.warn('[Storage] Gagal membaca key', key, e);
      return null;
    }
  }

  function write(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (e) {
      console.error('[Storage] Gagal menulis key', key, e);
      return false;
    }
  }

  function remove(key) {
    localStorage.removeItem(key);
  }

  function uid(prefix) {
    return (prefix || 'id') + '_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  }

  /* ---------- Generic collection CRUD ---------- */
  function getAll(key) {
    return read(key) || [];
  }

  function getById(key, id) {
    const items = getAll(key);
    return items.find(i => i.id === id) || null;
  }

  function insert(key, item) {
    const items = getAll(key);
    const now = new Date().toISOString();
    const record = Object.assign({ id: uid('rec'), createdAt: now, updatedAt: now }, item);
    items.push(record);
    write(key, items);
    return record;
  }

  function update(key, id, patch) {
    const items = getAll(key);
    const idx = items.findIndex(i => i.id === id);
    if (idx === -1) return null;
    items[idx] = Object.assign({}, items[idx], patch, { updatedAt: new Date().toISOString() });
    write(key, items);
    return items[idx];
  }

  function removeRecord(key, id) {
    const items = getAll(key);
    const next = items.filter(i => i.id !== id);
    write(key, next);
    return items.length !== next.length;
  }

  /* ---------- Sample data ---------- */
  function sampleLivestock() {
    const today = new Date();
    const iso = (d) => d.toISOString().slice(0, 10);
    const daysAgo = (n) => { const d = new Date(today); d.setDate(d.getDate() - n); return iso(d); };
    return [
      { id: 'LS-001', animalId: 'SAPI-001', name: 'Brambo', category: 'Sapi', breed: 'Limousin', gender: 'Jantan', birthDate: '2022-03-15', weight: 420, purchaseDate: daysAgo(120), condition: 'Sehat', photo: '', notes: 'Sapi pejantan unggulan, jinak dan sehat.', createdAt: daysAgo(120), updatedAt: daysAgo(3) },
      { id: 'LS-002', animalId: 'SAPI-002', name: 'Marni', category: 'Sapi', breed: 'Brahman', gender: 'Betina', birthDate: '2021-07-22', weight: 385, purchaseDate: daysAgo(210), condition: 'Sehat', photo: '', notes: 'Indukan produktif.', createdAt: daysAgo(210), updatedAt: daysAgo(7) },
      { id: 'LS-003', animalId: 'SAPI-003', name: 'Klimis', category: 'Sapi', breed: 'Bali', gender: 'Jantan', birthDate: '2023-01-10', weight: 245, purchaseDate: daysAgo(60), condition: 'Sakit', photo: '', notes: 'Sedang dalam masa pemulihan dari infeksi saluran pencernaan.', createdAt: daysAgo(60), updatedAt: daysAgo(1) },
      { id: 'LS-004', animalId: 'KMB-001', name: 'Buluk', category: 'Kambing', breed: 'Etawa', gender: 'Betina', birthDate: '2022-11-05', weight: 48, purchaseDate: daysAgo(150), condition: 'Sehat', photo: '', notes: 'Penghasil susu tinggi.', createdAt: daysAgo(150), updatedAt: daysAgo(5) },
      { id: 'LS-005', animalId: 'KMB-002', name: 'Cempaka', category: 'Kambing', breed: 'Kacang', gender: 'Betina', birthDate: '2023-04-18', weight: 22, purchaseDate: daysAgo(90), condition: 'Sehat', photo: '', notes: '', createdAt: daysAgo(90), updatedAt: daysAgo(12) },
      { id: 'LS-006', animalId: 'DOM-001', name: 'Aries', category: 'Domba', breed: 'Garut', gender: 'Jantan', birthDate: '2023-02-02', weight: 38, purchaseDate: daysAgo(75), condition: 'Sehat', photo: '', notes: '', createdAt: daysAgo(75), updatedAt: daysAgo(8) },
      { id: 'LS-007', animalId: 'DOM-002', name: 'Luna', category: 'Domba', breed: 'Merino', gender: 'Betina', birthDate: '2023-05-12', weight: 32, purchaseDate: daysAgo(45), condition: 'Pemulihan', photo: '', notes: 'Pulih dari luka ringan.', createdAt: daysAgo(45), updatedAt: daysAgo(2) },
      { id: 'LS-008', animalId: 'AYM-001', name: 'Ayam Koloni A', category: 'Ayam', breed: 'Layer', gender: 'Betina', birthDate: '2024-01-20', weight: 1.8, purchaseDate: daysAgo(180), condition: 'Sehat', photo: '', notes: 'Populasi 120 ekor ayam petelur.', createdAt: daysAgo(180), updatedAt: daysAgo(1) },
      { id: 'LS-009', animalId: 'AYM-002', name: 'Ayam Koloni B', category: 'Ayam', breed: 'Broiler', gender: 'Campuran', birthDate: '2024-06-01', weight: 2.1, purchaseDate: daysAgo(30), condition: 'Sehat', photo: '', notes: 'Populasi 200 ekor.', createdAt: daysAgo(30), updatedAt: daysAgo(1) },
      { id: 'LS-010', animalId: 'SAPI-004', name: 'Doni', category: 'Sapi', breed: 'Simmental', gender: 'Jantan', birthDate: '2022-09-08', weight: 410, purchaseDate: daysAgo(95), condition: 'Sehat', photo: '', notes: '', createdAt: daysAgo(95), updatedAt: daysAgo(4) },
      { id: 'LS-011', animalId: 'KMB-003', name: 'Rangga', category: 'Kambing', breed: 'Boer', gender: 'Jantan', birthDate: '2022-12-19', weight: 55, purchaseDate: daysAgo(200), condition: 'Sehat', photo: '', notes: 'Pejantan unggulan.', createdAt: daysAgo(200), updatedAt: daysAgo(9) },
      { id: 'LS-012', animalId: 'AYM-003', name: 'Ayam Koloni C', category: 'Ayam', breed: 'Kampung', gender: 'Campuran', birthDate: '2024-03-15', weight: 1.5, purchaseDate: daysAgo(70), condition: 'Sehat', photo: '', notes: 'Populasi 80 ekor.', createdAt: daysAgo(70), updatedAt: daysAgo(2) }
    ];
  }

  function sampleHealth() {
    const today = new Date();
    const iso = (d) => d.toISOString().slice(0, 10);
    const daysAgo = (n) => { const d = new Date(today); d.setDate(d.getDate() - n); return iso(d); };
    const daysAhead = (n) => { const d = new Date(today); d.setDate(d.getDate() + n); return iso(d); };
    return [
      { id: 'HL-001', livestockId: 'LS-003', livestockName: 'Klimis (Sapi)', date: daysAgo(2), status: 'Sakit', symptoms: 'Nafsu makan menurun, feses encer', diagnosis: 'Infeksi saluran pencernaan', treatment: 'Pemberian elektrolit dan antibiotik sesuai dosis', veterinarian: 'drh. Andi Pratama', cost: 250000, nextCheck: daysAhead(5), createdAt: daysAgo(2), updatedAt: daysAgo(1) },
      { id: 'HL-002', livestockId: 'LS-007', livestockName: 'Luna (Domba)', date: daysAgo(5), status: 'Pemulihan', symptoms: 'Luka pada kaki depan', diagnosis: 'Luka gores', treatment: 'Pembersihan luka dan salep antibiotik', veterinarian: 'drh. Siti Nuraini', cost: 85000, nextCheck: daysAhead(2), createdAt: daysAgo(5), updatedAt: daysAgo(2) },
      { id: 'HL-003', livestockId: 'LS-001', livestockName: 'Brambo (Sapi)', date: daysAgo(15), status: 'Sehat', symptoms: 'Pemeriksaan rutin', diagnosis: 'Sehat', treatment: 'Vitamin dan suplemen', veterinarian: 'drh. Andi Pratama', cost: 100000, nextCheck: daysAhead(20), createdAt: daysAgo(15), updatedAt: daysAgo(15) },
      { id: 'HL-004', livestockId: 'LS-002', livestockName: 'Marni (Sapi)', date: daysAgo(30), status: 'Sehat', symptoms: 'Pemeriksaan kebuntingan', diagnosis: 'Bunting 4 bulan', treatment: 'Suplemen kebuntingan', veterinarian: 'drh. Siti Nuraini', cost: 150000, nextCheck: daysAhead(15), createdAt: daysAgo(30), updatedAt: daysAgo(30) },
      { id: 'HL-005', livestockId: 'LS-008', livestockName: 'Ayam Koloni A', date: daysAgo(8), status: 'Sehat', symptoms: 'Vaksinasi ND', diagnosis: 'Sehat', treatment: 'Vaksin Newcastle Disease', veterinarian: 'drh. Budi Santoso', cost: 240000, nextCheck: daysAhead(60), createdAt: daysAgo(8), updatedAt: daysAgo(8) }
    ];
  }

  function sampleFeed() {
    const today = new Date();
    const iso = (d) => d.toISOString().slice(0, 10);
    const daysAgo = (n) => { const d = new Date(today); d.setDate(d.getDate() - n); return iso(d); };
    return [
      { id: 'FD-001', date: daysAgo(0), livestockCategory: 'Sapi', feedType: 'Rumput Gajah', quantity: 80, unit: 'kg', notes: 'Pakan pagi', createdAt: daysAgo(0), updatedAt: daysAgo(0) },
      { id: 'FD-002', date: daysAgo(0), livestockCategory: 'Sapi', feedType: 'Konsentrat', quantity: 12, unit: 'kg', notes: 'Tambahan konsentrat', createdAt: daysAgo(0), updatedAt: daysAgo(0) },
      { id: 'FD-003', date: daysAgo(0), livestockCategory: 'Kambing', feedType: 'Daun Lamtoro', quantity: 15, unit: 'kg', notes: '', createdAt: daysAgo(0), updatedAt: daysAgo(0) },
      { id: 'FD-004', date: daysAgo(1), livestockCategory: 'Ayam', feedType: 'Pakan Layer', quantity: 25, unit: 'kg', notes: 'Koloni A + B', createdAt: daysAgo(1), updatedAt: daysAgo(1) },
      { id: 'FD-005', date: daysAgo(2), livestockCategory: 'Domba', feedType: 'Rumput Pakchong', quantity: 18, unit: 'kg', notes: '', createdAt: daysAgo(2), updatedAt: daysAgo(2) },
      { id: 'FD-006', date: daysAgo(3), livestockCategory: 'Sapi', feedType: 'Rumput Gajah', quantity: 80, unit: 'kg', notes: '', createdAt: daysAgo(3), updatedAt: daysAgo(3) },
      { id: 'FD-007', date: daysAgo(5), livestockCategory: 'Ayam', feedType: 'Pakan Broiler', quantity: 30, unit: 'kg', notes: '', createdAt: daysAgo(5), updatedAt: daysAgo(5) }
    ];
  }

  function sampleFeedInventory() {
    const today = new Date();
    const iso = (d) => d.toISOString().slice(0, 10);
    return [
      { id: 'FI-001', name: 'Rumput Gajah', category: 'Hijauan', stock: 320, unit: 'kg', minStock: 100, pricePerUnit: 1500, supplier: 'Kebun Pakan Bu Tini', updatedAt: iso(today) },
      { id: 'FI-002', name: 'Konsentrat Sapi', category: 'Konsentrat', stock: 80, unit: 'kg', minStock: 50, pricePerUnit: 6500, supplier: 'Toko Sapta Farm', updatedAt: iso(today) },
      { id: 'FI-003', name: 'Daun Lamtoro', category: 'Hijauan', stock: 45, unit: 'kg', minStock: 20, pricePerUnit: 2000, supplier: 'Peternakan Bu Wati', updatedAt: iso(today) },
      { id: 'FI-004', name: 'Pakan Layer', category: 'Pakan Jadi', stock: 180, unit: 'kg', minStock: 80, pricePerUnit: 8500, supplier: 'Charoen Pokphand', updatedAt: iso(today) },
      { id: 'FI-005', name: 'Pakan Broiler', category: 'Pakan Jadi', stock: 60, unit: 'kg', minStock: 80, pricePerUnit: 9000, supplier: 'Charoen Pokphand', updatedAt: iso(today) },
      { id: 'FI-006', name: 'Rumput Pakchong', category: 'Hijauan', stock: 75, unit: 'kg', minStock: 30, pricePerUnit: 2500, supplier: 'UD Hijau Lestari', updatedAt: iso(today) }
    ];
  }

  function sampleProduction() {
    const today = new Date();
    const iso = (d) => d.toISOString().slice(0, 10);
    const daysAgo = (n) => { const d = new Date(today); d.setDate(d.getDate() - n); return iso(d); };
    return [
      { id: 'PR-001', date: daysAgo(0), livestockId: 'LS-008', livestockName: 'Ayam Koloni A', category: 'Ayam', type: 'Telur', quantity: 95, unit: 'butir', notes: '', createdAt: daysAgo(0), updatedAt: daysAgo(0) },
      { id: 'PR-002', date: daysAgo(1), livestockId: 'LS-008', livestockName: 'Ayam Koloni A', category: 'Ayam', type: 'Telur', quantity: 98, unit: 'butir', notes: '', createdAt: daysAgo(1), updatedAt: daysAgo(1) },
      { id: 'PR-003', date: daysAgo(2), livestockId: 'LS-008', livestockName: 'Ayam Koloni A', category: 'Ayam', type: 'Telur', quantity: 92, unit: 'butir', notes: '', createdAt: daysAgo(2), updatedAt: daysAgo(2) },
      { id: 'PR-004', date: daysAgo(7), livestockId: 'LS-001', livestockName: 'Brambo (Sapi)', category: 'Sapi', type: 'Penambahan Berat', quantity: 1.2, unit: 'kg', notes: 'Naik dari 418.8 ke 420', createdAt: daysAgo(7), updatedAt: daysAgo(7) },
      { id: 'PR-005', date: daysAgo(14), livestockId: 'LS-002', livestockName: 'Marni (Sapi)', category: 'Sapi', type: 'Penambahan Berat', quantity: 0.9, unit: 'kg', notes: '', createdAt: daysAgo(14), updatedAt: daysAgo(14) },
      { id: 'PR-006', date: daysAgo(3), livestockId: 'LS-008', livestockName: 'Ayam Koloni A', category: 'Ayam', type: 'Telur', quantity: 90, unit: 'butir', notes: '', createdAt: daysAgo(3), updatedAt: daysAgo(3) },
      { id: 'PR-007', date: daysAgo(10), livestockId: 'LS-004', livestockName: 'Buluk (Kambing)', category: 'Kambing', type: 'Susu', quantity: 3.5, unit: 'liter', notes: '', createdAt: daysAgo(10), updatedAt: daysAgo(10) }
    ];
  }

  function sampleFinance() {
    const today = new Date();
    const iso = (d) => d.toISOString().slice(0, 10);
    const daysAgo = (n) => { const d = new Date(today); d.setDate(d.getDate() - n); return iso(d); };
    const m = (n) => { const d = new Date(today); d.setMonth(d.getMonth() - n); return iso(d); };
    return [
      { id: 'FN-001', date: daysAgo(1), type: 'pemasukan', category: 'Penjualan Telur', description: 'Penjualan telur ke warung Bu Yati', amount: 580000, createdAt: daysAgo(1), updatedAt: daysAgo(1) },
      { id: 'FN-002', date: daysAgo(2), type: 'pengeluaran', category: 'Pembelian Pakan', description: 'Restock pakan layer', amount: 1530000, createdAt: daysAgo(2), updatedAt: daysAgo(2) },
      { id: 'FN-003', date: daysAgo(3), type: 'pengeluaran', category: 'Obat & Medis', description: 'Pengobatan sapi Klimis', amount: 250000, createdAt: daysAgo(3), updatedAt: daysAgo(3) },
      { id: 'FN-004', date: daysAgo(5), type: 'pemasukan', category: 'Penjualan Ternak', description: 'Jual 2 domba ke konsumen', amount: 4200000, createdAt: daysAgo(5), updatedAt: daysAgo(5) },
      { id: 'FN-005', date: daysAgo(7), type: 'pengeluaran', category: 'Operasional', description: 'Upah pekerja harian', amount: 350000, createdAt: daysAgo(7), updatedAt: daysAgo(7) },
      { id: 'FN-006', date: m(1), type: 'pemasukan', category: 'Penjualan Telur', description: 'Penjualan telur bulan lalu', amount: 17400000, createdAt: m(1), updatedAt: m(1) },
      { id: 'FN-007', date: m(1), type: 'pengeluaran', category: 'Pembelian Pakan', description: 'Pakan bulan lalu', amount: 9100000, createdAt: m(1), updatedAt: m(1) },
      { id: 'FN-008', date: m(1), type: 'pengeluaran', category: 'Pembelian Ternak', description: 'Beli 10 ayam broiler baru', amount: 850000, createdAt: m(1), updatedAt: m(1) },
      { id: 'FN-009', date: m(1), type: 'pemasukan', category: 'Penjualan Ternak', description: 'Jual kambing jantan', amount: 3200000, createdAt: m(1), updatedAt: m(1) },
      { id: 'FN-010', date: daysAgo(12), type: 'pengeluaran', category: 'Operasional', description: 'Perbaikan kandang', amount: 600000, createdAt: daysAgo(12), updatedAt: daysAgo(12) }
    ];
  }

  function sampleActivities() {
    const today = new Date();
    const iso = (d) => d.toISOString().slice(0, 10);
    const daysAgo = (n) => { const d = new Date(today); d.setDate(d.getDate() - n); return iso(d); };
    const daysAhead = (n) => { const d = new Date(today); d.setDate(d.getDate() + n); return iso(d); };
    return [
      { id: 'AC-001', date: daysAgo(0), type: 'Pemberian Pakan', description: 'Memberi pakan pagi pada semua kategori ternak', performedBy: 'Pak Darto', createdAt: daysAgo(0), updatedAt: daysAgo(0) },
      { id: 'AC-002', date: daysAgo(0), type: 'Pembersihan Kandang', description: 'Bersihkan kandang ayam Koloni A dan B', performedBy: 'Pak Darto', createdAt: daysAgo(0), updatedAt: daysAgo(0) },
      { id: 'AC-003', date: daysAgo(1), type: 'Pemeriksaan Kesehatan', description: 'Cek kondisi sapi Klimis yang sedang sakit', performedBy: 'drh. Andi', createdAt: daysAgo(1), updatedAt: daysAgo(1) },
      { id: 'AC-004', date: daysAgo(2), type: 'Vaksinasi', description: 'Vaksin ND pada Ayam Koloni A', performedBy: 'drh. Budi', createdAt: daysAgo(2), updatedAt: daysAgo(2) },
      { id: 'AC-005', date: daysAgo(3), type: 'Pembelian Ternak', description: 'Beli 200 ekor ayam broiler dari hatchery', performedBy: 'Pak Darto', createdAt: daysAgo(3), updatedAt: daysAgo(3) },
      { id: 'AC-006', date: daysAgo(5), type: 'Penjualan Ternak', description: 'Jual 2 domba ke konsumen Bandung', performedBy: 'Pak Darto', createdAt: daysAgo(5), updatedAt: daysAgo(5) },
      { id: 'AC-007', date: daysAgo(7), type: 'Pemberian Pakan', description: 'Restock pakan konsentrat', performedBy: 'Pak Darto', createdAt: daysAgo(7), updatedAt: daysAgo(7) },
      { id: 'AC-008', date: daysAhead(2), type: 'Pemeriksaan Kesehatan', description: 'Jadwal pemeriksaan domba Luna', performedBy: 'drh. Siti', createdAt: daysAgo(0), updatedAt: daysAgo(0) },
      { id: 'AC-009', date: daysAhead(5), type: 'Vaksinasi', description: 'Vaksin ulang sapi Brambo', performedBy: 'drh. Andi', createdAt: daysAgo(0), updatedAt: daysAgo(0) }
    ];
  }

  function sampleArticles() {
    const today = new Date();
    const iso = (d) => d.toISOString().slice(0, 10);
    const daysAgo = (n) => { const d = new Date(today); d.setDate(d.getDate() - n); return iso(d); };
    return [
      {
        id: 'AR-001', title: 'Strategi Pakan Ternak Sapi di Musim Kemarau',
        category: 'Nutrisi', author: 'Tim Ternak Pintar', publishedAt: daysAgo(3), status: 'published',
        thumbnail: 'green',
        excerpt: 'Musim kemarau menjadi tantangan tersendiri bagi peternak sapi karena menurunnya ketersediaan hijauan pakan. Berikut strategi yang bisa diterapkan.',
        content: 'Musim kemarau menjadi tantangan tersendiri bagi peternak sapi karena menurunnya ketersediaan hijauan pakan. Penurunan kualitas dan kuantitas pakan dapat berdampak langsung pada produktivitas ternak.\n\nBerikut beberapa strategi yang dapat diterapkan:\n\n1. Penyimpanan Silase\nSilase adalah pakan terkonservasi melalui fermentasi. Dengan membuat silase saat hijauan melimpah, peternak dapat menyimpan cadangan pakan untuk musim kemarau.\n\n2. Pemanfaatan Limbah Pertanian\nJerami padi, tongkol jagung, dan limbah pertanian lainnya dapat diolah menjadi pakan bernilai gizi tinggi melalui fermentasi atau amoniasi.\n\n3. Konsentrat Berkualitas\nTambahkan konsentrat dengan kandungan protein dan energi yang cukup untuk menutupi kekurangan gizi dari hijauan.\n\n4. Manajemen Air\nPastikan ternak selalu memiliki akses ke air bersih. Kebutuhan air sapi bisa mencapai 30-50 liter per hari per ekor.\n\nDengan strategi yang tepat, produktivitas ternak sapi dapat dipertahankan bahkan di musim kemarau.',
        createdAt: daysAgo(3), updatedAt: daysAgo(3)
      },
      {
        id: 'AR-002', title: 'Pentingnya Vaksinasi Routine pada Ternak Ayam',
        category: 'Kesehatan', author: 'drh. Budi Santoso', publishedAt: daysAgo(8), status: 'published',
        thumbnail: 'orange',
        excerpt: 'Vaksinasi merupakan langkah pencegahan penyakit yang krusial dalam beternak ayam. Artikel ini membahas jadwal dan jenis vaksin yang dianjurkan.',
        content: 'Vaksinasi merupakan langkah pencegahan penyakit yang krusial dalam beternak ayam. Penyakit seperti Newcastle Disease (ND) dan Gumboro dapat menyebabkan kematian massal dan kerugian ekonomi yang besar.\n\nJadwal Vaksinasi yang Dianjurkan:\n- Hari ke-4: Vaksin ND (tetes mata)\n- Hari ke-8: Vaksin Gumboro (air minum)\n- Hari ke-14: Vaksin ND (ulangan)\n- Hari ke-21: Vaksin Gumboro (ulangan)\n- Minggu ke-6: Vaksin ND Killed\n\nTips Pelaksanaan Vaksinasi:\n1. Gunakan vaksin yang masih aktif (perhatikan tanggal kadaluarsa)\n2. Hindari vaksinasi saat ayam stres atau sakit\n3. Berikan multivitamin sebelum dan sesudah vaksinasi\n4. Catat setiap vaksinasi pada sistem pencatatan ternak\n\nVaksinasi rutin yang konsisten akan menjaga kesehatan dan produktivitas ternak ayam Anda.',
        createdAt: daysAgo(8), updatedAt: daysAgo(8)
      },
      {
        id: 'AR-003', title: 'Manajemen Perkawinan Kambing Etawa untuk Produksi Susu Optimal',
        category: 'Reproduksi', author: 'Tim Ternak Pintar', publishedAt: daysAgo(15), status: 'published',
        thumbnail: 'sage',
        excerpt: 'Produksi susu kambing Etawa dipengaruhi oleh manajemen perkawinan yang baik. Pelajari kapan waktu ideal dan cara memilih pejantan unggulan.',
        content: 'Produksi susu kambing Etawa dipengaruhi oleh manajemen perkawinan yang baik. Perkawinan yang tepat waktu akan menghasilkan keturunan berkualitas dan siklus laktasi yang optimal.\n\nWaktu Ideal Perkawinan:\n- Betina siap kawin pada usia 8-12 bulan dengan berat minimal 25 kg\n- Beri jeda 1-2 bulan antara sapih dan perkawinan berikutnya\n- Perhatikan tanda birahi: gelisah, menggosokkan ekor, vulva bengkak\n\nPemilihan Pejantan:\n- Pilih pejantan dengan tubuh proportional, kaki kuat, dan testis normal\n- Pastikan tidak ada riwayat penyakit menular\n- Pejantan sebaiknya berasal dari garis keturunan berbeda untuk menghindari inbreeding\n\nPerawatan Pasca Perkawinan:\n- Berikan pakan bernutrisi tinggi pada betina bunting\n- Pemeriksaan kebuntingan pada minggu ke-3 setelah perkawinan\n- Siapkan kandang beranak yang bersih dan nyaman\n\nDengan manajemen yang baik, kambing Etawa dapat menghasilkan susu 2-3 liter per hari pada masa laktasi puncak.',
        createdAt: daysAgo(15), updatedAt: daysAgo(15)
      },
      {
        id: 'AR-004', title: 'Tips Mencatat Keuangan Peternakan agar Tidak Bocor',
        category: 'Manajemen', author: 'Tim Ternak Pintar', publishedAt: daysAgo(22), status: 'published',
        thumbnail: 'green',
        excerpt: 'Banyak peternak gagal karena tidak punya pencatatan keuangan yang rapi. Simak tips mencatat keuangan peternakan dengan benar.',
        content: 'Banyak peternak gagal bukan karena tidak pandai beternak, melainkan karena tidak punya pencatatan keuangan yang rapi. Tanpa pencatatan yang baik, sulit mengetahui apakah peternakan benar-benar untung atau rugi.\n\nTips Mencatat Keuangan Peternakan:\n\n1. Pisahkan Keuangan Pribadi dan Usaha\nGunakan rekening terpisah untuk usaha peternakan agar tidak bercampur dengan kebutuhan pribadi.\n\n2. Catat Setiap Transaksi\nKecil atau besar, setiap transaksi harus dicatat. Termasuk pembelian pakan, obat, upah pekerja, hingga penjualan satu butir telur.\n\n3. Kategorikan dengan Rapi\nKelompokkan pengeluaran: pembelian ternak, pakan, medis, operasional, dan lainnya. Begitu juga pemasukan dari penjualan telur, ternak, atau susu.\n\n4. Rutin Evaluasi\nLakukan evaluasi minimal bulanan. Bandingkan pemasukan dan pengeluaran untuk melihat profitabilitas.\n\n5. Gunakan Sistem Digital\nSistem seperti Ternak Pintar memudahkan pencatatan dan analisis keuangan secara real-time, kapan pun dibutuhkan.\n\nDengan pencatatan yang baik, Anda dapat membuat keputusan bisnis yang lebih tepat dan mengembangkan usaha peternakan dengan lebih optimistik.',
        createdAt: daysAgo(22), updatedAt: daysAgo(22)
      }
    ];
  }

  function defaultSettings() {
    return {
      farmName: 'Peternakan Maju Bersama',
      ownerName: 'Pak Darto',
      email: 'pakdarto@ternakpintar.id',
      phone: '0812-3456-7890',
      address: 'Jl. Raya Peternakan No. 12, Bandung, Jawa Barat',
      currency: 'IDR',
      theme: 'light',
      autoBackup: true
    };
  }

  /* ---------- Initialize ---------- */
  function ensureSeed() {
    const currentVersion = read(VERSION_KEY);
    if (currentVersion === VERSION) return false;

    if (!read(KEYS.livestock)) write(KEYS.livestock, sampleLivestock());
    if (!read(KEYS.health)) write(KEYS.health, sampleHealth());
    if (!read(KEYS.feed)) write(KEYS.feed, sampleFeed());
    if (!read(KEYS.feedInventory)) write(KEYS.feedInventory, sampleFeedInventory());
    if (!read(KEYS.production)) write(KEYS.production, sampleProduction());
    if (!read(KEYS.finance)) write(KEYS.finance, sampleFinance());
    if (!read(KEYS.activities)) write(KEYS.activities, sampleActivities());
    if (!read(KEYS.articles)) write(KEYS.articles, sampleArticles());
    if (!read(KEYS.settings)) write(KEYS.settings, defaultSettings());

    write(VERSION_KEY, VERSION);
    return true;
  }

  function resetAll() {
    Object.values(KEYS).forEach(k => remove(k));
    remove(VERSION_KEY);
    ensureSeed();
  }

  /* ---------- Public API ---------- */
  return {
    KEYS,
    uid,
    ensureSeed,
    resetAll,
    get: getAll,
    find: getById,
    insert,
    update,
    remove: removeRecord,
    read,
    write,
    defaultSettings
  };
})();
