// Descriptions fixed before inference. The scorer was strengthened after review;
// assertions are never sent to Qwen and are not a complete tactics oracle.
import { createRequire } from 'node:module';
const DBN = createRequire(import.meta.url)('../../src/dbn-headless.js');
export const cases = [
  {
    id: 'away-retreat',
    description: 'Eight a side. Call this Away, Maya. We hold balls at 4, 5 and 6; they hold 2, 4 and 6. Only their loaded attackers come to the line and their 4 fakes once. Then their 4 throws at our 2, who dodges. As all three attackers fall back to deep, our three holders step up halfway (deep) and Maya, our 6, hits their 4 on the run. Nobody else throws. Keep the advance, their retreat, and Maya\'s counter simultaneous.',
    players: 8, balls: { us: [4,5,6], them: [2,4,6] },
    throws: ['them4>us2:dodge','us6>them4:hit'], simultaneous: { shot: 'us6>them4:hit', us: [4,5,6], them: [2,4,6], depth: 'deep' },
    after: ['them4>us2:dodge','us6>them4:hit'], fakeCounts: { them4:[1,1] }, onlyMovers:{us:[4,5,6],them:[2,4,6]},
  },
  {
    id: 'mirror-middle',
    description: 'Mirror against one throw, eight a side. Our loaded players are 1 left, 4 middle, 7 right. Their loaded players are 2, 4, 6. Their holders advance to the line; then their middle, 4, throws at our 4, who dodges. While those attackers retreat to deep, our three holders advance to deep and ONLY our middle 4 throws at their 4 and hits. Left and right retain their balls. It is a positional match, not the nearest defender.',
    players: 8, balls: { us: [1,4,7], them: [2,4,6] },
    throws: ['them4>us4:dodge','us4>them4:hit'], simultaneous: { shot: 'us4>them4:hit', us: [1,4,7], them: [2,4,6], depth: 'deep' },
    after: ['them4>us4:dodge','us4>them4:hit'], onlyMovers:{us:[1,4,7],them:[2,4,6]},
  },
  {
    id: 'three-ball-outsides',
    description: 'Eight a side, three-ball Outsides 4, 1. Our holders are 1, 4 and 8; their holders are 3 and 7. Only our holders huddle, then fan to the front line. All three pump fake once together. In the next beat, our outside holders 1 and 8 throw together at their 4 and hit. Our middle holder 4 does not throw. Nobody on their team attacks.',
    players: 8, balls: { us: [1,4,8], them: [3,7] },
    throws: ['us1>them4:hit','us8>them4:hit'], volley: true, fakeBefore: [1,4,8], fakeCounts:{us1:[1,1],us4:[1,1],us8:[1,1]}, onlyMovers: { us: [1,4,8], them: [] },
  },
  {
    id: 'six-player-cover',
    description: 'Six players on each side. A training adaptation called Cover and Retreat. Ruleset usad-foam-2026, adapted from british-cloth-5ball. Requires 4-6 live players for us and 1-6 for them, exactly 4 balls for us and 0-2 for them, burden on us, at least 3 seconds left on the throw clock, blocking allowed, opponents holding. Start with our 2,3,4,6 loaded and their 1,5 loaded. Our four holders take the line. Our 2 and 4 throw together at their 5, who dodges; our 3 and 6 hold and fake as cover. Then our 2 and 4 go to the back while 3 and 6 still cover. Only after that do 3 and 6 go back, retaining their balls. Nobody else moves or throws.',
    players: 6, balls: { us: [2,3,4,6], them: [1,5] },
    throws: ['us2>them5:dodge','us4>them5:dodge'], volley: true,
    onlyMovers: { us: [2,3,4,6], them: [] }, retreatOrder: [[2,4],[3,6]], fakeCounts:{us3:[1,2],us6:[1,2]},
    conditions: { livePlayers: { us: { min:4,max:6 }, them: { min:1,max:6 } }, balls: { us: { min:4,max:4 }, them: { min:0,max:2 } }, burden: 'us', throwClock: { min:3,max:null }, blocking: 'allowed', opponentState: 'holding' },
    ruleset: 'usad-foam-2026', adaptedFrom: 'british-cloth-5ball',
  },
  {
    id: 'no-blocking-counter',
    description: 'Six a side. No blocking is allowed. Our only loaded player is 2; their only loaded player is 5. Their 5 goes to the line, then throws at our 2 who dodges without using a ball to block. On the next beat, while their 5 retreats to deep, our 2 advances to deep and throws at their 5, hitting them. Require at least one live player and one held ball on our side, and opponent state attacking. Do not move anyone else.',
    players: 6, balls: { us: [2], them: [5] }, throws: ['them5>us2:dodge','us2>them5:hit'],
    simultaneous: { shot: 'us2>them5:hit', us: [2], them: [5], depth: 'deep' }, after: ['them5>us2:dodge','us2>them5:hit'],
    onlyMovers: { us: [2], them: [5] }, noBlocks: true,
    conditions: { livePlayers: { us: { min:1,max:null } }, balls: { us: { min:1,max:null } }, blocking: 'no-blocking', opponentState: 'attacking' },
  },
  {
    id: 'pass-then-throw',
    description: 'Eight a side. Start with a ball at our 4 and one at their 3. Our 4 passes to our 6. Only after receiving that pass does our 6 step to the line. On the following beat our 6 throws at their 3, who dodges. Our 4 does not throw or move; nobody else moves. Name this Wing handoff.',
    players: 8, balls: { us: [4], them: [3] }, throws: ['us6>them3:dodge'], onlyMovers: { us: [6], them: [] }, passBefore: 'us4>us6',
  },
  {
    id: 'away-revision', previous: 'away-retreat', revisionTarget:{from:'us6',to:{team:'them',n:2}},
    description: 'Keep everything the same, including Maya as our counter-thrower and the counter happening during their retreat. Change only Maya\'s target from their 4 to their 2. Maya still hits. Their opening throw is still their 4 at our 2, dodged.',
    players: 8, balls: { us: [4,5,6], them: [2,4,6] }, throws: ['them4>us2:dodge','us6>them2:hit'],
    simultaneous: { shot: 'us6>them2:hit', us: [4,5,6], them: [2,4,6], depth: 'deep' }, after: ['them4>us2:dodge','us6>them2:hit'], fakeCounts:{them4:[1,1]}, onlyMovers:{us:[4,5,6],them:[2,4,6]},
  },
];

