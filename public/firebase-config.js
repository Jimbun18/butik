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
firebase.initializeApp(firebaseConfig);

// Inisialisasi layanan yang akan kita gunakan
const auth = firebase.auth();
const db = firebase.firestore(); // Kita akan gunakan Firestore untuk database

const storage = firebase.storage();