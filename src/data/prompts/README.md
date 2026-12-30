# Adding prompts

The [December 29 expansion](research-2026-12-29/README.md) records additions, source references and coverage limits for all 87 questions.

Use the [answer generation and ranking method](GENERATION.md) for new questions and existing banks. The [project instructions](../../../README.md#generating-answers-aliases-and-rankings) include a command to prepare the full research prompt.

Append an object to the top-level array in `ai-prompts.json`. Keep IDs stable since the shuffle stores them between runs. The TypeScript types and normalization logic live in `src/lib/matching.ts`.

| Field | Required content |
| --- | --- |
| id | Unique short string |
| prompt | Single unambiguous question |
| category | Short heading |
| constraint | Plain-language inclusion and exclusion rule |
| answers | Array with at least six distinct canonical entries for each of the five scoring tiers |
| answers[].name | Canonical display name |
| answers[].aliases | Array of alternative names, possibly empty |
| answers[].tier | Common, Uncommon, Rare, Deep, or One in a Parameter |
| answers[].note | One explanatory sentence for Deep and One in a Parameter, optional elsewhere |

Example answer object

```json
{
  "name": "PowerNorm",
  "aliases": [],
  "tier": "One in a Parameter",
  "note": "This Transformer normalization uses a running quadratic mean."
}
```

The first five answers per tier appear in source order, with a player's match moved to the front. Rarity is an editorial estimate of recognition among AI trivia players. A family may include multiple versions. Add version aliases explicitly when they should count. Diacritics, case, separators, punctuation and leading English articles collapse during matching. Avoid names that collide after normalization within a prompt. Run `npm test` after edits and `npm run offline` to refresh the portable game.

## Selected fact-checking references

The expanded bank uses the same prompt constraints and editorial tiers. Scores are fixed estimates of how likely a player is to think of each answer. The references below cover groups of entries and selected examples. They do not provide player frequency data.

- [Poro-34B](https://huggingface.co/LumiOpen/Poro-34B), [MuSiQue](https://arxiv.org/abs/2108.00573) and the [Diffusers pipeline catalog](https://huggingface.co/docs/diffusers/en/api/pipelines/overview) cover language models, evaluation and generation.
- [Three Decades of Activations](https://arxiv.org/abs/2402.09092), [Shuffle Attention](https://arxiv.org/abs/2102.00240), [GraphNorm](https://arxiv.org/abs/2009.03294) and [warmup-stable-decay schedules](https://arxiv.org/abs/2410.05192) document network components and training methods.
- [Torchvision](https://docs.pytorch.org/vision/main/models.html), [RLlib](https://docs.ray.io/en/latest/rllib/algorithms.html), [PEFT](https://huggingface.co/docs/peft/package_reference/hra) and [TRL](https://huggingface.co/docs/trl/en/dpo_trainer) document architectures and learning algorithms.
- [NLTK](https://www.nltk.org/api/nltk.tokenize), [Sentence Transformers](https://github.com/huggingface/sentence-transformers), [GGML formats](https://github.com/ggml-org/llama.cpp/blob/master/gguf-py/gguf/constants.py) and [scikit-learn](https://scikit-learn.org/stable/supervised_learning.html) list tokenizers, embedding tools, number formats and classic estimators.

- The [BTLM paper](https://arxiv.org/abs/2309.11568) and [LLM360 release paper](https://arxiv.org/abs/2312.06550) document language model releases.
- The [LiSHT](https://arxiv.org/abs/1901.05894) and [S-shaped rectifier](https://arxiv.org/abs/1512.07030) papers describe less common activations.
- [Talking-Heads Attention](https://arxiv.org/abs/2003.02436), [PowerNorm](https://arxiv.org/abs/2003.07845) and [Adan](https://arxiv.org/abs/2208.06677) describe attention, normalization and optimization variants.
- [AudioCraft](https://ai.meta.com/resources/models-and-libraries/audiocraft/) and [SampleRNN](https://arxiv.org/abs/1612.07837) cover audio generation.
- [OpenAI Spinning Up](https://spinningup.openai.com/en/latest/spinningup/rl_intro2.html) groups reinforcement learning methods. [Axolotl](https://docs.axolotl.ai/docs/agents/preference_tuning.html) documents preference tuning methods.
- [MathWorks](https://uk.mathworks.com/help/deeplearning/ug/pretrained-convolutional-neural-networks.html) lists vision architectures. [timm](https://huggingface.co/docs/timm/reference/optimizers) catalogs optimizers.
- [Swivel](https://arxiv.org/abs/1602.02215) and [LongRoPE](https://arxiv.org/abs/2402.13753) explain embedding and positional encoding methods.
- [GGML quantization](https://cloud.r-project.org/web/packages/ggmlR/vignettes/quantization.html) and [scikit-learn clustering](https://scikit-learn.org/stable/api/sklearn.cluster.html) cover number formats and classic algorithms.
