import { auth } from "./firebase.js";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js";

const $ = (id) => document.getElementById(id);

function showMsg(text) { $("msg").textContent = text; }

$("btn-register").onclick = async () => {
  try {
    await createUserWithEmailAndPassword(auth, $("email").value, $("password").value);
  } catch (e) { showMsg(e.message); }
};

$("btn-login").onclick = async () => {
  try {
    await signInWithEmailAndPassword(auth, $("email").value, $("password").value);
  } catch (e) { showMsg(e.message); }
};

$("btn-logout").onclick = () => signOut(auth);

onAuthStateChanged(auth, (user) => {
  $("auth-box").hidden = !!user;
  $("app-box").hidden = !user;
  if (user) $("user-email").textContent = user.email;
});