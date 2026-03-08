import { DB_DIAGRAM, DB_NAME, DB_RELATIONSHIPS, SCHEMA_SQL, TOTAL_DUMMY_ROWS, createSeededDatabase } from "./db.js";
import { generateProblems } from "./problems.js";

const els = {
  dbStatus: document.getElementById("dbStatus"),
  showSchemaBtn: document.getElementById("showSchemaBtn"),
  schemaDialog: document.getElementById("schemaDialog"),
  schemaText: document.getElementById("schemaText"),
  copySchemaBtn: document.getElementById("copySchemaBtn"),
  showDiagramBtn: document.getElementById("showDiagramBtn"),
  diagramDialog: document.getElementById("diagramDialog"),
  diagramGrid: document.getElementById("diagramGrid"),
  relationshipList: document.getElementById("relationshipList"),
  diagramMeta: document.getElementById("diagramMeta"),

  searchInput: document.getElementById("searchInput"),
  difficultyFilter: document.getElementById("difficultyFilter"),
  counts: document.getElementById("counts"),
  problemList: document.getElementById("problemList"),

  problemTitle: document.getElementById("problemTitle"),
  problemPrompt: document.getElementById("problemPrompt"),
  problemHint: document.getElementById("problemHint"),
  hintDetails: document.getElementById("hintDetails"),
  problemSolution: document.getElementById("problemSolution"),
  problemDifficulty: document.getElementById("problemDifficulty"),
  problemId: document.getElementById("problemId"),

  sqlInput: document.getElementById("sqlInput"),
  runBtn: document.getElementById("runBtn"),
  checkBtn: document.getElementById("checkBtn"),
  resetBtn: document.getElementById("resetBtn"),
  fillSolutionBtn: document.getElementById("fillSolutionBtn"),
  note: document.getElementById("note"),

  userResult: document.getElementById("userResult"),
  expectedResult: document.getElementById("expectedResult"),
};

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

function saveSolvedSet(set) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify([...set].sort()));
}

function setNote(kind, text) {
  els.note.classList.remove("note-ok", "note-bad", "note-info");
  if (kind === "ok") els.note.classList.add("note-ok");
  if (kind === "bad") els.note.classList.add("note-bad");
  if (kind === "info") els.note.classList.add("note-info");
  els.note.textContent = text;
}

function difficultyLabel(difficulty) {
  if (difficulty === "easy") return "Easy";
  if (difficulty === "medium") return "Medium";
  if (difficulty === "hard") return "Hard";
  return difficulty;
}

