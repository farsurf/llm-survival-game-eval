#!/usr/bin/env node
// Turn the logs of your own runs into instructions for your next run. Node 18 or newer, no packages to install.
//
// Your model reads, outside the game, the rules and guide it played with, the instructions it was given and your run
// logs, and writes a plan. You then start the next run with that plan: node run.mjs ... --instructions <plan file>.
// One model call. The words sent to the model are in prompts/review.txt.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const brain = createRequire(import.meta.url)('./brain.cjs');

const HELP = `Usage:
  node review.mjs --api <chat completions URL> --model <name> [options] <log file> [<log file> ...]
  node review.mjs --provider anthropic --model <name> [options] <log file> [<log file> ...]
The API key is read from the environment variable PILOT_API_KEY, as for run.mjs. The log files are the .jsonl files
run.mjs wrote for your runs.

  --target-day N        goal of the next run: a counting day (the HUD's day) of N or more; without it: the highest
                        counting day the model can reach
  --seed N              the map of the next run (the --seed you will give run.mjs); without it the map is not named
  --minutes N           game minutes the next run will play (default 30)
  --instructions FILE   the instructions those runs were given (default prompts/task.txt, what run.mjs uses by default)
  --max-chars N         longest plan to ask for, in characters (default 4000)
  --think LEVEL         medium (default), low, high, off, or none (send no thinking setting)
  --max-tokens N        longest answer allowed (default 16000)
  --call-timeout-s N    give up on the call after N seconds (default 600)
  --out FILE            where to write the plan (default plan-<model>-<time>.txt in the current folder)
  --dry-run             write the full text that would be sent to <out>.prompt.txt and stop, without calling the model`;

const KNOWN = ['--api', '--model', '--provider', '--target-day', '--seed', '--minutes', '--instructions', '--max-chars', '--think', '--max-tokens', '--call-timeout-s', '--out'];
const args = process.argv.slice(2);
if (!args.length || args.includes('--help') || args.includes('-h')) { console.log(HELP); process.exit(0); }
const die = m => { console.error(m); process.exit(2); };
const opts = {}, logs = [];
let DRY = false;
for (let i = 0; i < args.length; i++) {
  const a = args[i];
  if (a === '--dry-run') { DRY = true; continue; }
  if (a.startsWith('--')) {
    if (!KNOWN.includes(a)) die(`Unknown option ${a} (node review.mjs --help lists them)`);
    if (args[i + 1] === undefined) die(`${a} needs a value`);
    opts[a] = args[++i];
  } else logs.push(a);
}
const opt = (n, d) => opts[n] ?? d;
const num = (n, d) => { const v = Number(opt(n, d)); if (!Number.isFinite(v) || v < 0) die(`${n} must be a number`); return v; };
const readText = f => { try { return fs.readFileSync(f, 'utf8').trim(); } catch (e) { return die(`Cannot read ${f}: ${e.message}`); } };
if (!logs.length) die('Give at least one log file (node review.mjs --help)');

const PROVIDER = opt('--provider', 'openai');
if (!['openai', 'anthropic'].includes(PROVIDER)) die('--provider is openai or anthropic');
const MODEL = opt('--model');
if (!MODEL) die('--model is required');
const API = opt('--api', PROVIDER === 'anthropic' ? 'https://api.anthropic.com/v1/messages' : undefined);
if (!API) die('--api is required: the full chat completions URL, e.g. https://api.openai.com/v1/chat/completions');
const THINK = opt('--think', 'medium');
if (!['low', 'medium', 'high', 'off', 'none'].includes(THINK)) die('--think is low, medium, high, off or none');
const MAX_TOKENS = num('--max-tokens', 16000);
const CALL_TIMEOUT_MS = num('--call-timeout-s', 600) * 1000;
const MINUTES = num('--minutes', 30);
const MAX_CHARS = num('--max-chars', 4000);
const API_KEY = process.env.PILOT_API_KEY || '';
if (!API_KEY && PROVIDER === 'anthropic' && !DRY) die('Set PILOT_API_KEY to your API key first');
const OUT = opt('--out', `plan-${MODEL.replace(/[^\w.-]+/g, '_')}-${new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)}.txt`);

const goal = opts['--target-day'] !== undefined
  ? `a counting day (the day on the HUD) of ${num('--target-day')} or more at the end of ${MINUTES} minutes of play.`
  : `the highest counting day (the day on the HUD) the player can reach in ${MINUTES} minutes of play.`;
const map = opts['--seed'] !== undefined
  ? `The next run is on map ${num('--seed')}. A log's map is "config.seed" in its first line or, in a log with no config line, the number after "map" in its file name.`
  : 'The map of the next run is not given: it may differ from the maps of these logs.';

