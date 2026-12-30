import data from '../data/prompts/ai-prompts.json';
export const tiers = (['Miss', 'Common', 'Uncommon', 'Rare', 'Deep', 'One in a Parameter'] as const);
export type RarityTier = typeof tiers[number];
export const points = [0, 1, 2, 4, 7, 15];
export const codes = ['00', 'L1', 'L2', 'L4', 'L7', '1T'];
export const emoji = ['⬛', '⚪', '🟢', '🔵', '🟣', '🟡'];
export type Answer = {
  name: string;
  aliases: string[];
  tier: RarityTier;
  note?: string;
};
export type Prompt = {
  id: string;
  category: string;
  prompt: string;
  constraint: string;
  answers: Answer[];
};
export const bank = (data as Prompt[]);
export function normalize(s: string) {
  return s.normalize('NFKD').toLowerCase().replace(/\p{M}/gu, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim().replace(/^(the|a|an) /, '').replaceAll(' ', '');
}

// Full Damerau-Levenshtein, including repeated and overlapping edits.
export function distance(a: string, b: string) {
  const n = a.length,
    m = b.length,
    inf = n + m;
  const d = Array.from({
    length: n + 2
  }, () => (Array(m + 2).fill(inf) as number[]));
  const last = new Map<string, number>();
  for (let i = 0; i <= n; i++) d[i + 1][1] = i;
  for (let j = 0; j <= m; j++) d[1][j + 1] = j;
  for (let i = 1; i <= n; i++) {
    let col = 0;
    for (let j = 1; j <= m; j++) {
      const row = last.get(b[j - 1]) || 0,
        prev = col,
        cost = Number(a[i - 1] !== b[j - 1]);
      if (!cost) col = j;
      d[i + 1][j + 1] = Math.min(d[i][j] + cost, d[i][j + 1] + 1, d[i + 1][j] + 1, d[row][prev] + i - row + j - prev - 1);
    }
    last.set(a[i - 1], i);
  }
  return d[n + 1][m + 1];
}
// Allow a missing or extra letter at the length thresholds.
function typoLimit(a: number, b: number) {
  const shorter = Math.min(a, b), longer = Math.max(a, b);
  if (shorter <= 3) return 0;
  if (shorter >= 13 && longer >= 14) return 3;
  if (shorter >= 7 && longer >= 8) return 2;
  return 1;
}
export function matchGuess(p: Prompt, raw: string) {
  const q = normalize(raw);
  if (!q) return null;
  const candidates: { answer: Answer; key: string }[] = [];
  for (const a of p.answers) {
    for (const name of [a.name, ...a.aliases]) {
      const key = normalize(name);
      if (key === q) return { answer: a, corrected: false };
      if (q.length > 3 && Math.abs(q.length - key.length) <= 3) {
        candidates.push({ answer: a, key });
      }
    }
  }

  const digits = q.replace(/\D/g, '');
  let best = Infinity;
  let winner: Answer | null = null;
  let allowed = false;
  for (const { answer, key } of candidates) {
    // A spelling correction must not change a model number or version.
    if (key.replace(/\D/g, '') !== digits) continue;
    const score = distance(q, key);
    if (score > best) continue;
    // A nearby acronym can block an ambiguous match but cannot win by typo.
    const eligible = score <= typoLimit(q.length, key.length);
    if (score < best) {
      winner = answer;
      best = score;
      allowed = eligible;
    } else if (winner !== answer) {
      winner = null;
    } else {
      allowed ||= eligible;
    }
  }
  return allowed && winner ? { answer: winner, corrected: true } : null;
}
export function match(p: Prompt, raw: string) {
  return matchGuess(p, raw)?.answer ?? null;
}
export function draw(seen: string[], random = Math.random) {
  const run: Prompt[] = [];
  const checkpoints: string[][] = [];
  let queue = [...new Set(seen.filter(id => bank.some(p => p.id === id)))];
  while (run.length < 7) {
    if (queue.length === bank.length) queue = [];
    const deck = bank.filter(p => !queue.includes(p.id) && !run.includes(p));
    for (let i = deck.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [deck[i], deck[j]] = [deck[j], deck[i]];
    }
    for (const p of deck.slice(0, 7 - run.length)) {
      run.push(p);
      queue.push(p.id);
      checkpoints.push([...queue]);
    }
  }
  return {
    run,
    queue,
    checkpoints
  };
}
