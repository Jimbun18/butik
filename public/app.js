// file: app.js (VERSI FINAL LENGKAP: FIXED SUBMIT + KOMA + LAYOUT)

// ==========================================================
// --- 1. KONFIGURASI FIREBASE (WAJIB DIISI!) ---
// ==========================================================

// ⚠️ GANTI TITIK-TITIK DI BAWAH INI DENGAN DATA ASLI DARI FIREBASE CONSOLE ANDA
const firebaseConfig = {
  apiKey: "AIzaSyCMCKFDhx4C7hYu9EiusHeGVBX1uLihAQc",
  authDomain: "griyaabbiyu-2025.firebaseapp.com",
  projectId: "griyaabbiyu-2025",
  storageBucket: "griyaabbiyu-2025.firebasestorage.app",
  messagingSenderId: "60714421646",
  appId: "1:60714421646:web:c82b3bcb188df61bc5e8df",
  measurementId: "G-V44LREQLPY"
};

// Inisialisasi Firebase
if (!firebase.apps.length) {
    firebase.initializeApp(firebaseConfig);
}
const auth = firebase.auth();
const db = firebase.firestore();


// ==========================================================
// --- 2. VARIABEL GLOBAL & DATA STRUKTUR ---
// ==========================================================
let mainContent, navDashboard, navPesananAktif, navRiwayatPesanan, navInputPesanan, navStokBarang, navRiwayatPenjualan;
let pesananDetailModal, modalCloseBtnDetail, modalCancelBtnDetail, btnPrintNotaCustom;
let stokDetailModal, modalCloseBtnStokDetail, modalCancelBtnStokDetail;
let jualModal, modalCloseBtnJual, modalCancelBtnJual, formJual;
let currentEditOrderId = null; 
let currentEditStockId = null;
let currentDetailData = null; 

// Struktur Data Ukuran (Untuk Render Otomatis)
const groupDress = [{id:'lingkar_leher',label:'L. Leher'},{id:'lebar_bahu',label:'L. Bahu'},{id:'lebar_panjang_muka',label:'L. Muka'},{id:'lingkar_badan1',label:'L. Badan 1'},{id:'lingkar_badan2',label:'L. Badan 2'},{id:'lingkar_badan3',label:'L. Badan 3'},{id:'lingkar_pinggang',label:'L. Pinggang'},{id:'lingkar_panggul',label:'L. Panggul'},{id:'tinggi_panggul',label:'T. Panggul'},{id:'pangkal_lengan',label:'Pangkal Lengan'},{id:'panjang_lengan',label:'P. Lengan'},{id:'lebar_bawah_lengan',label:'L. Bwh Lengan'},{id:'tinggi_dada',label:'T. Dada'},{id:'jarak_dada',label:'Jarak Dada'},{id:'panjang_baju1',label:'P. Blouse'},{id:'panjang_baju2',label:'P. Baju 2'},{id:'panjang_baju3',label:'P. Baju 3'},{id:'panjang_rok',label:'P. Rok'},{id:'panjang_gaun',label:'P. Dress'}];
const groupCelana = [{id:'panjang_celana',label:'P. Celana'},{id:'lingkar_pinggang_celana',label:'L. Pinggang Cln'},{id:'paha',label:'L. Paha'},{id:'lutut',label:'L. Lutut'},{id:'kaki',label:'L. Kaki'},{id:'pesak',label:'Pesak'}];
const groupAcc = [{id:'lingkar_kepala',label:'L. Kepala'},{id:'ukuran_sepatu',label:'Uk. Sepatu'},{id:'tinggi_badan',label:'T. Badan'},{id:'berat_badan',label:'B. Badan'}];


// ==========================================================
// --- 3. STARTUP & AUTENTIKASI ---
// ==========================================================

document.addEventListener('DOMContentLoaded', () => {
    const authContainer = document.getElementById('auth-container');
    const appContainer = document.getElementById('app-container');
    const loginForm = document.getElementById('login-form');
    const logoutButton = document.getElementById('logout-button');

    if (loginForm) {
        loginForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const email = document.getElementById('login-email').value;
            const password = document.getElementById('login-password').value;
            auth.signInWithEmailAndPassword(email, password)
                .catch(err => document.getElementById('login-error').textContent = "Login Gagal: " + err.message);
        });
    }

    if (logoutButton) {
        logoutButton.addEventListener('click', (e) => {
            e.preventDefault();
            if(confirm("Yakin ingin keluar?")) {
                auth.signOut().then(() => location.reload());
            }
        });
    }

    auth.onAuthStateChanged(user => {
        if (user) {
            if(authContainer) authContainer.style.display = 'none';
            if(appContainer) {
                appContainer.style.display = 'flex';
                initializeApp(); 
            }
        } else {
            if(authContainer) authContainer.style.display = 'flex';
            if(appContainer) appContainer.style.display = 'none';
        }
    });
});


