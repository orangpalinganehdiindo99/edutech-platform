let ctx = { subjects: [], sessions: [] };
const $ = (id) => document.getElementById(id);

export function setContext(subjects, sessions) {
  ctx = { subjects, sessions };
}

function stats() {
  return ctx.subjects.map((s) => {
    const mine = ctx.sessions.filter((x) => x.subjectId === s.id);
    const hours = mine.reduce((a, x) => a + x.minutes, 0) / 60;
    const scores = mine.filter((x) => x.score !== null && x.score !== undefined).map((x) => x.score);
    const avg = scores.length ? scores.reduce((a, b) => a + b, 0) / scores.length : null;
    return { name: s.name, target: s.targetHours, hours, avg, count: mine.length };
  });
}

// NANTI: ganti isi fungsi ini dengan panggilan ke Cloud Functions (AI beneran).
async function getReply(q) {
  const text = q.toLowerCase();
  const st = stats();
  if (!st.length) return "Kamu belum punya mapel. Tambah dulu di bagian Mata Pelajaran, nanti aku bantu analisis.";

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
    if (weak) msg += ` Skor terendahmu di ${weak.name} (${weak.avg.toFixed(1)}), coba review materi dasarnya.`;
    return msg + " Tips: belajar 25 menit, istirahat 5 menit.";
  }
  return "Coba tanya: \"gimana progres aku?\", \"berapa rata-rata skorku?\", atau \"kasih saran belajar\".";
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
  addMsg("Hai! Tanya soal progres, skor, atau minta saran belajar.", "bot");
}