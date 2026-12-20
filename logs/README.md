# Decision logs

One file per run, 21 in all: `map<seed>_<model>.jsonl`. Each line is one JSON object. Lines are in time order.

These runs were played on the game as it was on 11 December 2026, with the rulebook in [`prompts/`](../prompts/). The kit
plays a later version, so do not compare its scores with these.

## Decision lines (one per model call)

| Field | Meaning |
|---|---|
| `t` | Milliseconds of wall-clock time since the run started (includes the time the game was paused while the model answered). |
| `turn` | Decision number, from 1. |
| `instructions` | First line only: the task the model was given (the same for every run, see `prompts/task.txt`). |
| `ms` | How long the model call took, in milliseconds. |
| `usage` | Token usage exactly as the model service returned it. OpenAI-style services report `prompt_tokens` (with `prompt_tokens_details.cached_tokens`) and `completion_tokens`; Anthropic reports `input_tokens`, `cache_read_input_tokens`, `cache_creation_input_tokens` and `output_tokens`. |
| `actions` | The list of actions the model chose (up to 8 are used). Action types are described in `prompts/manual.txt`. |
| `thought` | The short reason the model wrote with its actions. This is part of its answer, not its hidden reasoning. |
| `note` | Optional memory note the model wrote for itself. |
| `err` | Why the answer could not be used, or `null`. |
| `game` | The game as it was when the model was asked: `t` game seconds, `day` real day (1, 2, 3 ...), `phase` day or night, `hp` health %, `hunger` hunger %, `gen` generator `[level, fuel, capacity, upgrade progress]`, `cur` action in progress, `last` last action as `[type, status, reason]`. |
| `seen` | Every 10th decision: what the model could see, as `[id, kind, name, prompt, distance in metres]`. |
| `panel` | Title of the panel open on screen, if any. |

The `day` in `game` is the real day. The score is the counting day shown on the HUD, which grows by the day multiplier at
each dawn; it is in the last lines.

## Last lines

- Runs that reached 30 minutes: `{"stopped": "play time 30 min reached", "game": {"t", "day", "hud_day", "mult"}}`, where
  `hud_day` is the score and `mult` the multiplier at the end.
- Runs that ended in death (Gemini 4 Carbon): `{"end": true, "state": {...}}`, the full game state the model would have
  received at that moment; `state.screen.day` is the HUD day and `state.screen.hp_pct` is 0.
- Then `{"done": true, "turns", "bad", "outageMs", "tokensIn", "tokensOut", "cacheHit"}`: number of decisions, answers
  that could not be used, time lost to service outages while the game was paused, and token totals.

`map4242_gpt-6.3-astra.jsonl` has no last lines: the log ends after decision 237, at game second 1794. Its result
(Day 27, x5) is read from the last frame of the recording.

## Notes

- Per-decision cost fields were removed; token counts are unchanged. Costs are in `results.csv`.
- Lines with only `err` (such as `state 404`) are moments the game server had no state to read yet; they are not
  decisions. A decision line with `err` and `raw` is an answer that could not be used (`raw` holds its first 300
  characters); it counts in `bad`. The DeepSeek V4.1 Flash 1214 runs on maps 4242 and 1001 each had 3 such answers; 4 of
  the 6 stopped at the 8,000-token answer limit.
- In `map7777_gpt-6.2-astra.jsonl`, 10 response ids the model service returned inside `usage.attribution` were replaced
  with `msg_redacted_N` / `rs_redacted_N`. The token numbers next to them are unchanged.
- The GPT-6.2 Astra logs record almost no cache hits. For cost,
  `results.csv` applies GPT-6.3 Astra's cache hit rate on the same prompts (64.6%) to GPT-6.2 Astra's input tokens, so
  its uncached and cache-read columns differ from the raw sums of these logs; the total input is the same.
