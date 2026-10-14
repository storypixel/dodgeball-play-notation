# Local Qwen Feasibility Proof

This is an isolated experiment, not the public converter. Sam approved testing
natural-language generation on his laptop before deciding on public hosting.
Nothing here fine-tunes model weights, changes production routes, or calls a
hosted fallback. The public form and copy-prompt composer are unchanged.

## Result

Selected model: `Qwen3-Coder-Next-4bit` on the existing laptop oMLX endpoint.
The initial prompt used the current DBN spec and three approved examples. All
seven initial outputs parsed, but only two passed the final explicit-intent checks.

One prompt revision added the approved Away/Mirror examples and stronger temporal
and metadata instructions. The revised trial produced:

| Suite | First-pass valid DBN | Explicit-intent checks |
| --- | --- | --- |
| Seven development descriptions, including one conversational revision | 7/7 | 5/7 |
| Three additional number/name/tactic variations | 3/3 | 2/3 |
| Combined | 10/10 | 7/10 |

Revised requests took 3.057-6.016 seconds (median 4.464 seconds). The first request
of the initial run took 73.141 seconds; the experiment did not isolate why.
Do not promise uniformly warm response times.

The revised Away play correctly throws during the opponents' retreat, not before
their throw or after their retreat. A follow-up requesting only a target change
preserved the rest of the parsed play, allowing descriptive wording to change.
All ten revised/variation outputs render and animate in the canonical engine.

Remaining observed mistakes:

- Mirror copied an unrequested opponent pump fake from its reference example.
- The no-block counter combined approach/release, invented a tournament ruleset,
  and changed/added player and ball requirements.
- Short clock cover added a second fake during retreat that was not requested.

## What This Does Not Prove

This is a small developer-authored test, not a general accuracy estimate. The
prompt was improved after seeing the seven development results. Three variations
were written before reading the second trial's output, but share tactical families.
Descriptions were explicit; short, ambiguous courtside language remains untested.
No training, blind user study, concurrent-load trial or public-serving test ran.
Parser validity and successful animation do not establish tactical correctness
or tournament legality. The scorer checks selected explicit requirements, not
all possible semantic differences. Human approval remains necessary.

Independent review found scorer gaps around stationary/wrong-direction moves,
huddle geometry, immediate succession, required phases, extra passes, and revision
preservation. Negative tests were added for those fixes. Huddle expectations now
come from the canonical parser, not a loose depth approximation. The final
assessments also reject extra fakes/prerequisites.
Original outputs/reports are preserved; `report.rescored.json` files and the
combined result contain the corrected offline assessments. No new inference was
used to make the rescore pass.

## Evidence

- `results/review.html`: standalone animated review of all ten final outputs.
- `results/report.json`: combined final assessments and timings.
- `runs/2026-10-05T03-19-32-457Z/`: initial prompt and seven outputs.
- `runs/2026-10-05T03-24-13-993Z/`: revised prompt and seven outputs.
- `runs/2026-10-05T03-25-58-799Z/`: three variations, same revised prompt.
- `runs/2026-10-05T03-16-35-237Z/`: sandbox-denied network attempt; no model output.

Each successful run stores model identity, prompt hash, source prompt, descriptions,
DBN, parsed play, token usage, latency, and individual intent checks. The scorer
was strengthened after review, so final rescores identify its current hash.
The reports are local experimental records, not an approved training corpus.

## Run Locally

```sh
node --test experiments/qwen/client.test.mjs experiments/qwen/cases.test.mjs
node experiments/qwen/evaluate.mjs
node experiments/qwen/evaluate.mjs --variations
node experiments/qwen/rescore.mjs path/to/report.json
node experiments/qwen/review.mjs path/to/report.rescored.json
```

Inference requires the authorized laptop on the private network. A missing model,
HTTP failure, timeout or truncated output fails explicitly. No API key is read.
The client validates with the canonical parser and allows one syntax-repair call.
Semantic expectation data is never sent to the model. No global defaults change.

## Recommended Next Slice

Make description -> preview -> correction the primary local experience. Show
assumptions and ask when missing information changes the tactic. Extract and
check prerequisites separately so example metadata cannot silently become rules.
Collect separately reviewed description/DBN correction pairs with approval;
keep evaluation examples out of future training. Compare a fine-tuned adapter
against this baseline and new held-out cases before considering public service.
No training job or production deployment is approved by this experiment alone.
