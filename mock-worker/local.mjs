import { createServer } from 'node:http';
import { spawn } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { register } from 'node:module';

register('./txt-loader.mjs', import.meta.url);

const { BANK, RULES, SCHEMA, deal, precheck, reference, score, parseJudgment, textsIn, modelFor } =
  await import('./src/worker.js');

function claudeP(systemFile, input) {
  return new Promise((resolve, reject) => {
    const child = spawn(
      'claude',
      ['-p', '--system-prompt-file', systemFile, '--output-format', 'text'],
      { stdio: ['pipe', 'pipe', 'pipe'] },
    );
    const out = [];
    const err = [];
    child.stdout.on('data', (d) => out.push(d));
    child.stderr.on('data', (d) => err.push(d));
    child.on('error', reject);
    child.on('close', (code) => {
      const stdout = Buffer.concat(out).toString();
      const stderr = Buffer.concat(err).toString();
      if (code !== 0) reject(new Error(`claude -p exited ${code}: ${stderr}`));
      else resolve(stdout);
    });
    child.stdin.write(input);
    child.stdin.end();
  });
}
const __dir = dirname(fileURLToPath(import.meta.url));
const PORT = parseInt(process.env.PORT || '8799', 10);
const PASS = process.env.MOCK_PASS || readDevVar('MOCK_PASS');
const KINDS = ['one', 'two', 'open'];
const MAX_EXAM = 6;
const EXAM_SIZE = 4;
const MAX_ANSWER = 3000;
const MIN_WORDS = 25;

function readDevVar(key) {
  try {
    const vars = readFileSync(resolve(__dir, '.dev.vars'), 'utf-8');
    const m = vars.match(new RegExp(`^${key}=(.+)$`, 'm'));
    return m ? m[1].trim() : '';
  } catch {
    return '';
  }
}

function cors(origin) {
  const o = origin || '';
  const allowed =
    o === 'https://riad.cc' ||
    o.startsWith('http://localhost:') ||
    o.startsWith('http://127.0.0.1:');
  return {
    'Access-Control-Allow-Private-Network': 'true',
    'Access-Control-Allow-Origin': allowed ? o : 'http://localhost:4321',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Authorization, Content-Type',
    'Access-Control-Max-Age': '86400',
    Vary: 'Origin',
  };
}

function json(res, body, status = 200, origin) {
  const h = { ...cors(origin), 'Content-Type': 'application/json', 'Cache-Control': 'no-store' };
  res.writeHead(status, h);
  res.end(JSON.stringify(body));
}

const SYSTEM_FILE = resolve(__dir, '.local-system-prompt.txt');
import { writeFileSync } from 'node:fs';
writeFileSync(SYSTEM_FILE, RULES);

async function judge(ref, item, pre) {
  const numbered = pre.sents.map((s, i) => `[${i + 1}] ${s}`).join('\n');
  const user = `REFERENCE\n\n${ref.text}\n\nQUESTION: ${item.q}\n\n<answer>\n${numbered}\n</answer>\n\nThe answer has ${pre.sents.length} sentences; label all of them.\n\nReply with only the JSON object matching this schema:\n${JSON.stringify(SCHEMA, null, 2)}`;

  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const stdout = await claudeP(SYSTEM_FILE, user);
      const j = parseJudgment(stdout);
      if (j) return j;
      console.error(`attempt ${attempt}: bad JSON from claude -p`);
    } catch (e) {
      console.error(`attempt ${attempt}: claude -p failed:`, e.message);
    }
  }
  return null;
}

function codeOnly(reason, pre) {
  const why = {
    short: `Too short to grade (${pre.words} words). Write one full paragraph of about 120 to 200 words.`,
    english: 'Write your answer in English.',
    copied: 'Most of this repeats the question. Start with your own claim.',
  }[reason];
  return {
    total: 0,
    analysis: 0,
    evidence: 0,
    original: 0,
    accuracy: 0,
    errors: [],
    strength: '',
    fixes: [],
    top: why,
    notes: [],
    better: '',
    quotes: { found: pre.verified.length, total: pre.quotes.length },
    graded: 'code',
  };
}

