# December 2026 prompt expansion

All 40 additions are playable. **The evidence review is a draft.** The ledger lists ranked answers and candidate references for follow-up. Some links may mention a name in a different context. No player-frequency data was used.

## Bank totals

| Scope | Prompts | Answers | Aliases | Common | Uncommon | Rare | Deep | One in a Parameter |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Before | 15 | 1,244 | 980 | 170 | 378 | 466 | 124 | 106 |
| Added | 40 | 2,495 | 864 | 271 | 479 | 1,265 | 240 | 240 |
| After | 55 | 3,739 | 1,844 | 441 | 857 | 1,731 | 364 | 346 |

The first 15 objects, including answer order and scoring, are unchanged. Each new question started with zero answers and aliases. The recommended order and tiers for new questions are the ones in the game. No prior scores are proposed for revision.

## Reading the [ranked ledger](ledger.tsv)

Ranks start at 1 within each prompt and reflect estimated recall over 25 seconds. The first two entries in the table below are examples of the inclusion rule. The two excluded guesses in each row were tested with the actual matcher.

- **Page** (1,102 rows) points to material retrieved from a page or catalog. The match may be by alias. Check the precise eligibility claim and version in the source before relying on it.
- **Lead** (1,304 rows) points to a research lead from a search result. Page-level verification remains open. Both kinds of links were matched to candidates with automated text matching and selected manual corrections. Prioritize short names, acronyms, changing products, historical availability of weights, aliases and named study results in a manual review.
- **Work** (89 rows) identifies the movie, book or game containing the character. These are primary work titles for checking, without a claim of direct inspection.

The date is the research date. Eligibility and rarity are editorial judgments. The rationale column uses the recall anchors for each tier and the eligibility column includes the distinguishing detail for every high-scoring answer. Neither candidate lists nor source coverage are exhaustive.

## Coverage and decisions

Topics were searched by subgroup and checked again for missing candidates. The rows with fewer than 60 answers still meet the minimum of six in every tier. Additional regional products, discontinued software and specialist methods may qualify. Catalog exhaustion has not been established.

