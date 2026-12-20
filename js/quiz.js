import { addQuestion, saveQuizResult } from "./tracker.js";

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const LETTERS = ["A", "B", "C", "D"];

let S = { uid: null, subjects: [], topics: [], questions: [], quizzes: [] };
let refresh = () => {};
let lastWrong = [];

export function getLastWrong() { return lastWrong; }

function topicLabel(t) {
  const sub = S.subjects.find((x) => x.id === t.subjectId);
  const lv = sub && sub.level ? ` (${sub.level})` : "";
  return `${sub ? sub.name : "?"}${lv} › ${t.name}`;
}

function fillSelect(id, html) {
  const el = $(id);
  const prev = el.value;
  el.innerHTML = html;
  if ([...el.options].some((o) => o.value === prev)) el.value = prev;
}

export function setQuizContext(uid, subjects, topics, questions, quizzes) {
  S = { uid, subjects, topics, questions, quizzes };
  const opts = topics.map((t) => {
    const n = questions.filter((q) => q.topicId === t.id).length;
    return `<option value="${t.id}">${esc(topicLabel(t))} (${n} soal)</option>`;
  }).join("");
  fillSelect("q-topic", opts);
  fillSelect("quiz-topic", opts);

  const recent = [...quizzes].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5);
  $("quiz-history").innerHTML = recent.length
    ? "<small><b>Riwayat kuis terakhir</b></small>" + recent.map((z) => {
        const t = topics.find((x) => x.id === z.topicId);
        return `<div class="topic"><span>${esc(t ? t.name : "Topik dihapus")}</span>
          <span>${z.correct}/${z.total} · <b>${z.score}</b></span></div>`;
      }).join("")
    : "";
}

function renderQuiz(topicId, qs) {
  const area = $("quiz-area");
  area.innerHTML = qs.map((q, i) => `
    <fieldset class="qbox">
      <legend>${i + 1}. ${esc(q.text)}${q.source && q.source !== "buatan sendiri" ? ` <small>(${esc(q.source)})</small>` : ""}</legend>
      ${q.options.map((o, k) => `
        <label class="opt"><input type="radio" name="q${i}" value="${k}"> ${LETTERS[k]}. ${esc(o)}</label>`).join("")}
    </fieldset>`).join("") + `<button id="btn-quiz-submit">Selesai & Nilai</button>`;

  $("btn-quiz-submit").onclick = async () => {
    let correct = 0;
    lastWrong = [];
    const review = qs.map((q, i) => {
      const picked = document.querySelector(`input[name="q${i}"]:checked`);
      const ans = picked ? Number(picked.value) : -1;
      const ok = ans === q.correctIndex;
      if (ok) {
        correct++;
        return `<div class="rev ok">✓ ${esc(q.text)}
          ${q.explanation ? `<br><small><b>Kenapa benar:</b> ${esc(q.explanation)}</small>` : ""}</div>`;
      }
      const how = q.solution || q.explanation || "";
      lastWrong.push({
        text: q.text,
        yours: ans >= 0 ? q.options[ans] : "(tidak dijawab)",
        right: q.options[q.correctIndex],
        how
      });
      return `<div class="rev no">✗ ${esc(q.text)}
        <br><small>${ans >= 0 ? `Jawabanmu: ${LETTERS[ans]}. ${esc(q.options[ans])}<br>` : "Belum dijawab<br>"}
        Jawaban benar: ${LETTERS[q.correctIndex]}. ${esc(q.options[q.correctIndex])}</small>
        ${how ? `<br><small><b>Cara mengerjakan:</b> ${esc(how)}</small>` : ""}</div>`;
    }).join("");
    const score = Math.round((correct / qs.length) * 100);
    await saveQuizResult(S.uid, {
      topicId, subjectId: qs[0].subjectId, correct, total: qs.length, score
    });
    area.innerHTML = `<div class="result"><b>Skor: ${score}</b> (${correct}/${qs.length} benar)</div>${review}`;
    refresh();
  };
}

export function initQuiz(onChange) {
  refresh = onChange;

  $("btn-add-question").onclick = async () => {
    const topicId = $("q-topic").value;
    const topic = S.topics.find((t) => t.id === topicId);
    const text = $("q-text").value.trim();
    const options = [0, 1, 2, 3].map((i) => $("q-opt" + i).value.trim());
    if (!topic || !text || options.some((o) => !o)) {
      return alert("Pilih topik, isi pertanyaan, dan keempat opsi.");
    }
    await addQuestion(S.uid, {
      topicId, subjectId: topic.subjectId, text, options,
      correctIndex: Number($("q-correct").value),
      explanation: $("q-explanation").value.trim(),
      solution: $("q-solution").value.trim()
    });
    ["q-text", "q-opt0", "q-opt1", "q-opt2", "q-opt3", "q-explanation", "q-solution"]
      .forEach((id) => { $(id).value = ""; });
    refresh();
  };

  $("btn-start-quiz").onclick = () => {
    const topicId = $("quiz-topic").value;
    const qs = S.questions.filter((q) => q.topicId === topicId);
    if (!qs.length) return alert("Topik ini belum punya soal. Tambah dulu di Bank Soal.");
    const shuffled = [...qs].sort(() => Math.random() - 0.5);
    renderQuiz(topicId, shuffled);
  };
}