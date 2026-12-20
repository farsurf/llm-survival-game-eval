# We expected Claude to top our game eval. Opus lost to GPT-6.3 and DeepSeek 1214

[![Claude vs GPT: Claude Fable 5.2 3rd, Claude Opus 5.5 6th, GPT-6.2 Astra 1st, GPT-6.3 Astra 2nd. Open the full report.](assets/report-banner.jpg)](https://ktlo-eval.farsurf.com/results/)

**[Read the full report, with a side-by-side replay of all 21 runs →](https://ktlo-eval.farsurf.com/results/)**

Seven AI models each played the same zombie survival game, **Keep the Lights On: Zombie Town**
([play today's public version](https://ktlo.farsurf.com), which has changed since), alone, for 30 minutes of game time,
on three maps. This repository holds
everything behind the results: the system prompt word for word, the decision logs of all 21 runs, the results
table, the full recordings, and a kit to run your own model the same way on a frozen copy of a later version.

Results page: **https://ktlo-eval.farsurf.com/**

## Results

Score = the day shown on the game's HUD when the 30 minutes run out. A run that ends in death ranks below any run that
survives.

| Model | Map 4242 | Map 1001 | Map 7777 | Average |
|---|---|---|---|---|
| GPT-6.2 Astra | 28 | 26 | 26 | 26.7 |
| GPT-6.3 Astra | 27 | 28 | 23 | 26.0 |
| Claude Fable 5.2 | 25 | 21 | 21 | 22.3 |
| DeepSeek V4.1 Flash 1017 | 20 | 22 | 18 | 20.0 |
| DeepSeek V4.1 Flash 1214 | 18 | 19 | 16 | 17.7 |
| Claude Opus 5.5 | 16 | 17 | 16 | 16.3 |
| Gemini 4 Carbon | died on day 7 | died on day 6 | died on day 11 | died on all three |

DeepSeek V4.1 Flash 1017 is version V4.1-Flash-1017, run on 12 December 2026, before V4.1-Flash-1214 was released.
DeepSeek V4.1 Flash 1214 is version V4.1-Flash-1214, run on 14-15 December 2026 on a pinned copy of the same game
version as the other runs, with the same setup.

Multiplier, decisions, tokens and cost of every run are in [`results.csv`](results.csv).

## Method in one line

Same game, same three maps (seeds 4242, 1001, 7777), same ~21,000-word rulebook and task given to every model before
every decision, thinking level "low" for every model, the game paused while the model was thinking, one run per
model per map: 21 runs.

Each surviving run lived through the same seven real days; the score differs by the day multiplier, which rises when the
player adds beds or finishes serum steps, the first of which is rescuing the missing scientist. Three maps and one run per
model per map show a clear spread, not a statistical ranking.

## What is in this repository

| Path | Contents |
|---|---|
| [`prompts/`](prompts/) | The system prompt every model was given in the 21 runs, word for word: the manual (`manual.txt`), the player's guide (`guide.md`) and the task (`task.txt`), and how they are put together. |
| [`logs/`](logs/) | The decision logs of the 21 runs, one JSON line per decision: what the model chose, the short reason it wrote, the game state, token usage. Fields are described in [`logs/README.md`](logs/README.md). |
| [`results.csv`](results.csv) | One row per run: model, map, day reached, alive at the end or died, multiplier, decisions, tokens, cost, and the names of its log and recording. |
| [`kit/`](kit/) | The reproduction kit: run your own model on a frozen copy of a later version of the game, with that copy's rulebook and the same task and turn-taking rules. |
| [Releases](../../releases) | Full recordings of the 21 runs, start to finish (MP4, about 5.5 GB in all), and `kit.zip`. |

## Run your own model

**Which version you play.** The kit plays a frozen copy of the game, https://ktlo.farsurf.com/pin8d01/ (the release of
18 December 2026), not the public game linked at the top, which keeps changing. The 21 published runs were played on an
earlier version, the game as it was on 11 December 2026: the serum steps and circuit boards worked differently then, and
so did the rulebook. Do not compare a score from the kit with the table above. Scores from the kit are comparable with
each other when both runs were played on the frozen copy after its fix of 19 December 2026, 18:45 UTC.

**If your kit folder has no `review.mjs`, it is an old kit: download it again.** Old kits played the public game.

The kit needs Node 18 or newer, a desktop browser and an API key for your model (any OpenAI-compatible service, or
Claude's API). Nothing else to install.

1. Get the kit: download `kit.zip` from the [latest release](../../releases), or clone this repository and open the
   `kit` folder.
2. Set your key: `export PILOT_API_KEY=your-key`.
3. Start it: `node run.mjs --api https://api.openai.com/v1/chat/completions --model MODEL_NAME`
   (or `node run.mjs --provider anthropic --model MODEL_NAME`). Add `--seed 1001` or `--seed 7777` for the other maps.
4. Open the game address it prints. The first time, sign in with a free account, redeem the tester code `KTLO-OPEN`,
   then choose "Advanced: connect your own model" and "Use my own model". The code works until 15 January 2027; it
   unlocks using your own model and gives no AI points.
5. Start the game as the kit tells you. After 30 game minutes it prints the day reached and writes a log, described in
   [`kit/README.txt`](kit/README.txt) under THE LOG.

To carry lessons from one run into the next, `node review.mjs` has your model read its own logs outside the game and
write a short plan, which you then give the next run with `--instructions` (one model call; with one log, about 1% of
the tokens a run sends). See [`kit/README.txt`](kit/README.txt).

If you hand work to a coding agent (Claude Code, Codex, Devin and others), open it in this repository or the `kit`
folder and say "review my last run and play again": `AGENTS.md` points it to the steps in
[`kit/skills/review-loop/SKILL.md`](kit/skills/review-loop/SKILL.md). In Claude Code you can also install them as a
plugin: `/plugin install ktlo-model-eval --marketplace farsurf/llm-survival-game-eval` (older versions:
`/plugin marketplace add farsurf/llm-survival-game-eval`, then `/plugin install ktlo-model-eval@farsurf-ktlo-eval`).

The game pauses while your model answers, as it did in the 21 published runs. Step-by-step instructions, our exact
settings per model, costs to expect, and how to use your own prompt are in [`kit/README.txt`](kit/README.txt).

## License

- Code (`kit/run.mjs`, `kit/review.mjs`, `kit/brain.cjs`): MIT.
- Prompts, logs, results, documentation and the recordings: CC BY 4.0. Free to use, including commercially, with credit
  to the game and a link back to https://ktlo-eval.farsurf.com/.

See [`LICENSE`](LICENSE).

## Contact

hi@farsurf.com
