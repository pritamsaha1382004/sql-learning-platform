import { generateProblems } from "./problems.js";

const STORAGE_KEY = "sql_learning_platform_solved_v1";

function loadSolvedSet() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return new Set();
    const list = JSON.parse(raw);
    if (!Array.isArray(list)) return new Set();
    return new Set(list.filter((x) => typeof x === "string"));
  } catch {
    return new Set();
  }
}

function escapeHtml(s) {
  return String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function difficultyLabel(difficulty) {
  if (difficulty === "easy") return "Easy";
  if (difficulty === "medium") return "Medium";
  if (difficulty === "hard") return "Hard";
  return difficulty;
}

function setPct(barEl, pct) {
  barEl.style.width = `${Math.min(100, Math.max(0, pct))}%`;
}

function render() {
  const solved = loadSolvedSet();
  const problems = generateProblems();

  const byDiff = { easy: [], medium: [], hard: [] };
  for (const p of problems) {
    if (byDiff[p.difficulty]) byDiff[p.difficulty].push(p);
  }

  const total = problems.length;
  const totalSolved = problems.filter((p) => solved.has(p.id)).length;
  const totalPct = total > 0 ? (totalSolved / total) * 100 : 0;

  document.getElementById("totalSolved").textContent = totalSolved;
  document.getElementById("totalProblems").textContent = total;
  document.getElementById("totalPercent").textContent = `${Math.round(totalPct)}%`;
  setPct(document.getElementById("overallBar"), totalPct);

  for (const diff of ["easy", "medium", "hard"]) {
    const all = byDiff[diff];
    const solvedCount = all.filter((p) => solved.has(p.id)).length;
    const pct = all.length > 0 ? (solvedCount / all.length) * 100 : 0;
    setPct(document.getElementById(`${diff}Bar`), pct);
    document.getElementById(`${diff}Label`).textContent = `${solvedCount} / ${all.length}`;
  }

  const solvedProblems = problems.filter((p) => solved.has(p.id));
  const wrap = document.getElementById("solvedListWrap");
  const noMsg = document.getElementById("noSolvedMsg");

  if (solvedProblems.length === 0) {
    noMsg.hidden = false;
    return;
  }

  noMsg.hidden = true;

  const grouped = { easy: [], medium: [], hard: [] };
  for (const p of solvedProblems) {
    if (grouped[p.difficulty]) grouped[p.difficulty].push(p);
  }

  const sections = [];
  for (const diff of ["easy", "medium", "hard"]) {
    const list = grouped[diff];
    if (list.length === 0) continue;
    const items = list
      .map(
        (p) => `
        <li>
          <a href="./index.html#${escapeHtml(p.id)}" class="solved-problem-link">
            <span class="solved-problem-id">${escapeHtml(p.id)}</span>
            <span class="solved-problem-title">${escapeHtml(p.title)}</span>
            <span class="pill pill-${escapeHtml(diff)}">${escapeHtml(difficultyLabel(diff))}</span>
          </a>
        </li>
      `,
      )
      .join("");
    sections.push(`
      <h3 class="solved-diff-heading">${escapeHtml(difficultyLabel(diff))} (${list.length})</h3>
      <ul class="solved-problem-list">${items}</ul>
    `);
  }

  const dynamicEl = document.createElement("div");
  dynamicEl.innerHTML = sections.join("");
  wrap.appendChild(dynamicEl);
}

render();
