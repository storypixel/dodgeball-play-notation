import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { cases, assess } from './cases.mjs';
const DBN = createRequire(import.meta.url)('../../src/dbn-headless.js');
const away = DBN.parse(await readFile(new URL('../../examples/away.dbn',import.meta.url),'utf8'));

test('canonical Away passes and a late counter fails despite valid DBN', () => {
  assert.equal(assess(away,cases[0]).passed, true);
  const late = structuredClone(away);
  const throws = late.steps[2].throws;
  delete late.steps[2].throws;
  late.steps.push({ dur:1, throws });
  assert.equal(assess(late,cases[0]).passed, false);
});

test('wrong targets, extra shots, wrong roster and invented rulesets fail', () => {
  for (const change of [
    (p)=>p.steps[2].throws[0].to.n=2,
    (p)=>p.steps[2].throws.push(p.steps[2].throws[0]),
    (p)=>p.setup.us.pop(),
    (p)=>p.ruleset='invented-league',
    (p)=>p.setup.us[0].ball=true,
  ]) { const play = structuredClone(away); change(play); assert.equal(assess(play,cases[0]).passed,false); }
});

test('unrequested fakes and prerequisites fail even if the main throw sequence matches', () => {
  const fake = structuredClone(away);
  fake.steps[0].fakes.push({team:'us',n:1,reps:1});
  assert.equal(assess(fake,cases[0]).passed,false);
  const invented = structuredClone(away);
  invented.conditions = {burden:'us'};
  assert.equal(assess(invented,cases[0]).passed,false);
});

test('repeating a completed retreat on the counter beat is not movement during the counter', () => {
  const stationary = structuredClone(away);
  stationary.steps.splice(2,0,{dur:1,moves:structuredClone(stationary.steps[2].moves.filter((m)=>m.team==='them'))});
  assert.equal(assess(stationary,cases[0]).passed,false);
});

test('following beat requires immediate succession after the advance', () => {
  const text='[Balls "U:4 T:3"]\n1. U4>U6\n2. U6-line\n3. U6@T3%';
  const play=DBN.parse(text);
  assert.equal(assess(play,cases[5]).passed,true);
  play.steps.splice(2,0,{dur:1});
  assert.equal(assess(play,cases[5]).passed,false);
});

test('revision allows only the requested target and descriptive text changes', () => {
  const revision=structuredClone(away); revision.steps[2].throws[0].to.n=2;
  assert.equal(assess(revision,cases[6],away).passed,true);
  revision.name='Unrequested rename';
  assert.equal(assess(revision,cases[6],away).passed,false);
});

test('a cover play must advance before throwing and fake on the release beat', async () => {
  const play=DBN.parse(await readFile(new URL('../../examples/conditions/cover-and-retreat.dbn',import.meta.url),'utf8'));
  assert.equal(assess(play,cases[3]).passed,true);
  const noAdvance=structuredClone(play); delete noAdvance.steps[0].moves;
  assert.equal(assess(noAdvance,cases[3]).passed,false);
  const noCover=structuredClone(play); delete noCover.steps[1].fakes;
  assert.equal(assess(noCover,cases[3]).passed,false);
});

test('moving forward from the back line cannot masquerade as retreat during a counter', () => {
  const play=structuredClone(away);
  play.steps.splice(2,0,{dur:1,moves:[2,4,6].map((n)=>({team:'them',n,to:[50,5]}))});
  assert.equal(assess(play,cases[0]).passed,false);
});

test('wide deep formation cannot masquerade as a huddle; fake must immediately precede release', async () => {
  const source=(await readFile(new URL('../../examples/outsides-3.dbn',import.meta.url),'utf8')).replace('T:378','T:37');
  assert.equal(assess(DBN.parse(source),cases[2]).passed,true);
  assert.equal(assess(DBN.parse(source.replace('U148-huddle','U148-deep')),cases[2]).passed,false);
  const waiting=DBN.parse(source); waiting.steps.splice(3,0,{dur:1});
  assert.equal(assess(waiting,cases[2]).passed,false);
});

test('a second pass is rejected even when the requested handoff was present', () => {
  const play=DBN.parse('[Balls "U:4 T:3"]\n1. U4>U6\n2. U6-line U6>U4\n3. U6@T3%');
  assert.equal(assess(play,cases[5]).passed,false);
});

test('frozen cases are uniquely named and revisions point to an earlier case', () => {
  const seen = new Set();
  for (const item of cases) {
    assert.equal(seen.has(item.id),false);
    if (item.previous) assert.ok(seen.has(item.previous));
    seen.add(item.id);
    assert.ok(item.description && item.throws.length);
  }
});
