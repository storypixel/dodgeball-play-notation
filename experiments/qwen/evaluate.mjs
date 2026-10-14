import { mkdir, writeFile, readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { cases as originalCases, assess } from './cases.mjs';
import { generate, buildPrompt, MODEL, BASE } from './client.mjs';

const stamp = new Date().toISOString().replace(/[:.]/g, '-');
const variant = process.argv.includes('--variations');
const cases = variant ? (await import('./variations.mjs')).cases : originalCases;
const destination = new URL('./runs/' + stamp + '/', import.meta.url);
await mkdir(destination, { recursive: true });
const prompt = await buildPrompt();
const report = { started: new Date().toISOString(), suite:variant?'unseen-variations':'development-cases', model: MODEL, endpoint: BASE, temperature:0, promptSHA256:createHash('sha256').update(prompt).digest('hex'), casesSHA256:createHash('sha256').update(JSON.stringify(cases)).digest('hex'), assessorSHA256:createHash('sha256').update(await readFile(new URL('./cases.mjs',import.meta.url))).digest('hex'), training:false, results:[] };
await writeFile(new URL('prompt.txt',destination), prompt);
console.log('Run: ' + destination.pathname);
for (const item of cases) {
  console.log('Generating ' + item.id + '...');
  const previous = item.previous ? report.results.find((r)=>r.id===item.previous)?.dbn : undefined;
  if (item.previous && !previous) { report.results.push({ id:item.id, description:item.description, error:'Missing prior play for revision' }); continue; }
  try {
    const generated = await generate(item.description, { previous });
    const semantics = assess(generated.play, item, item.previous ? report.results.find((r)=>r.id===item.previous)?.play : undefined);
    report.results.push({ id:item.id, description:item.description, ...generated, semantics });
    await writeFile(new URL(item.id+'.dbn',destination), generated.dbn+'\n');
    console.log(JSON.stringify({ id:item.id, seconds:generated.milliseconds/1000, attempts:generated.attempts.length, semanticPass:semantics.passed, failures:semantics.checks.filter((c)=>!c.pass).map((c)=>c.name) }));
  } catch (error) {
    report.results.push({ id:item.id, description:item.description, error:error.message });
    console.error(item.id + ': ' + error.message);
    // An unavailable laptop is not permission to silently switch providers.
    if (/fetch failed|HTTP|Unexpected model|abort|timeout/i.test(error.message)) break;
  }
  await writeFile(new URL('report.json',destination), JSON.stringify(report,null,2)+'\n');
}
report.finished = new Date().toISOString();
report.summary = { total:cases.length, completed:report.results.length, parsed:report.results.filter((r)=>r.play).length, firstPass:report.results.filter((r)=>r.play && r.attempts.length===1).length, semanticPass:report.results.filter((r)=>r.semantics?.passed).length };
await writeFile(new URL('report.json',destination), JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify(report.summary));
