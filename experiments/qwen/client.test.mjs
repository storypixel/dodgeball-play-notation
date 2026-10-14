import assert from 'node:assert/strict';
import { test } from 'node:test';

test('local Qwen client exists separately from the production converter', async () => {
  const fs = await import('node:fs');
  assert.ok(fs.existsSync(new URL('./client.mjs', import.meta.url)));
});

test('uses the selected laptop model, live repo spec, and bounded canonical validation', async () => {
  const { generate, MODEL, BASE, buildPrompt, validate } = await import('./client.mjs');
  assert.equal(MODEL, 'Qwen3-Coder-Next-4bit');
  assert.equal(BASE, 'http://100.71.215.30:8000/v1');
  assert.match(await buildPrompt(), /RequiresPlayers/);
  assert.match(await buildPrompt(), /No magic/);
  assert.throws(() => validate(''), /empty/);
  assert.throws(() => validate('[Players "100000000"] 1. U1-line'), /20 players/);
  const requests = [];
  const fetch = async (url, options) => {
    requests.push({ url, ...options, body: JSON.parse(options.body) });
    return Response.json({ model: MODEL, choices: [{ finish_reason: 'stop', message: { content: '[Play "Probe"]\n1. U1-line' } }], usage: { completion_tokens: 12 } });
  };
  const out = await generate('Player one steps up.', { fetch });
  assert.equal(out.play.name, 'Probe');
  assert.equal(out.attempts.length, 1);
  assert.equal(requests[0].url, BASE + '/chat/completions');
  assert.equal(requests[0].body.model, MODEL);
  assert.equal(requests[0].headers.authorization, undefined);
  assert.ok(requests[0].signal);
});

test('repairs parser errors once but never changes provider', async () => {
  const { generate, MODEL } = await import('./client.mjs');
  const requests = [];
  const fetch = async (_url, options) => {
    requests.push(JSON.parse(options.body));
    return Response.json({ model: MODEL, choices: [{ finish_reason: 'stop', message: { content: requests.length === 1 ? 'bad notation' : '[Play "Repaired"]\n1. U1-line' } }] });
  };
  const out = await generate('Player one steps up.', { fetch });
  assert.equal(out.attempts.length, 2);
  assert.match(requests[1].messages.at(-1).content, /failed/);
  let calls = 0;
  await assert.rejects(generate('A play', { fetch: async () => { calls++; return new Response('offline', { status: 503 }); } }), /503/);
  assert.equal(calls, 1);
});

test('refinement includes the previous play and rejects empty or truncated model output', async () => {
  const { generate, MODEL } = await import('./client.mjs');
  const previous = '[Play "Original"]\n1. U1-line';
  let request;
  await assert.rejects(generate('Change the target.', { previous, fetch: async (_url, options) => {
    request = JSON.parse(options.body);
    return Response.json({ model: MODEL, choices: [{ finish_reason: 'length', message: { content: previous } }] });
  } }), /truncated/);
  assert.ok(request.messages.some((m) => m.role === 'assistant' && m.content === previous));
  await assert.rejects(generate(''), /description/);
  await assert.rejects(generate('A play', { fetch: async () => Response.json({ model: 'another-model', choices: [] }) }), /model/);
});
