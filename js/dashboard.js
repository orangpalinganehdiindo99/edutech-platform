let barChart, lineChart;
const $ = (id) => document.getElementById(id);

export function renderDashboard(subjects, sessions) {
  const totalMin = sessions.reduce((a, x) => a + x.minutes, 0);
  const scored = sessions.filter(x => x.score !== null && x.score !== undefined);
  const avg = scored.length
    ? (scored.reduce((a, x) => a + x.score, 0) / scored.length).toFixed(1)
    : "-";

  $("sum-hours").textContent = (totalMin / 60).toFixed(1);
  $("sum-sessions").textContent = sessions.length;
  $("sum-avg").textContent = avg;

  if (typeof Chart === "undefined") return;
  Chart.defaults.color = "#8a766a";
  Chart.defaults.font.family = '"Plus Jakarta Sans", system-ui, sans-serif';

  if (barChart) barChart.destroy();
  barChart = new Chart($("chart-hours"), {
    type: "bar",
    data: {
      labels: subjects.map(s => s.name),
      datasets: [{
        label: "Jam belajar",
        data: subjects.map(s =>
          sessions.filter(x => x.subjectId === s.id)
            .reduce((a, x) => a + x.minutes, 0) / 60),
        backgroundColor: ["#c8745a", "#9cb19a", "#8fa6ba", "#d4a94e", "#e3a98f", "#b5c4b1"],
        borderRadius: 10,
        borderSkipped: false
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: { x: { grid: { display: false } }, y: { grid: { color: "#e8ddcb" }, beginAtZero: true } }
    }
  });

  const sorted = [...scored].sort((a, b) => a.date.localeCompare(b.date));
  if (lineChart) lineChart.destroy();
  lineChart = new Chart($("chart-scores"), {
    type: "line",
    data: {
      labels: sorted.map(x => new Date(x.date).toLocaleDateString("id-ID")),
      datasets: [{
        label: "Skor",
        data: sorted.map(x => x.score),
        borderColor: "#7a9b76",
        backgroundColor: "rgba(156,177,154,.25)",
        pointBackgroundColor: "#c8745a",
        pointRadius: 4,
        fill: true,
        tension: 0.35
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: { x: { grid: { display: false } }, y: { min: 0, max: 100, grid: { color: "#e8ddcb" } } }
    }
  });
}