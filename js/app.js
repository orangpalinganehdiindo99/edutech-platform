import { auth } from "./firebase.js";
import {
  createUserWithEmailAndPassword, signInWithEmailAndPassword,
  signOut, onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js";
import { addSubject, addSession, addTopic, setTopicStatus, loadAll } from "./tracker.js";
import { renderDashboard } from "./dashboard.js";
import { setContext, initAssistant } from "./assistant.js";
import { setQuizContext, initQuiz } from "./quiz.js";
import { seedStarter } from "./seed.js";

const $ = (id) => document.getElementById(id);
const showMsg = (t) => { $("msg").textContent = t; };
const esc = (s) => String(s).replace(/[&<>"']/g, (c) =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const STATUS = { belum: "Belum", sedang: "Sedang", selesai: "Selesai" };
let currentUid = null;
let cache = { subjects: [] };

initAssistant();
initQuiz(() => render());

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
  const level = $("subject-level").value;
  if (!name || !target) return alert("Isi nama mapel dan target jam.");
  await addSubject(currentUid, name, target, level);
  $("subject-name").value = ""; $("subject-target").value = "";
  render();
};

$("btn-seed").onclick = async () => {
  if (cache.subjects.some((s) => s.source === "bawaan")) {
    return alert("Paket soal bawaan sudah ditambahkan.");
  }
  $("btn-seed").disabled = true;
  $("btn-seed").textContent = "Menambahkan...";
  try { await seedStarter(currentUid); }
  catch (e) { alert("Gagal: " + e.message); }
  $("btn-seed").disabled = false;
  $("btn-seed").textContent = "Tambah Paket Soal Bawaan";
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

$("btn-add-topic").onclick = async () => {
  const subjectId = $("topic-subject").value;
  const name = $("topic-name").value.trim();
  if (!subjectId || !name) return alert("Pilih mapel dan isi nama topik.");
  await addTopic(currentUid, subjectId, name);
  $("topic-name").value = "";
  render();
};

$("progress-list").addEventListener("change", async (e) => {
  if (e.target.matches("select.topic-status")) {
    await setTopicStatus(currentUid, e.target.dataset.id, e.target.value);
    render();
  }
});

async function render() {
  const { subjects, sessions, topics, questions, quizzes } = await loadAll(currentUid);
  cache = { subjects };

  const opts = subjects.map(s =>
    `<option value="${s.id}">${esc(s.name)}${s.level ? " (" + esc(s.level) + ")" : ""}</option>`).join("");
  $("session-subject").innerHTML = opts;
  $("topic-subject").innerHTML = opts;

  $("progress-list").innerHTML = subjects.length ? subjects.map(s => {
    const mine = sessions.filter(x => x.subjectId === s.id);
    const hours = mine.reduce((a, x) => a + x.minutes, 0) / 60;
    const scores = mine.filter(x => x.score !== null).map(x => x.score);
    const avg = scores.length ? (scores.reduce((a, b) => a + b, 0) / scores.length).toFixed(1) : "-";
    const pct = Math.min(100, (hours / s.targetHours) * 100);

    const tps = topics.filter(t => t.subjectId === s.id);
    const done = tps.filter(t => t.status === "selesai").length;
    const topicHtml = tps.length
      ? `<div class="topics"><small>${done} dari ${tps.length} topik selesai</small>` +
        tps.map(t => `<div class="topic">
          <span>${esc(t.name)}</span>
          <select class="topic-status" data-id="${t.id}">
            ${Object.keys(STATUS).map(k =>
              `<option value="${k}" ${t.status === k ? "selected" : ""}>${STATUS[k]}</option>`).join("")}
          </select>
        </div>`).join("") + `</div>`
      : "";

    return `<div class="item">
      <b>${esc(s.name)}</b> ${s.level ? `<span class="badge">${esc(s.level)}</span>` : ""}
      <div class="bar"><div style="width:${pct}%"></div></div>
      <small>${hours.toFixed(1)} / ${s.targetHours} jam · ${mine.length} sesi · rata-rata skor: ${avg}</small>
      ${topicHtml}
    </div>`;
  }).join("") : "<small>Belum ada mapel.</small>";

  renderDashboard(subjects, sessions);
  setQuizContext(currentUid, subjects, topics, questions, quizzes);
  setContext(subjects, sessions, topics, quizzes);
}

onAuthStateChanged(auth, (user) => {
  currentUid = user ? user.uid : null;
  $("auth-box").hidden = !!user;
  $("app-box").hidden = !user;
  if (user) { $("user-email").textContent = user.email; render(); }
});