let barChart, lineChart;
const $ = (id) => document.getElementById(id);
const COLORS = ["#c8745a", "#9cb19a", "#8fa6ba", "#d4a94e", "#e3a98f", "#b5c4b1"];

function short(s, n = 13) {
  return s.length > n ? s.slice(0, n - 1) + "…" : s;
}

function setEmpty(canvasId, isEmpty, text) {
  const canvas = $(canvasId);
  const box = canvas.parentElement;
  let note = box.querySelector(".empty-note");
  if (!note) {
    note = document.createElement("div");
    note.className = "empty-note";
    box.appendChild(note);
  }
  note.textContent = text;
  note.hidden = !isEmpty;
  canvas.hidden = isEmpty;
}

function title(text) {
  return {
    display: true, text, align: "start", color: "#4a3b32",
    font: { size: 13, weight: "600" }, padding: { bottom: 10 }
  };
}

export function renderDashboard(subjects, sessions) {
  const totalMin = sessions.reduce((a, x) => a + x.minutes, 0);
  const scored = sessions.filter((x) => x.score !== null && x.score !== undefined);
  const avg = scored.length
    ? (scored.reduce((a, x) => a + x.score, 0) / scored.length).toFixed(1)
    : "-";

  $("sum-hours").textContent = (totalMin / 60).toFixed(1);
  $("sum-sessions").textContent = sessions.length;
  $("sum-avg").textContent = avg;

  if (typeof Chart === "undefined") return;
  Chart.defaults.color = "#8a766a";
  Chart.defaults.font.family = '"Plus Jakarta Sans", system-ui, sans-serif';

  // ---------- Jam belajar per mapel (nama sama digabung) ----------
  const groups = new Map();
  subjects.forEach((s) => {
    const key = s.name.trim().toLowerCase();
    if (!groups.has(key)) groups.set(key, { name: s.name.trim(), ids: [] });
    groups.get(key).ids.push(s.id);
  });
  const rows = [...groups.values()]
    .map((g) => ({
      name: g.name,
      hours: sessions.filter((x) => g.ids.includes(x.subjectId))
        .reduce((a, x) => a + x.minutes, 0) / 60
    }))
    .sort((a, b) => b.hours - a.hours);

  const barBox = $("chart-hours").parentElement;
  if (barChart) { barChart.destroy(); barChart = null; }
  const noHours = !rows.length || rows.every((r) => r.hours === 0);
  setEmpty("chart-hours", noHours, "Belum ada data. Catat sesi belajar dulu.");
  barBox.style.height = noHours ? "130px" : Math.max(170, rows.length * 42 + 60) + "px";

  if (!noHours) {
    barChart = new Chart($("chart-hours"), {
      type: "bar",
      data: {
        labels: rows.map((r) => short(r.name)),
        datasets: [{
          data: rows.map((r) => r.hours),
          backgroundColor: rows.map((_, i) => COLORS[i % COLORS.length]),
          borderRadius: 8,
          borderSkipped: false,
          barThickness: 22
        }]
      },
      options: {
        indexAxis: "y",
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          title: title("Jam belajar per mapel"),
          tooltip: {
            callbacks: {
              title: (items) => rows[items[0].dataIndex].name,
              label: (c) => ` ${c.parsed.x.toFixed(1)} jam`
            }
          }
        },
        scales: {
          x: { beginAtZero: true, grid: { color: "#e8ddcb" } },
          y: { grid: { display: false }, ticks: { autoSkip: false } }
        }
      }
    });
  }

  // ---------- Tren skor ----------
  const sorted = [...scored].sort((a, b) => a.date.localeCompare(b.date));
  if (lineChart) { lineChart.destroy(); lineChart = null; }
  setEmpty("chart-scores", !sorted.length, "Belum ada skor. Isi kolom skor saat mencatat sesi.");

  if (sorted.length) {
    lineChart = new Chart($("chart-scores"), {
      type: "line",
      data: {
        labels: sorted.map((x) =>
          new Date(x.date).toLocaleDateString("id-ID", { day: "numeric", month: "short" })),
        datasets: [{
          data: sorted.map((x) => x.score),
          borderColor: "#7a9b76",
          backgroundColor: "rgba(156,177,154,.25)",
          pointBackgroundColor: "#c8745a",
          pointRadius: 5,
          fill: true,
          tension: 0.35
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          title: title("Tren skor sesi"),
          tooltip: { callbacks: { label: (c) => ` Skor ${c.parsed.y}` } }
        },
        scales: {
          x: { grid: { display: false }, ticks: { maxRotation: 0, autoSkip: true, maxTicksLimit: 5 } },
          y: { min: 0, max: 100, grid: { color: "#e8ddcb" }, ticks: { stepSize: 25 } }
        }
      }
    });
  }
}