const key = (p) => p.team + p.n;
const shot = (t) => key(t.from) + '>' + key(t.to) + ':' + (t.outcome === 'dodged' ? 'dodge' : t.outcome || 'hit');
const same = (a,b) => JSON.stringify(a) === JSON.stringify(b);
function before(play, beat, team, n) {
  let p = play.setup[team].find((p)=>p.n===n);
  let y = p?.y;
  for (const s of play.steps.slice(0,beat)) for (const m of s.moves||[]) if(m.team===team && m.n===n) y=m.to[1];
  return y;
}
function normalized(value) {
  if (Array.isArray(value)) return value.map(normalized);
  if (value && typeof value==='object') return Object.fromEntries(Object.keys(value).sort().filter((k)=>!['desc','description','label','summary'].includes(k)).map((k)=>[k,normalized(value[k])]));
  return value;
}
export function assess(play, spec, previous) {
  const checks = [];
  const check = (name, pass) => checks.push({ name, pass: !!pass });
  check('players per side', play.setup.us.length === spec.players && play.setup.them.length === spec.players);
  for (const team of ['us','them']) check(team + ' starts with requested holders', same(play.setup[team].filter((p) => p.ball).map((p) => p.n).sort((a,b)=>a-b), spec.balls[team]));
  const shots = play.steps.flatMap((s,i) => (s.throws || []).map((t) => ({ id:shot(t), beat:i })));
  check('exact throwers, targets and outcomes; no extra throws', same(shots.map((t)=>t.id).sort(), [...spec.throws].sort()));
  const beat = (id) => shots.find((t) => t.id === id)?.beat ?? -1;
  if (spec.after) check('response happens after the incoming throw', beat(spec.after[0]) >= 0 && beat(spec.after[1]) > beat(spec.after[0]));
  if (spec.after) {
    const approach = play.steps.findIndex((s)=>spec.balls.them.every((n)=>(s.moves||[]).some((m)=>m.team==='them' && m.n===n && m.to[1]===42)));
    check('attackers approach before incoming throw', approach >= 0 && approach < beat(spec.after[0]));
  }
  if (spec.volley) check('volley releases together', new Set(shots.map((t)=>t.beat)).size === 1);
  if (spec.simultaneous) {
    const moves = play.steps[beat(spec.simultaneous.shot)]?.moves || [];
    for (const team of ['us','them']) check(team + ' moves in the required direction during counter', spec.simultaneous[team].every((n) => moves.some((m) => {
      const previousDistance=Math.abs(before(play,beat(spec.simultaneous.shot),team,n)-50), nextDistance=Math.abs(m.to[1]-50);
      return m.team === team && m.n === n && m.to[1] === (team === 'us' ? 75 : 25) && (team==='us' ? nextDistance<previousDistance : nextDistance>previousDistance);
    })));
  }
  if (spec.onlyMovers) for (const team of ['us','them']) check(team + ' no unrequested movers', play.steps.every((s) => (s.moves || []).every((m) => m.team !== team || spec.onlyMovers[team].includes(m.n))));
  if (spec.fakeBefore) {
    const f = play.steps.findIndex((s) => spec.fakeBefore.every((n) => (s.fakes || []).some((p)=>p.team === 'us' && p.n === n && p.reps === 1)));
    check('all holders fake once immediately before release', f >= 0 && f+1 === Math.min(...shots.map((t)=>t.beat)));
    const line = play.steps.findIndex((s)=>spec.fakeBefore.every((n)=>(s.moves||[]).some((m)=>m.team==='us' && m.n===n && m.to[1]===58)));
    const huddleMoves=DBN.parse('[Players "'+spec.players+'"]\n1. U'+spec.fakeBefore.join('')+'-huddle').steps[0].moves;
    const huddle = play.steps.findIndex((s)=>huddleMoves.every((expected)=>(s.moves||[]).some((m)=>m.team===expected.team && m.n===expected.n && same(m.to,expected.to))));
    check('gather then advance then fake', huddle >= 0 && line > huddle && f > line);
  }
  if (spec.retreatOrder) {
    const retreat = (group) => play.steps.findIndex((s) => group.every((n) => (s.moves || []).some((m)=>m.team === 'us' && m.n === n && m.to[1] === 95)));
    check('throwers retreat before cover players', retreat(spec.retreatOrder[0]) > Math.max(...shots.map((t)=>t.beat)) && retreat(spec.retreatOrder[1]) > retreat(spec.retreatOrder[0]));
    const release = Math.min(...shots.map((t)=>t.beat));
    const advance = play.steps.findIndex((s)=>spec.balls.us.every((n)=>(s.moves||[]).some((m)=>m.team==='us' && m.n===n && m.to[1]===58)));
    check('all holders advance before release', advance>=0 && advance<release);
    check('cover players fake on release and hold line through thrower retreat', spec.retreatOrder[1].every((n)=>(play.steps[release]?.fakes||[]).some((f)=>f.team==='us' && f.n===n) && before(play,retreat(spec.retreatOrder[0])+1,'us',n)===58));
  }
  if (spec.noBlocks) check('no blocking actions', play.steps.every((s) => !(s.blocks || []).length));
  if (spec.passBefore) {
    const passBeat = play.steps.findIndex((s)=>(s.passes||[]).some((p)=>key(p.from)+'>'+key(p.to)===spec.passBefore));
    const moveBeat = play.steps.findIndex((s)=>(s.moves||[]).some((m)=>m.team==='us' && m.n===6 && m.to[1]===58));
    check('pass then advance then throw on the following beat', passBeat >= 0 && moveBeat > passBeat && beat(spec.throws[0]) === moveBeat+1);
  }
  const counts = {};
  for (const s of play.steps) for (const f of s.fakes || []) counts[key(f)]=(counts[key(f)]||0)+(f.reps||1);
  check('no unrequested fakes or repetitions', Object.keys(counts).every((k)=>spec.fakeCounts?.[k] && counts[k]<=spec.fakeCounts[k][1]) && Object.entries(spec.fakeCounts||{}).every(([k,r])=>(counts[k]||0)>=r[0]));
  for (const type of ['blocks','catches','grabs','returns','outs']) check('no unrequested '+type, play.steps.every((s)=>!(s[type]||[]).length));
  const passes=play.steps.flatMap((s)=>(s.passes||[]).map((p)=>key(p.from)+'>'+key(p.to)));
  check('exact requested passes only',same(passes,spec.passBefore?[spec.passBefore]:[]));
  for (const name of new Set([...Object.keys(play.conditions||{}),...Object.keys(spec.conditions||{})])) check('condition ' + name, same(play.conditions?.[name], spec.conditions?.[name]));
  for (const name of ['ruleset','adaptedFrom']) check(name + ' not invented or lost', play[name] === spec[name]);
  if (spec.revisionTarget) {
    const expected=previous && structuredClone(previous);
    if (expected) for(const s of expected.steps) for(const t of s.throws||[]) if(key(t.from)===spec.revisionTarget.from) t.to=spec.revisionTarget.to;
    check('revision preserves everything except requested target and descriptive wording', !!expected && same(normalized(play),normalized(expected)));
  }
  return { passed: checks.every((c)=>c.pass), checks };
}
