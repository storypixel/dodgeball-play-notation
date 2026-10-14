import { readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { cases, assess } from './cases.mjs';
import { cases as variations } from './variations.mjs';
if (!process.argv[2]) throw new Error('Usage: node experiments/qwen/rescore.mjs report.json');
const path = process.argv[2];
const report = JSON.parse(await readFile(path,'utf8'));
report.rescored = { at: new Date().toISOString(), note:'Reassessed saved model output; no additional inference. Corrected dodged mapping and added reviewed negative tests for extras, real movement, required phases, following beat and revision preservation.', assessorSHA256:createHash('sha256').update(await readFile(new URL('./cases.mjs',import.meta.url))).digest('hex') };
for (const result of report.results) if (result.play) {
  result.originalSemantics = result.semantics;
  const spec=[...cases,...variations].find((c)=>c.id===result.id);
  result.semantics = assess(result.play,spec,spec.previous ? report.results.find((r)=>r.id===spec.previous)?.play : undefined);
}
report.summary.semanticPass = report.results.filter((r)=>r.semantics?.passed).length;
const output = path.replace(/\.json$/,'.rescored.json');
await writeFile(output,JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify({ output, summary:report.summary, failures:report.results.map((r)=>({id:r.id,failures:r.semantics?.checks.filter((c)=>!c.pass).map((c)=>c.name)})) }));
