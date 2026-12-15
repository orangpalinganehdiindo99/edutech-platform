import { initializeApp } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyCYtPvLBsE9ipy60I842O55bBAk3FXlPUY",
  authDomain: "edutech-platform-ecfd8.firebaseapp.com",
  projectId: "edutech-platform-ecfd8",
  storageBucket: "edutech-platform-ecfd8.firebasestorage.app",
  messagingSenderId: "368319789953",
  appId: "1:368319789953:web:dc71b9f91f34dd9bf60680"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