function escapeHtml(s) {
  return String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function renderTable(result, container) {
  container.innerHTML = "";
  if (!result) {
    container.innerHTML = `<div class="result-empty">No output.</div>`;
    return;
  }

  const { columns, values } = result;
  const html = [
    `<table class="table">`,
    "<thead><tr>",
    ...columns.map((c) => `<th>${escapeHtml(c)}</th>`),
    "</tr></thead>",
    "<tbody>",
  ];

  if (values.length === 0) {
    html.push(`<tr><td colspan="${columns.length}"><span class="muted">(0 rows)</span></td></tr>`);
  } else {
    for (const row of values) {
      html.push("<tr>");
      for (const cell of row) {
        html.push(`<td>${escapeHtml(cell === null ? "NULL" : cell)}</td>`);
      }
      html.push("</tr>");
    }
  }
  html.push("</tbody></table>");
  container.innerHTML = html.join("");
}

function renderLoading(container, text) {
  container.innerHTML = `<div class="result-empty">${escapeHtml(text)}</div>`;
}

function sanitizeUserSql(sql) {
  const trimmed = String(sql ?? "").trim();
  if (!trimmed) return { ok: false, error: "Write a query first." };

  const withoutTrailingSemicolons = trimmed.replace(/;+\s*$/g, "");
  if (withoutTrailingSemicolons.includes(";")) {
    return { ok: false, error: "Only one statement is allowed (remove extra semicolons)." };
  }

  if (!/^(select|with)\b/i.test(withoutTrailingSemicolons)) {
    return { ok: false, error: "Only SELECT queries are allowed (SELECT / WITH)." };
  }

  if (/\b(insert|update|delete|drop|alter|create|pragma|attach|detach|vacuum|replace)\b/i.test(withoutTrailingSemicolons)) {
    return { ok: false, error: "Only read-only SELECT queries are allowed." };
  }

  return { ok: true, sql: withoutTrailingSemicolons };
}

function execSingle(db, sql) {
  const res = db.exec(sql);
  if (!res || res.length === 0) {
    return { columns: [], values: [] };
  }
  return res[0];
}

function isNumericString(v) {
  if (typeof v !== "string") return false;
  const s = v.trim();
  if (!s) return false;
  return /^-?\d+(\.\d+)?$/.test(s);
}

function toNumberMaybe(v) {
  if (typeof v === "number") return v;
  if (typeof v === "string" && isNumericString(v)) return Number(v);
  return null;
}

function cellsEqual(a, b) {
  if (a === null && b === null) return true;
  const an = toNumberMaybe(a);
  const bn = toNumberMaybe(b);
  if (an !== null && bn !== null) {
    return Math.abs(an - bn) < 1e-9;
  }
  return String(a) === String(b);
}

function compareResults(user, expected) {
  const userCols = user?.columns ?? [];
  const expCols = expected?.columns ?? [];
  if (userCols.length !== expCols.length) {
    return { equal: false, reason: `Column count differs (yours=${userCols.length}, expected=${expCols.length}).` };
  }

  const userRows = user?.values ?? [];
  const expRows = expected?.values ?? [];
  if (userRows.length !== expRows.length) {
    return { equal: false, reason: `Row count differs (yours=${userRows.length}, expected=${expRows.length}).` };
  }

  for (let r = 0; r < expRows.length; r += 1) {
    const ur = userRows[r] ?? [];
    const er = expRows[r] ?? [];
    for (let c = 0; c < expCols.length; c += 1) {
      if (!cellsEqual(ur[c], er[c])) {
        return { equal: false, reason: `Mismatch at row ${r + 1}, col ${c + 1} (yours=${ur[c]}, expected=${er[c]}).` };
      }
    }
  }

  return { equal: true, reason: "Exact match." };
}

function buildSchemaText() {
  const lines = [];
  lines.push(`-- Database: ${DB_NAME}`);
  lines.push("");
  lines.push(SCHEMA_SQL);
  lines.push("");
  lines.push("-- Dummy data row counts");
  for (const [k, v] of Object.entries(TOTAL_DUMMY_ROWS)) {
    if (k === "total") continue;
    lines.push(`-- ${k}: ${v}`);
  }
  lines.push(`-- total: ${TOTAL_DUMMY_ROWS.total}`);
  return lines.join("\n");
}

function renderDiagram() {
  if (!els.diagramGrid || !els.relationshipList || !els.diagramMeta) return;

  els.diagramMeta.textContent = `Database: ${DB_NAME} · Tables: ${DB_DIAGRAM.length} · Rows: ${TOTAL_DUMMY_ROWS.total}`;

  els.diagramGrid.innerHTML = DB_DIAGRAM.map((t) => {
    const cols = t.columns
      .map((c) => {
        const badges = [];
        if (c.pk) badges.push(`<span class="badge badge-pk">PK</span>`);
        if (c.fk) badges.push(`<span class="badge badge-fk">FK</span>`);
        if (c.unique) badges.push(`<span class="badge badge-unique">UNQ</span>`);
        return `
          <li class="col-row">
            <span class="col-name">${escapeHtml(c.name)}</span>
            <span class="col-meta">${escapeHtml(c.type)} ${badges.join(" ")}</span>
          </li>
        `;
      })
      .join("");

    return `
      <section class="table-card">
        <h3 class="table-card-title">${escapeHtml(t.table)}</h3>
        <ul class="col-list">${cols}</ul>
      </section>
    `;
  }).join("");

  els.relationshipList.innerHTML = DB_RELATIONSHIPS.map((r) => {
    return `<li><code>${escapeHtml(r.fromTable)}.${escapeHtml(r.fromColumn)}</code> → <code>${escapeHtml(r.toTable)}.${escapeHtml(r.toColumn)}</code></li>`;
  }).join("");
}

function openDiagramDialog() {
  renderDiagram();
  if (typeof els.diagramDialog?.showModal === "function") {
    els.diagramDialog.showModal();
  } else {
    alert("Your browser does not support <dialog>. Use the Schema button instead.");
  }
}

let SQL = null;
let baseDbBytes = null;
let problems = [];
let currentProblem = null;
let solved = loadSolvedSet();
const expectedCache = new Map(); // id -> {columns, values}

function newDbFromBase() {
  return new SQL.Database(baseDbBytes.slice());
}

function getFilteredProblems() {
  const q = els.searchInput.value.trim().toLowerCase();
  const diff = els.difficultyFilter.value;

  return problems.filter((p) => {
    const matchesDiff = diff === "all" || p.difficulty === diff;
    if (!matchesDiff) return false;
    if (!q) return true;
    const hay = `${p.id} ${p.title} ${p.prompt}`.toLowerCase();
    return hay.includes(q);
  });
}

function renderCounts() {
  const filtered = getFilteredProblems();
  const totals = problems.reduce(
    (acc, p) => {
      acc.total += 1;
      acc[p.difficulty] += 1;
      return acc;
    },
    { total: 0, easy: 0, medium: 0, hard: 0 },
  );

  const solvedCount = [...solved].filter((id) => problems.some((p) => p.id === id)).length;

  els.counts.textContent =
    `All: ${totals.total} (Easy ${totals.easy} · Medium ${totals.medium} · Hard ${totals.hard})` +
    ` | Visible: ${filtered.length} | Solved: ${solvedCount}`;
}

function renderProblemList() {
  const filtered = getFilteredProblems();
  els.problemList.innerHTML = filtered
    .map((p) => {
      const isSolved = solved.has(p.id);
      const active = currentProblem?.id === p.id;
      const classes = ["problem-item"];
      if (isSolved) classes.push("problem-item-solved");
      if (active) classes.push("problem-item-active");
      return `
        <li>
          <button type="button" class="${classes.join(" ")}" data-problem-id="${p.id}">
            <div class="row">
              <div class="title">${escapeHtml(p.id)} · ${escapeHtml(p.title)}</div>
              <span class="pill">${escapeHtml(difficultyLabel(p.difficulty))}</span>
            </div>
            <div class="subtitle">${escapeHtml(isSolved ? "Solved" : "Not solved")}</div>
          </button>
        </li>
      `;
    })
    .join("");
  renderCounts();
}

function setDifficultyPill(difficulty) {
  els.problemDifficulty.hidden = false;
  els.problemDifficulty.textContent = difficultyLabel(difficulty);
  els.problemDifficulty.classList.remove("pill-easy", "pill-medium", "pill-hard");
  if (difficulty === "easy") els.problemDifficulty.classList.add("pill-easy");
  if (difficulty === "medium") els.problemDifficulty.classList.add("pill-medium");
  if (difficulty === "hard") els.problemDifficulty.classList.add("pill-hard");
}

function clearUserResult() {
  els.userResult.innerHTML = "";
}

async function renderExpectedForProblem(problem) {
  if (!problem) return;
  if (!baseDbBytes || !SQL) {
    renderLoading(els.expectedResult, "Expected output will appear once the database is ready.");
    return;
  }
  renderLoading(els.expectedResult, "Loading expected output...");
  try {
    const expected = await ensureExpected(problem);
    renderTable(expected, els.expectedResult);
  } catch (e) {
    renderLoading(els.expectedResult, `Failed to load expected output: ${e?.message ?? e}`);
  }
}

function selectProblemById(problemId) {
  const p = problems.find((x) => x.id === problemId);
  if (!p) return;
  currentProblem = p;

  els.problemTitle.textContent = p.title;
  els.problemPrompt.innerHTML = `<span class="prompt-db">Database: <code>${escapeHtml(DB_NAME)}</code></span><br />${escapeHtml(p.prompt)}`;
  els.problemHint.textContent = p.hint;
  els.hintDetails.hidden = false;
  els.hintDetails.open = true;
  if (els.problemSolution) els.problemSolution.textContent = p.solutionSql;
  setDifficultyPill(p.difficulty);
  els.problemId.textContent = p.id;

  els.sqlInput.value = p.starterSql || "";
  clearUserResult();
  void renderExpectedForProblem(p);
  setNote("info", "Expected output is shown. Run your query, then Check for exact match.");

  renderProblemList();
}

async function ensureExpected(problem) {
  if (expectedCache.has(problem.id)) return expectedCache.get(problem.id);
  const db = newDbFromBase();
  try {
    const expected = execSingle(db, problem.solutionSql);
    expectedCache.set(problem.id, expected);
    return expected;
  } finally {
    db.close();
  }
}

function runQuery(sql, { label }) {
  const db = newDbFromBase();
  try {
    const result = execSingle(db, sql);
    return result;
  } catch (err) {
    const msg = err?.message ? String(err.message) : String(err);
    throw new Error(`${label}: ${msg}`);
  } finally {
    db.close();
  }
}

function onRun() {
  if (!currentProblem) {
    setNote("bad", "Select a problem first.");
    return;
  }
  const s = sanitizeUserSql(els.sqlInput.value);
  if (!s.ok) {
    setNote("bad", s.error);
    return;
  }
  try {
    const user = runQuery(s.sql, { label: "Your query failed" });
    renderTable(user, els.userResult);
    setNote("info", "Query ran. Click Check to compare with expected output.");
  } catch (e) {
    setNote("bad", e.message);
  }
}

async function onCheck() {
  if (!currentProblem) {
    setNote("bad", "Select a problem first.");
    return;
  }
  const s = sanitizeUserSql(els.sqlInput.value);
  if (!s.ok) {
    setNote("bad", s.error);
    return;
  }
  if (currentProblem.requiresJoin && !/\bjoin\b/i.test(s.sql)) {
    setNote("bad", "This problem requires JOIN.");
    return;
  }

  try {
    const [user, expected] = await Promise.all([runQuery(s.sql, { label: "Your query failed" }), ensureExpected(currentProblem)]);
    renderTable(user, els.userResult);
    renderTable(expected, els.expectedResult);
    const cmp = compareResults(user, expected);
    if (cmp.equal) {
      solved.add(currentProblem.id);
      saveSolvedSet(solved);
      renderProblemList();
      setNote("ok", `Correct. ${cmp.reason}`);
    } else {
      setNote("bad", `Not correct. ${cmp.reason}`);
    }
  } catch (e) {
    setNote("bad", e.message);
  }
}

function onReset() {
  if (!currentProblem) return;
  els.sqlInput.value = currentProblem.starterSql || "";
  clearUserResult();
  void renderExpectedForProblem(currentProblem);
  setNote("info", "Reset.");
}

function onShowAnswer() {
  if (!currentProblem) return;
  const ok = window.confirm("Fill the editor with a reference answer for this problem?");
  if (!ok) return;
  els.sqlInput.value = currentProblem.solutionSql;
  setNote("info", "Reference answer filled. Click Run or Check.");
}

function openSchemaDialog() {
  els.schemaText.textContent = buildSchemaText();
  if (typeof els.schemaDialog.showModal === "function") {
    els.schemaDialog.showModal();
  } else {
    // Fallback
    alert(els.schemaText.textContent);
  }
}

async function copySchema() {
  try {
    await navigator.clipboard.writeText(els.schemaText.textContent);
    setNote("ok", "Schema copied to clipboard.");
  } catch {
    setNote("bad", "Copy failed (clipboard permission).");
  }
}

function wireUi() {
  els.problemList.addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-problem-id]");
    if (!btn) return;
    selectProblemById(btn.dataset.problemId);
  });

  els.searchInput.addEventListener("input", () => renderProblemList());
  els.difficultyFilter.addEventListener("change", () => renderProblemList());

  els.runBtn.addEventListener("click", onRun);
  els.checkBtn.addEventListener("click", onCheck);
  els.resetBtn.addEventListener("click", onReset);
  els.fillSolutionBtn.addEventListener("click", onShowAnswer);

  els.showSchemaBtn.addEventListener("click", openSchemaDialog);
  els.showDiagramBtn?.addEventListener("click", openDiagramDialog);
  els.copySchemaBtn.addEventListener("click", (e) => {
    e.preventDefault();
    copySchema();
  });
}

