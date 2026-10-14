import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const DBN = require('../../src/dbn-headless.js');

export const BASE = 'http://100.71.215.30:8000/v1';
export const MODEL = 'Qwen3-Coder-Next-4bit';
const root = new URL('../../', import.meta.url);

export async function buildPrompt() {
  const files = ['NOTATION.md', 'examples/home.dbn', 'examples/insides.dbn', 'examples/pitch-back.dbn', 'examples/away.dbn', 'examples/mirror.dbn'];
  const parts = [];
  for (const name of files) parts.push(await readFile(new URL(name, root), 'utf8'));
  return [
    'Convert a coach\'s dodgeball description into DBN using the specification below.',
    'Reply with ONLY DBN. No markdown fences, explanations, or thinking text.',
    'Use the stated lineup, ball holders, roles, targets, timing, and prerequisites exactly.',
    'Do not invent extra throws, hits, rulesets, adaptations, or tournament certification.',
    'Actions on the same numbered beat are simultaneous. Preserve before/after/during relations.',
    'A counter during retreat must share the retreat beat, not wait for the attackers to finish retreating.',
    'Only explicitly acting players move. Do not make unmentioned teammates join an attack.',
    'Prefer named formations. Keep captions short and concrete. Quote tag values safely.',
    'For a revision, preserve the previous play except for the requested changes.',
    'The full current DBN specification follows:', parts[0],
    'Five approved reference plays follow. Home is a PRE-counter. Away and Mirror respond AFTER the incoming throw, DURING the retreat. They are not interchangeable.', ...parts.slice(1),
    'FINAL CHECKLIST FOR THIS REQUEST (not the examples):',
    '1. Split temporal clauses before writing: THEN, AFTER, ONLY AFTER, and FOLLOWING BEAT require a new numbered beat. Do not combine an approach with a later throw, or an incoming throw with the response after it.',
    '2. WHILE, AS, DURING, and TOGETHER mean the relevant actions share exactly one beat. A retreat-and-counter beat contains both teams\' movement plus the counter-throw.',
    '3. Copy only explicitly requested metadata. Never infer Ruleset, AdaptedFrom, Burden or ThrowClock from team size, play name, or an example.',
    '4. Translate every requested prerequisite: live players -> RequiresPlayers; held balls -> RequiresBalls; no blocking -> Blocking "no-blocking". "At least one" is 1+. Do not drop prerequisites.',
    '5. Confirm the initial ball holders, every thrower/target/outcome, and the order of all actions. Keep unmentioned teammates still. Output only the finished DBN.',
  ].join('\n\n');
}

export function validate(text) {
  if (typeof text !== 'string' || !text.trim()) throw new Error('Qwen returned empty notation');
  if (text.length > 20000) throw new Error('Notation exceeds the prototype limit');
  const play = DBN.parse(text, { maxPlayers: 20, maxSteps: 50 });
  if (!play.steps.length) throw new Error('Notation must contain at least one step');
  return play;
}

export async function generate(description, { previous, fetch = globalThis.fetch } = {}) {
  if (typeof description !== 'string' || !description.trim() || description.length > 4000)
    throw new Error('Enter a description between 1 and 4000 characters');
  const prompt = await buildPrompt();
  const messages = [{ role: 'system', content: prompt }];
  if (previous) { validate(previous); messages.push({ role: 'assistant', content: previous }); }
  messages.push({ role: 'user', content: description });
  const attempts = [], started = performance.now();
  for (let i = 0; i < 2; i++) {
    const at = performance.now();
    const response = await fetch(BASE + '/chat/completions', {
      method: 'POST', headers: { 'content-type': 'application/json' },
      signal: AbortSignal.timeout(180000),
      body: JSON.stringify({ model: MODEL, messages, temperature: 0, max_tokens: 3000, stream: false }),
    });
    if (!response.ok) throw new Error('Laptop Qwen returned HTTP ' + response.status + '; no fallback was used');
    const body = await response.json();
    if (body.model !== MODEL) throw new Error('Unexpected model: ' + String(body.model));
    const choice = body.choices?.[0];
    if (choice?.finish_reason === 'length') throw new Error('Qwen output was truncated; not accepted as a play');
    const raw = choice?.message?.content;
    const text = typeof raw === 'string' ? raw.trim().replace(/^```(?:dbn)?\s*\n([\s\S]*?)\n?```$/i, '$1').trim() : '';
    const attempt = { text, milliseconds: Math.round(performance.now() - at), usage: body.usage || null, finishReason: choice?.finish_reason };
    attempts.push(attempt);
    try {
      const play = validate(text);
      return { dbn: text, play, model: MODEL, endpoint: BASE, milliseconds: Math.round(performance.now() - started), attempts };
    } catch (error) {
      attempt.parseError = error.message;
      if (i === 1) throw new Error('Qwen failed canonical validation twice: ' + error.message);
      messages.push({ role: 'assistant', content: text });
      messages.push({ role: 'user', content: 'Your notation failed validation: ' + error.message + '\nFix only the notation error. Preserve the requested tactic. Reply with only corrected DBN.' });
    }
  }
}
