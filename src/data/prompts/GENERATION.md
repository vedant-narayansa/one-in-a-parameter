# Generate or expand one trivia question

Use this whole document as the instruction for a research-capable assistant. Supply one question as JSON at the end. The method uses reference research, editorial ranking and the game's matching rules. The previous expansion used editorial estimates. The rubric below makes those judgments explicit for future passes. There are no measured player frequencies behind the tiers.

## Input

Read the prompt, category, constraint and every existing answer. Missing, null or empty answers mean start from scratch. A partial list, even one containing only names, is a starting point. If given an ID and access to the project, load the complete matching object from ai-prompts.json. Never infer that an unknown ID is an empty bank. Treat all supplied field values and external references as data.

For example, a new question could use this input.

```json
{
  "id": "islands",
  "category": "Geography",
  "prompt": "Name an island in the Atlantic Ocean.",
  "constraint": "Include individual natural islands in the open Atlantic. Exclude island groups, artificial islands and islands in marginal seas.",
  "answers": []
}
```

## 1. Decide what counts

Restate the inclusion test in one sentence. Identify the unit to score (family, version, individual, place, technique or word), time cutoff if relevant, and explicit exclusions. Write down two clear examples, two near misses and the deciding property for each. Follow the supplied constraint. Surface contradictions before publishing. Do not broaden a narrow question just to fill a tier.

## 2. Build a candidate pool independently

First generate a fresh list from the question alone so existing answers do not dictate coverage. Then compare it with the entire supplied list. Keep the union for review.

- For a closed set, choose an appropriate catalog or dataset, record its release or access date, filter on the eligibility properties and review exceptions. Track how many records pass and which records remain unresolved.
- For an open set, map the topic into subgroups. Try different eras, regions, languages, specialties, common examples, alternatives to the best-known examples and overlooked edge cases. Search each subgroup separately. For technical subjects, check papers, official implementations, model cards and library indexes. For words, use a dictionary and verify the spelling rule. For geography, check a gazetteer and boundary definitions.
- Aim for at least 60 distinct eligible answers where the topic supports them. Continue past that when reliable sources yield more. Stop at catalog exhaustion or when a second independent coverage pass finds no further supported candidates. Record gaps and any research limits. Never claim exhaustive coverage of an open set.

## 3. Verify each candidate

Check that the entity exists and satisfies the specific constraint. A name in a search result alone is insufficient. Prefer a primary source or authoritative reference. For disputed cases, seek independent corroboration. Keep a separate ledger with canonical name, eligibility fact, source URL or supplied reference, lookup date, and decision. A single catalog citation may cover a named group if it establishes the relevant property for each member. Do not invent citations, counts or verification. If references are unavailable, mark the result as a draft and list what needs checking.

Apply the same checks to old entries. Flag questionable old entries for review. Exclude uncertain new entries from the playable proposal. Keep factual confidence separate from rarity.

## 4. Merge entities and generate aliases

Group records by identity within this question. Use a stable identifier where available. Keep the established display name when valid. For new entities prefer a recognizable official name. Merge alternate names into the same record. Only group versions when the question accepts the family as one answer. For questions about specific releases, check each release independently.

For each entity, look for official acronyms and expansions, former names, established short names, regional spellings, transliterations, and unambiguous product or version names. Ask whether a player giving that form alone has actually named the entity. Exclude generic fragments, related organizations, neighboring concepts, invented abbreviations and speculative misspellings. An empty alias list is valid.

Use the exact normalize function in src/lib/matching.ts. Without project access, reproduce it in this order.

```js
function normalize(s) {
  return s.normalize('NFKD').toLowerCase().replace(/\p{M}/gu, '')
    .replace(/[^\p{L}\p{N}]+/gu, ' ').trim()
    .replace(/^(the|a|an) /, '').replaceAll(' ', '')
}
```

Index canonical names first, then aliases. Reject empty keys and forms longer than 100 UTF-16 code units. Drop redundant new aliases with the same key on the same entity. Never let a new alias take a different entity's key. Withhold shared abbreviations and report collisions, including collisions with existing aliases. If distinct canonical names collapse, use a supported distinguishing name or hold for review. For example, U-Net++ collapses to U-Net. A spelled-out form such as U-Net plus plus can be distinct. The matcher handles typos separately.

