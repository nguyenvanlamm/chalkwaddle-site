// The little yard in the hero: one nest, two ways to draw the white duck's line, played by the game's rules.
(() => {
  const S = 100, at = ([x, y]) => [x * S + S / 2, y * S + S / 2];
  const pinkWay = [[0, 2], [1, 2], [2, 2], [3, 2], [4, 2]];
  const ways = {
    straight: { cells: [[2, 3], [2, 2], [2, 1], [2, 0]], says: 'Wrong nest. The white duck crossed first, so there was no dust to pick up.' },
    round: { cells: [[2, 3], [1, 3], [1, 2], [1, 1], [2, 1], [2, 0]], says: 'Everyone’s home! The pink duck had already passed, and its dust was waiting on the line.' },
  };
  const $ = id => document.getElementById(id), NS = 'http://www.w3.org/2000/svg';
  const white = $('white'), pink = $('pink'), line = $('whiteLine'), dust = $('dust'), say = $('say');
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  let run = 0;

  // Straight pieces with the corners rounded, as the chalk is drawn in the game.
  const draw = cells => {
    const p = cells.map(at);
    let d = `M${p[0]}`;
    for (let i = 1; i < p.length - 1; i++) {
      const [a, b, c] = [p[i - 1], p[i], p[i + 1]], to = o => [b[0] + Math.sign(o[0] - b[0]) * 34, b[1] + Math.sign(o[1] - b[1]) * 34];
      d += `L${to(a)}Q${b} ${to(c)}`;
    }
    return d + `L${p.at(-1)}`;
  };
  const key = c => c.join();
  const stand = (duck, [x, y], left, sway = 0) => duck.setAttribute('transform', `translate(${x},${y + 14}) rotate(${sway}) scale(${left ? -1.5 : 1.5},1.5)`);
  const spot = (cells, t) => {
    const i = Math.min(Math.floor(t), cells.length - 1), j = Math.min(i + 1, cells.length - 1), f = t - i;
    const [a, b] = [at(cells[i]), at(cells[j])];
    return { at: [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f], left: b[0] < a[0], moving: i < j };
  };
  const fall = cell => {
    const c = document.createElementNS(NS, 'circle'), [x, y] = at(cell);
    c.setAttribute('cx', x); c.setAttribute('cy', y); c.setAttribute('r', 43);
    dust.append(c);
  };

  const play = name => {
    const { cells, says } = ways[name], mine = ++run, end = Math.max(cells.length, pinkWay.length) - 1;
    for (const b of document.querySelectorAll('[data-way]')) b.setAttribute('aria-pressed', b.dataset.way === name);
    line.setAttribute('d', draw(cells));
    dust.replaceChildren();
    white.dataset.colour = 'white';
    say.textContent = 'Off they go.';
    const dusty = new Set(), done = [0];
    const settle = tick => {
      // Pink dust falls where the pink duck is, or where a duck that took some is; a duck takes what lies there.
      const here = [[pink, pinkWay], [white, cells]].filter(([, w]) => tick < w.length - 1).map(([d, w]) => [d, w[tick]]);
      for (const [d, c] of here) {
        const met = here.some(([o, oc]) => o !== d && key(oc) === key(c) && o.dataset.colour === 'pink');
        if (dusty.has(key(c)) || met) d.dataset.colour = 'pink';
      }
      for (const [d, c] of here) if (d.dataset.colour === 'pink' && !dusty.has(key(c))) { dusty.add(key(c)); fall(c); }
    };
    const finish = () => { say.textContent = says; };
    const show = t => {
      for (const [d, w] of [[pink, pinkWay], [white, cells]]) {
        const s = spot(w, t);
        stand(d, s.at, s.left, s.moving ? Math.sin(t * Math.PI * 4) * 5 : 0);
      }
      while (done[0] < Math.min(Math.floor(t + .25), end)) settle(++done[0]);
    };
    if (calm.matches) { show(end); finish(); return; }
    const began = performance.now();
    const frame = now => {
      if (mine !== run) return;
      const t = Math.min((now - began) / 620, end);
      show(t);
      t < end ? requestAnimationFrame(frame) : finish();
    };
    requestAnimationFrame(frame);
  };

  for (const b of document.querySelectorAll('[data-way]')) b.addEventListener('click', () => play(b.dataset.way));
})();
