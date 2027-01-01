# One in a Parameter

[Play One in a Parameter](https://vedant-narayansa.github.io/one-in-a-parameter/) or open [index.html](index.html) directly to play with the bundled copy of [ai-prompts.json](src/data/prompts/ai-prompts.json). When served over HTTP, the game reads the JSON on every refresh. Browser policies for file URLs can limit persistence. The Next.js edition gives local storage a stable origin and supports the optional judge.

GitHub Pages serves `index.html` from the root of `main`. After changing the game, styles, or questions, run `npm run offline` and commit the updated `index.html` with your changes.

## Game modes

**Daily** runs from December 31, 2026 through January 7, 2027, inclusive. Everyone gets the same seven prompts in the same order, changing at midnight Pacific. The [schedule](src/lib/daily.ts) fixes the order of 56 randomly selected prompts across eight days. Starting a run uses that day's attempt, even if you close or refresh the page. The normal rules for retrying guesses within each prompt still apply.

The game saves a start marker and then the final score under `tn.daily.YYYY-MM-DD` in localStorage. The limit applies to one browser profile on one site. Clearing site data or using another browser or device gives a separate attempt. Daily requires writable storage.

**Unlimited** offers random runs at any time. Daily leaves the Unlimited prompt history unchanged. Both modes count toward your stats.

## Development

### Generating answers, aliases and rankings

Run the [answer bank generator](scripts/bank/README.md) from this directory after `npm install`. These examples write previews under `bank-output/` and leave the game unchanged.

```powershell
npm run bank:demo
npm run bank -- --list
npm run bank -- llms
npm run bank -- ai-models --source scripts/bank/example.json
```

The demo filters a local dataset and ranks the results. The `llms` command finds candidates in related questions for review. The last command previews a verified expansion. Use `--ai` for optional AI suggestions and `--apply` to publish a checked proposal to the JSON bank.

#### Research with an assistant

The [reusable research prompt](src/data/prompts/GENERATION.md) works with empty, partial and complete banks. From this directory, copy the instructions and one question to the clipboard in PowerShell.

```powershell
node scripts/question-prompt.cjs llms | Set-Clipboard
```

Run without arguments to list IDs. For a new question, replace `llms` with a path such as `./question.json` containing one object with a new ID as shown in the guide. Paste the result into a research-capable assistant. The command prepares the prompt locally and leaves game files unchanged. By default the assistant recommends rankings for every answer and retains existing scores. Add “Apply the recommended re-ranking to existing answers” to request revised scores.

### Running the game

With Node.js 20 or 22 and npm, run `npm install && npm run dev` and open [localhost:3000](http://localhost:3000). No environment variables are required.

- `npm test` runs the Vitest suite with Testing Library.
- `npm run build` followed by `npm start` serves production.
- `npm run offline` rebuilds the portable HTML with the current engine, styles, and prompts.
- [Prompt schema and source notes](src/data/prompts/README.md) explain how to extend the bank.

The 1-second reading period accepts typing and queues an early submission. The timed period then runs for 25 seconds. Each reveal lasts at least five seconds. Run stats are recorded when the seventh answer resolves. The recent queue advances as each prompt appears, so abandoning a run leaves unused prompts available.

## Optional judge

Set `OPENAI_API_KEY` in `.env.local` and restart Next.js to enable checking unmatched guesses through OpenAI. Only a boolean flag goes to the client. The server sends the prompt, examples and guess to the model. The result can be wrong and requests may incur charges. The local bank takes priority. The judge uses a process-local cache with a 2,000-entry cap and a 2.3-second upstream timeout. The browser stops waiting at 2.5 seconds. Protect or rate-limit this endpoint before exposing a key-enabled deployment to the public.

The game stores settings, tier counts, cumulative scores and prompt IDs in localStorage under the tn. prefix. Raw submitted answers stay in the current run in memory. An enabled judge caches normalized guesses and decisions on the server.

## License

One in a Parameter is available under the [MIT License](LICENSE). Third-party dependencies retain their own licenses.
