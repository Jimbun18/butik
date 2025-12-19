// file: auth.js

// Ambil referensi ke elemen HTML
const authContainer = document.getElementById('auth-container');
const appContainer = document.getElementById('app-container');
const loginForm = document.getElementById('login-form');
const loginEmailInput = document.getElementById('login-email');
const loginPasswordInput = document.getElementById('login-password');
const loginError = document.getElementById('login-error');
const logoutButton = document.getElementById('logout-button');

// Variabel untuk memastikan inisialisasi hanya berjalan sekali
let appInitialized = false;

// 1. Logika Login
loginForm.addEventListener('submit', (e) => {
    e.preventDefault(); 
    const email = loginEmailInput.value;
    const password = loginPasswordInput.value;

    auth.signInWithEmailAndPassword(email, password)
        .then((userCredential) => {
            // Berhasil login, biarkan onAuthStateChanged menanganinya
        })
        .catch((error) => {
            loginError.textContent = "Email atau password salah.";
            console.error("Login Error:", error.message);
        });
});

// 2. Logika Logout
logoutButton.addEventListener('click', (e) => {
    e.preventDefault();
    auth.signOut().then(() => {
        // Saat logout, reset flag inisialisasi
        appInitialized = false;
        console.log("Berhasil logout.");
    });
});

// 3. Monitor Status Autentikasi
auth.onAuthStateChanged(user => {
    if (user) {
        // Pengguna sedang login
        authContainer.style.display = 'none'; 
        appContainer.style.display = 'flex';  
        
        // Jika aplikasi belum diinisialisasi, jalankan
        if (!appInitialized) {
            // Panggil fungsi global dari app.js
            initializeApp(); 
            appInitialized = true; // Tandai sudah diinisialisasi
        }

    } else {
        // Pengguna tidak login
        authContainer.style.display = 'flex';   
        appContainer.style.display = 'none';  
    }
});