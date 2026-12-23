const $ = (id) => document.getElementById(id);
const pad = (n) => String(n).padStart(2, "0");
const dayKey = (iso) => {
  const d = new Date(iso);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

function ensurePanel() {
  let box = $("game-box");
  if (box) return box;
  const panel = document.createElement("div");
  panel.className = "panel game";
  panel.innerHTML = '<div id="game-box"></div>';
  const home = $("tab-home");
  home.insertBefore(panel, home.firstChild);
  return $("game-box");
}

function streaks(keys) {
  const set = new Set(keys);
  const d = new Date();
  if (!set.has(dayKey(d))) d.setDate(d.getDate() - 1);
  let current = 0;
  while (set.has(dayKey(d))) { current++; d.setDate(d.getDate() - 1); }

  const sorted = [...set].sort();
  let best = 0, run = 0, prev = null;
  sorted.forEach((k) => {
    if (prev) {
      const p = new Date(prev + "T00:00:00");
      p.setDate(p.getDate() + 1);
      run = dayKey(p) === k ? run + 1 : 1;
    } else run = 1;
    best = Math.max(best, run);
    prev = k;
  });
  return { current, best };
}

export function computeGame(sessions, topics, quizzes) {
  let xp = 0;
  sessions.forEach((s) => { xp += 10 + Math.min(40, Math.floor((s.minutes || 0) / 5)); });
  quizzes.forEach((z) => {
    xp += 10 + (z.correct || 0) * 5 + (z.score === 100 ? 20 : 0);
  });

  const level = Math.floor(Math.sqrt(xp / 50)) + 1;
  const from = 50 * (level - 1) ** 2;
  const to = 50 * level ** 2;
  const pct = Math.round(((xp - from) / (to - from)) * 100);

  const keys = [...sessions.map((s) => dayKey(s.date)), ...quizzes.map((z) => dayKey(z.date))];
  const { current, best } = streaks(keys);

  const hours = sessions.reduce((a, s) => a + (s.minutes || 0), 0) / 60;
  const done = topics.filter((t) => t.status === "selesai").length;

  const badges = [
    { icon: "🌱", name: "Langkah Pertama", desc: "Catat sesi atau kerjakan kuis pertama", ok: sessions.length + quizzes.length > 0 },
    { icon: "🔥", name: "Streak 3 Hari", desc: "Belajar 3 hari berturut-turut", ok: best >= 3 },
    { icon: "⚡", name: "Streak 7 Hari", desc: "Belajar 7 hari berturut-turut", ok: best >= 7 },
    { icon: "🎯", name: "Skor Sempurna", desc: "Dapat skor 100 di kuis", ok: quizzes.some((z) => z.score === 100) },
    { icon: "📝", name: "Rajin Kuis", desc: "Kerjakan kuis 5 kali", ok: quizzes.length >= 5 },
    { icon: "🏁", name: "Kolektor Topik", desc: "Selesaikan 3 topik", ok: done >= 3 },
    { icon: "⏳", name: "Maraton 5 Jam", desc: "Total belajar 5 jam", ok: hours >= 5 },
    { icon: "👑", name: "Level 5", desc: "Capai level 5", ok: level >= 5 }
  ];

  return { xp, level, from, to, pct, current, best, badges };
}

export function renderGamify(sessions, topics, quizzes) {
  const box = ensurePanel();
  const g = computeGame(sessions, topics, quizzes);
  const earned = g.badges.filter((b) => b.ok).length;

  box.innerHTML = `
    <div class="game-top">
      <div class="lvl"><small>Level</small><b>${g.level}</b></div>
      <div class="game-xp">
        <div class="row between"><b>${g.xp} XP</b><small>${g.to - g.xp} XP ke level ${g.level + 1}</small></div>
        <div class="bar"><div style="width:${g.pct}%"></div></div>
      </div>
      <div class="streak ${g.current > 0 ? "on" : ""}">
        <span>🔥</span><b>${g.current}</b><small>hari</small>
      </div>
    </div>
    <small class="game-note">Streak terbaikmu: ${g.best} hari · Badge ${earned}/${g.badges.length}</small>
    <div class="badges">
      ${g.badges.map((b) => `
        <div class="bdg ${b.ok ? "got" : ""}" title="${b.desc}">
          <span class="ic">${b.ok ? b.icon : "🔒"}</span>
          <small>${b.name}</small>
        </div>`).join("")}
    </div>`;
}