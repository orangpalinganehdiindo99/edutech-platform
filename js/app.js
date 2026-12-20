import { auth } from "./firebase.js";
import {
  createUserWithEmailAndPassword, signInWithEmailAndPassword,
  signOut, onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js";
import { addSubject, addSession, loadAll } from "./tracker.js";
import { renderDashboard } from "./dashboard.js";
import { setContext, initAssistant } from "./assistant.js";

const $ = (id) => document.getElementById(id);
const showMsg = (t) => { $("msg").textContent = t; };
let currentUid = null;

initAssistant();

$("btn-register").onclick = async () => {
  try { await createUserWithEmailAndPassword(auth, $("email").value, $("password").value); }
  catch (e) { showMsg(e.message); }
};
$("btn-login").onclick = async () => {
  try { await signInWithEmailAndPassword(auth, $("email").value, $("password").value); }
  catch (e) { showMsg(e.message); }
};
$("btn-logout").onclick = () => signOut(auth);

$("btn-add-subject").onclick = async () => {
  const name = $("subject-name").value.trim();
  const target = Number($("subject-target").value);
  if (!name || !target) return alert("Isi nama mapel dan target jam.");
  await addSubject(currentUid, name, target);
  $("subject-name").value = ""; $("subject-target").value = "";
  render();
};

$("btn-add-session").onclick = async () => {
  const subjectId = $("session-subject").value;
  const minutes = Number($("session-minutes").value);
  const scoreRaw = $("session-score").value;
  if (!subjectId || !minutes) return alert("Pilih mapel dan isi durasi.");
  await addSession(currentUid, subjectId, minutes, scoreRaw === "" ? null : Number(scoreRaw));
  $("session-minutes").value = ""; $("session-score").value = "";
  render();
};

async function render() {
  const { subjects, sessions } = await loadAll(currentUid);

  $("session-subject").innerHTML = subjects
    .map(s => `<option value="${s.id}">${s.name}</option>`).join("");

  $("progress-list").innerHTML = subjects.length ? subjects.map(s => {
    const mine = sessions.filter(x => x.subjectId === s.id);
    const hours = mine.reduce((a, x) => a + x.minutes, 0) / 60;
    const scores = mine.filter(x => x.score !== null).map(x => x.score);
    const avg = scores.length ? (scores.reduce((a, b) => a + b, 0) / scores.length).toFixed(1) : "-";
    const pct = Math.min(100, (hours / s.targetHours) * 100);
    return `<div class="item">
      <b>${s.name}</b>
      <div class="bar"><div style="width:${pct}%"></div></div>
      <small>${hours.toFixed(1)} / ${s.targetHours} jam · ${mine.length} sesi · rata-rata skor: ${avg}</small>
    </div>`;
  }).join("") : "<small>Belum ada mapel.</small>";

  renderDashboard(subjects, sessions);
  setContext(subjects, sessions);
}

onAuthStateChanged(auth, (user) => {
  currentUid = user ? user.uid : null;
  $("auth-box").hidden = !!user;
  $("app-box").hidden = !user;
  if (user) { $("user-email").textContent = user.email; render(); }
});