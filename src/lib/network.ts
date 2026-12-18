const rand = (i: number) => Math.abs(Math.sin(i * 124.71 + 4.12) * 4267.74) % 1;
export function network(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext('2d')!;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let target = 0,
    from = 0,
    start = 0,
    frame = 0,
    summary = false;
  function paint(now: number) {
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    if (!w || !h) return;
    const ratio = Math.min(devicePixelRatio, 2);
    if (canvas.width !== Math.round(w * ratio) || canvas.height !== Math.round(h * ratio)) {
      canvas.width = Math.round(w * ratio);
      canvas.height = Math.round(h * ratio);
    }
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.clearRect(0, 0, w, h);
    const progress = reduced.matches || from === target ? 1 : Math.min(1, Math.max(0, (now - start) / (700 + 105 * (target - from))));
    const depth = from + (target - from) * (1 - Math.pow(1 - progress, 2));
    const pad = w < 600 ? 26 : 48,
      count = summary ? Math.max(1, target) : w < 600 ? 6 : 12;
    const step = (w - pad * 2) / count;
    const offset = summary ? 0 : Math.min(105 - count, Math.max(0, depth - count * .32));
    const color = (i: number) => depth > 69 ? 41 + Math.min(i - offset, 12) * -2 : Math.min(268, 177 + Math.min(50, depth) + Math.max(0, i - depth) * 95 / count);
    const mid = h * .53;
    for (let i = 0; i < w * .36; i++) {
      ctx.fillStyle = 'rgba(121,204,255,' + rand(i + 8) * .48 + ')';
      ctx.fillRect(rand(i) * w, rand(i + 411) * h, rand(i + 70) * 2, 1.3);
    }
    const cols: {
      x: number;
      ys: number[];
      i: number;
    }[] = [];
    for (let i = Math.max(0, Math.floor(offset) - 1); i <= Math.min(summary ? target : 105, Math.ceil(offset + count) + 1); i++) {
      const x = pad + (i - offset) * step;
      const nodes = summary && target > 32 ? 4 : [3, 5, 7, 9, 7, 5, 7, 9, 7, 9, 7, 5, 3][i % 13];
      const ys = Array.from({
        length: nodes
      }, (_, j) => mid + (j - (nodes - 1) / 2) * h * (nodes === 9 ? .108 : nodes === 7 ? .126 : .148));
      cols.push({
        x,
        ys,
        i
      });
      const fog = ctx.createRadialGradient(x, mid, 0, x, mid, h * .62);
      fog.addColorStop(0, `hsla(${color(i)},100%,55%,${summary ? .012 : .095})`);
      fog.addColorStop(1, 'transparent');
      ctx.fillStyle = fog;
      ctx.fillRect(x - h, 0, h * 2, h);
    }
    cols.forEach(({
      x,
      ys,
      i
    }, k) => {
      if (!k) return;
      const prev = cols[k - 1];
      const pulse = progress < 1 && depth >= i - 1 && depth < i;
      ctx.lineWidth = summary ? .55 : .85;
      ys.forEach((y, a) => prev.ys.forEach((v, b) => {
        const r = rand(i * 81 + a * 9 + b);
        ctx.strokeStyle = `hsla(${color(i)},100%,${i <= depth ? 70 : 61}%,${.09 + r * r * (i <= depth ? .75 : .52)})`;
        ctx.beginPath();
        ctx.moveTo(prev.x, v);
        ctx.lineTo(x, y);
        ctx.stroke();
        if (pulse && r > .55) {
          const p = depth - i + 1;
          ctx.fillStyle = '#edffff';
          ctx.beginPath();
          ctx.arc(prev.x + p * step, v + (y - v) * p, 2, 0, 7);
          ctx.fill();
        }
      }));
    });
    for (const {
      x,
      ys,
      i
    } of cols) {
      const hue = color(i),
        active = i <= depth,
        size = summary ? Math.min(5, step * .31) : w < 600 ? 3.2 : 4.8;
      ys.forEach((y, j) => {
        const r = size * (active ? 1.19 : .76 + .33 * rand(i * 12 + j));
        const halo = ctx.createRadialGradient(x, y, 0, x, y, r * 5);
        halo.addColorStop(0, `hsla(${hue},100%,60%,.86)`);
        halo.addColorStop(.38, `hsla(${hue},100%,55%,.21)`);
        halo.addColorStop(1, 'transparent');
        ctx.fillStyle = halo;
        ctx.fillRect(x - r * 5, y - r * 5, r * 10, r * 10);
        ctx.fillStyle = `hsl(${hue},100%,${active ? 75 : 66}%)`;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, 7);
        ctx.fill();
        ctx.fillStyle = active ? 'white' : '#ffffff99';
        ctx.beginPath();
        ctx.arc(x, y, r * .54, 0, 7);
        ctx.fill();
        if (i === Math.floor(depth) && !summary) {
          ctx.strokeStyle = `hsla(${hue},100%,66%,.75)`;
          ctx.beginPath();
          ctx.arc(x, y, r + 4, 0, 7);
          ctx.stroke();
        }
      });
    }
    if (progress < 1) frame = requestAnimationFrame(paint);
  }
  function refresh() {
    cancelAnimationFrame(frame);
    paint(performance.now());
  }
  const observer = new ResizeObserver(refresh);
  observer.observe(canvas);
  return {
    set(n: number, all = false) {
      from = all || n === 0 ? n : target;
      target = n;
      summary = all;
      start = performance.now();
      canvas.setAttribute('aria-label', all ? 'Traversed layers 0 to ' + n : 'Network frontier at layer ' + n);
      refresh();
    },
    stop() {
      observer.disconnect();
      cancelAnimationFrame(frame);
    }
  };
}
