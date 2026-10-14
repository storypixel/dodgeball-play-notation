# Progress

Shipped slice and approved local Qwen proof complete.
Owner: Codex thread 019efcda-002a-7130-96c7-830e1dabe887.
Notation checkout main: language feature 4a107a8 pushed and tests green.
Website checkout master: preserve three dirty Utter marketing docs.
Builder implemented and verified: live preview, conditions, step editing/reordering,
save/reload, malformed import limits, unfinished-draft recovery, shared source,
download/import, delete and blocked storage/clipboard fallbacks. Four widths pass.
Marketing built with actual court artwork, two animated examples and editable links.
Five widths pass. Screenshot review completed; artwork/text overlap corrected.
All Node suites pass, including all 15 unchanged example golden files.
No external AI calls or credentials needed.
Published builder commit 316d3c2 and website commit 0d85615; website pins 316d3c2.
Production build passed. GitHub Actions 37257828562 and Pages 37257868193 succeeded.
Both browser suites passed against production, including marketing-to-builder
navigation and the complete isolated save/share/import workflow.

Live: https://iamnotsam.com/callbook/
Builder: https://iamnotsam.com/dodgeball-play-notation/builder.html
No existing team play files were changed. Unrelated Utter docs remain untouched.
Storage is device-local; shared URLs contain the complete play, not an account ID.

Sam approved proving natural-language generation on his laptop's Qwen before
choosing public hosting. Active work is isolated in experiments/qwen/. Existing
PRODUCT.md and BRIEF.md corrections are uncommitted and must be preserved.
Use Qwen3-Coder-Next-4bit at the existing laptop oMLX endpoint; no fallback.
Evaluation will distinguish syntax, explicit tactical requirements, refinement,
latency, and human/visual review. No weight updates or production changes.

Local inference complete. Initial 7-case baseline: 7 parsed, 2 intent passes under
the final checks. One prompt revision: 7 parsed, 5 intent passes; 3 subsequent
related variations: 3 parsed, 2 intent passes. Combined final 10/10 valid DBN,
7/10 explicit-intent passes. Warm trial median 4.464 seconds, range 3.057-6.016;
initial first call 73.141 seconds. This is not a broad accuracy benchmark.
Independent reviewer Epicurus (01a10a13-728c-7002-adfb-56f02f5af858, gpt-6-astra
ultra) identified assessor gaps, fixed with negative tests and offline rescore.
Final review confirmed all four remaining counterexamples now fail assessment.
Fifteen focused Node tests pass; all ten final outputs animate in desktop/mobile
browser checks, with screenshot review and no JavaScript errors. No complete
semantic-oracle claim: human review and broader independent evaluation remain.
Evidence: experiments/qwen/results/review.html and experiments/qwen/README.md.
No public change, training job, key access, commit or push performed in this proof.
Next proposed slice: local description/preview/correction UI and separately
approved training pairs. Public hosting and any weight training remain undecided.