// ==========================================================
// --- 4. INISIALISASI APLIKASI UTAMA ---
// ==========================================================

function initializeApp() {
    // Cache Elements
    mainContent = document.getElementById('main-content');
    navDashboard = document.getElementById('nav-dashboard');
    navPesananAktif = document.getElementById('nav-pesanan-aktif');
    navRiwayatPesanan = document.getElementById('nav-riwayat-pesanan');
    navInputPesanan = document.getElementById('nav-input-pesanan');
    navStokBarang = document.getElementById('nav-stok-barang'); 
    navRiwayatPenjualan = document.getElementById('nav-riwayat-penjualan');
    
    pesananDetailModal = document.getElementById('pesanan-detail-modal');
    modalCloseBtnDetail = document.getElementById('modal-close-btn-detail');
    modalCancelBtnDetail = document.getElementById('modal-cancel-btn-detail');
    btnPrintNotaCustom = document.getElementById('btn-print-nota-custom');

    stokDetailModal = document.getElementById('stok-detail-modal');
    modalCloseBtnStokDetail = document.getElementById('modal-close-btn-stok-detail');
    modalCancelBtnStokDetail = document.getElementById('modal-cancel-btn-stok-detail');

    jualModal = document.getElementById('jual-modal');
    modalCloseBtnJual = document.getElementById('modal-close-btn-jual');
    modalCancelBtnJual = document.getElementById('modal-cancel-btn-jual');
    formJual = document.getElementById('form-jual');

    // Event Listeners Navigasi
    if(navDashboard) navDashboard.addEventListener('click', (e)=>{e.preventDefault(); loadDashboard();});
    if(navPesananAktif) navPesananAktif.addEventListener('click', (e)=>{e.preventDefault(); loadPesananAktif();});
    if(navRiwayatPesanan) navRiwayatPesanan.addEventListener('click', (e)=>{e.preventDefault(); loadRiwayatPesanan();});
    if(navInputPesanan) navInputPesanan.addEventListener('click', (e)=>{e.preventDefault(); currentEditOrderId=null; loadInputPesanan();});
    if(navStokBarang) navStokBarang.addEventListener('click', (e)=>{e.preventDefault(); loadStokBarang();});
    if(navRiwayatPenjualan) navRiwayatPenjualan.addEventListener('click', (e)=>{e.preventDefault(); loadRiwayatPenjualan();});

    // Event Listeners Modal
    const closeP = () => pesananDetailModal.style.display='none';
    if(modalCloseBtnDetail) modalCloseBtnDetail.addEventListener('click', closeP);
    if(modalCancelBtnDetail) modalCancelBtnDetail.addEventListener('click', closeP);
    
    const closeS = () => stokDetailModal.style.display='none';
    if(modalCloseBtnStokDetail) modalCloseBtnStokDetail.addEventListener('click', closeS);
    if(modalCancelBtnStokDetail) modalCancelBtnStokDetail.addEventListener('click', closeS);

    const closeJ = () => jualModal.style.display='none';
    if(modalCloseBtnJual) modalCloseBtnJual.addEventListener('click', closeJ);
    if(modalCancelBtnJual) modalCancelBtnJual.addEventListener('click', closeJ);
    
    if(formJual) formJual.addEventListener('submit', handleJualSubmit);

    if (btnPrintNotaCustom) {
        btnPrintNotaCustom.addEventListener('click', () => {
            if (currentDetailData) printNotaCustom(currentDetailData); 
            else alert("Data sedang dimuat...");
        });
    }

    // Main Content Handler
    if (mainContent) {
        mainContent.addEventListener('click', handleMainContentClick);
        mainContent.addEventListener('keyup', handleMainContentKeyup);
        mainContent.addEventListener('change', (e) => {
            if (e.target.classList.contains('hpp-input')) updateHPP();
        });
    }

    loadDashboard();
}


// ==========================================================
// --- 5. UTILS & HELPERS (Format & Parsing) ---
// ==========================================================

// Helper Render Input Ukuran
function renderUkuranInputs() {
    const render = (title, items) => `
        <div style="margin:15px 0 5px 0; font-weight:bold; color:#303F9F; border-bottom:1px solid #ddd;">${title}</div>
        <div class="form-ukuran-list">${items.map(i => `<div class="form-group-inline"><label>${i.label}</label><input type="text" inputmode="decimal" id="uk_${i.id}" placeholder="cm"></div>`).join('')}</div>
    `;
    return render('Dress', groupDress) + render('Celana', groupCelana) + render('Accessories', groupAcc);
}

// Parse Koma jadi Titik
function parseInput(val) {
    if(!val) return 0;
    // Hapus titik ribuan jika ada, ganti koma jadi titik desimal
    return parseFloat(val.toString().replace(',', '.')) || 0;
}

function formatRupiah(n) { return new Intl.NumberFormat('id-ID',{style:'currency',currency:'IDR',minimumFractionDigits:0}).format(n); }
function formatTanggal(t) { if(!t) return '-'; return new Date(t.toDate()).toLocaleDateString('id-ID'); }

