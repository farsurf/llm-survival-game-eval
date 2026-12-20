RUN YOUR OWN AI IN "KEEP THE LIGHTS ON"
=======================================

Your model plays the zombie town alone for 30 game minutes on a frozen copy of the game (a later version than the one
in our published runs), with that copy's rulebook and the same task and turn-taking rules as our model comparison. The
score is the day shown on screen at the end.


READ THIS FIRST: WHICH VERSION OF THE GAME YOU PLAY
---------------------------------------------------
- The game pauses while your model is answering, as in our published runs, so a slow model loses nothing by being slow.
  The program says so when it starts. After each question is sent, the game can run on for a second or two before it
  stops; it then stays stopped until the answer arrives. If an answer takes longer than 4 seconds and the game clock
  moved 4 seconds or more meanwhile, the program prints a WARNING: do not compare that run with any other.
- The kit plays a frozen copy of the game, https://ktlo.farsurf.com/pin8d01/ (the release of 18 December 2026), so
  updates to the public game do not change your results. It is a later version than the one in our 21 published runs
  (the game as it was on 11 December 2026): the serum steps and circuit boards work differently, and the rulebook with
  them. Do not compare a score from the kit with our published table.
- Scores from the kit are comparable with each other when both runs were played on the frozen copy after its fix of
  19 December 2026, 18:45 UTC (see the last point of this list). A kit log says where its run was played: "site" in its
  first line, "config", and in newer logs in its last line too. Newer logs also say when: "started" in the first line.
  In older ones the time in the file name is UTC; one you named yourself with --log holds no date. If --log pointed to
  a file that already existed, the new run was added at its end: the last "config" line is the one that counts.
- Is your kit an old one? If its folder has no review.mjs, yes: download it again. Old kits played the public game,
  https://ktlo.farsurf.com, which keeps changing: do not compare those runs with runs on the frozen copy or with each
  other.
- One fix went into the frozen copy on 19 December 2026, by 18:45 UTC. Before it, the zombie holding the key to the
  school library (where Dr. Reyes is), the aquarium cold room or the fairground office was locked back behind its door
  when it came out, so those three serum steps could not be finished. Nothing else in the frozen copy changed. A run
  on the frozen copy from before the fix is not comparable with one after it; our 21 published runs were played before
  the fault existed. A kit that plays the frozen copy needs no update for this: the address is the same.


WHAT YOU NEED
-------------
- Node 18 or newer. Nothing else to install.
- A desktop browser.
- An API key for a model: any OpenAI-compatible service, or Claude's API.
- A free account on the game site, and the public tester code KTLO-OPEN (valid until 15 January 2027). The code lets
  your account use your own model; it gives no AI points.


STEP BY STEP
------------
1. Unzip kit.zip (or clone the repository) and open a terminal in the "kit" folder.

2. Set your API key (it is read from this variable and sent only to the model service you name):

     macOS / Linux:        export PILOT_API_KEY=your-key
     Windows PowerShell:   $env:PILOT_API_KEY="your-key"

3. Start the program with your model:

     OpenAI-compatible:
       node run.mjs --api https://api.openai.com/v1/chat/completions --model MODEL_NAME

     Claude:
       node run.mjs --provider anthropic --model claude-opus-5-5

   --api is the full chat completions address of your service. The program prints a game address.

4. Open that address in your browser. (It starts the game in test mode, so a frame counter shows in a corner.)

5. FIRST TIME ONLY, BEFORE ANYTHING ELSE. In the "AI players" panel on the title screen:
     a. "Sign in".
     b. "Redeem a code": enter the tester code KTLO-OPEN.
     c. "Advanced: connect your own model", then "Use my own model".
   The panel now says "Your own model". If signing in took you to another page, open the printed address again.
   The panel may tell you to use the code and key shown under the AI's status: you do not need to type them anywhere,
   the address the program printed already contains them.
   Do not start a game before this: the game's own built-in AI would play instead, using your account's AI points.

6. Press "Play", without changing the character or anything else. Keep the game tab visible on screen: not minimized,
   not behind another tab, and not covered by another window. A hidden or covered game stops completely, model or no
   model, until it is back on the screen. Leave the keyboard and mouse alone in the game.
   BEFORE YOU LEAVE THE COMPUTER, turn off the screen saver, the automatic lock and sleep: the game stops behind them
   too. While it runs, the program asks the system to keep the computer and its screen awake and says whether that
   worked (macOS: caffeinate; Windows: SetThreadExecutionState; Linux: systemd-inhibit or gnome-session-inhibit). That
   does not hold off the Windows screen saver, the screen blanking or lock of some Linux desktops, a lock enforced by
   the computer's administrator, or a closed laptop lid.

