# Generate a question or expand its answer bank

Run these commands at the project root. Node and the project's development dependencies are enough for the local workflow.

```powershell
npm run bank:demo
npm run bank -- --list
npm run bank -- ai-models --source scripts/bank/example.json
```

The demo uses [a small dataset adapter](publications.cjs) to read the project's December 27 country ledger. It selects annual totals of 500 or more and carries over country aliases. The listed publication count estimates visibility for this demonstration. Review the resulting tiers for player recall before publishing. The demo regenerates `bank-output/publications.json` each time.

The last command replays one addition from the [XGLM model card](https://huggingface.co/facebook/xglm-564M). The current bank already includes it, so the answer and alias counts should stay the same. Each run creates a separate folder under `bank-output/`. The generator prints its path.

| File | Purpose |
| --- | --- |
| `review.json` | Edit candidates, evidence and decisions here. Keep a copy of reviewed sources outside the ignored output directory for future use. |
| `question.json` | Inspect the complete game object with existing answers and verified additions. A draft can still have structural issues. |
| `report.json` | Check counts, withheld aliases, blocking issues, proposed tiers, previous tiers and awarded scores. Readiness covers the eligible answers only. |

## Gather candidates

```powershell
npm run bank -- llms
npm run bank -- ai-models --from llms --from vision
npm run bank -- ./question.json --ai
```

Use an existing ID to preserve the complete bank. For a new ID, supply one JSON object. The example below starts empty. Optional answers may be names, partial records or verified candidates.

```json
{
  "id": "speech-models",
  "category": "Speech",
  "prompt": "Name a model for speech recognition or speech synthesis.",
  "constraint": "Accept trained models and model families. Exclude toolkits and consumer apps.",
  "answers": []
}
```

With no source or seeds, the generator looks for up to three related questions using shared answers or question wording. Specify `--from` to choose questions yourself. Local suggestions carry over aliases, tier estimates and available reference leads from the research ledgers. Check each against the target constraint. A related question may have different rules.

Optional `--ai` sends the target question and its already published answers to OpenAI using `OPENAI_API_KEY` from the environment or `.env.local`. This can incur charges. The model proposes candidates, aliases, eligibility claims, notes and contextual tiers. It does no source lookup. Both local and AI suggestions start in review. When starting from scratch the playable preview stays empty until candidates have been verified.

## Review eligibility and rarity separately

Use the [research guide](../../src/data/prompts/GENERATION.md) to check coverage, aliases and sources. Edit the generated review file or supply one or more files shaped like [example.json](example.json) with repeated `--source` options. For catalog imports, filter on the relevant properties first, as in the demo. Each source must identify the target with `promptId`. Generated reviews also include the wording and constraint so a later change triggers a warning and stops the import.

- Set `status` to `verified` only after checking eligibility and all aliases. Supply a `source` reference, a specific `fact` and the lookup `date` in YYYY-MM-DD format. The script checks these fields for completeness. The accuracy of the evidence is up to the reviewer. Leave unresolved records in `review` or mark exclusions `rejected`.
- Use the same canonical `name` across sources. Put supported alternate names in `aliases`. To extend an existing answer, use its canonical name. The game normalizes punctuation, articles and accents. Shared new aliases are withheld, and conflicting identities or decisions block publication. Existing accepted forms and their order are preserved.
- Give each new answer an editorial `tier` or comparable nonnegative `frequency`. Add a short recall `reason`. A factual `note` ending in a period is required for Deep and One in a Parameter.
- Frequency estimates use the highest supplied value per canonical answer and divide the measured pool into five groups by descending rank. Ties share the more familiar rank. Use comparable data for the whole pool. A single measured answer ranks Common. An explicit tier overrides the estimate. These are project heuristics, not published Krillion thresholds or measured player behavior.
- Existing tiers stay fixed unless you add `--rerank`. Check the ranking in the report before using that option. The game awards 1, 2, 4, 7 and 15 points. Six distinct answers per tier are required. The generator never fills a gap by promoting an unverified entry.

## Publish

After reviewing the preview, rerun the same command with `--apply`. For example, to reapply the supplied XGLM entry and refresh the portable game, run the following.

```powershell
npm run bank -- ai-models --source scripts/bank/example.json --apply
npm test
npm run offline
```

For your own review, substitute its path for the example file and use the original ID or new question file as the first argument. Only verified additions enter the game. If a draft fails checks, inspect `report.json`, fix the source and repeat. Once a new question is published, use its ID for subsequent expansions.
