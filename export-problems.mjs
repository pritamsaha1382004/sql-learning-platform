import fs from "fs";

import { DB_NAME } from "./db.js";
import { generateProblems } from "./problems.js";

function titleCase(s) {
  return s ? s[0].toUpperCase() + s.slice(1) : s;
}

const problems = generateProblems();
const counts = problems.reduce(
  (acc, p) => {
    acc.total += 1;
    acc[p.difficulty] += 1;
    return acc;
  },
  { total: 0, easy: 0, medium: 0, hard: 0 },
);

const byDifficulty = { easy: [], medium: [], hard: [] };
for (const p of problems) byDifficulty[p.difficulty].push(p);

const lines = [];
lines.push("# SQL Learning Platform - Problem List");
lines.push("");
lines.push(`Database: ${DB_NAME}`);
lines.push("");
lines.push(`Counts: ${counts.total} total (Easy ${counts.easy}, Medium ${counts.medium}, Hard ${counts.hard})`);
lines.push("");

for (const diff of ["easy", "medium", "hard"]) {
  lines.push(`## ${titleCase(diff)} (${byDifficulty[diff].length})`);
  lines.push("");
  for (const p of byDifficulty[diff]) {
    lines.push(`- **${p.id}** - ${p.title}`);
    lines.push(`  - Prompt: ${p.prompt}`);
    lines.push(`  - Hint: ${p.hint}`);
  }
  lines.push("");
}

fs.writeFileSync("PROBLEMS.md", lines.join("\n"), "utf8");
console.log(`Wrote PROBLEMS.md (${problems.length} problems).`);
