import { bank, type Prompt } from './matching';

// One shuffle of the prompt IDs, dealt in order. Unlimited has its own draw history.
export const schedule: Record<string, readonly string[]> = {
  '2026-12-31': ['ai-countries', 'vision', 'augmentation', 'labs', 'activation', 'bias', 'hyperparams'],
  '2027-01-01': ['consumer-devices', 'attention', 'turing', 'translation-tools', 'decoding', 'document-summary', 'hosting'],
  '2027-01-02': ['ai-terms', 'creator-tools', 'llms', 'norm', 'clouds', 'ai-fields', 'chat-features'],
  '2027-01-03': ['hardware', 'tuning', 'fiction', 'vectors', 'losses', 'papers', 'ai-risks'],
  '2027-01-04': ['ai-figures', 'medical-ai', 'metrics', 'ai-investors', 'optim', 'researchers', 'ai-apps'],
  '2027-01-05': ['regularize', 'chips', 'study-tools', 'ai-interaction', 'coding', 'generated-media', 'grounding'],
  '2027-01-06': ['ai-founders', 'voice-assistants', 'tts', 'game-opponents', 'ai-books', 'local', 'ai-types'],
  '2027-01-07': ['asr', 'ai-limitations', 'science', 'training-methods', 'parallel', 'prompting', 'gen']
};

const pacific = new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Los_Angeles' });
const shortDate = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });
const dates = Object.keys(schedule).sort();
export const firstDaily = dates[0];
export const lastDaily = dates[dates.length - 1];
export function dailyDate() {
  return pacific.format(Date.now());
}
export function dailyLabel(date: string) {
  return shortDate.format(new Date(date));
}
export function dailyRun(date: string): Prompt[] | null {
  const ids = schedule[date];
  if (!ids) return null;
  // The offline edition populates the bank after loading this module.
  const run = ids.map(id => bank.find(p => p.id === id));
  return run.every((p): p is Prompt => !!p) ? run : null;
}