function setActiveNav(l) {
    document.querySelectorAll('.sidebar-nav .nav-link').forEach(i=>i.classList.remove('active'));
    if(l) l.classList.add('active');
}

function updateHPP() {
    let tot = 0;
    document.querySelectorAll('#table-hpp tbody tr').forEach(r => {
        const h = parseInput(r.querySelector('.hpp-harga').value);
        const c = parseInput(r.querySelector('.hpp-consumption').value);
        const x = h * c;
        r.querySelector('.readonly-cell').textContent = formatRupiah(x);
        tot += x;
    });
    document.getElementById('hpp_total_keseluruhan').textContent = formatRupiah(tot);
}

function filterTabel(id, i, cols) {
    const t = document.getElementById(i).value.toLowerCase();
    document.getElementById(id).querySelectorAll('tr').forEach(r => {
        let f = false;
        cols.forEach(c => { if(r.cells[c].innerText.toLowerCase().includes(t)) f = true; });
        r.style.display = f ? '' : 'none';
    });
}


// ==========================================================
// --- 6. INPUT FORMS ---
// ==========================================================

function loadInputPesanan(data = null) {
    if (!navInputPesanan) return; setActiveNav(navInputPesanan);
    const isEdit = data !== null;
    mainContent.innerHTML = `
        <h1><i class="fas ${isEdit?'fa-edit':'fa-plus-circle'}"></i> ${isEdit?'Edit':'Input'} Pesanan</h1>
        <form class="form-container" id="form-pesanan-baru">
            <div class="form-section"><h3>1. Data Pelanggan</h3><div class="form-group"><label>Nama Pelanggan</label><input type="text" id="pesanan-nama" required></div><div class="form-group"><label>HP</label><input type="tel" id="pesanan-hp" required></div><div class="form-group"><label>Alamat</label><textarea id="pesanan-alamat"></textarea></div></div>
            <div class="form-section"><h3>2. Detail</h3><div class="form-group"><label>Desain</label><input type="text" id="pesanan-desain" required></div><div class="grid-2"><div class="form-group"><label>Harga (Rp)</label><input type="number" id="pesanan-harga" required></div><div class="form-group"><label>DP (Rp)</label><input type="number" id="pesanan-dp"></div></div><div class="form-group"><label>Catatan</label><textarea id="pesanan-catatan"></textarea></div></div>
            <div class="form-section"><h3>3. Ukuran (cm)</h3>${renderUkuranInputs()}</div>
            <button type="submit" class="btn-primary">${isEdit?'Update':'Simpan'}</button>
        </form>`;
    
    if (isEdit && data) {
        document.getElementById('pesanan-nama').value = data.pelanggan.nama;
        document.getElementById('pesanan-hp').value = data.pelanggan.noHp;
        document.getElementById('pesanan-alamat').value = data.pelanggan.alamat;
        document.getElementById('pesanan-desain').value = data.detail.jenisDesain;
        document.getElementById('pesanan-harga').value = data.detail.harga;
        document.getElementById('pesanan-dp').value = data.detail.dp || '';
        document.getElementById('pesanan-catatan').value = data.detail.catatan;
        [...groupDress, ...groupCelana, ...groupAcc].forEach(i => {
            const el = document.getElementById(`uk_${i.id}`);
            if(el && data.ukuran[i.id]) el.value = data.ukuran[i.id];
        });
    }
    document.getElementById('form-pesanan-baru').addEventListener('submit', handlePesananSubmit);
}

