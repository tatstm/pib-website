/**
 * PIB quiz stats. Two routes:
 *   POST /answer  {quiz, q, correct}  adds one answer and returns that question's counts
 *   GET  /stats?quiz=<id>             returns the counts for every question of a quiz
 * Only counts are stored. Nothing identifies who answered.
 */
const QUIZ = /^[a-z0-9][a-z0-9-]{0,63}$/;

function cors(request, env) {
  const origin = request.headers.get('Origin') ?? '';
  const allowed = (env.ALLOWED_ORIGINS ?? '').split(',').map((s) => s.trim());
  return allowed.includes(origin)
    ? { 'Access-Control-Allow-Origin': origin, 'Access-Control-Allow-Methods': 'GET, POST, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type', Vary: 'Origin' }
    : null;
}

const json = (body, status, headers) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', ...headers } });

export default {
  async fetch(request, env) {
    const headers = cors(request, env);
    if (!headers) return json({ error: 'origin not allowed' }, 403, {});
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers });
    const url = new URL(request.url);

    if (request.method === 'GET' && url.pathname === '/stats') {
      const quiz = url.searchParams.get('quiz') ?? '';
      if (!QUIZ.test(quiz)) return json({ error: 'bad quiz id' }, 400, headers);
      const { results } = await env.DB.prepare('SELECT q, total, correct FROM counts WHERE quiz = ?').bind(quiz).all();
      return json({ quiz, questions: Object.fromEntries(results.map((r) => [r.q, { total: r.total, correct: r.correct }])) }, 200, headers);
    }

    if (request.method === 'POST' && url.pathname === '/answer') {
      let body;
      try {
        body = await request.json();
      } catch {
        return json({ error: 'bad json' }, 400, headers);
      }
      const { quiz, q, correct } = body ?? {};
      if (typeof quiz !== 'string' || !QUIZ.test(quiz) || !Number.isInteger(q) || q < 1 || q > 12 || typeof correct !== 'boolean') {
        return json({ error: 'bad answer' }, 400, headers);
      }
      const row = await env.DB.prepare(
        'INSERT INTO counts (quiz, q, total, correct) VALUES (?1, ?2, 1, ?3) ON CONFLICT (quiz, q) DO UPDATE SET total = total + 1, correct = correct + ?3 RETURNING total, correct',
      )
        .bind(quiz, q, correct ? 1 : 0)
        .first();
      return json({ quiz, q, total: row.total, correct: row.correct }, 200, headers);
    }

    return json({ error: 'not found' }, 404, headers);
  },
};
