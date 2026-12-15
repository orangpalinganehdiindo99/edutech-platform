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

  // Bar: jam belajar per mapel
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
        backgroundColor: "#2563eb"
      }]
    },
    options: { responsive: true, maintainAspectRatio: false }
  });

  // Line: tren skor
  const sorted = [...scored].sort((a, b) => a.date.localeCompare(b.date));
  if (lineChart) lineChart.destroy();
  lineChart = new Chart($("chart-scores"), {
    type: "line",
    data: {
      labels: sorted.map(x => new Date(x.date).toLocaleDateString("id-ID")),
      datasets: [{
        label: "Skor",
        data: sorted.map(x => x.score),
        borderColor: "#16a34a",
        tension: 0.3
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: { y: { min: 0, max: 100 } }
    }
  });
}