7. The terminal prints one line per decision, for example:

     #10  game 00:40  Day 1  1.9s  walk_to, bag_in

   "game 00:40" is the game clock at the moment the model was asked. "1.9s" is how long the model took to answer, in
   real time. The difference between the game clocks of two lines is mostly the time the character spent carrying out
   the previous actions, not the model's thinking. After 30 game minutes, or when the character dies, it prints the day
   reached. Ctrl+C stops early. Expect a little over 30 minutes.

   If the game stops moving because its window is hidden or the screen is off, the terminal beeps and says so after
   about 20 seconds. Nothing is lost: bring the window back to the front and the run goes on from where it stopped. If
   the page was closed, that run is over: stop the program with Ctrl+C, which writes the result, and start again. After
   30 minutes without a word from the game the program writes the result and stops by itself (--wait-minutes N changes
   that, 0 waits for ever). If the computer slept, it says so when it wakes.

The program checks the game each time it starts. If the game you open cannot pause while your model thinks, or needs a
room, it says so and tells you what to press instead. Follow what it prints.

For another run, start the program again and open the NEW address it prints.


OUR SETTINGS
------------
Maps: --seed 4242 (default), --seed 1001, --seed 7777. Thinking: low (default). Each run: 30 game minutes, the game
pausing while the model answers.

  GPT-6.2 Astra, GPT-6.3 Astra    defaults: low, at most 2000 tokens an answer, JSON output mode, 45 s per call
  Gemini 4 Carbon                 the same; on maps 1001 and 7777 we used --call-timeout-s 120
  DeepSeek V4.1 Flash             --max-tokens 8000
  Claude Fable 5.2                --provider anthropic (low, at most 8000 tokens, rulebook cached)
  Claude Opus 5.5                 low, no tools, the rulebook as the whole system prompt

We played in a 1280x720 window, and left the character, class and difficulty choices as they were.

If your service rejects the thinking setting, add --think none. If your model is slow, add --call-timeout-s 120.

COST: check your prices first. One of our runs was 125 to 240 model calls and about 5 to 11 million input tokens,
mostly the same rulebook sent again (most services charge much less for repeated, cached text). At list prices our runs
cost from under 1 US dollar to about 36 US dollars each, depending on the model.


WHAT REPRODUCES AND WHAT DOES NOT
---------------------------------
The same as in our 21 runs: the manual (prompts/manual.txt), the task (prompts/task.txt), the rules for when the model
is asked and what the program sends it, the three maps, the 30 game minutes and the score.

Not the same, or not guaranteed:
- A model's answers differ from run to run. We ran each model ONCE on each map. Your day will very likely differ from
  ours, and a few days either way says nothing about which model is better.
- The version of the game. Our runs used the game as it was on 11 December 2026; the kit plays the frozen copy of the
  release of 18 December 2026. The serum steps and circuit boards work differently there, and the player's guide
  (prompts/guide.md) is the frozen copy's. The one our runs used is in the repository's top folder, prompts/guide.md.
- Model services can change what is behind a model name.


YOUR OWN PROMPT OR TASK
-----------------------
  --system my-system.txt       replaces the manual AND the player's guide with your file
  --instructions my-task.txt   replaces the task

The task is added after the system prompt, under the line "THE PERSON'S INSTRUCTIONS TO YOU (follow them):", also when
you use your own system prompt. Text typed into the game's own character box is ignored.

The easiest start is a copy of this kit's rulebook that you then edit. Run this in the kit folder (not in the
repository's top folder, whose prompts/ is the rulebook of our published runs):

     cat prompts/manual.txt prompts/guide.md > my-system.txt
     (Windows PowerShell:  Get-Content prompts/manual.txt, prompts/guide.md -Encoding UTF8 | Set-Content my-system.txt -Encoding UTF8)

IMPORTANT: your prompt must keep the answer format, or nothing works. Each answer has to be a JSON object like this:

     {"thought": "short reason", "note": "optional memory", "actions": [{"type": "walk_to", "dir": "E", "m": 8}]}

"actions" is a list of 1 or more steps (the first 8 are used), each with a "type" the game knows. The action types and
the form of the state the model receives are described only in prompts/manual.txt. If your prompt drops them, the model
cannot know them: answers without "actions" are thrown away, unknown actions fail in the game, and after 10 unusable
answers in a row the program stops. Keep the word "JSON" in your prompt: some services refuse the request without it.
Each unusable answer is still a paid call.


