# Balanced parallel batch Chat A — 30 questions

Baseline: 1225 imported rows on feat/photo-quiz-next-1000-20261210 (snapshot at branch creation). This independent branch avoids overwriting the parallel wave files. 30 distinct countries/regions, 5 per domain and 10 per grade. All rows reuse matching locally pinned assets and carry JA/EN options and explanations. Exact normalized JA/EN duplicates checked against baseline, not full semantic duplicates. Photo metadata and license recorded from existing registry; no new visual inspection, live HTTP check, independent fact-source review, or runtime build performed in this tool. Questions with hypothetical timings explicitly state the scenario. Do not deploy until integrated and tested.

Domains: {"place":5,"thinkConnect":5,"language":5,"japanConnection":5,"time":5,"lifeCulture":5}
Grades: {"elementary":10,"high":10,"middle":10}
