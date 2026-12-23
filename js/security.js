import { auth } from "./firebase.js";
import { sendPasswordResetEmail } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js";

const $ = (id) => document.getElementById(id);

// ---------- Batas panjang input ----------
const LIMITS = {
  "subject-name": 60, "topic-name": 60, "q-text": 300,
  "q-opt0": 150, "q-opt1": 150, "q-opt2": 150, "q-opt3": 150,
  "q-explanation": 600, "q-solution": 600, "email": 120, "password": 128
};
Object.entries(LIMITS).forEach(([id, n]) => { const el = $(id); if (el) el.maxLength = n; });

const NUM = { "subject-target": [1, 168], "session-minutes": [1, 1440], "session-score": [0, 100] };
Object.entries(NUM).forEach(([id, [min, max]]) => {
  const el = $(id);
  if (el) { el.min = min; el.max = max; }
});

// ---------- Data ditolak server ----------
window.addEventListener("unhandledrejection", (e) => {
  const m = String((e.reason && e.reason.message) || "");
  if (m.includes("permission")) {
    e.preventDefault();
    alert("Data ditolak. Periksa isianmu: angka di luar batas atau teks terlalu panjang.");
  }
});

// ---------- Pesan error login yang ramah ----------
const ERR = {
  "auth/invalid-credential": "Email atau password salah.",
  "auth/wrong-password": "Email atau password salah.",
  "auth/user-not-found": "Email atau password salah.",
  "auth/email-already-in-use": "Email sudah terdaftar. Coba tekan Masuk.",
  "auth/weak-password": "Password minimal 6 karakter.",
  "auth/invalid-email": "Format email tidak valid.",
  "auth/missing-password": "Isi password dulu.",
  "auth/too-many-requests": "Terlalu banyak percobaan. Tunggu sebentar lalu coba lagi.",
  "auth/network-request-failed": "Koneksi bermasalah. Cek internet kamu."
};
const msg = $("msg");
if (msg) {
  new MutationObserver(() => {
    const m = msg.textContent.match(/auth\/[a-z-]+/);
    if (m && ERR[m[0]]) msg.textContent = ERR[m[0]];
  }).observe(msg, { childList: true, characterData: true, subtree: true });
}

// ---------- Lupa password ----------
const regBtn = $("btn-register");
if (regBtn) {
  const reset = document.createElement("button");
  reset.id = "btn-reset";
  reset.type = "button";
  reset.textContent = "Lupa password?";
  regBtn.after(reset);
  reset.onclick = async () => {
    const email = $("email").value.trim();
    if (!email) { msg.textContent = "Isi email dulu, lalu tekan Lupa password."; return; }
    try {
      await sendPasswordResetEmail(auth, email);
      msg.textContent = "Kalau email terdaftar, link reset sudah dikirim. Cek juga folder spam.";
    } catch (e) {
      msg.textContent = e.message;
    }
  };
}