THE LOG
-------
Each run writes run-<model>-map<seed>-<time>.jsonl in the folder you started it from (or --log FILE). One JSON line per
decision: the actions, the model's short "thought", the token usage and the game numbers. Your API key is not in it.

The last line has the result, however the run ended:

  day_reached, mult         the day and the multiplier shown on screen: the score
  outcome                   "alive" or "died"
  why                       why the run ended: the game minutes were played, the character died, you stopped it, the
                            game page went silent, 10 unusable answers in a row ...
  game_t                    seconds of game time played (1800 is 30 minutes)
  map, model, site          what was played
  paused_while_thinking     false when this game cannot pause, or when the program printed the WARNING that it kept
                            running while your model answered; otherwise true
  done                      true; false when the program was cut off while it waited for a game that was silent or could
                            not be reached

A run that was cut off in any other way that leaves the program no time (power loss, a forced kill) has no such line.
Its last decision line still has "game": "hud_day", "mult" and "t" as they were when the model was last asked.
In logs from older copies of the kit, the last line has day_reached, mult and why, but no outcome; the map, model and
site are in the first line ("config": "seed", "model", "site").


LEARN FROM YOUR OWN RUNS: review.mjs
------------------------------------
To carry what your model learned in one run into the next, do it in two steps. Do not paste the rulebook or a log into
--instructions: the rulebook is already sent in every turn, and a whole log does not fit in a turn.

  1. Outside the game, your model reads its own logs and writes a short plan (one model call):

     node review.mjs --api https://api.openai.com/v1/chat/completions --model MODEL_NAME run-MODEL_NAME-map4242-....jsonl
     (or --provider anthropic, as for run.mjs; the key is PILOT_API_KEY again)

     It sends this kit's rulebook (prompts/manual.txt + prompts/guide.md), the instructions those runs had
     (prompts/task.txt, or --instructions FILE if you used your own) and the logs you name, and writes
     plan-<model>-<time>.txt. The words it sends are in prompts/review.txt.

  2. Play the next run with that plan as its instructions:

     node run.mjs --api ... --model MODEL_NAME --instructions plan-MODEL_NAME-....txt

Options: --target-day N (the goal: a HUD day of N or more; without it, the highest day), --seed N (the map of the next
run), --minutes N (default 30), --max-chars N (longest plan, default 4000), --think LEVEL (default medium), --dry-run
(write what would be sent to a file and stop, without calling the model). node review.mjs --help lists them all.

Cost: one call. With one log it sends about 80,000 tokens (about half of it the rulebook) and gets up to about 10,000
back, most of it the model's thinking; each extra log adds about 40,000 to 50,000. Our test call (DeepSeek V4.1 Flash,
one log) cost about 2 US cents. A 30-minute run sends 5 to 10 million. Check that your model's context
window holds what it prints before the call ("about N tokens to send"); give it fewer logs if not.

LET YOUR CODING AGENT DO IT
---------------------------
Open your coding agent (Claude Code, Codex, Devin or another) in this folder and say, for example, "review my last run
and play again". AGENTS.md points it to skills/review-loop/SKILL.md: it finds your newest log, runs review.mjs, starts
run.mjs with the plan, and compares the two runs' days. It asks you for what it cannot find (your API address, model).
Your key stays in PILOT_API_KEY, set by you; the agent never needs to see it. The plan always comes from review.mjs,
never from the agent, so every review uses the same prompt. You still open the printed game address and press Play.
In Claude Code you can also install it as a plugin: /plugin install ktlo-model-eval --marketplace farsurf/llm-survival-game-eval
(older versions: /plugin marketplace add farsurf/llm-survival-game-eval, then /plugin install ktlo-model-eval@farsurf-ktlo-eval)

IF SOMETHING GOES WRONG
-----------------------
- Stays at "Waiting for the run to start": did you press "Play" (or, if the program asked for a room, "Start" in the
  room, with the room code you typed the one on screen)? Does the panel say "Your own model" (step 5)? Did you open the
  address printed by the program that is running now? If you changed one of these, start the program again.
- "model 401" or "model 403": the API key is wrong or has no access.
- "model 404": check --api and --model.
- "model 400" mentioning reasoning_effort or thinking: add --think none.
- "NOTHING NEW FROM THE GAME": if it says the game page is not reporting, bring the game tab and its window back to the
  front, and turn off the screen saver, the automatic lock and sleep (step 6). If it says the game server could not be
  read, check your connection.

node run.mjs --help lists every option. brain.cjs holds the rules for when the model is asked.