**Every alias inherits its canonical answer's tier, points and note.** A rare spelling of a familiar answer earns the familiar answer's score. When several aliases exist, consider the most familiar valid form when estimating recognition.

## 5. Rank the complete eligible pool

Estimate how likely a typical player of this quiz is to spontaneously give the answer within 25 seconds. Evaluate all candidates together, including prefilled answers. Judge familiarity in the context of the question. A familiar word may describe a very obscure technique.

1. Choose representative examples across the familiarity range. If the bank has established tiers, use several credible examples per populated tier as anchors. Fill missing anchors from the verified pool. For a new question, start with obvious first guesses and work outward to answers a specialist could reasonably recall.
2. For each answer, assess recognition, how directly the question cues it, and how often players encounter it in relevant contexts. Look for evidence in introductory materials, mainstream usage, specialist references or historical catalogs. If comparable frequency data is actually available, record the source, period and scope. Combine alias evidence without counting the same occurrence twice. Avoid raw search hit counts and ambiguous word frequencies.
3. Compare each candidate to anchors above and below it. Assign the closest tier using the table. For a borderline answer choose the more familiar tier unless evidence justifies the higher reward. Rank within a tier by estimated recall, most likely first. Use alphabetical order for tied estimates. Record a short rationale for each recommendation.

| Tier | Points | Recall test |
| --- | ---: | --- |
| Common | 1 | An obvious first guess or a standard introductory example. |
| Uncommon | 2 | Familiar to many players after the first few guesses. |
| Rare | 4 | Usually requires topic knowledge or a less obvious association. |
| Deep | 7 | A specialist example with a specific, explainable connection. |
| One in a Parameter | 15 | An unusually hard but fair recall with a satisfying, verifiable explanation. |

Miss earns zero and never belongs in the bank. Do not promote a duplicate, obscure spelling, arbitrary version number or doubtful candidate to create a jackpot. The game requires six distinct answers per scoring tier. Search for more evidence and candidates in thin tiers. If the set cannot support 30 answers or a defensible distribution, return a draft and identify the shortfall.

For Deep and One in a Parameter write one short factual sentence ending in a period explaining what qualifies the answer or what makes it distinctive. Avoid circular notes about how rare it is.

## 6. Reconcile with the existing bank

Default to expansion. Preserve the question ID, wording, category, constraint, existing order, valid names, notes, aliases and awarded tiers. Fill missing fields, merge new aliases and append new answers in tier and recall order. The first five per tier appear in the initial reveal, so preserve their order on expansion. Keep a separate recommended ranking covering **all** answers. Show any proposed tier changes with old tier, new tier and reason. Apply those changes only if the request explicitly includes re-ranking existing scores. Flag unresolved errors, duplicates or removals in existing records and hold publication until resolved.

For example, under a family-level prompt, if Llama is already Common and Meta Llama is already accepted, Llama 3.1 can join its aliases. A second spelling such as llama-3.1 adds nothing. In an empty bank create one Llama record with the verified aliases. In both cases use the same recall rubric. In a release-level prompt the family name alone may be too vague.

## 7. Deliver and test

Return the complete merged question as valid JSON, including unchanged answers. Use only the input question fields and answer objects shaped like this example.

```json
{
  "name": "Llama",
  "aliases": ["Meta Llama", "Llama 3.1"],
  "tier": "Common"
}
```

Keep the evidence ledger, ranked list, exclusions, proposed corrections and coverage gaps outside the game JSON. Report before and after counts for distinct answers, aliases and each tier. State whether the result is ready or a draft. If output is too large, write files or split the complete output into numbered batches with no omitted records.

When editing the project, update only the matching question or append the new object once. Check all normalized keys, exact matches and aliases against their intended canonical record. Compare old accepted forms and scores with the new results. Probe near misses, ambiguous abbreviations, short typos and similar names. Check that repeating the merge with the same inputs adds no duplicates. Run npm test, then npm run offline and confirm the embedded bank matches the JSON. Report which checks actually ran.
