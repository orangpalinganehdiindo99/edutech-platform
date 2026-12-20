import { getLastWrong } from "./quiz.js";

let ctx = { subjects: [], sessions: [], topics: [], quizzes: [] };
const $ = (id) => document.getElementById(id);

export function setContext(subjects, sessions, topics = [], quizzes = []) {
  ctx = { subjects, sessions, topics, quizzes };
}

function stats() {
  return ctx.subjects.map((s) => {
    const mine = ctx.sessions.filter((x) => x.subjectId === s.id);
    const hours = mine.reduce((a, x) => a + x.minutes, 0) / 60;
    const scores = mine.filter((x) => x.score !== null && x.score !== undefined).map((x) => x.score);
    const avg = scores.length ? scores.reduce((a, b) => a + b, 0) / scores.length : null;
    const tps = ctx.topics.filter((t) => t.subjectId === s.id);
    return {
      name: s.name, target: s.targetHours, hours, avg, count: mine.length,
      topicsTotal: tps.length,
      topicsDone: tps.filter((t) => t.status === "selesai").length,
      topicsNow: tps.filter((t) => t.status === "sedang").map((t) => t.name),
      topicsTodo: tps.filter((t) => t.status === "belum").map((t) => t.name)
    };
  });
}

function quizByTopic() {
  const map = {};
  ctx.quizzes.forEach((z) => { (map[z.topicId] = map[z.topicId] || []).push(z.score); });
  return Object.entries(map).map(([id, arr]) => {
    const t = ctx.topics.find((x) => x.id === id);
    return {
      name: t ? t.name : "Topik dihapus",
      avg: arr.reduce((a, b) => a + b, 0) / arr.length,
      n: arr.length
    };
  });
}

// NANTI: ganti isi fungsi ini dengan panggilan ke Cloud Functions (AI beneran).
async function getReply(q) {
  const text = q.toLowerCase();

  if (/kenapa.*salah|salah|pembahasan|jelaskan|cara mengerjakan/.test(text)) {
    const w = getLastWrong();
    if (!w.length) return "Belum ada soal salah dari kuis terakhir. Kerjakan kuis dulu, nanti aku bahas yang salah.";
    return w.map((x, i) =>
      `${i + 1}. ${x.text}\n   Jawabanmu: ${x.yours}\n   Yang benar: ${x.right}` +
      (x.how ? `\n   Cara: ${x.how}` : "")
    ).join("\n\n");
  }

  const st = stats();
  if (!st.length) return "Kamu belum punya mapel. Tambah dulu di bagian Mata Pelajaran, nanti aku bantu analisis.";

  if (/kuis|quiz|soal/.test(text)) {
    const qt = quizByTopic();
    if (!qt.length) return "Belum ada kuis yang dikerjakan. Tambah soal di Bank Soal, lalu coba kuis.";
    return qt.map((t) =>
      `• ${t.name}: rata-rata ${t.avg.toFixed(0)} (${t.n}x kuis)${t.avg < 70 ? " ← perlu diulang" : ""}`
    ).join("\n");
  }
  if (/topik|materi|bab/.test(text)) {
    if (!st.some((s) => s.topicsTotal)) return "Belum ada topik. Tambah di bagian Topik per Mapel.";
    return st.filter((s) => s.topicsTotal).map((s) => {
      let line = `• ${s.name}: ${s.topicsDone}/${s.topicsTotal} selesai`;
      if (s.topicsNow.length) line += `\n   Sedang: ${s.topicsNow.join(", ")}`;
      if (s.topicsTodo.length) line += `\n   Belum: ${s.topicsTodo.join(", ")}`;
      return line;
    }).join("\n");
  }
  if (/progres|progress|target/.test(text)) {
    return st.map((s) => `• ${s.name}: ${s.hours.toFixed(1)} / ${s.target} jam (${Math.min(100, Math.round((s.hours / s.target) * 100))}%)`).join("\n");
  }
  if (/skor|nilai|rata/.test(text)) {
    const withAvg = st.filter((s) => s.avg !== null);
    if (!withAvg.length) return "Belum ada skor tercatat. Isi kolom skor saat mencatat sesi.";
    return withAvg.map((s) => `• ${s.name}: rata-rata ${s.avg.toFixed(1)}`).join("\n");
  }
  if (/saran|tips|fokus|prioritas|belajar apa/.test(text)) {
    const lagging = [...st].sort((a, b) => a.hours / a.target - b.hours / b.target)[0];
    let msg = `Prioritaskan ${lagging.name}, baru ${lagging.hours.toFixed(1)} dari ${lagging.target} jam.`;
    const weak = st.filter((s) => s.avg !== null).sort((a, b) => a.avg - b.avg)[0];
    if (weak && weak.avg < 70) msg += ` Skor terendahmu di ${weak.name} (${weak.avg.toFixed(1)}), coba review materi dasarnya.`;
    const weakQuiz = quizByTopic().filter((t) => t.avg < 70).sort((a, b) => a.avg - b.avg)[0];
    if (weakQuiz) msg += ` Hasil kuis ${weakQuiz.name} masih ${weakQuiz.avg.toFixed(0)}, ulangi topik ini.`;
    const next = st.find((s) => s.topicsNow.length || s.topicsTodo.length);
    if (next) msg += ` Topik berikutnya: ${(next.topicsNow[0] || next.topicsTodo[0])} (${next.name}).`;
    return msg + " Tips: belajar 25 menit, istirahat 5 menit.";
  }
  return "Coba tanya: \"gimana progres aku?\", \"berapa rata-rata skorku?\", \"topik apa yang belum selesai?\", \"hasil kuis aku?\", \"kenapa aku salah?\", atau \"kasih saran belajar\".";
}

function addMsg(text, who) {
  const div = document.createElement("div");
  div.className = "msg " + who;
  div.textContent = text;
  $("chat-log").appendChild(div);
  $("chat-log").scrollTop = $("chat-log").scrollHeight;
}

async function send() {
  const q = $("chat-input").value.trim();
  if (!q) return;
  $("chat-input").value = "";
  addMsg(q, "me");
  addMsg(await getReply(q), "bot");
}

export function initAssistant() {
  $("btn-chat").onclick = send;
  $("chat-input").onkeydown = (e) => { if (e.key === "Enter") send(); };
  addMsg("Hai! Tanya soal progres, skor, topik, kuis, atau minta bahas soal yang salah.", "bot");
}