function loadInputStok(data = null) {
    if (navStokBarang) setActiveNav(navStokBarang);
    const isEdit = data !== null;
    mainContent.innerHTML = `
        <h1><i class="fas ${isEdit?'fa-edit':'fa-plus-circle'}"></i> ${isEdit?'Edit':'Input'} Stok</h1>
        <form class="form-container" id="form-stok-baru">
            <div class="form-section"><h3>1. Detail</h3><div class="form-group"><label>Nama</label><input type="text" id="stok-nama" required></div><div class="form-group"><label>Jenis</label><input type="text" id="stok-jenis" required></div></div>
            <div class="form-section"><h3>2. Ukuran</h3>${renderUkuranInputs()}</div>
            <div class="form-section"><h3>3. HPP Calculator</h3><div class="hpp-table-container"><table class="hpp-table" id="table-hpp"><thead><tr><th>Item</th><th>Ukuran</th><th>Supplier</th><th>Harga</th><th>Sat</th><th>Cons</th><th>Total</th></tr></thead><tbody>${['kain_batik','kain_kombinasi1','kain_kombinasi2','trikot','kain_keras','benang','resleting','kancing','aksesoris','bordir','ongkos_jahit','label_merk','label_size','hangtag','plastik_klip','paper_bag','lain'].map(id=>`<tr><th>${id.replace(/_/g,' ')}</th><td><input class="hpp-input" id="hpp_${id}_ukuran"></td><td><input class="hpp-input" id="hpp_${id}_supplier"></td><td><input type="text" inputmode="decimal" class="hpp-input hpp-harga" id="hpp_${id}_harga"></td><td><input class="hpp-input" id="hpp_${id}_satuan"></td><td><input type="text" inputmode="decimal" class="hpp-input hpp-consumption" id="hpp_${id}_consumption"></td><td class="readonly-cell">Rp 0</td></tr>`).join('')}</tbody></table></div><div class="hpp-total-container"><h3>TOTAL HPP</h3><span id="hpp_total_keseluruhan">Rp 0</span></div></div>
            <div class="form-section"><h3>4. Jual</h3><div class="form-group"><label>Harga Jual</label><input type="number" id="stok-harga-jual" required></div></div>
            <button type="submit" class="btn-primary">${isEdit?'Update':'Simpan'}</button>
        </form>`;
    
    if (isEdit && data) {
        document.getElementById('stok-nama').value = data.detailStok.namaDesain;
        document.getElementById('stok-jenis').value = data.detailStok.jenisDesain;
        document.getElementById('stok-harga-jual').value = data.detailStok.hargaJual;
        [...groupDress, ...groupCelana, ...groupAcc].forEach(i => {
            const el = document.getElementById(`uk_${i.id}`);
            if(el && data.ukuran[i.id]) el.value = data.ukuran[i.id];
        });
        for (const [key, value] of Object.entries(data.hpp)) { const el = document.getElementById(key); if(el) el.value = value; }
        updateHPP();
    }
    document.getElementById('form-stok-baru').addEventListener('submit', handleStokSubmit);
    document.getElementById('table-hpp').addEventListener('keyup', updateHPP);
}


// ==========================================================
// --- 7. HANDLERS (LOGIC UTAMA) ---
// ==========================================================

async function handlePesananSubmit(e) {
    e.preventDefault(); 
    const form = e.target;
    const btn = form.querySelector('button[type="submit"]');
    if(btn){ btn.disabled = true; btn.innerHTML = 'Saving...'; }

    try {
        const p = { nama: document.getElementById('pesanan-nama').value, noHp: document.getElementById('pesanan-hp').value, alamat: document.getElementById('pesanan-alamat').value };
        const d = { jenisDesain: document.getElementById('pesanan-desain').value, harga: Number(document.getElementById('pesanan-harga').value)||0, dp: Number(document.getElementById('pesanan-dp').value)||0, catatan: document.getElementById('pesanan-catatan').value };
        
        // Ambil Ukuran (Sebagai String agar koma aman)
        const u = {}; 
        [...groupDress, ...groupCelana, ...groupAcc].forEach(i => {
            const el = document.getElementById(`uk_${i.id}`);
            if(el) u[i.id] = el.value; 
        });

        if (currentEditOrderId) {
            const old = await db.collection('pesanan').doc(currentEditOrderId).get();
            await db.collection('pesanan').doc(currentEditOrderId).update({ pelanggan: p, detail: d, ukuran: u, status: old.data().status, createdAt: old.data().createdAt });
            alert("Updated!");
        } else {
            await db.collection('pesanan').add({ pelanggan: p, detail: d, ukuran: u, status: 'Pending', createdAt: firebase.firestore.FieldValue.serverTimestamp() });
            alert("Saved!");
        }
        loadPesananAktif();
    } catch (err) { console.error(err); alert("Gagal: " + err.message); if(btn) btn.disabled=false; } 
}

async function handleStokSubmit(e) {
    e.preventDefault(); 
    const form = e.target;
    const btn = form.querySelector('button[type="submit"]');
    if(btn){ btn.disabled = true; btn.innerHTML = 'Saving...'; }

    try {
        const ds = { namaDesain: document.getElementById('stok-nama').value, jenisDesain: document.getElementById('stok-jenis').value, hargaJual: Number(document.getElementById('stok-harga-jual').value) };
        
        const u = {}; 
        [...groupDress, ...groupCelana, ...groupAcc].forEach(i => {
            const el = document.getElementById(`uk_${i.id}`);
            if(el) u[i.id] = el.value;
        });

        const h = { totalHPP: Number(document.getElementById('hpp_total_keseluruhan').textContent.replace(/[^0-9]/g, '')) };
        document.querySelectorAll('#table-hpp .hpp-input').forEach(i => h[i.id] = i.value);

        const data = { detailStok: ds, ukuran: u, hpp: h, status: 'Ready', createdAt: firebase.firestore.FieldValue.serverTimestamp() };

        if (currentEditStockId) {
            const old = await db.collection('stok').doc(currentEditStockId).get();
            data.status = old.data().status || 'Ready'; data.createdAt = old.data().createdAt;
            await db.collection('stok').doc(currentEditStockId).update(data);
            alert("Updated!");
        } else {
            await db.collection('stok').add(data);
            alert("Saved!");
        }
        loadStokBarang();
    } catch (err) { console.error(err); alert("Error: " + err.message); if(btn) btn.disabled=false; }
}

