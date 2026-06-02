// ============================================================
// FIREBASE KONFİQURASİYA
// ============================================================
// Firebase Console-dan öz konfiqurasiyanızı buraya yapışdırın:
// console.firebase.google.com → Layihəniz → Project settings → Your apps
// ============================================================

const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT.firebaseapp.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT.appspot.com",
  messagingSenderId: "YOUR_SENDER_ID",
  appId: "YOUR_APP_ID"
};

// Initialize Firebase
firebase.initializeApp(firebaseConfig);
const db = firebase.firestore();

// Filiallar — öz filiallarınızı yazın
const FILIALLAR = ["Filial 1", "Filial 2", "Filial 3"];
const HEKIM_FAIZI = 0.15; // 15%