- For the Turing question the [laureate list through 2025](https://mathshistory.st-andrews.ac.uk/Honours/Turing_Award/) was checked for AI contributions including learning theory, expert systems, computer chess, machine translation, teaching and hardware. Thirty are represented. AI contributions for the remaining laureates have not been ruled out. Their award citations may be in other fields.
- For Atari, the [57-game list](https://ale.farama.org/main/environments/atari_57/) and [Agent57 results](https://deepmind.google/blog/agent57-outperforming-the-human-atari-benchmark/) go together. A published human baseline can be exceeded without solving a game. Some other games qualify only for a particular board size, opponent or rule set.
- The matcher strips punctuation. Use the words “plus plus” for Grad-CAM plus plus and WeNet U2 plus plus. The literal symbol forms collapse to the original models. Removed punctuation-only aliases, withheld bare Bengio in the researcher bank, and removed the single-initial alias that made a bare surname match through typo correction.
- The project tests checked every canonical answer and alias. Additional checks covered 80 excluded guesses, typo behavior, ambiguous names, preservation of old scores, repeat merge stability, and equality of the standalone copy and JSON.

## Counts and boundaries

| ID | Answers | Aliases | 1 / 2 / 4 / 7 / 15 points | Accepted examples | Excluded examples and reasons |
|---|---:|---:|---|---|---|
| coding | 63 | 18 | 6 / 10 / 35 / 6 / 6 | GitHub Copilot, Cursor | VS Code (plain editor), Python (programming language) |
| chatbots | 57 | 21 | 8 / 10 / 27 / 6 / 6 | ChatGPT, Claude | Llama (model weights), Anthropic (company) |
| search | 52 | 25 | 6 / 9 / 25 / 6 / 6 | Perplexity, Google Search | Chrome (browser), Firefox (browser) |
| multimodal | 67 | 11 | 9 / 14 / 32 / 6 / 6 | GPT-4o, Gemini | BERT (text alone), Word2Vec (text alone) |
| closed | 46 | 55 | 6 / 8 / 20 / 6 / 6 | GPT, Claude | Llama (open weights), ChatGPT (chat application) |
| agents | 55 | 10 | 6 / 8 / 29 / 6 / 6 | LangChain, LangGraph | Devin (end-user agent), GPT-4 (model) |
| vectors | 64 | 25 | 6 / 10 / 36 / 6 / 6 | Pinecone, Chroma | FAISS (search library), CLIP (embedding model) |
| prompting | 62 | 31 | 6 / 8 / 36 / 6 / 6 | Zero-shot prompting, Few-shot prompting | LoRA (weight adaptation), Temperature (sampling control) |
| decoding | 58 | 23 | 6 / 8 / 32 / 6 / 6 | Greedy decoding, Beam search | Dropout (regularizer), Learning rate (training setting) |
| losses | 64 | 29 | 6 / 10 / 36 / 6 / 6 | Cross entropy, Mean squared error | Adam (optimizer), Accuracy (evaluation score) |
| metrics | 64 | 36 | 8 / 14 / 30 / 6 / 6 | Accuracy, Precision | ImageNet (dataset), SGD (optimizer) |
| regularize | 61 | 9 | 6 / 8 / 35 / 6 / 6 | Dropout, L1 regularization | Adam (optimizer), Cross validation (evaluation method) |
| augmentation | 62 | 16 | 6 / 14 / 30 / 6 / 6 | Horizontal flip, Rotation | Dropout (internal masking), Train test split (partitioning) |
| datasets | 74 | 16 | 10 / 17 / 35 / 6 / 6 | ImageNet, MNIST | GPT-4 training corpus (private corpus), HumanEval (evaluation set) |
| grounding | 51 | 17 | 6 / 9 / 24 / 6 / 6 | Retrieval-augmented generation, Grounding | BLEU (metric), Quantization (compression) |
| rag | 61 | 13 | 6 / 12 / 31 / 6 / 6 | Chunking, Semantic search | Pinecone (database), ChatGPT (chat product) |
| compression | 61 | 10 | 6 / 13 / 30 / 6 / 6 | Quantization, Pruning | GGUF (container), FlashAttention (attention optimization) |
| hyperparams | 65 | 23 | 6 / 16 / 31 / 6 / 6 | Learning rate, Batch size | Bias vector (learned parameter), Training accuracy (measured result) |
| parallel | 59 | 8 | 6 / 10 / 31 / 6 / 6 | Data parallelism, Model parallelism | GPU (hardware), PyTorch (framework) |
| self-supervision | 61 | 21 | 6 / 13 / 30 / 6 / 6 | Contrastive learning, Masked language modeling | ResNet (backbone), Random forest (supervised estimator) |
| generative | 63 | 18 | 6 / 13 / 32 / 6 / 6 | GAN, VAE | Midjourney (application), ResNet (classifier) |
| detection | 65 | 9 | 8 / 13 / 32 / 6 / 6 | YOLO, Faster R-CNN | ResNet (backbone), SAM (segmentation model) |
| asr | 62 | 18 | 6 / 11 / 33 / 6 / 6 | Whisper, wav2vec 2.0 | Kaldi (toolkit), Tacotron (synthesizer) |
| tts | 62 | 7 | 6 / 11 / 33 / 6 / 6 | Tacotron, Tacotron 2 | Whisper (transcriber), HiFi-GAN (vocoder) |
| robotics | 66 | 12 | 7 / 13 / 34 / 6 / 6 | Boston Dynamics, Tesla | Optimus (robot name), Spot (robot name) |
| science | 64 | 7 | 6 / 12 / 34 / 6 / 6 | AlphaFold, AlphaMissense | ChatGPT (general assistant), DeepMind (research organization) |
| conferences | 71 | 33 | 6 / 14 / 39 / 6 / 6 | NeurIPS, ICML | JMLR (journal), CES (trade show) |
| papers | 62 | 48 | 6 / 12 / 32 / 6 / 6 | Attention Is All You Need, ImageNet Classification with Deep Convolutional Neural Networks | Deep Learning textbook (book), NeurIPS (conference) |
| researchers | 88 | 38 | 11 / 22 / 43 / 6 / 6 | Geoffrey Hinton, Yann LeCun | OpenAI (company), Microsoft (company) |
| turing | 30 | 48 | 6 / 6 / 6 / 6 / 6 | Geoffrey Hinton, Yann LeCun | Alan Turing (not a laureate), Andrew Ng (not a laureate) |
| chips | 61 | 19 | 8 / 11 / 30 / 6 / 6 | NVIDIA, AMD | H100 (product), TPU (processor type) |
| clouds | 61 | 29 | 6 / 12 / 31 / 6 / 6 | AWS, Google Cloud | Ollama (local tool), LM Studio (local tool) |
| mlops | 63 | 26 | 6 / 10 / 35 / 6 / 6 | MLflow, Weights & Biases | GitHub (generic source host), Transformer (architecture) |
| local | 62 | 12 | 6 / 11 / 33 / 6 / 6 | Ollama, LM Studio | ChatGPT web (cloud application), Claude.ai (cloud application) |
| hosting | 60 | 23 | 6 / 13 / 29 / 6 / 6 | Hugging Face, Replicate | llama.cpp (local runtime), OpenRouter (api router) |
| interpret | 60 | 25 | 6 / 12 / 30 / 6 / 6 | SHAP, LIME | Accuracy (performance metric), Dropout (regularizer) |
| bias | 63 | 10 | 8 / 13 / 30 / 6 / 6 | Gender bias, Racial bias | Accuracy (metric), Equal opportunity (fairness goal) |
| synthetic | 59 | 20 | 6 / 10 / 31 / 6 / 6 | Watermark detection, Perplexity analysis | Midjourney (generator), Stable Diffusion (generator) |
| games | 77 | 14 | 8 / 15 / 42 / 6 / 6 | Chess, Go | AlphaGo (agent name), Deep Blue (agent name) |
| fiction | 89 | 31 | 12 / 24 / 41 / 6 / 6 | HAL 9000, Skynet | Siri (real assistant), Alexa (real assistant) |
