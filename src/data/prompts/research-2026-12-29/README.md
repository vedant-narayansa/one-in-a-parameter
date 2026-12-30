# Answer bank expansion, December 29, 2026

All 87 existing questions gained answers. IDs, wording, constraints, order, previous answer scores and previously accepted forms are preserved. Counts are per question, so an entity that qualifies for two questions counts twice.

| Scope | Answers | Aliases | Common | Uncommon | Rare | Deep | One in a Parameter |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Previous bank | 6,606 | 3,554 | 697 | 1,369 | 3,381 | 579 | 580 |
| Additions | 3,150 | 1,015 | 3 | 231 | 2,476 | 423 | 17 |
| Expanded bank | 9,756 | 4,569 | 700 | 1,600 | 5,857 | 1,002 | 597 |

## Coverage

The [counts](counts.tsv) record the initial generator run and the result after additional sourcing and review. The 11,519 discovery rows include repeats and mismatched suggestions from related prompts. Of the 3,176 changed records, 790 have a canonical name that also appeared in that question's automatic suggestions. Additional records came from topic-specific catalogs, targeted references and explicit comparisons with other questions. No OpenAI API call was used.

The five largest expansions were AI terms (+466), training methods (+191), AI models (+190), productivity tools (+146) and games with AI opponents (+143). Proprietary LLM families (47) and Turing laureates with AI contributions (31) remain below the guide's target of 60. Both meet the game's six-per-tier minimum. The open-ended sets can still have gaps.

## Evidence and limits

The [ledger](ledger.tsv) contains one row per new answer or existing answer that gained aliases. Position is one-based within the updated question. Points and tiers apply to all aliases of that answer. The date records this review pass. The evidence review is a draft. A catalog entry supports inclusion in a category, but questions about popularity, prominence, and likely recall still require judgment.

- **1,411 web references** include model repositories, research papers, library code, indexes and product documentation. For example, the [EleutherAI task index](https://github.com/EleutherAI/lm-evaluation-harness/blob/main/lm_eval/tasks/README.md) supplied evaluation tasks. [Torchvision](https://docs.pytorch.org/vision/stable/datasets.html) supplied named dataset loaders. Model Hub metadata was checked for listed non-gated weight files when collecting open-weight candidates. A repository listing does not establish license terms. Paper titles and authors were matched to arXiv metadata using a [deep learning reading list](https://github.com/terryum/awesome-deep-learning-papers).
- **1,431 project references** use the original question and canonical answer as a supplied reference. For example, a specific optimization method can also count as a training method. These reuse the earlier editorial work. The [first](../research-2026-12/README.md) and [second](../research-2026-12-27/README.md) research ledgers contain leads with varying levels of verification. Some transfer decisions need independent confirmation, particularly for product features, organizations and ambiguous names.
- **334 primary work references** use game, film or book titles for fictional characters and computer opponents. These are editorial identifications. Individual scenes and game modes were not independently inspected for every entry.

The rarity estimates use the existing tiers as examples, specialist context, recurrence in the original bank and, where available, model download counts. These signals are rough proxies for familiarity. There are no measured player recall rates. Short names, competing versions and high-scoring additions deserve further playtesting.

## Checks

The complete test suite checked exact canonical names and aliases against the game matcher. Additional checks compared the original records with the expanded bank, tested the 144 excluded guesses from the previous research notes and verified that the offline HTML embeds the same JSON. The example import test now reconstructs the state before XGLM was added. The full-score gameplay test explicitly selects a 15-point answer so expanding the bank can safely append other tiers.
