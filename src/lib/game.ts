import { Sound } from './audio';
import { dailyDate, dailyLabel, dailyRun, firstDaily, lastDaily } from './daily';
import { network } from './network';
import { draw, matchGuess, tiers, codes, points, emoji, type Answer, type Prompt } from './matching';
const paths = {
  logo: 'M2 7 12 2 22 7 12 12Z M2 12 12 17 22 12 M2 17 12 22 22 17',
  chart: 'M5 20V12M12 20V4M19 20V9',
  github: 'M9 22v-3c-3.5 1-3.5-1.7-5-2.2M15 22v-4a3.4 3.4 0 0 0-1-2.5c3.3-.4 6.8-1.6 6.8-7.1a5.5 5.5 0 0 0-1.5-3.8A5.1 5.1 0 0 0 19.2 1S18 1 15 2.6a13 13 0 0 0-6 0C6 1 4.8 1 4.8 1a5.1 5.1 0 0 0-.1 3.6 5.5 5.5 0 0 0-1.5 3.8c0 5.5 3.5 6.7 6.8 7.1A3.4 3.4 0 0 0 9 18v1',
  help: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3 3 0 1 1 4 3q-1 .5-1 2M12 17h.01',
  audio: 'M3 9H7L12 5V19L7 15H3Z M16 8Q20 12 16 16M19 5Q26 12 19 19',
  mute: 'M3 9H7L12 5V19L7 15H3Z M16 9L22 15M22 9L16 15',
  arrow: 'M4 12H20M14 6L20 12 14 18',
  clock: 'M21 13A9 9 0 1 1 3 13 9 9 0 1 1 21 13M12 13V8M10 1H14',
  cards: 'M3 5H21V17H3ZM6 20H18M7 9H15M7 13H12',
  calendar: 'M5 5H19Q21 5 21 7V19Q21 21 19 21H5Q3 21 3 19V7Q3 5 5 5ZM7 3V7M17 3V7M3 10H21M8 15L11 18L16 13',
  infinity: 'M12 12C9 8 8 7 6 7A5 5 0 0 0 6 17C10 17 14 7 18 7A5 5 0 0 1 18 17C16 17 15 16 12 12Z',
  trophy: 'M6 3H18V9A6 6 0 0 1 6 9ZM6 5H2Q2 12 7 12M18 5H22Q22 12 17 12M12 15V21M7 21H17',
  close: 'M6 6L18 18M18 6L6 18',
  copy: 'M9 9H21V21H9ZM5 15H3V3H15V5',
  gem: 'M12 1 15 9 23 12 15 15 12 23 9 15 1 12 9 9Z'
};
function icon(name: keyof typeof paths) {
  return `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[name]}"/></svg>`;
}
const escape = (value: string) => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const layers = (n: number) => n + ' layer' + (n === 1 ? '' : 's');
function tierMark(i: number) {
  if (i === 0) return codes[i];
  if (tiers[i] !== 'One in a Parameter') return tiers[i][0];
  return `<svg aria-hidden="true" viewBox="0 0 32 32" fill="currentColor" style="width:1.45em;height:1.45em">
    <path fill-rule="evenodd" d="M16 0C19 10 22 13 32 16C22 19 19 22 16 32C13 22 10 19 0 16C10 13 13 10 16 0Z
      M12.5 13L16 10H18V19H20V21.5H12V19H15V14L13.8 15Z"/>
    <path d="M26 1L27.3 4.7L31 6L27.3 7.3L26 11L24.7 7.3L21 6L24.7 4.7Z M6 22L7 25L10 26L7 27L6 30L5 27L2 26L5 25Z"/>
  </svg>`;
}
function badge(i: number) {
  return `<span class="badge t${i}"><b>${tierMark(i)}</b> ${tiers[i]} <strong>+${points[i]}</strong></span>`;
}
function legend() {
  return `<div class="legend">${tiers.slice(1).map((t, k) => `<div class="tier t${k + 1}"><b>${tierMark(k + 1)}</b><div>${t}<small>+${layers(points[k + 1])}</small></div></div>`).join('')}</div>`;
}
type Round = {
  prompt: Prompt;
  guess: string;
  answer: Answer | null;
  index: number;
};
function explorer({
  prompt,
  answer
}: Round) {
  const list = answer && !prompt.answers.includes(answer) ? [...prompt.answers, answer] : prompt.answers;
  return `<section class="explorer" aria-label="Answer bank"><div class="banks">${tiers.slice(1).map((tier, k) => {
    const items = list.filter(a => a.tier === tier).sort((a, b) => Number(b === answer) - Number(a === answer));
    const item = (a: Answer) => `<li class="${a === answer ? 'matched' : ''}">${escape(a.name)}${a.note ? `<div class="fold"><div><small>${escape(a.note)}</small></div></div>` : ''}</li>`;
    return `<article class="t${k + 1}">${badge(k + 1)}<ul>${items.slice(0, 5).map(item).join('')}<li class="fold"><div><ul>${items.slice(5).map(item).join('')}</ul></div></li></ul><button data-count="${items.length}" aria-expanded="false">Expand all (${items.length})</button></article>`;
  }).join('')}</div></section>`;
}
function read<T>(key: string, fallback: T): T {
  try {
    return JSON.parse(localStorage.getItem('tn.' + key) || 'null') ?? fallback;
  } catch {
    return fallback;
  }
}
function save(key: string, value: unknown) {
  try {
    localStorage.setItem('tn.' + key, JSON.stringify(value));
  } catch {}
}
export function mount(root: HTMLElement, judge: boolean) {
  const $ = <T extends HTMLElement = HTMLElement,>(s: string) => root.querySelector<T>(s)!;
  const sound = new Sound();
  sound.muted = read('mute', false);
  sound.volume = Math.max(0, Math.min(1, Number(read('volume', .45))));
  const stats = read('stats', {
    runs: 0,
    total: 0,
    best: 0,
    hits: [0, 0, 0, 0, 0, 0]
  });
  root.innerHTML = `<header><nav class="flex items-center justify-between"><div class="brand">${icon('logo')}One in a <span>Parameter</span></div>
 <div class="round"><label><span id="mode">Prompt</span> <strong id="round">0</strong> / 7</label><div class="segments"></div></div>
 <div class="controls">
  <a id="github" href="https://github.com/vedant-narayansa/one-in-a-parameter" target="_blank" rel="noopener noreferrer">${icon('github')}GitHub</a>
  <div class="total"><strong aria-live="polite" id="score">0</strong> / 105 <span>Layers</span></div>
  <i></i><button id="stats">${icon('chart')}<span>Stats</span></button><i></i><button id="sound"></button><input aria-label="Volume" type="range" min="0" max="1" step=".01" value="${sound.volume}"><i></i><button id="help" aria-label="How to play">${icon('help')}</button></div></nav></header>
 <main><section class="graph">
  <canvas role="img"></canvas>
 <div id="stage"></div></section></main><dialog><button aria-label="Close" id="close">${icon('close')}</button><div id="modal"></div></dialog>`;
  const graph = network($('canvas'));
  const stage = $('#stage'),
    dialog = $<HTMLDialogElement>('dialog');
  let checkpoints: string[][] = [],
    daily = '',
    run: Prompt[] = [],
    history: Round[] = [],
    total = 0,
    prior = stats.best;
  let phase: 'home' | 'play' | 'review' | 'summary' = 'home',
    unlock = Infinity,
    raf = 0,
    version = 0;
  const range = $<HTMLInputElement>('[type=range]');
  function audioUI() {
    const off = sound.muted || !sound.volume;
    $('#sound').innerHTML = icon(off ? 'mute' : 'audio');
    $('#sound').setAttribute('aria-label', off ? 'Unmute' : 'Mute');
    range.style.setProperty('--volume', 100 * sound.volume + '%');
    sound.update();
    save('mute', sound.muted);
    save('volume', sound.volume);
  }
  audioUI();
  $('#sound').onclick = () => {
    sound.init();
    sound.muted = !sound.muted;
    if (!sound.volume) {
      sound.volume = .45;
      range.value = '.45';
      sound.muted = false;
    }
    audioUI();
  };
  range.oninput = () => {
    sound.init();
    sound.volume = +range.value;
    sound.muted = false;
    audioUI();
  };
  function modal(html: string) {
    $('#modal').innerHTML = html;
    dialog.showModal();
  }
  $('#close').onclick = () => dialog.close();
  $('#stats').onclick = () => modal(`<h2>Your stats</h2><p>${stats.runs} completed runs · Best ${layers(stats.best)} · Average ${(stats.total / (stats.runs || 1)).toFixed(1)}</p><h3>Tier hits</h3>${tiers.map((_, i) => `<div class="stat">${badge(i)} ${stats.hits[i]}</div>`).join('')}`);
  $('#help').onclick = () => modal(`<h2>How to play</h2><p>Daily gives everyone the same seven prompts at midnight Pacific through January 7. Starting uses your one attempt in this browser, even if you leave or refresh. Choose Unlimited for as many random runs as you like.</p><p>Answer seven AI prompts. Type one answer and press Enter. Your first accepted answer locks in, so aim for something rare.</p><p>Minor typos are corrected automatically when one answer is the closest match. Answers of three characters or fewer must be exact.</p><p>Retry guesses as often as you like within 25 seconds. When time runs out, your current text is submitted. A miss earns zero layers.</p><p>Explore answers for at least five seconds, then continue. Earn up to 105 layers. Tiers are curated estimates of rarity.</p>${judge ? '<p>Unmatched guesses may be sent to OpenAI for validation.</p>' : ''}<p>Stats stay on this device. The clock keeps running while this window is open.</p>`);
  function hud(n: number) {
    $('.round').hidden = phase === 'home';
    $('.total').hidden = phase === 'home';
    $('#github').hidden = phase !== 'home';
    $('#round').textContent = String(n);
    $('#score').textContent = String(total);
    $('.segments').innerHTML = Array.from({
      length: 7
    }, (_, i) => `<i class="${i < n ? 'lit' : ''}"></i>`).join('');
    graph.set(total, phase === 'summary');
  }
  let refreshTimer: number;
  let storageBlocked = false;
  function home() {
    phase = 'home';
    total = 0;
    $('#mode').textContent = 'Prompt';
    hud(0);
    stage.innerHTML = `<div class="intro text-center"><h1>Find the <em>rarest</em> AI answer.</h1>
 <p>The rarer your answer, the deeper you travel through the network.</p>
 <div class="facts"><span>${icon('cards')} 7 prompts</span><i></i><span>${icon('clock')} 25s each</span><i></i><span>${icon('trophy')} 105 max layers</span></div>
 <div class="modes">
  <button class="primary" id="daily">${icon('calendar')}<span>Daily<small aria-live="polite"></small></span></button>
  <button id="start">${icon('infinity')}<span>Unlimited<small>Random runs</small></span></button>
 </div><p id="daily-note" role="status"></p></div>
 <div class="heading">Rarity tiers</div>${legend()}`;
    $('#daily').onclick = startDaily;
    $('#start').onclick = startUnlimited;
    refreshDaily();
    resetView();
  }
  function dailyStatus(date: string) {
    if (date < firstDaily) return { detail: 'Starts ' + dailyLabel(firstDaily) };
    if (date > lastDaily) return { detail: 'Ended ' + dailyLabel(lastDaily) };
    const prefix = dailyLabel(date) + ' · ';
    const score = read<number | 'started' | null>('daily.' + date, null);
    if (score !== null) return {
      detail: prefix + (typeof score === 'number' ? layers(score) : 'Played'),
      note: date === lastDaily ? 'You’ve played the final Daily.' : 'Next Daily at midnight Pacific.'
    };
    if (storageBlocked) return { detail: prefix + 'Unavailable', note: 'Enable browser storage to play Daily.' };
    if (!dailyRun(date)) return { detail: prefix + 'Unavailable', note: 'Today’s prompts could not be loaded.' };
    return {
      available: true,
      detail: prefix + 'One attempt',
      note: 'Same prompts for everyone. Starting uses your attempt.'
    };
  }
  function refreshDaily() {
    if (phase !== 'home') return;
    const button = $<HTMLButtonElement>('#daily');
    const date = dailyDate();
    button.dataset.date = date;
    const status = dailyStatus(date);
    button.disabled = !status.available;
    $('#daily small').textContent = status.detail;
    $('#daily-note').textContent = status.note ?? '';
    window.clearTimeout(refreshTimer);
    // Pacific midnight falls on a UTC hour boundary.
    refreshTimer = window.setTimeout(refreshDaily, 3600000 - Date.now() % 3600000);
  }
  function startDaily() {
    const button = $<HTMLButtonElement>('#daily');
    const date = button.dataset.date!;
    const key = 'tn.daily.' + date;
    function claim() {
      if (phase !== 'home' || !root.contains(button)) return;
      const prompts = dailyRun(date);
      if (date !== dailyDate() || !prompts) return refreshDaily();
      try {
        if (localStorage.getItem(key) !== null) return refreshDaily();
        localStorage.setItem(key, JSON.stringify('started'));
      } catch {
        storageBlocked = true;
        return refreshDaily();
      }
      start(prompts, date);
    }
    // Serialize simultaneous starts across tabs where Web Locks are available.
    if (navigator.locks) void navigator.locks.request(key, claim);
    else claim();
  }
  function startUnlimited() {
    const next = draw(read('recent', []));
    checkpoints = next.checkpoints;
    start(next.run, '');
  }
  function start(prompts: Prompt[], date: string) {
    window.clearTimeout(refreshTimer);
    sound.init();
    daily = date;
    $('#mode').textContent = daily ? 'Daily' : 'Unlimited';
    run = prompts;
    history = [];
    total = 0;
    prior = stats.best;
    prompt();
  }
  home();
  function resetView() {
    window.scrollTo(0, 0);
  }
  function prompt() {
    phase = 'play';
    if (!daily) save('recent', checkpoints[history.length]);
    hud(history.length + 1);
    const p = run[history.length],
      id = ++version;
    stage.innerHTML = `<section class="play"><div class="line"><label>${escape(p.category)}</label><span id="timer">25s</span></div><div class="track"><div></div></div>
  <h2>${escape(p.prompt)}</h2><p>${escape(p.constraint)}</p>
  <form><input maxlength="100" aria-label="Answer" enterkeyhint="send" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Type your answer…"><button class="primary">Submit ${icon('arrow')}</button></form>
  <div role="status" id="status"></div></section>${legend()}`;
    const input = $<HTMLInputElement>('form input'),
      bar = $('.track div'),
      timer = $('#timer'),
      status = $('#status');
    resetView();
    input.focus({
      preventScroll: true
    });
    sound.play('start');
    const begin = performance.now(),
      deadline = begin + 26000;
    let last = 6,
      queued = false,
      checking = '',
      expired = false;
    const pending = new Map<string, Promise<Answer | null>>();
    function finish(value: string, a: Answer | null, corrected = false) {
      if (id !== version || phase !== 'play') return;
      cancelAnimationFrame(raf);
      const index = a ? tiers.indexOf(a.tier) : 0;
      total += points[index];
      const result = {
        prompt: p,
        guess: value,
        answer: a,
        index
      };
      history.push(result);
      if (history.length === 7) {
        if (daily) save('daily.' + daily, total);
        stats.total += total;
        stats.runs++;
        stats.best = Math.max(total, stats.best);
        history.forEach(r => stats.hits[r.index]++);
        save('stats', stats);
      }
      review(result, corrected);
    }
    async function submit(timeout = false) {
      if (phase !== 'play' || id !== version || expired) return;
      if (!timeout && checking && checking === input.value.trim()) return;
      if (performance.now() < begin + 1000) {
        queued = true;
        return;
      }
      if (timeout || performance.now() >= deadline) {
        expired = true;
        input.readOnly = true;
      }
      const value = input.value.trim(),
        local = matchGuess(p, value);
      if (local) return finish(value, local.answer, local.corrected);
      if (judge && value) {
        if (!pending.has(value)) pending.set(value, fetch('/api/judge', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            promptId: p.id,
            guess: value
          }),
          signal: AbortSignal.timeout(2500)
        }).then(r => r.json()).then(j => j.valid ? {
          name: j.canonicalName,
          aliases: [],
          tier: j.tier,
          note: j.reason
        } : null).catch(() => null));
        checking = value;
        status.textContent = 'Checking answer…';
        const result = await pending.get(value);
        if (version !== id || phase !== 'play' || checking !== value || input.value.trim() !== value) return;
        checking = '';
        if (result) return finish(value, result);
      }
      if (expired) return finish(value, null);
      sound.play('error');
      status.textContent = 'Not in accepted set — keep going';
      if (!matchMedia('(prefers-reduced-motion: reduce)').matches) input.animate([0, -5, 4, -2, 0].map(x => ({
        transform: 'translateX(' + x + 'px)'
      })), 180);
      input.focus();
      input.select();
    }
    input.oninput = () => {
      status.textContent = '';
      checking = '';
    };
    $('form').onsubmit = e => {
      e.preventDefault();
      void submit();
    };
    function tick() {
      const left = Math.min(25000, Math.max(0, deadline - performance.now())),
        sec = Math.ceil(left / 1000);
      if (queued && performance.now() >= begin + 1000) {
        queued = false;
        void submit();
        if (phase !== 'play') return;
      }
      bar.style.transform = 'scaleX(' + left / 25000 + ')';
      if (timer.textContent !== sec + 's') timer.textContent = sec + 's';
      if (sec <= 5 && sec && last !== sec) {
        last = sec;
        sound.play('tick');
        timer.className = 'warning';
      }
      if (!left) {
        void submit(true);
        return;
      }
      raf = requestAnimationFrame(tick);
    }
    tick();
  }
  function review(r: Round, corrected: boolean) {
    phase = 'review';
    sound.play(r.index);
    hud(history.length);
    stage.innerHTML = `<section class="result" aria-live="polite"><div><label>${escape(r.prompt.prompt)}</label><h2 class="${(r.answer?.name.length || 0) > 34 ? 'longest' : (r.answer?.name.length || 0) > 16 ? 'long' : ''}">${r.answer ? escape(r.answer.name) : 'Miss'} ${badge(r.index)}</h2><p>${corrected ? 'Autocorrected from' : 'Submitted'} “${escape(r.guess || '—')}” · +${layers(points[r.index])}</p></div>
  <button disabled class="primary" id="next"><span>Next in 5s…</span><i></i></button></section>${explorer(r)}`;
    resetView();
    const button = $<HTMLButtonElement>('#next'),
      label = $('#next span'),
      bar = $('#next i');
    unlock = performance.now() + 5000;
    button.onclick = advance;
    function countdown() {
      const left = unlock - performance.now();
      if (left <= 0) {
        button.disabled = false;
        button.innerHTML = (history.length === 7 ? 'View Summary' : 'Continue') + icon('arrow');
        sound.play('ready');
        return;
      }
      const text = 'Next in ' + Math.ceil(left / 1000) + 's…';
      if (label.textContent !== text) label.textContent = text;
      bar.style.transform = 'scaleX(' + (1 - left / 5000) + ')';
      raf = requestAnimationFrame(countdown);
    }
    countdown();
  }
  function advance() {
    if (phase !== 'review' || performance.now() < unlock || $<HTMLButtonElement>('#next').disabled) return;
    if (history.length < 7) return prompt();
    phase = 'summary';
    hud(7);
    resetView();
    const title = daily ? 'Daily · ' + dailyLabel(daily) : 'Unlimited';
    stage.innerHTML = `<section class="summary"><div class="heading">${title}</div><h2>${total} Layers</h2><p>${total > prior ? 'New personal best! Previous best was ' + prior : total === prior ? 'Personal best matched' : 'Personal best ' + prior + ' · ' + (prior - total) + ' layers away'}</p>
  <div class="actions"><button class="primary" id="again">Play Unlimited ${icon('arrow')}</button><button id="copy">${icon('copy')} Copy Result</button><button id="home">Choose Mode</button></div></section>
  ${history.map((r, i) => `<details><summary>${i + 1}. ${escape(r.prompt.prompt)} ${badge(r.index)}</summary><p>${escape(r.guess || '—')} → ${escape(r.answer?.name || 'Miss')}</p>${explorer(r)}</details>`).join('')}`;
    $('#again').onclick = startUnlimited;
    $('#home').onclick = home;
    $('#copy').onclick = async () => {
      const text = 'One in a Parameter' + (daily ? ' · ' + title : '') + ' — ' + total + ' Layers\n' + history.map(r => emoji[r.index]).join('');
      try {
        await navigator.clipboard.writeText(text);
        $('#copy').textContent = 'Copied!';
      } catch {
        modal('<h2>Copy result</h2><textarea readonly>' + text + '</textarea>');
        $<HTMLTextAreaElement>('textarea').select();
      }
    };
  }
  function key(e: KeyboardEvent) {
    if (dialog.open || phase !== 'review' || e.repeat || !['Enter', ' '].includes(e.key)) return;
    if (e.target instanceof Element && e.target.closest('button,input') && e.target.id !== 'next') return;
    e.preventDefault();
    advance();
  }
  stage.onclick = e => {
    const b = (e.target as Element).closest<HTMLButtonElement>('button[data-count]');
    if (!b) return;
    const expanded = b.parentElement!.classList.toggle('open');
    b.setAttribute('aria-expanded', String(expanded));
    b.textContent = expanded ? 'Show fewer' : 'Expand all (' + b.dataset.count + ')';
  };
  document.addEventListener('keydown', key);
  window.addEventListener('storage', refreshDaily);
  window.addEventListener('pageshow', refreshDaily);
  window.addEventListener('focus', refreshDaily);
  return () => {
    window.clearTimeout(refreshTimer);
    window.removeEventListener('storage', refreshDaily);
    window.removeEventListener('pageshow', refreshDaily);
    window.removeEventListener('focus', refreshDaily);
    version++;
    cancelAnimationFrame(raf);
    graph.stop();
    sound.close();
    document.removeEventListener('keydown', key);
    root.replaceChildren();
  };
}