async function handleJualSubmit(e) {
    e.preventDefault();
    const btn = document.getElementById('btn-proses-jual'); btn.disabled = true;
    const docId = document.getElementById('jual-stok-id').value;
    const pembeli = { nama: document.getElementById('jual-nama-pembeli').value, hp: document.getElementById('jual-hp-pembeli').value, alamat: document.getElementById('jual-alamat-pembeli').value };
    const transaksi = { hargaAkhir: Number(document.getElementById('jual-harga-akhir').value), uangMuka: Number(document.getElementById('jual-uang-muka').value), tglJual: firebase.firestore.FieldValue.serverTimestamp() };

    try {
        await db.collection('stok').doc(docId).update({ status: 'Terjual', pembeli: pembeli, transaksi: transaksi });
        jualModal.style.display = 'none';
        const doc = await db.collection('stok').doc(docId).get();
        printNotaStok(doc.data(), pembeli, transaksi);
        if(document.querySelector('h1').textContent.includes('Stok')) loadStokBarang(); else loadRiwayatPenjualan();
        alert("Berhasil!");
    } catch(err) { alert("Gagal: " + err.message); } finally { btn.disabled = false; btn.innerHTML = 'Proses Jual & Cetak'; }
}

function handleMainContentClick(e) {
    const btn = e.target.closest('button.btn-aksi');
    if (!btn) {
        if (e.target.id === 'btn-tambah-stok-baru') { currentEditStockId = null; loadInputStok(); }
        return;
    }
    const id = btn.dataset.id;
    const type = btn.dataset.type;
    if (type === 'stok') {
        if (btn.classList.contains('btn-aksi-jual')) openJualModal(id);
        else if (btn.classList.contains('btn-aksi-edit')) loadStokUntukEdit(id);
        else if (btn.classList.contains('btn-aksi-delete')) hapusStok(id);
        else if (btn.classList.contains('btn-aksi-view')) openStokDetailModal(id);
    } else {
        if (btn.classList.contains('btn-aksi-view')) openPesananDetailModal(id);
        else if (btn.classList.contains('btn-aksi-edit')) loadPesananUntukEdit(id);
        else if (btn.classList.contains('btn-aksi-complete')) tandaiPesananSelesai(id);
        else if (btn.classList.contains('btn-aksi-delete')) hapusPesanan(id);
    }
}

function handleMainContentKeyup(e) {
    if (e.target.id === 'search-pesanan-aktif') filterTabel('tabel-pesanan-aktif-body', 'search-pesanan-aktif', [1, 2]);
    else if (e.target.id === 'search-riwayat') filterTabel('tabel-riwayat-body', 'search-riwayat', [1, 2]);
    else if (e.target.id === 'search-stok') filterTabel('tabel-stok-body', 'search-stok', [0, 1]);
    else if (e.target.id === 'search-riwayat-jual') filterTabel('tabel-riwayat-jual-body', 'search-riwayat-jual', [1]);
    else if (e.target.classList.contains('hpp-input')) updateHPP();
}


// ==========================================================
// --- 8. CETAK NOTA ---
// ==========================================================

function printNotaCustom(data) {
    const win = window.open('', '', 'height=800,width=1000');
    const tgl = data.createdAt ? new Date(data.createdAt.toDate()).toLocaleDateString('id-ID') : '-';
    const uk = (k) => data.ukuran[k] || '-';
    const tot = data.detail.harga||0; const dp=data.detail.dp||0; const sisa=tot-dp;
    
    // Render semua ukuran rapi
    const renderG = (items) => items.map(i => `<tr><td>${i.label}</td><td style="text-align:center;border:1px solid #000;">${uk(i.id)}</td></tr>`).join('');
    
    const html = `
    <html><head><style>body{font-family:sans-serif;padding:20px} .container{border:1px solid #000;padding:10px} .header{border-bottom:2px solid #000;margin-bottom:10px;display:flex;justify-content:space-between} table{width:100%;border-collapse:collapse;font-size:12px} th{background:#d81b60;color:#fff;border:1px solid #000} td{padding:2px} .footer{margin-top:20px;display:flex;justify-content:space-between} @media print{body{-webkit-print-color-adjust:exact}}</style></head>
    <body><div class="container">
        <div class="header"><div><b>Nama:</b> ${data.pelanggan.nama}<br><b>HP:</b> ${data.pelanggan.noHp}<br><b>Tgl:</b> ${tgl}</div><div style="text-align:right"><h1>Griya Abbiyu</h1></div></div>
        <div style="display:flex;gap:10px">
            <div style="width:60%">
                <table><thead><tr><th colspan="2">Dress</th></tr></thead><tbody>${renderG(groupDress)}</tbody></table>
                <table style="margin-top:5px"><thead><tr><th colspan="2">Celana</th></tr></thead><tbody>${renderG(groupCelana)}</tbody></table>
                <table style="margin-top:5px"><thead><tr><th colspan="2">Acc</th></tr></thead><tbody>${renderG(groupAcc)}</tbody></table>
            </div>
            <div style="width:40%;border:1px solid #000;padding:5px"><b>Desain:</b> ${data.detail.jenisDesain}<br><b>Catatan:</b><br>${data.detail.catatan}</div>
        </div>
        <div class="footer"><div style="border:1px solid #000;padding:5px;width:50%;font-size:10px"><b>Perhatian!</b><br>Barang > 6 bulan hangus.</div>
        <div style="text-align:right"><b>Total:</b> ${formatRupiah(tot)}<br><b>DP:</b> ${formatRupiah(dp)}<br><b>Sisa:</b> ${formatRupiah(sisa)}</div></div>
    </div><script>window.print()</script></body></html>`;
    win.document.write(html); win.document.close();
}

