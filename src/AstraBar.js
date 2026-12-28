// SPDX-FileCopyrightText: 2026 CuteFu
// SPDX-License-Identifier: GPL-3.0-only
(() => {
  'use strict';
  if (window !== top || !globalThis.CSS?.highlights || !globalThis.Highlight) return;
  const key = Symbol.for('local.astra.effects');
  window[key]?.dispose();
  const listeners = new AbortController();
  const options = { capture: true, signal: listeners.signal };
  const selector = '.ProseMirror[contenteditable="true"], [data-astra-demo]';
  const groups = [
    [
      '开工',
      'Build',
      [
        ['megacook', '火力全开', 'Turn up the heat', 'mega'],
        ['MEGA COOKING!', '灶台拉满', 'Go all out', 'cook'],
        ['Let Claude cook', '先别掀锅', 'Give Claude room to work', 'steam'],
        ['vibe coding', '凭感觉编程', 'Code by feel', 'wave'],
        ['Slop prompt', '我负责乱提需求', 'Leave the details to the model', 'slop'],
        ['Ralph loop', '再跑一轮', 'Run another iteration', 'loop'],
        ['LOOP FOREVER', '实验跑到天亮', 'Keep the experiments running', 'infinity'],
      ],
    ],
    [
      '协作',
      'Teamwork',
      [
        ['swarm it', '召集光标群', 'Call in the cursors', 'swarmIt'],
        ['zerg it', '出动虫群', 'Send in the swarm', 'zergIt'],
        ['Mass swarming', '全体摇人', 'Bring in the whole team', 'swarm'],
        ['LLM Council', '模型开圆桌会', 'Have the models compare notes', 'council'],
        ['Grill me', '往死里追问', 'Challenge my plan', 'grill'],
        ['Melt the tokens', '额度融化了', 'Burn through the token budget', 'melt'],
      ],
    ],
    [
      '反馈',
      'Feedback',
      [
        ['Still yapping', '怎么还在叭叭', 'Keep it short', 'yap'],
        ["Don't overcook", '要炒糊了', 'Dial it back', 'cool'],
        ['Absolute cinema', '这就是电影', 'Give it a standing ovation', 'film'],
        ['ALL FIRED!', '全员开除', 'Fire the whole team', 'stamp'],
        ['Works on my machine', '在我电脑上能跑', 'It only works locally', 'box'],
      ],
    ],
    [
      '排错',
      'Debug',
      [
        ['Rubber duck debugging', '跟鸭子讲一遍', 'Talk it through with a duck', 'duck'],
        ['git blame', '谁写的这行', 'Who last touched this line?', 'blame'],
        ['git bisect bad', '二分抓虫', 'Find the first bad commit', 'bisect'],
        ['off-by-one', '偏偏差一位', 'Miss the mark by one', 'off'],
        ['error[E0502]', '借用检查器拦住了', 'Conflicting Rust borrows', 'borrow'],
        ['CUDA out of memory', '显存又炸了', 'Run out of GPU memory', 'oom'],
        ['Dying ReLU', '神经元躺平', 'A neuron goes silent', 'relu'],
        ['Exploding gradients', '梯度爆炸', 'Gradients blow up', 'explode'],
        ['Vanishing gradients', '梯度消失', 'Gradients fade away', 'vanish'],
      ],
    ],
    [
      '实验',
      'Research',
      [
        ['overfit one batch', '先把一批背下来', 'Check the training loop', 'fit'],
        ['Needle in a haystack', '长上下文捞针', 'Test long-context retrieval', 'needle'],
        ['Lost in the Middle', '中间那段丢了', 'Miss the middle of the context', 'middle'],
        ['Grokking', '突然开窍', 'Generalize after a long wait', 'grok'],
        ['Double descent', '再降一次', 'Watch test error drop twice', 'double'],
        ['Lottery Ticket Hypothesis', '抽中子网络', 'Find a winning subnetwork', 'lottery'],
        ['Model collapse', '越喂越像', 'Lose diversity over generations', 'collapse'],
      ],
    ],
    [
      '模型',
      'Models',
      [
        ['Astra', '星环巡游', 'A planetary flyby', 'orbit'],
        ['Sol', '日冕爆发', 'A solar flare', 'sun'],
        ['Terra', '万物生长', 'A planet sprouts to life', 'earth'],
        ['Luna', '弦月与星光', 'A moonrise among stars', 'moon'],
        ['Attention Is All You Need', '标题祖师爷', 'Trace the attention links', 'attention'],
        ['Mixture of Experts', '专家分诊', 'Route a token to an expert', 'moe'],
      ],
    ],
    [
      '趣味',
      'Fun',
      [
        ['import antigravity', 'Python 反重力', 'Defy gravity in Python', 'float'],
        ['import this', '召唤 Python 之禅', 'Reveal the Zen of Python', 'zen'],
        ["I'm a teapot", '418 拒绝煮咖啡', 'Refuse coffee with HTTP 418', 'tea'],
        ["My code's compiling", '正在编译，稍等', 'Buy some time while it builds', 'compile'],
      ],
    ],
  ];
  const nativeEffects = new Map([
    ['swarmIt', 'swarm'],
    ['zergIt', 'bugs'],
    ['mega', 'cook'],
  ]);
  function language() {
    return /^zh(?:[-_]|$)/i.test(document.documentElement.lang || navigator.language) ? 'zh' : 'en';
  }
  const copy = {
    zh: { title: '全部彩蛋', focus: '请先点击输入框' },
    en: { title: 'All Easter eggs', focus: 'Click the editor first' },
  };
  const normalize = (value) =>
    value
      .toLowerCase()
      .replace(/[’‘]/g, "'")
      .replace(/\u00a0/g, ' ');
  const phrases = groups.flatMap(([, , items], group) =>
    items.map(([word, zh, en, id]) => ({
      group,
      word,
      hint: { zh, en },
      id,
      effect: nativeEffects.get(id) || id,
      lower: normalize(word),
    })),
  );
  const maxLength = Math.max(...phrases.map((p) => p.word.length));
  const colors = [
    ['moon', '#7eaaff', '#dce7ff'],
    ['sun cook steam tea duck lottery compile melt', '#ff8142', '#ffd96a'],
    ['earth zen fit grok box float bisect', '#27b99b', '#a4e764'],
    ['stamp explode oom borrow off', '#ff5361', '#ff9960'],
    ['cool needle vanish relu blame middle', '#46a0ff', '#65e6e0'],
    ['wave yap grill slop film attention double collapse', '#a27bfe', '#ff83c6'],
    ['bugs swarm council loop infinity moe', '#648cff', '#c895ff'],
  ];
  function gradient(id, count) {
    const [, from, to] = colors.find(([keys]) => keys.split(' ').includes(id));
    const channels = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
    const start = channels(from);
    const end = channels(to);
    return Array.from(
      { length: count },
      (_, i) =>
        '#' +
        start
          .map((n, j) =>
            Math.round(n + ((end[j] - n) * i) / (count - 1))
              .toString(16)
              .padStart(2, '0'),
          )
          .join(''),
    );
  }
  const names = Array.from({ length: maxLength }, (_, i) => 'astra-letter-' + i);
  // CSSOM rule edits invalidate styles throughout long conversations. Keep the
  // rules fixed and change only properties inherited by this composer.
  const highlightStyle = document.createElement('style');
  const highlightScope = ':is(.ProseMirror, [data-astra-demo], [data-model-selection-label])';
  highlightStyle.textContent = names.map((name, i) => {
    const pseudo = '::highlight(' + name + ')';
    return highlightScope + pseudo + ',' + highlightScope + ' *' + pseudo +
      '{color:var(--astrabar-fg-' + i + ');text-shadow:var(--astrabar-glow-' + i + ',none)}';
  }).join('');
  // Only the first visible row needs space for the corner button. Attachment
  // trays may stay mounted when empty, so use the client's visibility flag.
  highlightStyle.textContent += `
    [data-astra-relative] { position:relative }
    [data-astra-inset] :is([data-visible-attachments], [class*="ComposerLayoutReplyContext-"]) {
      max-width:calc(100% - var(--astrabar-inset));
      box-sizing:border-box;
    }
    [data-astra-inset]:not(:has([data-visible-attachments], [class*="ComposerLayoutReplyContext-"])):not([data-composer-layout="single-line"]) .ProseMirror[contenteditable="true"] {
      max-width:calc(100% - var(--astrabar-inset));
    }
    [data-astra-inset][data-composer-layout="single-line"]:not(:has([data-visible-attachments], [class*="ComposerLayoutReplyContext-"])) [class*="ComposerLayoutFooter-"] {
      margin-right:var(--astrabar-inset);
    }
  `;
  document.head.append(highlightStyle);
  let active = null;
  let pending = 0;

  function stop() {
    if (!active) return;
    cancelAnimationFrame(active.frame);
    active.cleanup();
    active.canvas.remove();
    names.forEach((name) => CSS.highlights.delete(name));
    active = null;
  }

  function match(editor) {
    const selection = getSelection();
    if (!selection?.isCollapsed || !editor.contains(selection.anchorNode)) return;
    let node = selection.anchorNode;
    let offset = selection.anchorOffset;
    if (node.nodeType === Node.ELEMENT_NODE) {
      node = node.childNodes[offset - 1];
      while (node?.lastChild) node = node.lastChild;
      offset = node?.length;
    }
    if (node?.nodeType !== Node.TEXT_NODE || node.parentElement.closest('pre,code,a,[contenteditable=false]'))
      return;
    if (/^[a-z0-9_]/i.test(node.data.slice(offset, offset + 1))) return;
    const block = node.parentElement.closest('p,li,div') || editor;
    if (!editor.contains(block)) return;
    const walker = document.createTreeWalker(block, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
    walker.currentNode = node;
    const offsets = [];
    let word = '';
    // Stop at a hard break or inline widget. Formatting can split a word across text nodes.
    while (node && word.length <= maxLength) {
      if (node.nodeType === Node.TEXT_NODE) {
        if (node.parentElement.closest('code,a,[contenteditable=false]')) break;
        while (offset && word.length <= maxLength) {
          word = node.data[--offset] + word;
          if (word.length > maxLength) break;
          offsets.push([node, offset]);
        }
      } else if (node.matches('br,img,[contenteditable=false]')) break;
      node = walker.previousNode();
      offset = node?.length;
    }
    const text = normalize(word);
    const phrase = phrases.find(
      (p) => text.endsWith(p.lower) && !/[a-z0-9_]/.test(text.at(-p.word.length - 1) || ''),
    );
    if (!phrase) return;
    const ranges = offsets.slice(0, phrase.word.length).reverse().map(([text, index]) => {
      const r = document.createRange();
      r.setStart(text, index);
      r.setEnd(text, index + 1);
      return r;
    });
    return { phrase, ranges };
  }

  function star(ctx, x, y, radius) {
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const angle = (i * Math.PI) / 4;
      const length = i % 2 ? radius * 0.27 : radius;
      ctx.lineTo(x + Math.cos(angle) * length, y + Math.sin(angle) * length * 1.24);
    }
    ctx.closePath();
    ctx.fill();
  }

  const worlds = [
    { at: 0, dx: -0.35, dy: -0.96, size: 0.33, colors: ['#dcffff', '#5faaff', '#373391'] },
    { at: 3, dx: 0.35, dy: -1.33, size: 0.45, colors: ['#fff1ff', '#c497ff', '#5724ad'], ring: true },
    { at: 2, dx: 0.06, dy: 1.02, size: 0.26, colors: ['#fff2df', '#ffa6bd', '#943eaf'] },
  ];

  function planet(ctx, world, radius) {
    ctx.save();
    ctx.rotate(-0.36);
    const ring = (start) => {
      ctx.strokeStyle = '#ebdaff';
      ctx.lineWidth = radius * 0.25;
      ctx.beginPath();
      ctx.ellipse(0, 0, radius * 1.82, radius * 0.36, 0, start, start + Math.PI);
      ctx.stroke();
    };
    if (world.ring) ring(Math.PI);
    const fill = ctx.createRadialGradient(-0.35 * radius, -0.55 * radius, 0, 0, 0, radius * 1.12);
    fill.addColorStop(0, world.colors[0]);
    fill.addColorStop(0.54, world.colors[1]);
    fill.addColorStop(1, world.colors[2]);
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, 2 * Math.PI);
    ctx.fill();
    if (world.ring) ring(0);
    ctx.restore();
  }

  // Draw in units of one text em, with (0,0) centered above the matched line.
  function paintScene(ctx, id, progress, width, ink, accent, light) {
    const pi = Math.PI;
    const tau = 2 * pi;
    const t = progress;
    const wave = Math.sin(pi * t);
    const span = Math.min(width / 2, 3.6);
    const rise = Math.min(1, t * 4);
    const u = Math.min(1, t * 1.5);
    const arc = (x, y, r, start, end, color, stroke = 0.075) => {
      ctx.beginPath();
      ctx.arc(x, y, r, start, end);
      ctx.strokeStyle = color;
      ctx.lineWidth = stroke;
      ctx.stroke();
    };
    const dot = (x, y, r, color = ink) => {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, tau);
      ctx.fill();
    };
    const line = (a, b, c, d, color = ink, size = 0.085) => {
      ctx.strokeStyle = color;
      ctx.lineWidth = size;
      ctx.beginPath();
      ctx.moveTo(a, b);
      ctx.lineTo(c, d);
      ctx.stroke();
    };
    const label = (text, x, y, size = 0.72, color = ink) => {
      ctx.fillStyle = color;
      ctx.font = '700 ' + size + 'px "Segoe UI", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(text, x, y);
    };
    const sprite = (symbol, x = 0, y = 0, size = 0.95) => {
      ctx.font = size + 'px "Segoe UI Emoji", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(symbol, x, y);
    };
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.globalAlpha = Math.min(1, t * 6, (1 - t) * 4);
    ctx.translate(0, (1 - rise) * 0.35 - 0.14 * wave);
    switch (id) {
      case 'moon': {
        const shimmer = light ? '#5364bd' : '#ddeaff';
        for (const [i, x, y] of [[0, -1, 0.08], [1, 0.93, -0.18], [2, 0.57, 2.35], [3, -0.45, 2.5]]) {
          ctx.fillStyle = shimmer;
          star(ctx, x * span, y - wave * 0.14, 0.095 + 0.061 * Math.sin(t * 10 + i * 2.2));
        }
        ctx.translate((t - 0.5) * 0.52, 0.24 - wave * 0.34);
        ctx.rotate(0.24 - t * 0.55);
        ctx.scale(0.76 + wave * 0.24, 0.76 + wave * 0.24);
        const halo = ctx.createRadialGradient(0, 0, 0.16, 0, 0, 0.88);
        halo.addColorStop(0, '#8aaaff80');
        halo.addColorStop(1, '#809aff00');
        dot(0, 0, 0.88, halo);
        const silver = ctx.createLinearGradient(-0.4, -0.4, 0.24, 0.55);
        silver.addColorStop(0, light ? '#819bea' : '#ffffff');
        silver.addColorStop(0.55, light ? '#617ed0' : '#c9ddff');
        silver.addColorStop(1, light ? '#5351ab' : '#8799ff');
        ctx.fillStyle = silver;
        ctx.beginPath();
        ctx.arc(0, 0, 0.54, -1.48, 0.24, true);
        ctx.bezierCurveTo(-0.015, 0.32, -0.29, -0.16, 0.049, -0.538);
        ctx.fill();
        ctx.fillStyle = shimmer;
        star(ctx, 0.32, -0.25, 0.09 + wave * 0.055);
        break;
      }
      case 'sun': {
        ctx.translate(0, 0.26 - wave * 0.35);
        ctx.rotate(t * 0.9);
        const glow = ctx.createRadialGradient(0, 0, 0.12, 0, 0, 0.96);
        glow.addColorStop(0, '#ffdd69');
        glow.addColorStop(1, '#ff901000');
        dot(0, 0, 0.96, glow);
        for (let i = 0; i < 12; i++) {
          const length = 0.68 + 0.1 * Math.cos(i * 5 + t * 12);
          line(0.52, 0, length, 0, i % 2 ? '#ff9625' : '#ffd044', 0.075);
          ctx.rotate(tau / 12);
        }
        arc(0.32, 0, 0.28 + 0.06 * wave, -2, 1.8, '#ff772b');
        arc(-0.27, -0.2, 0.22, 1.6, 5, '#ffb23e');
        planet(ctx, { colors: ['#fffadb', '#ffdf4a', '#ff7313'] }, 0.45);
        break;
      }
      case 'earth':
        for (const x of [-span * 0.76, 0]) {
          ctx.save();
          ctx.translate(x, 2.64);
          ctx.scale(rise, rise);
          line(0, 0, 0, -0.45, '#50ba79');
          for (const sign of [-1, 1]) {
            ctx.fillStyle = sign > 0 ? '#8fde57' : '#34b58a';
            ctx.beginPath();
            ctx.ellipse(sign * 0.15, -0.36 + sign * 0.05, 0.24, 0.115, -sign * 0.55, 0, tau);
            ctx.fill();
          }
          ctx.restore();
        }
        ctx.translate(span * 0.62, 0.21 - 0.26 * wave);
        planet(ctx, { colors: ['#d7ffff', '#37b7ed', '#2655c6'] }, 0.55);
        ctx.beginPath();
        ctx.arc(0, 0, 0.54, 0, tau);
        ctx.clip();
        ctx.translate(0.33 * t - 0.18, 0);
        ctx.fillStyle = '#82d798';
        ctx.fill(
          new Path2D(
            'M-.62 -.28 Q-.3 -.62 -.08 -.38 L-.17 -.22 L-.39 -.11 L-.33 .02 L-.52 -.01 Z M-.36 .02 Q-.08 -.04 -.06 .15 L-.26 .49 L-.31 .23 Z M.07 -.23 L.21 -.43 L.65 -.32 L.39 -.04 L.26 -.12 L.29 .01 L.12 .04 Z M.06 -.06 L.32 .03 L.19 .33 L.06 .23 L-.05 .04 Z M.39 .16 L.66 .2 L.58 .34 L.38 .29 Z',
          ),
        );
        line(-0.31, -0.33, -0.12, -0.32, '#e4ffff', 0.045);
        line(0.02, 0.11, 0.19, 0.13, '#dbfcff', 0.04);
        break;
      case 'cook':
      case 'cool':
      case 'steam': {
        const steam = id === 'steam';
        if (steam) sprite('🍳', -0.22, 0.07, 1.08);
        if (id === 'cook')
          for (let i = -1; i <= 1; i++)
            sprite('🔥', i * span * 0.66, 2.36, 0.68 + 0.24 * Math.sin(t * 14 + i));
        for (let i = -1; i <= 1; i++) {
          if (id === 'cool' && i !== 0) continue;
          for (let k = 0; k < 9; k++) {
            const x = (j) => i * (steam ? 0.23 : span * 0.54) + 0.075 * Math.sin(j * 0.64 + t * 10);
            const y = (j) => 0.24 - j * 0.085 - t * 0.43 - (steam ? 0.26 : 0);
            line(x(k), y(k), x(k + 1), y(k + 1), light ? '#85828c' : '#e7dfd6', 0.052 * (1 - k / 12));
          }
        }
        if (steam) line(-0.65, -0.24 - wave * 0.16, 0.04, -0.28 - wave * 0.12, accent);
        break;
      }
      case 'bugs':
        for (const side of [-1, 1]) {
          for (const direction of [-1, 1]) {
            ctx.save();
            ctx.translate(side * span * (1 - 0.48 * wave), direction < 0 ? -0.1 : 2.35);
            ctx.scale(-side, 1);
            ctx.rotate(Math.sin(28 * t) * 0.15);
            for (const y of [-0.16, 0.16]) {
              line(-0.22, y, -0.39, 2 * y, ink, 0.06);
              line(0.18, y, 0.36, 2 * y, ink, 0.06);
            }
            dot(-0.1, 0, 0.24, accent);
            dot(0.16, 0, 0.18, ink);
            dot(0.21, -0.05, 0.055, 'white');
            ctx.restore();
          }
        }
        break;
      case 'swarm':
        for (let i = -1; i <= 1; i++) {
          ctx.save();
          ctx.translate(i * span * (1 - 0.75 * wave), -0.12 + i * i * 0.2);
          ctx.rotate(-i * 0.6);
          ctx.fillStyle = i ? accent : ink;
          ctx.fill(new Path2D('M-.2 -.4 L.32 .08 L.06 .1 L-.1 .34 Z'));
          ctx.restore();
        }
        break;
      case 'melt':
      case 'slop':
        for (let i = 0; i < 7; i++) {
          const v = (t * 1.6 + 0.23 * i) % 1;
          const x = span * (i / 3 - 1);
          if (id === 'melt') {
            dot(x, 2.06 + v * v * 0.89, 0.18 - v * 0.09, accent);
            if (v < 0.55) arc(x, 2.06 + v * v * 0.89, 0.12, 0, tau, ink, 0.05);
          } else {
            dot(x, -0.5 + v * v, 0.17, i % 2 ? accent : ink);
            dot(x + 0.25 * v, 0.45 - 0.54 * wave, 0.09, accent);
          }
        }
        break;
      case 'yap':
        for (let i = 0; i < 3; i++)
          if (t > i * 0.1) sprite('💬', (i - 1) * span * 0.58, -0.25 * Math.sin(6 * t + i), 0.82);
        if (t > 0.6) label('···', 0, 2.18, 0.95);
        break;
      case 'stamp':
        ctx.rotate(-0.17);
        ctx.scale(1.6 - 0.6 * rise, 1.6 - 0.6 * rise);
        ctx.lineWidth = 0.085;
        ctx.strokeStyle = '#ff4949';
        ctx.strokeRect(-1.15, -0.42, 2.3, 0.84);
        label('FIRED', 0, 0, 0.62, '#ff4949');
        for (const i of [-1, 1]) dot(i * (1.2 + wave * 0.36), -0.35 * wave, 0.08, '#ff4949');
        break;
      case 'film':
        sprite('🎬', 0, 0, 1.14);
        line(-0.45, -0.31, 0.42, -0.31 - 0.42 * (1 - rise), ink);
        for (const i of [-1, 1]) {
          ctx.fillStyle = accent;
          star(ctx, i * (0.8 + 0.8 * wave), 0, 0.24 * wave);
        }
        break;
      case 'grill':
        for (let i = -1; i <= 1; i++)
          label('?', i * span * 0.7 * (1 - u), -0.34 * Math.sin(6 * t + i) * (1 - u), 0.8, i ? accent : ink);
        break;
      case 'loop':
        for (const side of [0, pi]) {
          const a = side + t * tau;
          arc(0, 0, 0.47, a - 2.15, a, ink);
          dot(0.47 * Math.cos(a), 0.47 * Math.sin(a), 0.125, accent);
        }
        break;
      case 'infinity':
        for (let i = 0; i < 26; i++) {
          const angle = t * tau - i * 0.069;
          dot(Math.cos(angle) * 1.1, Math.sin(angle * 2) * 0.4, 0.09 * (1 - i / 27), i < 4 ? accent : ink);
        }
        break;
      case 'council':
        for (const i of [-1, 1, 0]) {
          const x = i * span * 0.78 * (1 - u);
          ctx.fillStyle = i ? ink : accent;
          ctx.fillRect(x - 0.29, -0.36, 0.58, 0.72);
          label('✓', x, 0, 0.5, '#222430');
        }
        break;
      case 'needle':
        for (let i = 0; i < 23; i++) {
          const x = (i / 11 - 1) * span;
          const y = i === 14 ? -0.6 * wave : 0.1 * Math.cos(i * 11);
          line(x - 0.11, y + 0.24, x + 0.14, y - 0.23, i === 14 ? accent : ink, i === 14 ? 0.12 : 0.045);
        }
        break;
      case 'oom':
      case 'lottery':
      case 'compile':
      case 'off':
      case 'bisect': {
        const n = 10;
        for (let i = 0; i < n; i++) {
          const x = (i - 4.5) * span * 0.16;
          const lit = i <= u * n;
          const last = i === 9;
          const ghost = light ? '#adb4bc' : '#72767d';
          if (id === 'off') {
            line(x, 0.24, x, last ? -0.18 : 0, ink);
            dot(span * 0.16 * (Math.min(9, u * 12) - 4.5 - (t > 0.8 ? 1 : 0)), -0.36, 0.116, accent);
          } else if (id === 'bisect') {
            if (Math.abs(i - 6) <= Math.floor(7 * (1 - u))) dot(x, 0, 0.12, i === 6 ? '#ff5757' : ink);
          } else if (id === 'lottery') {
            ctx.fillStyle = t < 0.53 ? (lit ? accent : ghost) : i === 6 ? '#ffb621' : ghost;
            ctx.fillRect(x - 0.13, -0.14, 0.26, 0.3);
            if (i === 6 && t >= 0.53) star(ctx, x, -0.43, 0.2);
          } else {
            ctx.fillStyle = lit ? (id === 'oom' && u > 0.8 ? '#ff4949' : ink) : ghost;
            const jump = id === 'oom' && last && u > 0.9 ? -0.52 * wave : 0;
            if (!last || id === 'oom') ctx.fillRect(x - 0.16, -0.14 + jump, 0.32, 0.28);
          }
        }
        if (id === 'compile') {
          label('99%', span * 0.81, 0, 0.47);
          sprite('⚔️', 0, -0.55 * 0.85, 0.73);
        }
        break;
      }
      case 'attention':
        for (let i = -2; i <= 2; i++) {
          const x = i * span * 0.41;
          ctx.beginPath();
          ctx.moveTo(0, 0.36);
          ctx.quadraticCurveTo(x * 0.5, -1.22 * wave, x, 0.36);
          ctx.strokeStyle = ink;
          ctx.lineWidth = 0.048;
          ctx.stroke();
          dot(x * u, 0.36 - 3.16 * wave * u * (1 - u), 0.1, accent);
        }
        break;
      case 'middle':
        for (const sign of [-1, 1]) dot(sign * span * (1 - u), 0, 0.13, ink);
        if (u === 1) {
          ctx.fillStyle = accent;
          star(ctx, 0, 0, 0.34);
        }
        break;
      case 'explode':
      case 'vanish':
      case 'float':
      case 'collapse':
        for (let i = 0; i < 12; i++) {
          const angle = (i * tau) / 12;
          if (id === 'vanish') dot(span * (1 - 2 * t), 0.28 * Math.sin(i + 10 * t), 0.13 * (1 - t), ink);
          if (id === 'collapse')
            dot(
              Math.sin(angle) * span * (1 - u),
              Math.cos(angle) * 0.5 * (1 - u),
              0.12,
              i % 2 && u < 1 ? ink : accent,
            );
          if (id === 'float')
            label(
              i % 2 ? '↑' : '✦',
              span * (i / 6 - 1),
              0.46 - (0.5 + (i % 4) * 0.3) * t,
              0.5,
              i % 2 ? ink : accent,
            );
          if (id === 'explode') {
            ctx.save();
            ctx.rotate(angle);
            const r = 0.2 + t * t * 0.88;
            line(0.1, 0, r, 0, i % 2 ? ink : accent);
            line(r, 0, r - 0.12, -0.09, ink);
            line(r, 0, r - 0.12, 0.09, ink);
            ctx.restore();
          }
        }
        break;
      case 'moe':
        for (const i of [-1, 0, 1]) {
          line(-1.4, 0, 1.4, i * 0.47, ink, 0.04);
          dot(1.4, i * 0.47, 0.11, i === 1 ? accent : ink);
        }
        dot(-1.4 + 2.8 * u, 0.47 * u, 0.15, accent);
        break;
      case 'box':
        ctx.strokeStyle = ink;
        ctx.lineWidth = 0.08;
        ctx.strokeRect(-1, -0.44, 1.52, 0.88);
        label(u > 0.62 ? '×' : '✓', -0.57 + 1.9 * u, 0, 0.82, u > 0.62 ? '#ef5656' : ink);
        break;
      case 'duck':
        ctx.translate(t - 0.5, 0.055 * Math.cos(t * 11));
        ctx.fillStyle = '#ffbc14';
        ctx.fill(
          new Path2D('M-.56 -.08 Q-.4 .12 -.06 -.1 Q.49 -.23 .38 .21 Q.24 .49 -.23 .37 Q-.6 .28 -.56 -.08'),
        );
        dot(0.18, -0.15, 0.29, '#ffd450');
        dot(0.26, -0.21, 0.045, '#27242b');
        line(0.44, -0.11, 0.58, -0.13, '#ef7623', 0.125);
        arc(-0.16, 0.07, 0.16, 0.3, pi - 0.2, '#f38d18', 0.05);
        line(-1, 0.43, 1, 0.43, '#58bafa', 0.05);
        ctx.fillStyle = '#ffbf32';
        star(ctx, 0.62, -0.53, 0.21 * wave);
        break;
      case 'tea':
        sprite('🫖', -0.5, 0.05, 1.04);
        label('418', 0.54, -wave * 0.34, 0.57);
        break;
      case 'zen':
        for (const r of [0.3, 0.6]) arc(0, 0, r * wave + 0.04, 0, tau, ink, 0.045);
        break;
      case 'blame':
        label('ME', 0, 0.05, 0.56);
        arc(0, 0, 0.62, pi, pi + u * pi, ink);
        label('↙', 0.64, 0.13, 0.49, accent);
        break;
      case 'borrow':
        for (const i of [-1, 1]) label(i < 0 ? '→' : '←', i * (1.7 - 0.98 * u), 0, 0.75);
        if (t > 0.28) sprite('🔒', 0, 0.26 * (1 - u), 0.88);
        break;
      default: {
        const curve = (x) => {
          switch (id) {
            case 'grok':
              return 0.32 - 0.74 / (1 + Math.exp(-50 * (x - 0.77)));
            case 'double':
              return 0.33 * Math.sin(3 * pi * x - 0.8) + x * 0.2;
            case 'relu':
              return x < 0.44 ? 0.37 * Math.sin(x * 28) : -0.05;
            case 'fit':
              return Math.sin(x * 16) * 0.33;
            default:
              return 0.32 * Math.cos(22 * x - t * 9) * wave;
          }
        };
        const steps = id === 'fit' ? 10 : 60;
        for (let i = 1; i <= steps; i++) {
          const x = i / steps;
          const px = span * (2 * x - 1);
          if (id === 'fit') dot(px, curve(x), 0.1, ink);
          if (x <= u)
            line(px - (2 * span) / steps, curve(x - 1 / steps), px, curve(x), x < 0.55 ? ink : accent, 0.07);
        }
      }
    }
  }

  function play(editor, { phrase, ranges, model = false }) {
    // Let the built-in decoration take precedence whenever the desktop editor provides it.
    if (
      nativeEffects.has(phrase.id) &&
      ranges.some((r) => r.startContainer.parentElement?.closest('[data-megacook-letter]'))
    )
      return;
    const id = phrase.effect;
    const palette =
      id === 'orbit' ? ['#5685ff', '#758aff', '#9d83ff', '#c393ff', '#a575ff'] : gradient(id, ranges.length);
    const light = isLight(editor);
    stop();
    const ink = light
      ? palette.map((c) =>
          c.replace(/[a-f0-9]{2}/gi, (part) =>
            Math.round(parseInt(part, 16) * 0.72)
              .toString(16)
              .padStart(2, '0'),
          ),
        )
      : palette;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const scope = !model && editor.parentElement && editor.parentElement !== document.body ? editor.parentElement : editor;
    const vars = scope.style;
    const canvas = document.createElement('canvas');
    canvas.setAttribute('aria-hidden', 'true');
    canvas.dataset.astraSky = '';
    if (model) canvas.dataset.astraModel = phrase.lower;
    canvas.style.cssText = 'position:fixed;pointer-events:none;z-index:2147483646;inset:0 auto auto 0';
    if (!reduced) document.body.append(canvas);
    const ctx = canvas.getContext('2d');
    const textStyle = getComputedStyle(ranges[0].startContainer.parentElement);
    const originalColor = textStyle.color;
    const clamp = (n) => Math.min(1, Math.max(0, n));
    let boxes, left, top, width, height, font, scale, nextCheck = 0;
    let dirty = true;
    const invalidate = () => { dirty = true; };
    const changes = new MutationObserver(invalidate);
    changes.observe(editor, { subtree: true, childList: true, characterData: true });
    const resize = new ResizeObserver(invalidate);
    resize.observe(editor);
    window.addEventListener('scroll', invalidate, true);
    window.addEventListener('resize', invalidate);
    function cleanup() {
      resize.disconnect();
      changes.disconnect();
      window.removeEventListener('scroll', invalidate, true);
      window.removeEventListener('resize', invalidate);
      for (let i = 0; i < ranges.length; i++) {
        vars.removeProperty('--astrabar-fg-' + i);
        vars.removeProperty('--astrabar-glow-' + i);
      }
    }
    const current = { canvas, cleanup, frame: 0, last: ranges.at(-1) };
    active = current;
    const previous = [];
    const start = performance.now();
    function draw(now) {
      if (active !== current) return;
      // Keep the existing animation choreography, compressed to 1.5s in the footer.
      const ms = (now - start) * (model && !reduced ? 2200 / 1500 : 1);
      if (ms >= (reduced ? 800 : 2200) || !editor.isConnected || !scope.contains(editor)) return stop();
      if (!dirty && now >= nextCheck) {
        // A layout shift outside the editor can move it without resizing it.
        const first = ranges[0].getBoundingClientRect();
        dirty = first.left !== boxes[0].left || first.top !== boxes[0].top || scale !== devicePixelRatio;
        nextCheck = now + 100;
      }
      if (dirty) {
        if (normalize(ranges.map((r) => r.toString()).join('')) !== phrase.lower) return stop();
        font = parseFloat(textStyle.fontSize);
        scale = devicePixelRatio;
        boxes = ranges.map((r) => r.getBoundingClientRect());
        const bounds = editor.getBoundingClientRect();
        if (!bounds.width || boxes.some((b) => b.bottom < bounds.top || b.top > bounds.bottom)) return stop();
        if (model && (boxes.some(b => b.width === 0 || b.right > bounds.right + 1) ||
          getComputedStyle(editor).visibility !== 'visible')) return stop();
        left = Math.min(...boxes.map((b) => b.left)) - font * 2;
        top = Math.min(...boxes.map((b) => b.top)) - font * 2.6;
        width = Math.ceil(Math.max(...boxes.map((b) => b.right)) - left + font * 2);
        height = Math.ceil(Math.max(...boxes.map((b) => b.bottom)) - top + font * 2.6);
        nextCheck = now + 100;
        dirty = false;
        if (canvas.width !== Math.ceil(width * scale) || canvas.height !== Math.ceil(height * scale)) {
          canvas.width = Math.ceil(width * scale);
          canvas.height = Math.ceil(height * scale);
          canvas.style.width = width + 'px';
          canvas.style.height = height + 'px';
        }
        canvas.style.transform = 'translate(' + left + 'px,' + top + 'px)';
      }
      if (!reduced) {
        ctx.setTransform(scale, 0, 0, scale, 0, 0);
        ctx.clearRect(0, 0, width, height);
      }
      boxes.forEach((b, i) => {
        const pos = i / (boxes.length - 1);
        const age = ms - pos * 380;
        if (age < 0 && !reduced) return;
        if (!CSS.highlights.has(names[i])) {
          CSS.highlights.set(names[i], new Highlight(ranges[i]));
          if (reduced) vars.setProperty('--astrabar-fg-' + i, palette[i]);
        }
        if (reduced) return;
        // Skip the steady part of the sweep. Canvas motion continues independently.
        const steady = age >= 245 && age < 1230 && !(id === 'cool' && ms < 600);
        const phase = id === 'middle' && ms < 980 ? 1 : 2;
        if (!steady || previous[i] !== phase) {
          tint(i, pos, age, ms);
          previous[i] = steady ? phase : 0;
        }
        if (id !== 'orbit') return;
        const x = b.left - left + b.width / 2;
        const y = b.top - top + b.height / 2;
        ctx.fillStyle = light ? '#6765bb' : '#e7eaff';
        for (let k = 0; k < 3; k++) {
          const t = clamp((age - k * 100) / 1040);
          ctx.globalAlpha = Math.sin(t * Math.PI);
          const side = (i + k) % 2 ? 1 : -1;
          star(
            ctx,
            x + Math.sin(i * 4 + k * 8 + t) * font * 0.44,
            y + side * font * (0.35 + 0.58 * t + k * 0.21),
            font * (k === 1 ? 0.135 : 0.068),
          );
        }
      });
      function tint(i, pos, age, ms) {
        const shine = clamp(1 - Math.abs(age - 85) / 160);
        const fade = clamp((age - 1230) / 450);
        const base = light ? 'color-mix(in srgb,' + palette[i] + ', #151227 32%)' : palette[i];
        const shineColor = light ? '#412867' : 'white';
        let color = 'color-mix(in srgb, ' + base + ', ' + shineColor + ' ' + shine * 72 + '%)';
        if (id === 'middle' && Math.abs(pos - 0.5) < 0.24 && ms < 980)
          color = 'color-mix(in srgb,' + base + ', transparent 65%)';
        if (id === 'cool' && ms < 600)
          color = 'color-mix(in srgb, ' + base + ', #f5833f ' + (100 - ms / 6) + '%)';
        vars.setProperty('--astrabar-fg-' + i, 'color-mix(in srgb, ' + color + ', ' + originalColor + ' ' + fade * 100 + '%)');
        const alpha = Math.round(128 * (1 - fade))
          .toString(16)
          .padStart(2, '0');
        vars.setProperty('--astrabar-glow-' + i, '0 0 ' + font * 0.38 + 'px ' + palette[i] + alpha);
      }
      if (!reduced && id !== 'orbit' && ms > 240) {
        const firstLine = boxes.filter((b) => Math.abs(b.top - boxes[0].top) < font * 0.5);
        const startX = firstLine[0].left;
        const endX = firstLine.at(-1).right;
        ctx.save();
        ctx.translate((startX + endX) / 2 - left, boxes[0].top - top - font * 0.76);
        ctx.scale(font, font);
        paintScene(ctx, id, clamp((ms - 240) / 1920), (endX - startX) / font, ink[0], ink.at(-1), light);
        ctx.restore();
      }
      if (!reduced && id === 'orbit')
        worlds.forEach((world, i) => {
          const t = clamp((ms - 480 - 145 * i) / 1400);
          if (t <= 0 || t >= 1) return;
          const b = boxes[world.at];
          const lift = 1 - Math.pow(1 - clamp(t * 3.5), 3);
          const size = lift * clamp((1 - t) * 4);
          ctx.save();
          ctx.globalAlpha = size;
          ctx.translate(
            b.left - left + b.width / 2 + (world.dx + Math.sin(t * 4 + i) * 0.14) * font,
            b.top - top + b.height / 2 + world.dy * font * (0.48 + lift * 0.52 + t * 0.25),
          );
          planet(ctx, world, font * world.size * size);
          ctx.restore();
        });
      active.frame = requestAnimationFrame(draw);
    }
    draw(start);
  }

  function onEdit(event) {
    const editor = event.target.closest?.(selector);
    if (!editor || event.isComposing || event.inputType?.startsWith('delete')) return;
    if (event.type === 'input' && active && /^[a-z0-9_]/i.test(event.data || '')) {
      const end = active.last;
      if (
        end.endContainer === getSelection().anchorNode &&
        end.endOffset + event.data.length === getSelection().anchorOffset
      )
        stop();
    }
    cancelAnimationFrame(pending);
    pending = requestAnimationFrame(() => {
      const result = match(editor);
      if (result) play(editor, result);
    });
  }
  // ProseMirror can handle an insertion itself and suppress the browser's input event.
  document.addEventListener('beforeinput', onEdit, options);
  document.addEventListener('input', onEdit, options);
  document.addEventListener('compositionend', onEdit, options);
  document.addEventListener('visibilitychange', stop, { signal: listeners.signal });
  function isLight(node) {
    const scheme = getComputedStyle(node).colorScheme;
    if (scheme === 'light' || scheme === 'dark') return scheme === 'light';
    return !matchMedia('(prefers-color-scheme: dark)').matches;
  }

  const modelLabel = '[data-model-selection-label]';
  const picker = ':is(button,[role="button"]):has(' + modelLabel + ')';
  const pickerMenu = '[role="menu"],[role="listbox"],[role="option"],[role^="menuitem"],' +
    '[data-composer-dropdown-viewport],[data-composer-dropdown-presentation],[data-radix-popper-content-wrapper]';
  const composerRoot = '[class*="ComposerLayoutRoot-"], [data-astra-composer]';
  const modelPhrases = phrases.filter(p => ['orbit', 'sun', 'earth', 'moon'].includes(p.id));
  const modelName = new RegExp('\\b(' + modelPhrases.map(p => p.lower).join('|') + ')\\b', 'i');

  function selectionIn(button) {
    // The client also renders hidden copies for fitting the label. Never animate those.
    if (!button?.isConnected || !button.getClientRects().length) return;
    const labels = [...button.querySelectorAll(modelLabel)].filter(el =>
      el.getClientRects().length && getComputedStyle(el).visibility === 'visible');
    if (!labels.length) return;
    const id = labels[0].dataset.modelSelectionLabel || labels.map(el => el.textContent).join(' ');
    for (const label of labels) {
      const text = normalize(label.textContent);
      const match = modelName.exec(text);
      if (match) return { id, label, text, phrase: modelPhrases.find(p => p.lower === match[1]), offset: match.index };
    }
    return { id };
  }

  function playModel({ label, phrase, offset }) {
    // Build text ranges without inserting nodes into React's button or moving the caret.
    const walker = document.createTreeWalker(label, NodeFilter.SHOW_TEXT);
    const ranges = [];
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      for (let i = Math.max(0, offset); i < node.length; i++) {
        const range = document.createRange();
        range.setStart(node, i);
        range.setEnd(node, i + 1);
        ranges.push(range);
        if (ranges.length === phrase.word.length) return play(label, { phrase, ranges, model: true });
      }
      offset -= node.length;
    }
  }

  // Only observe a composer while its picker is being used. Opening another thread,
  // restoring a window or receiving initial model data must not count as a selection.
  let picking;
  function cancelPick() {
    if (!picking) return;
    picking.observer.disconnect();
    clearTimeout(picking.expiry);
    clearTimeout(picking.settle);
    picking = null;
  }
  function beginPick(button) {
    if (picking?.button === button && !picking.chosen) return;
    cancelPick();
    const root = button.closest(composerRoot);
    const before = root && selectionIn(button);
    if (!before) return;
    const url = location.href;
    const session = { button, observer: new MutationObserver(schedule) };
    picking = session;
    session.observer.observe(root, {
      subtree: true, childList: true, characterData: true,
      attributeFilter: ['data-model-selection-label', 'aria-expanded'],
    });
    session.expiry = setTimeout(cancelPick, 90000);
    function schedule() {
      if (picking !== session || !session.chosen || session.settle) return;
      session.settle = setTimeout(() => {
        session.settle = 0;
        if (!root.isConnected || location.href !== url || document.hidden) return cancelPick();
        const target = button.isConnected && button.getClientRects().length ? button :
          [...root.querySelectorAll(picker)].find(el => selectionIn(el));
        // The merged picker returns to its effort panel and keeps aria-expanded=true.
        // The visible trigger's new model is the commit signal, even with that panel open.
        if (!target) return;
        const after = selectionIn(target);
        if (!after?.phrase || after.id === before.id) return;
        if (session.expected && after.phrase.lower !== session.expected) return;
        // A label can be committed one render after its model id.
        if (after.text === before.text) return;
        cancelPick();
        playModel(after);
      }, 85);
    }
    session.choose = (expected) => {
      session.chosen = true;
      session.expected = expected;
      clearTimeout(session.expiry);
      session.expiry = setTimeout(cancelPick, 2000);
      schedule();
    };
  }
  function pickerInteraction(event) {
    const target = event.target;
    if (!(target instanceof Element)) return;
    const keydown = event.type === 'keydown';
    if (keydown && event.key === 'Escape') {
      if (!picking?.chosen) cancelPick();
      return;
    }
    if (keydown && !['Enter', ' ', 'ArrowDown', 'ArrowUp'].includes(event.key)) return;
    const item = target.closest('[role="menuitemradio"],[role="option"],[data-model-picker-list] [role="menuitem"]');
    const expected = item && modelName.exec(normalize(item.textContent))?.[1];
    if (expected) {
      if (keydown && event.key.startsWith('Arrow')) return;
      // The menu lives outside the composer and can accept several picks without
      // reopening the trigger. Resolve its owner again for each selection.
      const popup = item.closest('[role="menu"],[role="listbox"]');
      const owner = popup?.id && document.querySelector(picker + '[aria-controls="' + CSS.escape(popup.id) + '"]');
      if (owner && picking?.button !== owner) beginPick(owner);
      picking?.choose(expected);
      return;
    }
    if (picking && target.closest(pickerMenu)) {
      if (!item && !target.closest('[data-model-picker-view-toggle],[data-reasoning-slider]') &&
          (!keydown || !event.key.startsWith('Arrow'))) picking.choose();
      return;
    }
    const button = target.closest('button,[role="button"]');
    if (button?.querySelector(modelLabel)) {
      if (picking && keydown && button.getAttribute('aria-expanded') === 'true' &&
          ['Enter', ' '].includes(event.key)) return picking.choose();
      return beginPick(button);
    }
    if (!picking) return;
    if (keydown && event.key.startsWith('Arrow')) return;
    // Some builds expose plain buttons inside a detached custom popup.
    if (picking.button.getAttribute('aria-expanded') === 'true' && button &&
        modelName.test(button.textContent)) return picking.choose();
    if (!picking.chosen) cancelPick();
  }
  for (const event of ['pointerdown', 'click', 'keydown'])
    window.addEventListener(event, pickerInteraction, options);
  for (const event of ['popstate', 'hashchange', 'visibilitychange'])
    window.addEventListener(event, cancelPick, { signal: listeners.signal });

  const css = `
    :host {
      display:block; position:absolute; top:calc(11px + var(--astrabar-scroll, 0px)); right:10px; z-index:11;
      width:max-content; font:inherit; line-height:1.3; -webkit-app-region:no-drag;
      --fg:light-dark(#252528,#f0f0f1);
      --muted:light-dark(#656568,#b5b5b9);
      --line:light-dark(#0002,#fff2);
      --hover:light-dark(#0000000c,#ffffff13);
      --surface:light-dark(#ffffff,#29292b);
    }
    * { box-sizing:border-box }
    button { color:inherit; font:inherit; appearance:none; padding:0; border:none;
      background:transparent; border-radius:8px; cursor:pointer; white-space:nowrap;
      display:inline-flex; gap:6px; align-items:center; justify-content:center }
    button:focus-visible { outline:2px solid #758aff; outline-offset:-2px }
    button:hover, button[aria-pressed=true], button[aria-expanded=true] { background:var(--hover); color:var(--fg) }
    .open { height:26px; padding:0 8px; font-size:12px; font-weight:450;
      color:var(--muted); gap:5px; border-radius:9px }
    .arrow { width:6px; height:6px; border-left:1.35px solid; border-top:1.35px solid;
      transform:translateY(1px) rotate(45deg); margin:0 3px }
    [aria-expanded=true] .arrow { transform:translateY(-1px) rotate(225deg) }
    .menu { position:fixed; inset:auto; margin:0; padding:7px; border:1px solid var(--line);
      background:var(--surface); border-radius:16px; box-shadow:0 8px 32px #0002,0 1px 5px #0001;
      color:var(--fg); font:inherit; font-size:13px; overflow:auto; overscroll-behavior:contain }
    .tabs { display:flex; flex-wrap:wrap; position:sticky; top:-7px; background:var(--surface); padding:2px 1px 7px; gap:2px; border-bottom:1px solid var(--line);
      color:var(--muted); overflow:auto; scrollbar-width:none }
    .tabs button { padding:6px 7px; flex-shrink:0; font-size:12px; font-weight:500 }
    .list { display:grid; grid-template-columns:repeat(auto-fit,minmax(min(212px,100%),1fr)); gap:2px; margin-top:6px }
    .list button { padding:8px 10px; text-align:left; align-items:flex-start; flex-direction:column; min-width:0; gap:3px; white-space:normal; line-height:1.3 }
    .list small { font-size:11.5px; color:var(--muted) }
    .list .word { display:flex; align-items:center; gap:7px; font-weight:500; overflow-wrap:anywhere }
    .list .word span { min-width:0 }
    .list .word::before { content:""; width:6px; height:6px; border-radius:50%; background:var(--dot); flex:none }
    .list small { padding-left:13px }
  `;

  const bars = new Map();
  function mount(editor, root) {
    const host = document.createElement('div');
    host.dataset.astraBar = '';
    const shadow = host.attachShadow({ mode: 'open' });
    const lifecycle = new AbortController();
    const { signal } = lifecycle;
    const make = (tag, parent, className = '', text = '') => {
      const node = document.createElement(tag);
      if (className) node.className = className;
      if (text) node.textContent = text;
      if (tag === 'button') node.type = 'button';
      parent.append(node);
      return node;
    };
    make('style', shadow, '', css);
    const toggle = make('button', shadow, 'open');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-controls', 'astra-phrases');
    let locale = language();
    let selected = 0;
    const menu = make('div', shadow, 'menu');
    menu.id = 'astra-phrases';
    menu.popover = 'manual';
    menu.setAttribute('role', 'group');

    const tabs = make('div', menu, 'tabs');
    const list = make('div', menu, 'list');
    let savedRange;
    let composing = false;
    const remember = () => {
      const selection = getSelection();
      if (
        selection?.rangeCount &&
        editor.contains(selection.anchorNode) &&
        editor.contains(selection.focusNode)
      )
        savedRange = selection.getRangeAt(0).cloneRange();
    };
    document.addEventListener('selectionchange', remember, { signal });
    editor.addEventListener(
      'compositionstart',
      () => {
        composing = true;
      },
      { signal },
    );
    editor.addEventListener(
      'compositionend',
      () => {
        composing = false;
      },
      { signal },
    );
    remember();

    function close() {
      if (menu.matches(':popover-open')) menu.hidePopover();
      toggle.setAttribute('aria-expanded', 'false');
    }
    function insert(phrase) {
      if (composing || !editor.isConnected || !editor.isContentEditable) return;
      remember();
      close();
      const range = savedRange?.cloneRange() || document.createRange();
      if (!editor.contains(range.commonAncestorContainer)) {
        range.selectNodeContents(editor);
        range.collapse(false);
      }
      const before = range.startContainer;
      const after = range.endContainer;
      const preceding = before.nodeType === 3 ? before.data[range.startOffset - 1] : '';
      const following = after.nodeType === 3 ? after.data[range.endOffset] : '';
      const boundary = nativeEffects.has(phrase.id) ? /[\p{L}\p{M}\p{N}\p{Cf}_]/u : /[a-z0-9_]/i;
      const prefix = boundary.test(preceding || '') ? ' ' : '';
      const suffix = boundary.test(following || '') ? ' ' : '';
      editor.focus({ preventScroll: true });
      getSelection().removeAllRanges();
      getSelection().addRange(range);
      // Browser editing keeps the editor's undo, history and draft persistence in sync.
      const ok = document.execCommand('insertText', false, prefix + phrase.word + suffix);
      if (!ok) {
        toggle.textContent = copy[locale].focus;
        setTimeout(() => {
          toggle.textContent = copy[locale].title;
          make('i', toggle, 'arrow');
        }, 1800);
        return;
      }
      if (suffix) getSelection().modify('move', 'backward', 'character');
      remember();
      cancelAnimationFrame(pending);
      pending = requestAnimationFrame(() => {
        const result = match(editor);
        if (result) play(editor, result);
      });
    }
    const position = () => {
      if (!menu.matches(':popover-open')) return;
      const b = toggle.getBoundingClientRect();
      if (!b.width || b.top < 0 || b.top > innerHeight) return close();
      const width = Math.min(518, innerWidth - 20, Math.max(300, root.getBoundingClientRect().width));
      const above = b.top >= innerHeight - b.bottom;
      menu.style.width = width + 'px';
      menu.style.maxHeight = (above ? b.top - 16 : innerHeight - b.bottom - 16) + 'px';
      menu.style.left = Math.max(10, Math.min(innerWidth - width - 10, b.right - width)) + 'px';
      menu.style.bottom = above ? innerHeight - b.top + 4 + 'px' : 'auto';
      menu.style.top = above ? 'auto' : b.bottom + 5 + 'px';
    };
    function select(group) {
      selected = group;
      Array.from(tabs.children).forEach((button, i) =>
        button.setAttribute('aria-pressed', String(i === group)),
      );
      list.replaceChildren();
      for (const phrase of phrases.filter((p) => p.group === group)) {
        const choice = make('button', list);
        const title = make('span', choice, 'word');
        make('span', title, '', phrase.word);
        title.style.setProperty('--dot', phrase.id === 'orbit' ? '#9d83ff' : gradient(phrase.effect, 2)[0]);
        make('small', choice, '', phrase.hint[locale]);
        choice.onclick = () => insert(phrase);
      }
      menu.scrollTop = 0;
    }
    function localize() {
      locale = language();
      host.lang = locale;
      menu.setAttribute('aria-label', copy[locale].title);
      toggle.textContent = copy[locale].title;
      make('i', toggle, 'arrow');
      tabs.replaceChildren();
      groups.forEach(([zh, en], index) => {
        const tab = make('button', tabs, '', locale === 'zh' ? zh : en);
        tab.onclick = () => select(index);
      });
      select(selected);
      position();
    }
    localize();
    const localeObserver = new MutationObserver(localize);
    localeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
    toggle.onclick = () => {
      if (menu.matches(':popover-open')) return close();
      menu.showPopover();
      toggle.setAttribute('aria-expanded', 'true');
      position();
    };
    shadow.addEventListener('mousedown', (event) => {
      if (event.target.closest('button')) event.preventDefault();
    });
    document.addEventListener(
      'pointerdown',
      (e) => {
        if (!e.composedPath().includes(host)) close();
      },
      { capture: true, signal },
    );
    document.addEventListener(
      'keydown',
      (e) => {
        if (!menu.matches(':popover-open')) return;
        if (e.key === 'Escape') {
          e.preventDefault();
          e.stopPropagation();
          close();
          editor.focus();
        } else if (editor.contains(e.target)) close();
      },
      { capture: true, signal },
    );
    if (getComputedStyle(root).position === 'static') root.dataset.astraRelative = '';
    root.append(host);
    const pin = () => {
      host.style.setProperty('--astrabar-scroll', root.scrollTop + 'px');
      position();
    };
    root.addEventListener('scroll', pin, { signal, passive:true });
    pin();
    const measure = new ResizeObserver(() => {
      if (!root.hasAttribute('data-astra-composer') && toggle.offsetWidth) {
        root.dataset.astraInset = '';
        root.style.setProperty('--astrabar-inset', toggle.offsetWidth + 16 + 'px');
      }
      position();
    });
    measure.observe(toggle);
    measure.observe(root);
    window.addEventListener('resize', position, { signal });
    window.addEventListener('scroll', position, { signal, capture: true });
    bars.set(editor, {
      host,
      root,
      remove() {
        lifecycle.abort();
        measure.disconnect();
        localeObserver.disconnect();
        delete root.dataset.astraRelative;
        delete root.dataset.astraInset;
        root.style.removeProperty('--astrabar-inset');
        host.remove();
        bars.delete(editor);
      },
    });
  }
  function sync() {
    for (const [editor, bar] of bars) {
      if (
        !editor.isConnected ||
        !bar.host.isConnected ||
        !bar.root.contains(editor) ||
        !bar.root.contains(bar.host) ||
        !editor.matches(selector)
      )
        bar.remove();
    }
    for (const editor of document.querySelectorAll(selector)) {
      if (bars.has(editor)) continue;
      const root = editor.closest(composerRoot);
      if (root) mount(editor, root);
    }
  }
  let scheduled = 0;
  const observer = new MutationObserver((records) => {
    if (
      scheduled ||
      !records.some((r) =>
        [...r.addedNodes, ...r.removedNodes].some(
          (n) =>
            n.nodeType === 1 && (n.matches(selector + ', [data-astra-bar]') || n.querySelector(selector)),
        ),
      )
    )
      return;
    scheduled = requestAnimationFrame(() => {
      scheduled = 0;
      sync();
    });
  });
  observer.observe(document.body, { childList: true, subtree: true });
  sync();

  window[key] = {
    dispose() {
      listeners.abort();
      cancelPick();
      observer.disconnect();
      cancelAnimationFrame(scheduled);
      for (const bar of bars.values()) bar.remove();
      cancelAnimationFrame(pending);
      stop();
      highlightStyle.remove();
      delete window[key];
    },
  };
  return true;
})();
