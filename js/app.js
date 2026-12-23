import { auth } from "./firebase.js";
import {
  createUserWithEmailAndPassword, signInWithEmailAndPassword,
  signOut, onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js";
import {
  addSubject, addSession, addTopic, setTopicStatus, loadAll,
  deleteSubject, deleteTopic, deleteSession, deleteQuestion
} from "./tracker.js";
import { renderDashboard } from "./dashboard.js";
import { setContext, initAssistant } from "./assistant.js";
import { setQuizContext, initQuiz } from "./quiz.js";
import { seedStarter } from "./seed.js";
import { renderRecommendations } from "./recommend.js";
import { renderGamify } from "./gamify.js";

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

// ---------- Hapus (satu handler untuk semua tombol) ----------
document.addEventListener("click", async (e) => {
  const btn = e.target.closest("button.del");
  if (!btn) return;
  const { type, id } = btn.dataset;
  const msg = {
    subject: "Hapus mapel ini beserta semua topik, soal, sesi, dan riwayat kuisnya?",
    topic: "Hapus topik ini beserta soal dan riwayat kuisnya?",
    session: "Hapus sesi belajar ini?",
    question: "Hapus soal ini?"
  }[type];
  if (!msg || !confirm(msg)) return;
  btn.disabled = true;
  try {
    if (type === "subject") await deleteSubject(currentUid, id);
    if (type === "topic") await deleteTopic(currentUid, id);
    if (type === "session") await deleteSession(currentUid, id);
    if (type === "question") await deleteQuestion(currentUid, id);
  } catch (err) { alert("Gagal menghapus: " + err.message); }
  render();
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
          <span class="row">
            <select class="topic-status" data-id="${t.id}">
              ${Object.keys(STATUS).map(k =>
                `<option value="${k}" ${t.status === k ? "selected" : ""}>${STATUS[k]}</option>`).join("")}
            </select>
            <button class="del" data-type="topic" data-id="${t.id}" title="Hapus topik">✕</button>
          </span>
        </div>`).join("") + `</div>`
      : "";

    return `<div class="item">
      <div class="row between">
        <span><b>${esc(s.name)}</b> ${s.level ? `<span class="badge">${esc(s.level)}</span>` : ""}</span>
        <button class="del" data-type="subject" data-id="${s.id}" title="Hapus mapel">Hapus</button>
      </div>
      <div class="bar"><div style="width:${pct}%"></div></div>
      <small>${hours.toFixed(1)} / ${s.targetHours} jam · ${mine.length} sesi · rata-rata skor: ${avg}</small>
      ${topicHtml}
    </div>`;
  }).join("") : "<small>Belum ada mapel.</small>";

  // Riwayat sesi
  const recent = [...sessions].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 10);
  $("session-list").innerHTML = recent.length ? recent.map(x => {
    const sub = subjects.find(s => s.id === x.subjectId);
    const d = new Date(x.date).toLocaleDateString("id-ID", { day: "numeric", month: "short" });
    return `<div class="topic">
      <span>${esc(sub ? sub.name : "?")} · ${x.minutes} mnt${x.score !== null && x.score !== undefined ? " · skor " + x.score : ""}<br><small>${d}</small></span>
      <button class="del" data-type="session" data-id="${x.id}" title="Hapus sesi">✕</button>
    </div>`;
  }).join("") : "<small>Belum ada sesi.</small>";

  // Daftar soal
  $("question-list").innerHTML = questions.length ? topics.map(t => {
    const qs = questions.filter(q => q.topicId === t.id);
    if (!qs.length) return "";
    const sub = subjects.find(s => s.id === t.subjectId);
    return `<div class="qgroup"><small><b>${esc(sub ? sub.name : "?")} › ${esc(t.name)}</b></small>` +
      qs.map(q => `<div class="topic">
        <span>${esc(q.text.length > 60 ? q.text.slice(0, 60) + "…" : q.text)}</span>
        <button class="del" data-type="question" data-id="${q.id}" title="Hapus soal">✕</button>
      </div>`).join("") + `</div>`;
  }).join("") : "<small>Belum ada soal.</small>";

  renderDashboard(subjects, sessions);
  setQuizContext(currentUid, subjects, topics, questions, quizzes);
  renderRecommendations(subjects, sessions, topics, questions, quizzes);
  renderGamify(sessions, topics, quizzes);
  setContext(subjects, sessions, topics, quizzes);
}

onAuthStateChanged(auth, (user) => {
  currentUid = user ? user.uid : null;
  $("auth-box").hidden = !!user;
  $("app-box").hidden = !user;
  if (user) { $("user-email").textContent = user.email; render(); }
});