const server = createServer(async (req, res) => {
  const url = new URL(req.url, `http://localhost:${PORT}`);
  const origin = req.headers.origin;

  if (req.method === 'OPTIONS') {
    res.writeHead(204, cors(origin));
    return res.end();
  }

  if (url.pathname === '/health' && req.method === 'GET') {
    return json(
      res,
      { ok: Boolean(PASS), pass: Boolean(PASS), mode: 'claude-p' },
      PASS ? 200 : 503,
      origin,
    );
  }

  if (url.pathname === '/exam' && req.method === 'GET') {
    const auth = req.headers.authorization || '';
    const token = auth.startsWith('Bearer ') ? auth.slice(7) : '';
    if (!PASS || token !== PASS)
      return json(res, { code: 'unauthorized', error: 'Wrong passcode.' }, 401, origin);

    const avoid = (url.searchParams.get('avoid') || '').split(',').slice(0, 20);
    const rawN = parseInt(url.searchParams.get('n') ?? '', 10);
    const n = Number.isNaN(rawN) ? EXAM_SIZE : Math.min(MAX_EXAM, Math.max(1, rawN));
    let kinds = KINDS;
    if (url.searchParams.has('kinds')) {
      kinds = [...new Set(url.searchParams.get('kinds').split(','))].filter((k) =>
        KINDS.includes(k),
      );
      if (!kinds.length)
        return json(
          res,
          { code: 'bad_request', error: 'Pick at least one question type.' },
          400,
          origin,
        );
    }
    const kindNote = { one: 'One text', two: 'Two texts', open: 'Your choice of text' };
    return json(
      res,
      {
        questions: deal(avoid, n, kinds).map(({ id, q, kind }) => ({
          id,
          q,
          kind: kindNote[kind],
        })),
      },
      200,
      origin,
    );
  }

  if (url.pathname === '/grade' && req.method === 'POST') {
    const auth = req.headers.authorization || '';
    const token = auth.startsWith('Bearer ') ? auth.slice(7) : '';
    if (!PASS || token !== PASS)
      return json(res, { code: 'unauthorized', error: 'Wrong passcode.' }, 401, origin);

    let body;
    try {
      const chunks = [];
      for await (const chunk of req) chunks.push(chunk);
      body = JSON.parse(Buffer.concat(chunks).toString());
    } catch {
      return json(res, { code: 'bad_request', error: 'Bad request.' }, 400, origin);
    }

    const { id, answer } = body || {};
    const item = BANK.find((x) => x.id === id);
    if (!item || typeof answer !== 'string')
      return json(res, { code: 'bad_request', error: 'Bad request.' }, 400, origin);
    if (answer.length > MAX_ANSWER)
      return json(
        res,
        { code: 'too_long', error: `Keep it under ${MAX_ANSWER} characters.` },
        400,
        origin,
      );

    const pre = precheck(item, answer);
    const named = textsIn(pre.answer);
    const model = modelFor(item, named);
    if (!pre.english) return json(res, { ...codeOnly('english', pre), model }, 200, origin);
    if (pre.novel < MIN_WORDS * 0.6 && pre.words >= MIN_WORDS)
      return json(res, { ...codeOnly('copied', pre), model }, 200, origin);
    if (pre.words < MIN_WORDS) return json(res, { ...codeOnly('short', pre), model }, 200, origin);

    console.log(`grading ${id} (${pre.words} words, ${pre.sents.length} sentences)...`);
    const ref = reference(item, pre.answer);
    const j = await judge(ref, item, pre);
    if (!j)
      return json(
        res,
        { code: 'model', error: 'claude -p returned bad output. Try again.' },
        502,
        origin,
      );

    const grade = { ...score(pre, j, ref.text), graded: 'model' };
    console.log(
      `  score: ${grade.total}/10 (analysis=${grade.analysis} evidence=${grade.evidence} original=${grade.original})`,
    );
    return json(res, { ...grade, model, debug: { raw: j, sections: ref.used } }, 200, origin);
  }

  json(res, { code: 'not_found', error: 'not found' }, 404, origin);
});

server.listen(PORT, () => {
  console.log(`local grader on http://localhost:${PORT} (claude -p mode)`);
  if (!PASS) console.log('  warning: MOCK_PASS not set: set it in .dev.vars or env');
});