function printNotaStok(data, pembeli, transaksi) {
    const win = window.open('', '', 'height=600,width=500');
    const tgl = new Date().toLocaleDateString('id-ID');
    const tot = transaksi.hargaAkhir; const dp = transaksi.uangMuka||0; const sisa = tot-dp;
    
    const html = `<html><head><style>body{font-family:sans-serif;padding:10px} .container{border:1px solid #ccc;padding:10px;max-width:400px;margin:0 auto;background:#fff0f5} table{width:100%;border-collapse:collapse;font-size:12px} th{background:#ad1457;color:#fff} td{border:1px solid #ad1457;padding:4px} @media print{body{-webkit-print-color-adjust:exact}}</style></head><body><div class="container"><h2 style="text-align:right;color:#ad1457;margin:0">Reny Andry</h2><small>Tgl: ${tgl} | Kpd: ${pembeli.nama}</small><hr><table><thead><tr><th>Barang</th><th>Harga</th></tr></thead><tbody><tr><td>${data.detailStok.namaDesain}</td><td style="text-align:right">${formatRupiah(tot)}</td></tr></tbody></table><br><div style="text-align:right;font-weight:bold">DP: ${formatRupiah(dp)}<br>Sisa: ${formatRupiah(sisa)}</div><center style="margin-top:10px;font-size:10px">Thank You!</center></div><script>window.print()</script></body></html>`;
    win.document.write(html); win.document.close();
}


// ==========================================================
// --- 9. LIST LOADERS ---
// ==========================================================

function loadDashboard() { if(!navDashboard)return; setActiveNav(navDashboard); currentEditOrderId=null; mainContent.innerHTML=`<h1>Dashboard</h1><div class="dashboard-cards"><div class="card"><i class="fas fa-hourglass-half"></i><div><p>Pending</p><h3 id="pesanan-pending">0</h3></div></div><div class="card"><i class="fas fa-check-circle"></i><div><p>Selesai</p><h3 id="pesanan-selesai">0</h3></div></div><div class="card"><i class="fas fa-boxes"></i><div><p>Stok Ready</p><h3 id="total-stok">0</h3></div></div></div>`; getDashboardStats(); }
function loadPesananAktif() { if(!navPesananAktif)return; setActiveNav(navPesananAktif); currentEditOrderId=null; mainContent.innerHTML=`<div class="content-header"><h1>Pesanan Aktif</h1></div><div class="search-bar-container"><input type="text" id="search-pesanan-aktif" placeholder="Cari..."></div><div class="table-container"><table><thead><tr><th>Tanggal</th><th>Pelanggan</th><th>Desain</th><th>Harga</th><th>Status</th><th>Aksi</th></tr></thead><tbody id="tabel-pesanan-aktif-body"></tbody></table></div>`; renderPesananTabel('tabel-pesanan-aktif-body', db.collection('pesanan').where('status','==','Pending').orderBy('createdAt','desc')); }
function loadRiwayatPesanan() { if(!navRiwayatPesanan)return; setActiveNav(navRiwayatPesanan); currentEditOrderId=null; mainContent.innerHTML=`<div class="content-header"><h1>Riwayat Custom</h1></div><div class="search-bar-container"><input type="text" id="search-riwayat" placeholder="Cari..."></div><div class="table-container"><table><thead><tr><th>Tanggal</th><th>Pelanggan</th><th>Desain</th><th>Harga</th><th>Status</th><th>Aksi</th></tr></thead><tbody id="tabel-riwayat-body"></tbody></table></div>`; renderPesananTabel('tabel-riwayat-body', db.collection('pesanan').where('status','==','Selesai').orderBy('createdAt','desc')); }
function loadStokBarang() { if(!navStokBarang)return; setActiveNav(navStokBarang); currentEditStockId=null; mainContent.innerHTML=`<div class="content-header"><h1>Stok Barang</h1><button id="btn-tambah-stok-baru" class="btn-primary">Tambah</button></div><div class="search-bar-container"><input type="text" id="search-stok" placeholder="Cari..."></div><div class="table-container"><table><thead><tr><th>Nama</th><th>Jenis</th><th>HPP</th><th>Jual</th><th>Status</th><th>Aksi</th></tr></thead><tbody id="tabel-stok-body"></tbody></table></div>`; renderStokList(); }
function loadRiwayatPenjualan() { if(!navRiwayatPenjualan)return; setActiveNav(navRiwayatPenjualan); mainContent.innerHTML=`<div class="content-header"><h1>Riwayat Penjualan</h1></div><div class="search-bar-container"><input type="text" id="search-riwayat-jual" placeholder="Cari..."></div><div class="table-container"><table><thead><tr><th>Tanggal</th><th>Pembeli</th><th>Barang</th><th>Total</th><th>DP</th><th>Aksi</th></tr></thead><tbody id="tabel-riwayat-jual-body"></tbody></table></div>`; renderRiwayatPenjualan(); }

