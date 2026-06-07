// Runnable demo — no build needed (uses the public API directly via fetch).
//   node examples/node-demo.mjs
const BASE = "https://gambit-chess-app.vercel.app/api/coffee";

const daily = await fetch(`${BASE}/daily`).then((r) => r.json());
console.log("Daily puzzle:", daily.puzzle.id, "·", daily.puzzle.sideToMove, "to move");
console.log("Solution:", daily.puzzle.solutionSan.join(" "));
console.log("Board image:", `${BASE}/board?fen=${encodeURIComponent(daily.puzzle.fen)}`);

const op = await fetch(`${BASE}/openings/identify?moves=e4,c5,Nf3,d6`).then((r) => r.json());
console.log("Opening:", op.opening?.name, `(${op.opening?.eco})`);

const forks = await fetch(`${BASE}/recommend?rating=1200&themes=fork&limit=3`).then((r) => r.json());
console.log("Recommended forks:", forks.puzzles.map((p) => p.id).join(", "));
