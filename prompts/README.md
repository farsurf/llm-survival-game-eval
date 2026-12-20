# The system prompt, word for word

Every model in the 21 published runs was given the same text before every decision. The files in this folder are the
ones those runs used, unchanged.

The kit does not read this folder. It reads [`kit/prompts/`](../kit/prompts/), the rulebook of the frozen copy of the
game it plays (https://ktlo.farsurf.com/pin8d01/, the release of 18 December 2026). `manual.txt` and `task.txt` are the
same in both; `guide.md` differs in a few lines, where the rules of the serum steps and of circuit boards changed. The
line, word and token counts below are those of this folder.

| File | What it is |
|---|---|
| `manual.txt` | The operating manual: what the model sees (the JSON game state), the actions it can take, and the answer format. 289 lines. |
| `guide.md` | The player's guide: the game's rules. 1,032 lines. |
| `task.txt` | The task, the same for every model. |

Together, `manual.txt` and `guide.md` are the rulebook: 1,321 lines, about 21,000 words (20,811 by `wc -w`).

## How the system prompt is put together

On every decision the system prompt is:

```
<manual.txt, trimmed>

<guide.md, trimmed>

THE PERSON'S INSTRUCTIONS TO YOU (follow them):
<task.txt, trimmed>
```

The user message holds the model's last 10 moves (`YOUR RECENT MOVES (oldest first):`) followed by `NOW:` and the
current game state as JSON. The code that builds both is `request()` in [`kit/brain.cjs`](../kit/brain.cjs).

Claude Opus 5.5 ran with no tools and this text as its entire system prompt. Opus and Claude Fable 5.2 received prompts
of the same size within 27 tokens: 48,810 and 48,783 tokens on map 1001.