async function renderPesananTabel(id, q) { const b=document.getElementById(id); b.innerHTML='<tr><td colspan="6">Loading...</td></tr>'; try{const s=await q.get(); if(s.empty){b.innerHTML='<tr><td colspan="6">Kosong.</td></tr>';return;} let h=''; s.forEach(doc=>{const d=doc.data(); const btn=d.status==='Pending'?`<button class="btn-aksi btn-aksi-view" data-id="${doc.id}"><i class="fas fa-eye"></i></button><button class="btn-aksi btn-aksi-edit" data-id="${doc.id}"><i class="fas fa-edit"></i></button><button class="btn-aksi btn-aksi-complete" data-id="${doc.id}"><i class="fas fa-check"></i></button>`:`<button class="btn-aksi btn-aksi-view" data-id="${doc.id}"><i class="fas fa-eye"></i></button><button class="btn-aksi btn-aksi-delete" data-id="${doc.id}"><i class="fas fa-trash"></i></button>`; h+=`<tr><td>${formatTanggal(d.createdAt)}</td><td>${d.pelanggan.nama}</td><td>${d.detail.jenisDesain}</td><td>${formatRupiah(d.detail.harga)}</td><td><span class="status ${d.status.toLowerCase()}">${d.status}</span></td><td>${btn}</td></tr>`;}); b.innerHTML=h;}catch(e){console.error(e);b.innerHTML='<tr><td colspan="6">Error.</td></tr>';} }
async function renderStokList() { const b=document.getElementById('tabel-stok-body'); b.innerHTML='<tr><td colspan="6">Loading...</td></tr>'; try{const s=await db.collection('stok').orderBy('createdAt','desc').get(); if(s.empty){b.innerHTML='<tr><td colspan="6">Kosong.</td></tr>';return;} let h=''; s.forEach(doc=>{const d=doc.data(); const sold=d.status==='Terjual'; const bg=sold?'<span class="status selesai">Terjual</span>':'<span class="status pending">Ready</span>'; const btn=sold?'':`<button class="btn-aksi btn-aksi-jual" data-id="${doc.id}" data-type="stok" style="background:#E91E63"><i class="fas fa-shopping-cart"></i></button>`; h+=`<tr><td>${d.detailStok.namaDesain}</td><td>${d.detailStok.jenisDesain}</td><td>${formatRupiah(d.hpp.totalHPP)}</td><td>${formatRupiah(d.detailStok.hargaJual)}</td><td>${bg}</td><td>${btn}<button class="btn-aksi btn-aksi-edit" data-id="${doc.id}" data-type="stok"><i class="fas fa-edit"></i></button><button class="btn-aksi btn-aksi-delete" data-id="${doc.id}" data-type="stok"><i class="fas fa-trash"></i></button></td></tr>`;}); b.innerHTML=h;}catch(e){console.error(e);b.innerHTML='<tr><td colspan="6">Error.</td></tr>';} }
async function renderRiwayatPenjualan() { const b=document.getElementById('tabel-riwayat-jual-body'); b.innerHTML='<tr><td colspan="6">Loading...</td></tr>'; try{const s=await db.collection('stok').where('status','==','Terjual').orderBy('transaksi.tglJual','desc').get(); if(s.empty){b.innerHTML='<tr><td colspan="6">Kosong.</td></tr>';return;} let h=''; s.forEach(doc=>{const d=doc.data(); const tgl=d.transaksi.tglJual?new Date(d.transaksi.tglJual.toDate()).toLocaleDateString('id-ID'):'-'; h+=`<tr><td>${tgl}</td><td>${d.pembeli.nama}<br><small>${d.pembeli.hp}</small></td><td>${d.detailStok.namaDesain}</td><td>${formatRupiah(d.transaksi.hargaAkhir)}</td><td>${formatRupiah(d.transaksi.uangMuka)}</td><td><button class="btn-aksi btn-aksi-view" onclick='printNotaStok(${JSON.stringify(d)},${JSON.stringify(d.pembeli)},${JSON.stringify(d.transaksi)})'><i class="fas fa-print"></i></button><button class="btn-aksi btn-aksi-delete" data-id="${doc.id}" data-type="stok"><i class="fas fa-trash"></i></button></td></tr>`;}); b.innerHTML=h;}catch(e){console.error(e);b.innerHTML='<tr><td colspan="6">Error.</td></tr>';} }