async function main() {
  wireUi();
  setNote("info", "Loading…");

  if (typeof initSqlJs !== "function") {
    els.dbStatus.textContent = "sql.js not loaded (check your internet connection).";
    setNote("bad", "Could not load the SQL engine.");
    return;
  }

  els.dbStatus.textContent = "Loading SQL engine…";
  try {
    SQL = await initSqlJs({
      locateFile: (file) => `https://cdnjs.cloudflare.com/ajax/libs/sql.js/1.10.3/${file}`,
    });
  } catch (e) {
    els.dbStatus.textContent = "Failed to load SQL engine.";
    setNote("bad", `SQL engine failed to load: ${e?.message ?? e}`);
    return;
  }

  els.dbStatus.textContent = "Creating database…";
  try {
    const db = createSeededDatabase(SQL);
    baseDbBytes = db.export();
    db.close();
  } catch (e) {
    els.dbStatus.textContent = "Failed to create database.";
    setNote("bad", `Database failed to initialize: ${e?.message ?? e}`);
    return;
  }

  els.dbStatus.textContent = `${DB_NAME} ready (${TOTAL_DUMMY_ROWS.total} rows)`;

  try {
    problems = generateProblems();
  } catch (e) {
    setNote("bad", `Problem generation failed: ${e?.message ?? e}`);
    return;
  }

  renderProblemList();
  selectProblemById(problems[0]?.id);
  setNote("info", "Ready.");
}

main();