// a log line keeps what the game and the player did; the model service's token counts and call times are left out
// a result with done: false was written while the game was silent or could not be reached: it counts only when the log
// ends there
const slim = (line, i, all) => {
  let d; try { d = JSON.parse(line); } catch { return line; }
  if (d.done === false && i < all.length - 1) return null;
  delete d.usage; delete d.ms;
  return JSON.stringify(d);
};
const logText = logs.map((f, i) => `--- LOG ${i + 1} OF ${logs.length} (${path.basename(f)}) ---\n` + readText(f).split('\n').filter(Boolean).map(slim).filter(Boolean).join('\n')).join('\n\n');

const fill = (t, v) => t.replace(/\{(\w+)\}/g, (m, k) => (k in v ? v[k] : m));
const prompt = fill(readText(path.join(HERE, 'prompts', 'review.txt')), {
  GOAL: goal, MAP: map, MAX_CHARS: String(MAX_CHARS),
  RULEBOOK: brain.manual(),
  INSTRUCTIONS: readText(opts['--instructions'] ?? path.join(HERE, 'prompts', 'task.txt')),
  LOGS: logText,
});
// about 3 characters a token: DeepSeek counted 78,210 for 245,000 characters of this prompt (a rulebook, JSON logs)
const estTokens = Math.round(prompt.length / 3);
console.log(`${logs.length} log(s); about ${estTokens.toLocaleString('en')} tokens to send (a 30-minute run sends several million).`);
if (DRY) { fs.writeFileSync(OUT + '.prompt.txt', prompt + '\n'); console.log(`Written, not sent: ${OUT}.prompt.txt`); process.exit(0); }

async function post(headers, body) {
  let r, d;
  for (let i = 0; ; i++) {
    r = await fetch(API, { method: 'POST', signal: AbortSignal.timeout(CALL_TIMEOUT_MS), headers: { 'content-type': 'application/json', ...headers }, body: JSON.stringify(body) })
      .catch(e => ({ ok: false, status: 'net ' + e.message }));
    d = r.json ? await r.json().catch(() => null) : null;
    const busy = !r.ok ? (typeof r.status !== 'number' || r.status === 429 || r.status >= 500) : !d;
    if (!busy || i >= 4) break;
    await new Promise(res => setTimeout(res, 1000 * 2 ** i));
  }
  return { r, d };
}
const failed = (r, d) => die(`The model answered ${r.status}: ${JSON.stringify(d ?? null).slice(0, 300)}`);

async function askOpenAI() {
  let tokenField = 'max_tokens';
  const make = () => {
    const body = { model: MODEL, messages: [{ role: 'user', content: prompt }], [tokenField]: MAX_TOKENS };
    if (THINK === 'off') body.thinking = { type: 'disabled' }; else if (THINK !== 'none') body.reasoning_effort = THINK;
    return body;
  };
  const headers = { authorization: `Bearer ${API_KEY}` };
  let { r, d } = await post(headers, make());
  // some services name the answer length limit differently
  if (r.status === 400 && JSON.stringify(d).includes('max_completion_tokens')) {
    tokenField = 'max_completion_tokens';
    ({ r, d } = await post(headers, make()));
  }
  if (!r.ok) failed(r, d);
  if (!d) die('The model answered with no body');
  return { text: d.choices?.[0]?.message?.content || '', usage: d.usage || {} };
}

async function askClaude() {
  const body = { model: MODEL, max_tokens: MAX_TOKENS, messages: [{ role: 'user', content: prompt }] };
  if (THINK !== 'none') body.output_config = { effort: THINK === 'off' ? 'low' : THINK };
  const { r, d } = await post({ 'x-api-key': API_KEY, 'anthropic-version': '2026-10-21' }, body);
  if (!r.ok) failed(r, d);
  if (!d) die('The model answered with no body');
  if (d.stop_reason === 'refusal') die('The model refused: ' + JSON.stringify(d.stop_details || null));
  return { text: (d.content || []).filter(b => b.type === 'text').map(b => b.text).join(''), usage: d.usage || {} };
}

const started = Date.now();
const { text, usage } = PROVIDER === 'anthropic' ? await askClaude() : await askOpenAI();
const plan = text.trim();
if (!plan) die(`The model answered with no text. Usage: ${JSON.stringify(usage)}`);
fs.writeFileSync(OUT, plan + '\n');
console.log(`Plan written: ${OUT} (${plan.length} characters, ${Math.round((Date.now() - started) / 1000)} s; usage ${JSON.stringify(usage)})`);
if (plan.length > MAX_CHARS) console.log(`Note: the plan is longer than the ${MAX_CHARS} characters asked for. run.mjs sends it whole.`);
console.log(`Next run: node run.mjs ... --instructions ${OUT}${opts['--seed'] !== undefined ? ` --seed ${opts['--seed']}` : ''}`);