async function getDashboardStats(){try{const p=await db.collection('pesanan').where('status','==','Pending').get(),s=await db.collection('pesanan').where('status','==','Selesai').get(),st=await db.collection('stok').where('status','==','Ready').get();document.getElementById('pesanan-pending').textContent=p.size;document.getElementById('pesanan-selesai').textContent=s.size;document.getElementById('total-stok').textContent=st.size;}catch(e){console.error(e);}}
async function loadPesananUntukEdit(id){const d=await db.collection('pesanan').doc(id).get();if(d.exists){currentEditOrderId=id;loadInputPesanan(d.data());}}
async function loadStokUntukEdit(id){const d=await db.collection('stok').doc(id).get();if(d.exists){currentEditStockId=id;loadInputStok(d.data());setTimeout(updateHPP,100);}}
async function tandaiPesananSelesai(id){if(confirm("Selesai?")){await db.collection('pesanan').doc(id).update({status:'Selesai'});loadPesananAktif();getDashboardStats();}}
async function hapusPesanan(id){if(confirm("Hapus?")){await db.collection('pesanan').doc(id).delete();loadRiwayatPesanan();}}
async function hapusStok(id){if(confirm("Hapus Stok?")){await db.collection('stok').doc(id).delete();loadStokBarang();loadRiwayatPenjualan();}}
async function openPesananDetailModal(id){const d=await db.collection('pesanan').doc(id).get();if(!d.exists)return;const v=d.data();currentDetailData=v;document.getElementById('detail-nama').textContent=v.pelanggan.nama;document.getElementById('detail-hp').textContent=v.pelanggan.noHp;document.getElementById('detail-alamat').textContent=v.pelanggan.alamat;document.getElementById('detail-desain').textContent=v.detail.jenisDesain;document.getElementById('detail-harga').textContent=formatRupiah(v.detail.harga);document.getElementById('detail-status').textContent=v.status;document.getElementById('detail-catatan').textContent=v.detail.catatan;
    const render=(items)=>items.map(i=>`<div class="detail-group"><label>${i.label}:</label><span>${v.ukuran[i.id]||'-'}</span></div>`).join('');
    document.querySelector('.detail-grid').innerHTML = `<div style="color:#303F9F;font-weight:bold;margin:5px 0">Dress</div>${render(groupDress)}<div style="color:#303F9F;font-weight:bold;margin:5px 0">Celana</div>${render(groupCelana)}<div style="color:#303F9F;font-weight:bold;margin:5px 0">Acc</div>${render(groupAcc)}`;
    pesananDetailModal.style.display='flex';
}
async function openStokDetailModal(id){const d=await db.collection('stok').doc(id).get();if(!d.exists)return;const v=d.data();document.getElementById('stok-detail-nama').textContent=v.detailStok.namaDesain;document.getElementById('stok-detail-jenis').textContent=v.detailStok.jenisDesain;document.getElementById('stok-detail-harga-jual').textContent=formatRupiah(v.detailStok.hargaJual);
    const render=(items)=>items.map(i=>`<div class="detail-group"><label>${i.label}:</label><span>${v.ukuran[i.id]||'-'}</span></div>`).join('');
    document.querySelector('#stok-detail-modal .detail-grid').innerHTML = `<div style="color:#303F9F;font-weight:bold;margin:5px 0">Dress</div>${render(groupDress)}<div style="color:#303F9F;font-weight:bold;margin:5px 0">Celana</div>${render(groupCelana)}<div style="color:#303F9F;font-weight:bold;margin:5px 0">Acc</div>${render(groupAcc)}`;
    let h='';document.querySelectorAll('#table-hpp tbody tr').forEach(r=>{const n=r.querySelector('th').textContent;const b=r.querySelector('input').id.replace('_ukuran','');const p=parseInput(v.hpp[`${b}_harga`]);const c=parseInput(v.hpp[`${b}_consumption`]);if(p*c>0)h+=`<tr><th>${n}</th><td>${formatRupiah(p)}</td><td>${c}</td><td class="readonly-cell">${formatRupiah(p*c)}</td></tr>`;});document.getElementById('stok-detail-hpp-body').innerHTML=h||'<tr><td colspan="4">Kosong</td></tr>';document.getElementById('stok-detail-hpp-total').textContent=formatRupiah(v.hpp.totalHPP);stokDetailModal.style.display='flex';
}
function openJualModal(id) { document.getElementById('jual-stok-id').value=id; jualModal.style.display='flex'; }
function closePesananDetailModal(){pesananDetailModal.style.display='none';}
function closeStokDetailModal(){stokDetailModal.style.display='none';}