const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

function ensurePanel() {
  let list = $("reco-list");
  if (list) return list;
  const panel = document.createElement("div");
  panel.className = "panel";
  panel.innerHTML = '<h2>Rekomendasi untukmu</h2><div id="reco-list"></div>';
  const home = $("tab-home");
  const firstPanel = home.querySelector(".panel");
  home.insertBefore(panel, firstPanel);
  list = $("reco-list");
  list.addEventListener("click", (e) => {
    const card = e.target.closest(".reco");
    if (!card) return;
    const { tab, topic } = card.dataset;
    if (topic && $("quiz-topic")) $("quiz-topic").value = topic;
    const btn = document.querySelector(`.tabbar button[data-tab="${tab}"]`);
    if (btn) btn.click();
  });
  return list;
}

export function buildRecommendations(subjects, sessions, topics, questions, quizzes) {
  const recs = [];

  topics.forEach((t) => {
    const sub = subjects.find((s) => s.id === t.subjectId);
    if (!sub) return;
    const label = `${t.name} (${sub.name})`;
    const qn = questions.filter((q) => q.topicId === t.id).length;
    const zs = quizzes
      .filter((z) => z.topicId === t.id)
      .sort((a, b) => b.date.localeCompare(a.date));
    const last = zs[0];

    if (last && last.score < 70) {
      recs.push({
        p: 100 - last.score, kind: "warn", tab: "tab-quiz", topic: t.id,
        title: `Ulangi ${label}`,
        text: `Skor kuis terakhirmu ${last.score}. Baca pembahasannya lalu coba lagi.`
      });
    } else if (!last && qn > 0) {
      recs.push({
        p: t.status === "sedang" ? 60 : 50, kind: "info", tab: "tab-quiz", topic: t.id,
        title: `Coba kuis ${label}`,
        text: `Ada ${qn} soal menunggu. Belum pernah dikerjakan.`
      });
    } else if (last && last.score >= 85 && t.status !== "selesai") {
      recs.push({
        p: 30, kind: "good", tab: "tab-home",
        title: `Tandai selesai: ${label}`,
        text: `Skor kuismu ${last.score}. Ubah status topik jadi Selesai di kartu Progres.`
      });
    }

    if (qn === 0) {
      recs.push({
        p: 20, kind: "soft", tab: "tab-quiz",
        title: `Tambah soal untuk ${label}`,
        text: "Topik ini belum punya soal, jadi belum bisa dikuis."
      });
    }
  });

  subjects.forEach((s) => {
    const hours = sessions.filter((x) => x.subjectId === s.id)
      .reduce((a, x) => a + x.minutes, 0) / 60;
    if (s.targetHours > 0 && hours < s.targetHours * 0.5) {
      recs.push({
        p: 40, kind: "soft", tab: "tab-learn",
        title: `Tambah jam belajar ${s.name}`,
        text: `Baru ${hours.toFixed(1)} dari target ${s.targetHours} jam.`
      });
    }
  });

  return recs.sort((a, b) => b.p - a.p).slice(0, 4);
}

export function renderRecommendations(subjects, sessions, topics, questions, quizzes) {
  const list = ensurePanel();
  if (!subjects.length) {
    list.innerHTML = "<small>Tambah mapel atau paket soal bawaan dulu, nanti rekomendasi muncul di sini.</small>";
    return;
  }
  const recs = buildRecommendations(subjects, sessions, topics, questions, quizzes);
  list.innerHTML = recs.length
    ? recs.map((r) => `
      <div class="reco ${r.kind}" data-tab="${r.tab}" ${r.topic ? `data-topic="${r.topic}"` : ""}>
        <b>${esc(r.title)}</b>
        <small>${esc(r.text)}</small>
      </div>`).join("")
    : "<small>Semua on track. Pertahankan ritme belajarmu!</small>";
}