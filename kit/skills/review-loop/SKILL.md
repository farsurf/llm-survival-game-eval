---
name: review-loop
description: Review a model's last run of the game Keep the Lights On and play the next run with the plan the review writes, using this kit (run.mjs, review.mjs). Use when the user asks to review a run, learn from a run, improve or retry the next run, play again with lessons from the last one, run the eval or the kit, or compare two runs of their model.
---

# Review the last run, then play the next one

The kit is the folder that holds `run.mjs`, `review.mjs` and `README.txt` (Node 18 or newer). `run.mjs` plays one run
of the game with the user's model and writes a log; `review.mjs` has the same model read logs outside the game and
write a plan for the next run. `README.txt` describes both in full. The kit may sit somewhere other than the user's
logs (for example when installed as a plugin): run the programs by their full path, from the folder that holds the logs.

## The one rule

The plan always comes from `review.mjs`. Never write, edit, shorten, translate or add to the plan yourself, and never
pass your own text to `--instructions`. Why: every review uses the same prompt, so results stay comparable across users
and models. If `review.mjs` fails, report its error and stop; do not put a plan of your own in its place.

## Steps

1. **Find the last run.** `run.mjs` names its logs `run-<model>-map<seed>-<time>.jsonl` and writes them to the folder it
   was started from (or wherever `--log` pointed). Look in the current folder and the kit folder first. Take the newest
   that holds decisions (lines with a `turn` field; a run stopped before it began has none), unless the user names others;
   tell the user which file you use.
   - Its first line, `config`, holds the run's settings: `started` (newer logs), `site`, `provider`, `model`, `think`, `max_tokens`, `seed`,
     `minutes`, `system` (the name of its own system prompt file, or "default") and `instructions` (the text of the task
     it was given, not a file name). Its last line, `done`, holds the result: `day_reached` (the counting day on the HUD,
     the score), `mult`, `why` and, in newer logs, `outcome` ("alive" or "died"). If the last line has `done: false`, the
     program was cut off while it waited for the game, which had gone silent or could not be reached; its numbers are the
     last ones the game showed. Only the last line counts: a `done: false` line with more lines after it is not a result.
     If the last line has no `done`, the program was cut off: say that the log holds no result.
     More than one `config` line means several runs were written to one file: the last one and the lines after it are the
     newest run.
   - A log without a `config` line (the form of the 21 published runs, which the repository's `logs/` folder holds; they
     are not the user's, so use one only if the user names it): its seed is the number after "map" in the file name;
     the rest of the name says which model played, but it may not be the name the service uses; it records no other
     settings. Its result is a `stopped` line (its value says why the run ended; `game.hud_day`, `game.mult`) or an
     `end` line (the character died or the run was closed; `state.screen.day`, `state.screen.mult`). If it has
     neither, say that the log holds no result.
   - If there is no log, tell the user to play a first run (`README.txt`, STEP BY STEP) and stop.

2. **Get what you cannot find, from the user.** Ask, do not guess:
   - which service the run used (OpenAI-compatible, or `--provider anthropic`), always for a log without `config`; for
     an OpenAI-compatible service, its full chat completions URL (no log records it);
   - the model name, if the user wants a different one from the log's, and always for a log without `config`;
   - the files the run used, when `config.system` is not "default" or `config.instructions` is not the text of
     `prompts/task.txt` (after an earlier review it is usually that review's plan file): ask for them by name; never
     rebuild a file from the log;
   - a goal, only if the user gives one;
   - the key: it must be in the environment variable `PILOT_API_KEY` of the shell you run the programs in. Check only
     whether it is set: `[ -n "$PILOT_API_KEY" ] && echo set` (macOS, Linux) or `if ($env:PILOT_API_KEY) {'set'}`
     (Windows PowerShell). If it is not set and the service needs a key, ask the user to set it (`README.txt`, step 2)
     in a terminal and to start you again from that terminal, or to run the commands below there themselves. Never ask
     for the key in the chat, and never type, invent, store or print it.

3. **Review.** Run:

       node <kit>/review.mjs <the run's --api or --provider, --model> --seed <seed> [--minutes N] [--target-day N] [--instructions FILE] <log file>

   - `--seed`: the reviewed run's seed, unless the user names another map.
   - `--minutes`: only when the next run will not be 30 game minutes (the run's `config.minutes`).
   - `--target-day`: only when the user gave a goal.
   - `--instructions`: the task file the reviewed run used, when it was not `prompts/task.txt`.
   - Leave `--think` out (the review's own default), unless the service rejects it; then pass `--think none`.
   - If the run used its own system prompt, tell the user that the review reads the kit's rulebook instead.
   It prints how many tokens it will send before it calls the model (about 80,000 for one log); if the model's context
   window is smaller, give it fewer logs. It writes `plan-<model>-<time>.txt` and prints the next command. Tell the user
   the plan's file name. Do not open the plan to change it.

4. **Play the next run.** Before you start it, tell the user what a run costs (`README.txt`, COST: 125 to 240 model
   calls and about 5 to 11 million input tokens, mostly the same rulebook, which many services cache), and that they
   must be at a desktop browser for about 30 minutes. Start it only once the user has asked for the next run or says
   yes. Run:

       node <kit>/run.mjs <the run's --api or --provider, --model, --think, --max-tokens> --seed <seed> [--minutes N] [--system FILE] --instructions <plan file>

   - Leave `--site` out: the next run uses the kit's default, the frozen copy of the game (`run.mjs --help` names its
     address). Pass another address only when the user asks for it.
   - When the reviewed run was not played on the frozen copy as it is now (`config.site` is not that address, the log has
     no `config` line, or the run started before 19 December 2026, 18:45 UTC, when the copy was fixed; the start is
     `config.started` or, in older logs, the time in the file name, both UTC; if there is neither, ask the user when
     it was played), tell the user before the next run that the two scores come from different versions of the game
     and are not comparable, and that a first run on the frozen copy is the fair start to compare later runs with. The
     plan can still be used.
   - `--system`: the same file as the reviewed run, if any. If that run was not on the frozen copy as it is now, tell the
     user that a system prompt copied from an older kit's rulebook holds older rules, and ask whether to make it again
     from this kit's `prompts/`.
   - For a log without `config`, ask the user for the settings, or leave them out to use run.mjs's defaults, and say
     which you did.
   - A run takes more than 30 minutes, longer than many command time limits: start it in the background, or let the
     user run the command in their own terminal.
   - `run.mjs` prints a game address and waits. The user opens it in a desktop browser, presses Play and keeps the game
     tab visible until the run ends; you cannot do this for them. Tell them to turn off the screen saver, the automatic
     lock and sleep first: the game stands still behind them. Pass the address on exactly as printed: its `pilotkey`
     is the game's connection code, not the API key. If `run.mjs` prints other steps (for example making a room and
     typing its code into the terminal), pass them on and follow what it prints. A program in the background cannot
     read what is typed: if it asks for input, stop it and let the user run the command in their own terminal.
   - If `run.mjs` prints that there is nothing new from the game, or that the computer was asleep, tell the user at once
     what it says and what it asks them to do. If the game's window was hidden or the computer slept, the run goes on once
     the window is back in front.
   - Let it run to its end; it writes a new log.

5. **Compare.** Report, for the reviewed run and the new run: the counting day, the multiplier and why the run ended
   (step 1 says where they are in each log). If the two runs were not both played on the frozen copy as it is now
   (step 4 says how to tell), say so and do not call the difference better or worse. Say which plan file the new run
   used. Report the numbers as they are; one run against one run is a single comparison, not proof that the plan
   helped.
