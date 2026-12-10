// Modulabs-red redraw of the AIFFEL LangGraph GIFs.
// Every GIF is a scene: a list of frames (caption + state) and a draw() that turns one frame into SVG.
// gen.html#<scene>/<frame> renders a single frame; build.py screenshots each one and assembles the GIF.

const C = {
  coral:'#F66B6E', red:'#F7585C', soft:'#F98386', pink:'#FDE3E4', pinkbd:'#F3AEB0', navy:'#31538F',
  ink:'#333333', ink2:'#5b5b62', muted:'#9a9aa0', halo:'#F8F9FB',
};
// node kinds: fill / border / text / sub-text / marker / identity colour (marker on ghost nodes, legend)
const KIND = {
  io:   {fill:'#FFFFFF', bd:'#CFD3DA', tx:C.ink, sub:'#8a8d95', mk:null,      id:'#CFD3DA'},
  llm:  {fill:C.pink,    bd:C.pinkbd,  tx:C.ink, sub:'#B4585B', mk:C.soft,    id:C.soft},
  code: {fill:'#E9EEF7', bd:'#A9BBDA', tx:C.ink, sub:'#4F6A9C', mk:C.navy,    id:C.navy},
  eval: {fill:C.soft,    bd:'#F0686C', tx:'#fff', sub:'#FFF1F1', mk:'#fff',   id:C.red},
};
KIND.worker = KIND.eval; KIND.sub = KIND.eval;

/* ---------- primitives ---------- */
const _cv = document.createElement('canvas').getContext('2d');
function tw(t, size, weight = 700, fam = "'Noto Sans KR'") { _cv.font = `${weight} ${size}px ${fam}`; return _cv.measureText(t).width; }
const esc = s => String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const SANS = "'Noto Sans KR',sans-serif", MONO = "'JetBrains Mono','Noto Sans KR',monospace", LAT = "'Archivo','Noto Sans KR',sans-serif";

function txt(x, y, t, o = {}) {
  const halo = o.halo ? ` paint-order="stroke" stroke="${o.halo === true ? C.halo : o.halo}" stroke-width="7" stroke-linejoin="round"` : '';
  return `<text x="${x}" y="${y}" font-family="${o.fam || SANS}" font-size="${o.size || 16}" font-weight="${o.weight || 500}"` +
    ` fill="${o.fill || C.ink}" text-anchor="${o.anchor || 'middle'}"${o.ls ? ` letter-spacing="${o.ls}"` : ''}${halo}>${o.raw ? t : esc(t)}</text>`;
}

const DEFS = () => `<defs>
  <filter id="sh" x="-20%" y="-30%" width="140%" height="170%"><feDropShadow dx="0" dy="3" stdDeviation="4" flood-color="#283246" flood-opacity=".10"/></filter>
  <filter id="glow" x="-25%" y="-40%" width="150%" height="190%"><feDropShadow dx="0" dy="4" stdDeviation="7" flood-color="#F7585C" flood-opacity=".33"/></filter>
  ${['idle','on','hot','dim'].map(s => {
    const c = ECOL[s], z = s === 'hot' ? 13 : 10;
    return `<marker id="a-${s}" markerUnits="userSpaceOnUse" markerWidth="${z}" markerHeight="${z}" refX="${z}" refY="${z/2}" orient="auto">
      <path d="M0,0 L${z},${z/2} L0,${z} z" fill="${c}"/></marker>`;
  }).join('')}
</defs>`;


function node(o) {
  const k = KIND[o.kind || 'io'], st = o.st || 'n';
  let fill = k.fill, bd = k.bd, tx = k.tx, sub = k.sub, mk = o.kind === 'io' ? null : k.mk, sw = 1.5, op = 1, filt = 'url(#sh)', dash = '';
  if (st === 'ghost' || st === 'dim') { fill = '#FFFFFF'; bd = '#D9DCE2'; tx = C.ink; sub = '#9a9aa0'; mk = o.kind === 'io' ? null : k.id; }
  if (st === 'dim') { op = .42; filt = ''; }
  if (st === 'act') { bd = (o.kind === 'eval' || o.kind === 'worker' || o.kind === 'sub') ? '#C9353A' : C.red; sw = 3; filt = 'url(#glow)'; }
  if (st === 'done') { fill = C.navy; bd = C.navy; tx = '#fff'; sub = '#C9D5EC'; mk = null; }
  if (o.ph) { fill = 'rgba(255,255,255,.55)'; bd = '#B9BDC6'; tx = C.muted; mk = null; filt = ''; dash = ' stroke-dasharray="5 4"'; sw = 1.5; }
  const { x, y, w, h } = o, cx = x + w / 2, fs = o.fs || 18;
  let s = `<g opacity="${op}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${o.rx || 10}" fill="${fill}" stroke="${bd}" stroke-width="${sw}"${dash}${filt ? ` filter="${filt}"` : ''}/>`;
  if (mk) s += `<rect x="${x + w - 17}" y="${y + 8}" width="9" height="9" rx="2" fill="${mk}"${mk === '#fff' ? '' : ''}/>`;
  const tw8 = o.ph ? 500 : 700;
  if (o.bar) {
    const by = y + h - 22;
    s += txt(cx, by - (h - 22 - fs) / 2 - 4, o.t, { size: fs, weight: tw8, fill: tx });
    s += bar(x + 12, by, w - 24, o.bar);
  } else if (o.lines) {
    s += txt(cx, y + 50, o.t, { size: fs, weight: 700, fill: tx });
    o.lines.forEach((l, i) => s += txt(cx, y + 96 + i * 30, l, { size: 19, weight: 500, fill: C.ink2 }));
  } else if (o.sub) {
    s += txt(cx, y + h / 2 - 3, o.t, { size: fs, weight: tw8, fill: tx });
    s += txt(cx, y + h / 2 + 17, o.sub, { size: o.subSize || 13, weight: 500, fill: sub, fam: o.subMono ? MONO : SANS });
  } else {
    s += txt(cx, y + h / 2 + fs * .36, o.t, { size: fs, weight: tw8, fill: tx });
  }
  if (o.extra) s += o.extra;
  return s + '</g>';
}

// segmented progress bar: {n, k, mode:'run'|'done', label}
function bar(x, y, w, b) {
  const lw = b.label ? 50 : 0, gap = 3, n = b.n || 8, sw = (w - lw - gap * (n - 1)) / n;
  let s = '';
  for (let i = 0; i < n; i++) {
    const on = i < (b.k || 0);
    s += `<rect x="${(x + i * (sw + gap)).toFixed(1)}" y="${y}" width="${sw.toFixed(1)}" height="11" rx="2"` +
      ` fill="${on ? (b.mode === 'done' ? C.navy : C.red) : '#fff'}" stroke="${on ? 'none' : 'rgba(0,0,0,.16)'}" stroke-width="1"/>`;
  }
  if (b.label) s += txt(x + w, y + 10.5, b.label, { size: 14, weight: 700, fill: b.mode === 'done' ? C.navy : C.ink2, anchor: 'end', fam: MONO });
  return s;
}

const ECOL = { idle:'#C4C8D0', on:'#6B6F78', hot:C.red, dim:'#E4E6EB' };
const EW = { idle:2, on:2.4, hot:3.6, dim:2 };
const ORDER = { dim:0, idle:1, on:2, hot:3 };
// {p:[[x,y]...], st, dash, arrow(default true), lab:{t,x,y,a}}
function edge(o) {
  const st = o.st || 'idle', c = ECOL[st];
  const d = o.p.map((q, i) => (i ? 'L' : 'M') + q[0] + ',' + q[1]).join(' ');
  let s = `<path d="${d}" fill="none" stroke="${c}" stroke-width="${EW[st]}" stroke-linejoin="round"` +
    `${o.dash ? ` stroke-dasharray="${st === 'hot' ? '8 5' : '6 5'}"` : ''}${o.arrow === false ? '' : ` marker-end="url(#a-${st})"`}/>`;
  if (o.lab) s += txt(o.lab.x, o.lab.y, o.lab.t, { size: 15, weight: st === 'hot' ? 700 : 500, fill: st === 'hot' ? C.red : st === 'on' ? C.ink2 : C.muted, anchor: o.lab.a || 'middle', halo: true });
  return s;
}
const edges = list => list.slice().sort((a, b) => ORDER[a.st || 'idle'] - ORDER[b.st || 'idle']).map(edge).join('');

// pill badge: style fail | pass | warn | sub ; anchor middle|start
function badge(x, y, t, style, anchor = 'middle', size = 14) {
  const S = { fail:[C.red,'#fff',C.red], pass:[C.navy,'#fff',C.navy], warn:[C.pink,C.red,C.pinkbd], sub:[C.soft,'#fff',C.soft] }[style];
  const w = tw(t, size, 700) + 22, h = 26, x0 = anchor === 'middle' ? x - w / 2 : x;
  return `<rect x="${x0}" y="${y - h / 2}" width="${w}" height="${h}" rx="13" fill="${S[0]}" stroke="${S[2]}" stroke-width="1.5"/>` +
    txt(x0 + w / 2, y + size * .36, t, { size, weight: 700, fill: S[1] });
}

/* ---------- frame chrome ---------- */
function renderFrame(id, i) {
  const S = SCENES[id], F = S.frames[i], st = document.getElementById('stage');
  st.style.width = S.w + 'px'; st.style.height = S.h + 'px';
  const lg = S.legend.map(([k, t]) => { const K = KIND[k]; return `<span><i style="background:${K.fill};border-color:${K.id === '#CFD3DA' ? K.bd : K.id}"></i>${t}</span>`; }).join('');
  const n = F.n === '끝' ? 'END' : F.n;
  st.innerHTML = `<div class="wm"></div><div class="rule"></div><img class="logo" src="assets/modulabs-logo-red.png">
    <div class="eb">${S.eb}</div><div class="tt">${S.title}</div><div class="lg">${lg}</div>
    <svg width="${S.w}" height="${S.h}" viewBox="0 0 ${S.w} ${S.h}">${DEFS()}${S.draw(F, i)}</svg>
    <div class="cap" style="top:${S.h - 78}px">${n ? `<span class="n">${n}</span>` : ''}<span class="t">${F.cap}</span></div>`;
  document.title = 'ready';
}

/* ======================================================================= */
const SCENES = {};

/* ---------- 프롬프트 체이닝 ---------- */
SCENES.p1 = {
  file:'pattern1_min.gif', w:1200, h:600, eb:'AIFFEL · 6-1 LangGraph',
  title:'<b>프롬프트 체이닝</b> · 큰 과제를 3단계로 쪼개 순서대로', legend:[['llm','LLM 호출']],
  // story: one big task in a single call → split into 3 steps → each step's result flows into the next
  frames:[
    { one:1, n:'1/6', cap:'큰 과제를 LLM 한 번에 통째로 맡기면 → <span class="k">누락 · 흔들림</span>' },
    { split:1, e:['idle','idle','idle','idle'], s:['ghost','ghost','ghost'], b:[[0],[0],[0]], n:'2/6', cap:'그 큰 과제를 <span class="k">3단계</span>로 쪼갠다' },
    { e:['hot','idle','idle','idle'], s:['act','n','n'], b:[[4,'run'],[0],[0]], n:'3/6', cap:'1단계는 핵심 정리에만 <span class="k">집중</span>한다' },
    { e:['on','hot','idle','idle'], s:['n','act','n'], b:[[8,'done'],[4,'run'],[0]], lab:1, n:'4/6', cap:'1단계 결과가 그대로 <span class="k">2단계의 입력</span>이 된다' },
    { e:['on','on','hot','idle'], s:['n','n','act'], b:[[8,'done'],[8,'done'],[4,'run']], lab:2, n:'5/6', cap:'2단계 초안을 받아 3단계가 검토·수정한다' },
    { e:['on','on','on','on'], s:['n','n','n'], b:[[8,'done'],[8,'done'],[8,'done']], out:'done', lab:2, end:1, n:'끝', cap:'큰 과제를 3단계로 쪼개 <span class="k">순서대로</span> → 빠짐없고 안정적' },
  ],
  draw(F) {
    const Y = 340; let s = '';
    const In = { x:60, y:Y - 38, w:140, h:76, t:'In', sub:'회의록', fs:20 }, Out = { x:1000, y:Y - 38, w:150, h:76, t:'Out', sub:'공지 메일', fs:20, st:F.out };
    const task = '큰 과제: 회의록으로 공지 메일 쓰기';
    if (F.one) {
      s += edges([{ p:[[200,Y],[360,Y]], st:'on' }, { p:[[840,Y],[1000,Y]], st:'on' }]);
      s += node({ x:360, y:Y - 110, w:480, h:220, kind:'llm', t:'LLM 1회 호출', fs:24, lines:['"회의록 정리하고, 메일 쓰고,', '검토까지 한 번에 다 해줘"'] });
      s += node(In) + node(Out);
      s += badge(1075, Y + 64, '빠진 내용', 'warn', 'middle', 14) + badge(1075, Y + 98, '매번 다른 결과', 'warn', 'middle', 14);
      return s;
    }
    // the big task stays on top; dashed lines show it was split into the three steps
    const xs = [280, 515, 750], W = 170, steps = [['1단계', '핵심 정리'], ['2단계', '초안 작성'], ['3단계', '검토 · 수정']];
    s += node({ x:280, y:150, w:640, h:58, t:task, fs:18, st:F.split ? 'act' : 'n', ph:F.split ? 0 : 1 });
    s += edges(xs.map(x => ({ p:[[x + W / 2, 208], [x + W / 2, Y - 46]], st:F.split ? 'hot' : 'dim', dash:1 })));
    const io = [[200, 280], [450, 515], [685, 750], [920, 1000]];
    const labs = ['', '정리본', '초안', ''];
    s += edges(io.map((q, i) => ({ p:[[q[0], Y], [q[1], Y]], st:F.e[i], lab:F.lab >= i && labs[i] ? { t:labs[i], x:(q[0] + q[1]) / 2, y:Y - 12 } : undefined })));
    xs.forEach((x, i) => {
      s += node({ x, y:Y - 44, w:W, h:88, kind:'llm', t:steps[i][0], fs:20, st:F.s[i], bar:{ n:8, k:F.b[i][0], mode:F.b[i][1] } });
      s += txt(x + W / 2, Y + 72, steps[i][1], { size:16, weight:700, fill:F.s[i] === 'act' ? C.red : C.ink2 });
    });
    s += node(In) + node(Out);
    if (F.end) s += txt(600, Y + 120, '한 단계에 한 가지 일 · 앞 단계 결과를 다음 단계가 이어받음', { size:16, weight:500, fill:C.ink2 });
    return s;
  },
};

/* ---------- 라우팅 ---------- */
SCENES.p2 = {
  file:'pattern2_min.gif', w:1200, h:600, eb:'AIFFEL · 6-1 LangGraph',
  title:'<b>라우팅</b>', legend:[['llm','LLM 호출']],
  frames:(() => {
    const I = ['idle','idle','idle'], N = ['n','n','n'], Z = [[0],[0],[0]];
    const q1 = '“리듀서가 뭐야?”', q2 = '“한 줄로 정리해 줘”';
    return [
      { req:'In', rq:'idle', cls:'n', be:I, bs:N, bb:Z, oe:I, n:'1/7', cap:'어느 노드로 갈지 <span class="k">LLM이 고른다</span>' },
      { req:q1, rq:'hot', cls:'act', be:I, bs:N, bb:Z, oe:I, n:'2/7', cap:'LLM이 요청을 읽고 분류' },
      { req:q1, rq:'on', cls:'n', be:['hot','idle','idle'], bs:['act','dim','dim'], bb:[[4,'run'],[0],[0]], oe:I, n:'3/7', cap:'→ <span class="k">용어</span> 하나만 실행' },
      { req:q1, rq:'on', cls:'n', be:['on','idle','idle'], bs:['n','dim','dim'], bb:[[8,'done'],[0],[0]], oe:['hot','idle','idle'], out:'done', n:'4/7', cap:'→ <span class="k">용어</span> 하나만 실행' },
      { req:q2, rq:'hot', cls:'act', be:I, bs:N, bb:Z, oe:I, n:'5/7', cap:'LLM이 요청을 읽고 분류' },
      { req:q2, rq:'on', cls:'n', be:['idle','idle','hot'], bs:['dim','dim','act'], bb:[[0],[0],[4,'run']], oe:I, n:'6/7', cap:'→ <span class="k">요약</span> 하나만 실행' },
      { req:q2, rq:'on', cls:'n', be:['idle','idle','on'], bs:['dim','dim','n'], bb:[[0],[0],[8,'done']], oe:['idle','idle','hot'], out:'done', n:'끝', cap:'요청마다 <span class="k">하나의 갈래만</span> 실행' },
    ];
  })(),
  draw(F) {
    const cxs = [320, 600, 880]; let s = '';
    s += edges([
      { p:[[600,174],[600,198]], st:F.rq },
      ...cxs.map((cx, i) => ({ p:[[600,254],[600,280],[cx,280],[cx,306]], st:F.be[i], dash:1 })),
      ...cxs.map((cx, i) => ({ p:[[cx,382],[cx,408],[600,408],[600,434]], st:F.oe[i] })),
    ]);
    const rw = F.req === 'In' ? 120 : tw(F.req, 19) + 64;
    s += node({ x:600 - rw / 2, y:128, w:rw, h:46, t:F.req, fs:19 });
    s += node({ x:500, y:198, w:200, h:56, kind:'llm', t:'분류', fs:20, st:F.cls });
    ['용어','예시','요약'].forEach((t, i) => s += node({ x:cxs[i] - 78, y:306, w:156, h:76, kind:'llm', t, fs:20, st:F.bs[i], bar:{ n:8, k:F.bb[i][0], mode:F.bb[i][1] } }));
    return s + node({ x:540, y:434, w:120, h:50, t:'Out', fs:19, st:F.out });
  },
};

/* ---------- 병렬화 ---------- */
SCENES.p3 = {
  file:'pattern3_parallel.gif', w:1200, h:720, eb:'AIFFEL · 6-1 LangGraph',
  title:'<b>병렬화</b>', legend:[['llm','LLM 호출'],['code','코드 노드'],['sub','서브 에이전트']],
  frames:(() => {
    const D = ['4초','7초','10초'];
    const f = (el, p, o) => Object.assign({ el, p, cs:p.map(v => v === 'D' ? 'n' : 'act'), ce:['idle','idle','idle'], ie:'on', arr:0, ag:'ghost', at:'대기 중 0/3', ae:'idle', out:'n', sb:['act','ghost'], se:'idle' }, o);
    return [
      f('-', [0,0,0], { cs:['ghost','ghost','ghost'], ie:'idle', at:'대기', sb:['ghost','ghost'], n:'0/13', cap:'요청 하나가 들어온다' }),
      f('0초', [0,0,0], { ie:'hot', n:'1/13', cap:'세 LLM 호출이 <span class="k">동시에</span> 출발한다' }),
      f('1초', [25,14,10], { n:'2/13', cap:'호출마다 걸리는 시간이 다르다' }),
      f('2초', [50,29,20], { n:'3/13', cap:'호출마다 걸리는 시간이 다르다' }),
      f('3초', [75,43,30], { n:'4/13', cap:'호출마다 걸리는 시간이 다르다' }),
      f('4초', ['D',57,40], { ce:['hot','idle','idle'], arr:1, at:'대기 중 1/3', sb:['n','act'], se:'hot', n:'5/13', cap:'LLM Call 1 완료 → 1/3 도착, Aggregator는 <span class="k">아직 기다린다</span>' }),
      f('5초', ['D',71,50], { ce:['on','idle','idle'], arr:1, at:'대기 중 1/3', sb:['n','act'], se:'on', n:'6/13', cap:'LLM Call 3 안: 서브 에이전트가 검색을 끝내고 요약 시작' }),
      f('6초', ['D',86,60], { ce:['on','idle','idle'], arr:1, at:'대기 중 1/3', sb:['n','act'], se:'on', n:'7/13', cap:'LLM Call 3 안: 서브 에이전트가 검색을 끝내고 요약 시작' }),
      f('7초', ['D','D',70], { ce:['on','hot','idle'], arr:2, at:'대기 중 2/3', sb:['n','act'], se:'on', n:'8/13', cap:'LLM Call 2 완료 → 2/3 도착, <span class="k">가장 느린 호출</span>을 기다린다' }),
      f('8초', ['D','D',80], { ce:['on','on','idle'], arr:2, at:'대기 중 2/3', sb:['n','act'], se:'on', n:'9/13', cap:'가장 느린 LLM Call 3을 기다리는 중' }),
      f('9초', ['D','D',90], { ce:['on','on','idle'], arr:2, at:'대기 중 2/3', sb:['n','act'], se:'on', n:'10/13', cap:'가장 느린 LLM Call 3을 기다리는 중' }),
      f('10초', ['D','D','D'], { ce:['on','on','hot'], arr:3, at:'모두 도착 3/3', sb:['n','n'], se:'on', n:'11/13', cap:'서브 에이전트가 끝나면서 LLM Call 3 완료 → 3/3' }),
      f('10초', ['D','D','D'], { ce:['on','on','on'], arr:3, ag:'act', at:'합치는 중', sb:['n','n'], se:'on', n:'12/13', cap:'세 결과가 모두 모이면 <span class="k">Aggregator가 합친다</span>' }),
      f('10초', ['D','D','D'], { ce:['on','on','on'], arr:3, ag:'n', at:'합침 완료', ae:'hot', out:'done', sb:['n','n'], se:'on', n:'13/13', cap:'전체 시간 = <span class="k">가장 느린 호출의 시간 (10초)</span>' }),
      f('10초', ['D','D','D'], { ce:['on','on','on'], arr:3, ag:'n', at:'합침 완료', ae:'on', out:'done', sb:['n','n'], se:'on', n:'끝', cap:'병렬화: 다음 노드는 <span class="k">가장 늦게 끝난 노드</span>를 기다린다' }),
    ].map(fr => Object.assign(fr, { D }));
  })(),
  draw(F) {
    const cys = [190, 310, 430], tys = [290, 310, 330]; let s = '';
    s += txt(240, 140, `<tspan fill="${C.muted}" font-weight="500">경과 </tspan><tspan fill="${C.red}" font-family="${MONO}" font-weight="700">${F.el}</tspan>`, { size:15, anchor:'start', raw:1 });
    s += edges([
      ...cys.map(cy => ({ p:[[160,310],[200,310],[200,cy],[240,cy]], st:F.ie })),
      ...cys.map((cy, i) => ({ p:[[520,cy],[580,cy],[580,tys[i]],[640,tys[i]]], st:F.ce[i] })),
      { p:[[860,310],[1040,310]], st:F.ae },
      { p:[[368,529],[396,529]], st:F.se },
    ]);
    s += node({ x:40, y:272, w:120, h:76, t:'In', sub:'요청', fs:21 });
    cys.forEach((cy, i) => {
      const p = F.p[i], d = p === 'D';
      s += node({ x:240, y:cy - 38, w:280, h:76, kind:'llm', t:'LLM Call ' + (i + 1), fs:20, st:F.cs[i],
        bar:{ n:10, k:d ? 10 : Math.round(p / 10), mode:d ? 'done' : 'run', label:d ? F.D[i] : p + '%' } });
    });
    // aggregator: title + 3 arrival squares + status
    const ax = 640, ay = 262, aw = 220, ah = 96;
    let ex = '';
    for (let i = 0; i < 3; i++) ex += `<rect x="${ax + aw / 2 - 31 + i * 22}" y="${ay + 44}" width="16" height="16" rx="3" fill="${i < F.arr ? C.navy : '#fff'}" stroke="${i < F.arr ? C.navy : 'rgba(0,0,0,.22)'}" stroke-width="1.2"/>`;
    ex += txt(ax + aw / 2, ay + 82, F.at, { size:14, weight:700, fill:F.arr === 3 ? C.navy : C.ink2 });
    s += node({ x:ax, y:ay, w:aw, h:ah, kind:'code', t:'', st:F.ag, extra:txt(ax + aw / 2, ay + 32, 'Aggregator', { size:20, weight:700, fam:LAT }) + ex });
    s += node({ x:1040, y:272, w:120, h:76, t:'Out', sub:'응답', fs:21, st:F.out });
    // sub-agent group inside LLM Call 3
    s += `<line x1="380" y1="468" x2="380" y2="490" stroke="#B9BDC6" stroke-width="1.5" stroke-dasharray="3 3"/>`;
    s += `<rect x="236" y="490" width="292" height="78" rx="12" fill="rgba(255,255,255,.5)" stroke="#B9BDC6" stroke-width="1.5" stroke-dasharray="6 4"/>`;
    s += node({ x:256, y:506, w:112, h:46, kind:'sub', t:'문서 검색', fs:15, st:F.sb[0] });
    s += node({ x:396, y:506, w:112, h:46, kind:'sub', t:'요약', fs:15, st:F.sb[1] });
    s += badge(552, 529, '서브 에이전트', 'sub', 'start', 13);
    s += txt(552 + tw('서브 에이전트', 13) + 34, 534, 'LLM Call 3 안에서 도는 노드', { size:14, fill:C.muted, anchor:'start' });
    return s;
  },
};

/* ---------- 오케스트레이터-워커 ---------- */
SCENES.p4 = {
  file:'pattern4_min.gif', w:1200, h:600, eb:'AIFFEL · 6-1 LangGraph',
  title:'<b>오케스트레이터-워커</b>', legend:[['llm','LLM 호출'],['worker','Send 워커'],['code','코드 노드']],
  frames:(() => {
    const q1 = '“조건부 엣지 정리해 줘”', q2 = '“리듀서 자세히 알려 줘”';
    return [
      { req:'In', rq:'idle', orch:'n', lab:'', k:0, n:'1/8', cap:'그래프에 그려진 worker는 <span class="k">1개뿐</span>' },
      { req:q1, rq:'hot', orch:'act', lab:'섹션 3개', k:0, n:'2/8', cap:'LLM이 실행 중에 <span class="k">섹션 개수를 정함</span>' },
      { req:q1, rq:'on', orch:'n', lab:'섹션 3개', k:3, ws:'act', te:'hot', be:'idle', n:'3/8', cap:'Send로 worker 3개 복제 → 동시 실행' },
      { req:q1, rq:'on', orch:'n', lab:'섹션 3개', k:3, ws:'n', te:'idle', be:'hot', syn:'n', n:'4/8', cap:'결과를 하나로 합침' },
      { req:q2, rq:'hot', orch:'act', lab:'', k:0, n:'5/8', cap:'다른 요청이 들어오면' },
      { req:q2, rq:'on', orch:'n', lab:'섹션 5개', k:0, n:'6/8', cap:'LLM이 <span class="k">다시 정함</span>' },
      { req:q2, rq:'on', orch:'n', lab:'섹션 5개', k:5, ws:'act', te:'hot', be:'idle', n:'7/8', cap:'Send로 worker 5개 복제 → 동시 실행' },
      { req:q2, rq:'on', orch:'n', lab:'섹션 5개', k:5, ws:'n', te:'idle', be:'hot', syn:'n', n:'끝', cap:'요청마다 <span class="k">worker 개수가 달라짐</span>' },
    ];
  })(),
  draw(F) {
    let s = '', E = [{ p:[[600,174],[600,192]], st:F.rq }], N = '';
    const cxs = { 3:[400,600,800], 5:[216,408,600,792,984] }[F.k], ww = F.k === 5 ? 140 : 130;
    if (!F.k) {
      E.push({ p:[[600,242],[600,304]], st:'idle', dash:1 }, { p:[[600,348],[600,412]], st:'idle', dash:1 });
      N += node({ x:552, y:304, w:96, h:44, t:'worker', fs:16, ph:1 });
    } else {
      E.push({ p:[[600,242],[600,256]], st:F.te, arrow:false });
      cxs.forEach(cx => E.push({ p:[[600,280],[600,286],[cx,286],[cx,304]], st:F.te, dash:1 }, { p:[[cx,356],[cx,384],[600,384],[600,412]], st:F.be }));
      cxs.forEach((cx, i) => N += node({ x:cx - ww / 2, y:304, w:ww, h:52, kind:'worker', t:'worker', sub:'섹션 ' + (i + 1), fs:16, subSize:12.5, st:F.ws }));
    }
    s += edges(E);
    const rw = F.req === 'In' ? 120 : tw(F.req, 19) + 64;
    s += node({ x:600 - rw / 2, y:128, w:rw, h:46, t:F.req, fs:19 });
    s += node({ x:500, y:192, w:200, h:50, kind:'llm', t:'Orchestrator', fs:19, st:F.orch });
    if (F.lab) s += txt(600, 273, F.lab, { size:16, weight:700, fill:F.orch === 'act' ? C.red : C.ink, halo:true });
    s += N + node({ x:530, y:412, w:140, h:48, kind:'code', t:'Synthesize', fs:18, st:F.syn || 'ghost' });
    return s;
  },
};

/* ---------- 평가자-최적화자 ---------- */
SCENES.p5 = {
  file:'pattern5_min.gif', w:1200, h:600, eb:'AIFFEL · 6-1 LangGraph',
  title:'<b>평가자-최적화자</b>', legend:[['llm','LLM 호출'],['eval','평가자']],
  frames:[
    { rd:'', e:['idle','idle','idle'], lp:'idle', g:'n', v:'n', end:'n', n:'1/6', cap:'<span class="k">통과할 때까지</span> 반복' },
    { rd:'라운드 1', e:['hot','idle','idle'], lp:'idle', g:'act', v:'n', end:'n', n:'2/6', cap:'생성' },
    { rd:'라운드 1', e:['on','on','idle'], lp:'hot', g:'n', v:'act', bd:'FAIL', end:'n', n:'3/6', cap:'평가: <span class="k">불합격</span> → 피드백 주고 다시 생성' },
    { rd:'라운드 2', e:['on','idle','idle'], lp:'on', g:'act', v:'n', end:'n', n:'4/6', cap:'피드백 반영해서 다시 생성' },
    { rd:'라운드 2', e:['on','hot','idle'], lp:'idle', g:'n', v:'act', bd:'PASS', end:'n', n:'5/6', cap:'평가: <span class="k">통과</span>' },
    { rd:'라운드 2', e:['on','on','hot'], lp:'idle', g:'n', v:'n', bd:'PASS', end:'done', n:'끝', cap:'<span class="k">통과할 때까지</span> 반복' },
  ],
  draw(F) {
    const Y = 300; let s = '';
    s += edges([
      { p:[[200,Y],[300,Y]], st:F.e[0] },
      { p:[[480,Y],[620,Y]], st:F.e[1] },
      { p:[[800,Y],[960,Y]], st:F.e[2], dash:1, lab:{ t:'통과', x:880, y:Y - 14 } },
      { p:[[710,Y + 34],[710,Y + 120],[390,Y + 120],[390,Y + 34]], st:F.lp, dash:1, lab:{ t:'불합격 → 다시', x:550, y:Y + 125 } },
    ]);
    s += node({ x:70, y:Y - 28, w:130, h:56, t:'In', fs:20 });
    s += node({ x:300, y:Y - 34, w:180, h:68, kind:'llm', t:'생성', fs:21, st:F.g });
    s += node({ x:620, y:Y - 34, w:180, h:68, kind:'eval', t:'평가', fs:21, st:F.v });
    s += node({ x:960, y:Y - 28, w:130, h:56, t:'END', fs:19, st:F.end });
    if (F.rd) s += txt(390, Y - 54, F.rd, { size:17, weight:700, fill:C.ink2 });
    if (F.bd) s += badge(710, Y - 60, F.bd, F.bd === 'FAIL' ? 'fail' : 'pass', 'middle', 14);
    return s;
  },
};

/* ---------- 병렬화 vs 오케스트레이터-워커 ---------- */
SCENES.ovp = {
  file:'orchestrator_vs_parallel_dot.gif', w:1200, h:784, eb:'AIFFEL · 6-1 LangGraph',
  title:'<b>병렬화</b> vs 오케스트레이터-워커', legend:[['llm','LLM 호출'],['code','코드 노드'],['worker','Send 워커']],
  frames:(() => {
    const r1 = '실행 1 · 주제 “조건부 엣지”', r2 = '실행 2 · 주제 “리듀서와 병렬 실행”';
    const L0 = { lt:'idle', ls:'n', lb:0, lbm:'run', le:'idle', ag:'ghost' };
    const L1 = { lt:'hot', ls:'act', lb:3, lbm:'run', le:'idle', ag:'ghost' };
    const L2 = { lt:'on', ls:'n', lb:8, lbm:'done', le:'hot', ag:'n' };
    const L3 = { lt:'on', ls:'n', lb:8, lbm:'done', le:'on', ag:'n' };
    const Q = { cnt:'?개', cs:'실행해 봐야 앎 (LLM이 결정)' };
    return [
      { run:r1, ...L0, ri:'idle', ro:'n', rl:'', k:0, ...Q, n:'1/9', cap:'요청 도착: 두 그래프 모두 대기 중' },
      { run:r1, ...L1, ri:'hot', ro:'act', rl:'plan', k:0, ...Q, n:'2/9', cap:'병렬화는 명시된 3개 노드로 바로 출발 · 오케는 <span class="k">LLM이 목차 계획</span>' },
      { run:r1, ...L2, ri:'on', ro:'n', rl:'s3', k:3, ws:'act', rt:'hot', rb:'idle', cnt:'3개', cs:'각 worker는 자기 section만 받음', n:'3/9', cap:'LLM이 섹션 3개로 결정 → <span class="k">Send × 3</span> 으로 worker 복제' },
      { run:r1, ...L3, ri:'on', ro:'n', rl:'s3', k:3, ws:'n', rt:'idle', rb:'hot', syn:'n', cnt:'3개', cs:'이번엔 3개 · results 3건', n:'4/9', cap:'워커 결과를 리듀서로 합침 (Send = map, 리듀서 = reduce)' },
      { run:r2, ...L0, ri:'idle', ro:'n', rl:'', k:0, ...Q, n:'5/9', cap:'다른 주제로 다시 실행' },
      { run:r2, ...L1, ri:'hot', ro:'act', rl:'plan', k:0, ...Q, n:'6/9', cap:'병렬화는 또 같은 3개 · 오케는 <span class="k">LLM이 다시 계획</span>' },
      { run:r2, ...L2, ri:'on', ro:'act', rl:'s6', k:0, cnt:'?개', cs:'6개…? 워커 수 상한 필요', n:'7/9', cap:'LLM이 <span class="k">섹션 6개</span>로 결정!' },
      { run:r2, ...L3, ri:'on', ro:'n', rl:'s6c', k:4, ws:'act', rt:'hot', rb:'idle', cnt:'4개', cs:'상한 걸어서 4개 · 각자 section만 받음', n:'8/9', cap:'<span class="k">sections[:4]</span> 상한 → Send × 4 로 worker 복제' },
      { run:r2, ...L3, ri:'on', ro:'n', rl:'s6c', k:4, ws:'n', rt:'idle', rb:'hot', syn:'n', cnt:'4개', cs:'이번엔 4개 · results 4건', n:'끝', cap:'병렬화: <span class="k">개발자가</span> 개수 명시 · 오케-워커: <span class="k">LLM이</span> 실행 중 개수 결정' },
    ];
  })(),
  draw(F) {
    let s = txt(600, 126, F.run, { size:15, weight:700, fill:C.ink2 });
    const panel = (x, t, sub) => `<rect x="${x}" y="140" width="540" height="552" rx="14" fill="rgba(255,255,255,.78)" stroke="#E3E5EA" stroke-width="1.5" filter="url(#sh)"/>` +
      txt(x + 26, 178, t, { size:20, weight:700, anchor:'start' }) + txt(x + 26, 203, sub, { size:14.5, weight:500, fill:C.ink2, anchor:'start' });
    s += panel(40, '병렬화', '개발자가 노드 3개를 명시') + panel(620, '오케스트레이터-워커', 'LLM이 실행 중 노드 개수 정하기');
    // left: parallel
    const lx = [180, 310, 440];
    s += edges([
      ...lx.map(cx => ({ p:[[310,268],[310,288],[cx,288],[cx,310]], st:F.lt })),
      ...lx.map(cx => ({ p:[[cx,378],[cx,408],[310,408],[310,438]], st:F.le })),
    ]);
    s += node({ x:260, y:228, w:100, h:40, t:'In', fs:17 });
    ['용어','예시','요약'].forEach((t, i) => s += node({ x:lx[i] - 58, y:310, w:116, h:68, kind:'llm', t, fs:18, st:F.ls, bar:{ n:8, k:F.lb, mode:F.lbm } }));
    let sq = '';
    for (let i = 0; i < 3; i++) sq += `<rect x="${310 - 25 + i * 18}" y="472" width="13" height="13" rx="3" fill="${F.ag === 'n' ? C.navy : '#fff'}" stroke="${F.ag === 'n' ? C.navy : 'rgba(0,0,0,.22)'}" stroke-width="1.2"/>`;
    s += node({ x:220, y:438, w:180, h:58, kind:'code', t:'', st:F.ag, extra:txt(310, 463, 'Aggregator', { size:17, weight:700, fam:LAT }) + sq });
    s += txt(310, 600, `노드 수: <tspan fill="${C.red}" font-weight="900">3개</tspan>`, { size:21, weight:700, raw:1 });
    s += txt(310, 628, '어떤 요청이든 항상 같은 3개', { size:14.5, fill:C.ink2 });
    // right: orchestrator-worker
    const RL = { plan:['목차 계획 중…', C.ink2], s3:['섹션 3개 → Send × 3', C.ink], s6:['섹션 6개 계획!', C.red], s6c:['6개 → sections[:4] → Send × 4', C.red] }[F.rl];
    const E = [{ p:[[890,268],[890,290]], st:F.ri }]; let W = '';
    if (!F.k) {
      E.push({ p:[[890,336],[890,388]], st:'idle', dash:1 }, { p:[[890,428],[890,478]], st:'idle', dash:1 });
      W += node({ x:845, y:388, w:90, h:40, t:'worker', fs:15, ph:1 });
      W += txt(890, 458, '그래프엔 worker 1개뿐', { size:13, fill:C.muted, halo:'#FDFDFE' });
    } else {
      const cx4 = F.k === 3 ? [796,890,984] : [758,846,934,1022], ww = F.k === 3 ? 84 : 80;
      E.push({ p:[[890,336],[890,346]], st:F.rt, arrow:false });
      cx4.forEach(cx => E.push({ p:[[cx,368],[cx,388]], st:F.rt, dash:1 }, { p:[[cx,440],[cx,458],[890,458],[890,478]], st:F.rb }));
      cx4.forEach((cx, i) => W += node({ x:cx - ww / 2, y:388, w:ww, h:52, kind:'worker', t:'worker', sub:'section ' + (i + 1), fs:14, subSize:11, subMono:1, st:F.ws }));
    }
    s += edges(E);
    s += node({ x:840, y:228, w:100, h:40, t:'In', fs:17 });
    s += node({ x:790, y:290, w:200, h:46, kind:'llm', t:'Orchestrator', fs:18, st:F.ro });
    if (RL) s += txt(890, 362, RL[0], { size:15, weight:700, fill:RL[1], halo:'#FDFDFE' });
    s += W + node({ x:820, y:478, w:140, h:46, kind:'code', t:'Synthesize', fs:17, st:F.syn || 'ghost' });
    s += txt(890, 600, `노드 수: <tspan fill="${C.red}" font-weight="900">${F.cnt}</tspan>`, { size:21, weight:700, raw:1 });
    s += txt(890, 628, F.cs, { size:14.5, fill:C.ink2 });
    return s;
  },
};

/* ---------- RAG에서 State 예시 ---------- */
SCENES.rag = {
  file:'rag-state_edit.gif', w:1200, h:940, eb:'AIFFEL · 6-1 LangGraph',
  title:'<b>RAG</b>에서 State 예시', legend:[['eval','평가자'],['llm','LLM 노드'],['code','검색 노드']],
  frames:[
    { n:'0/11', cap:'State를 들고 노드를 <span class="k">하나씩</span> 지나간다', set:{} },
    { n:'1/11', cap:'질문이 State에 들어온다', act:'q', set:{ question:'"질문"' }, hl:{ question:'질문' } },
    { n:'2/11', cap:'문서 검색: <span class="k">docs</span>를 채운다', act:'ret', hot:'qr', set:{ docs:'["문서1", "문서2"]' }, hl:{ docs:'문서 검색' } },
    { n:'3/11', cap:'평가자 1: 문서가 <span class="k">부족하다</span>고 판정', act:'ev1', hot:'re', set:{ docs_ok:'"no"' }, hl:{ docs_ok:'평가자 1' } },
    { n:'4/11', cap:'웹 검색: docs에 웹문서를 더한다', act:'web', hot:'ew', set:{ docs:'["문서1", "문서2", "웹문서1"]' }, hl:{ docs:'웹 검색' } },
    { n:'5/11', cap:'docs를 모아 <span class="k">context</span>를 만든다 (Add Context)', act:'ret', hot:'wr', set:{ context:'"문서1 + 문서2 + 웹문서1"' }, hl:{ context:'문서 검색' } },
    { n:'6/11', cap:'평가자 1: 이번엔 문서가 <span class="k">충분하다</span>', act:'ev1', hot:'re', set:{ docs_ok:'"yes"' }, hl:{ docs_ok:'평가자 1' } },
    { n:'7/11', cap:'LLM이 context로 답변을 만든다', act:'llm', hot:'el', set:{ answer:'"답변1"' }, hl:{ answer:'답변 생성' } },
    { n:'8/11', cap:'평가자 2: 답변이 문서와 <span class="k">관련 없다</span> (Check)', act:'ev2', hot:'ck', set:{ relevance:'"no"' }, hl:{ relevance:'평가자 2' } },
    { n:'9/11', cap:'다시 생성하고 <span class="k">retry_count</span>를 올린다 (re-generate)', act:'llm', hot:'rg', set:{ answer:'"답변2"', retry_count:'1' }, hl:{ answer:'답변 생성', retry_count:'답변 생성' } },
    { n:'10/11', cap:'평가자 2: 이번엔 <span class="k">관련 있다</span>', act:'ev2', hot:'ck', set:{ relevance:'"yes"' }, hl:{ relevance:'평가자 2' } },
    { n:'11/11', cap:'relevance가 "yes"라서 <span class="k">최종답변</span>으로 (pass)', act:'ans', hot:'ps', set:{} },
    { n:'끝', cap:'이번 실행: 웹 검색 1번, 재생성 1번 뒤 <span class="k">통과</span>', set:{} },
  ],
  draw(F, idx) {
    const fr = this.frames, seenN = new Set(), seenE = new Set();
    const val = { question:'-', docs:'[]', context:'-', answer:'-', docs_ok:'-', relevance:'-', retry_count:'0' };
    for (let j = 0; j <= idx; j++) {
      Object.assign(val, fr[j].set);
      if (j < idx) { if (fr[j].act) seenN.add(fr[j].act); if (fr[j].hot) seenE.add(fr[j].hot); }
    }
    if (idx === fr.length - 1) { fr.forEach(f => { if (f.act) seenN.add(f.act); }); }
    const est = id => F.hot === id ? 'hot' : seenE.has(id) ? 'on' : 'idle';
    const nst = (id, kind) => F.act === id ? (id === 'ans' ? 'done' : 'act') : (id === 'ans' && seenN.has(id)) ? 'done' : seenN.has(id) ? 'n' : 'ghost';
    let s = edges([
      { p:[[218,168],[285,168]], st:est('qr') },
      { p:[[453,168],[520,168]], st:est('re') },
      { p:[[688,168],[755,168]], st:est('el') },
      { p:[[560,206],[560,400],[453,400]], st:est('ew'), dash:1 },
      { p:[[369,380],[369,206]], st:est('wr'), lab:{ t:'Add Context', x:384, y:298, a:'start' } },
      { p:[[880,206],[880,380]], st:est('ck'), lab:{ t:'Check', x:895, y:298, a:'start' } },
      { p:[[800,380],[800,206]], st:est('rg'), lab:{ t:'re-generate', x:785, y:298, a:'end' } },
      { p:[[755,440],[453,440]], st:'idle' },
      { p:[[923,420],[1075,420],[1075,206]], st:est('ps'), lab:{ t:'pass', x:1090, y:318, a:'start' } },
    ]);
    const N = [
      ['q', 'io', 50, 130, '질문', 'Question'], ['ret', 'code', 285, 130, '문서 검색', 'Retrieve'], ['ev1', 'eval', 520, 130, '평가자 1', 'Evaluator'],
      ['llm', 'llm', 755, 130, '답변 생성', 'LLM'], ['ans', 'io', 990, 130, '최종답변', 'Answer'], ['web', 'code', 285, 380, '웹 검색', 'Web Search'], ['ev2', 'eval', 755, 380, '평가자 2', 'Relevance'],
    ];
    N.forEach(([id, kind, x, y, t, sub]) => s += node({ x, y, w:168, h:76, kind, t, sub, fs:20, subSize:14, st:nst(id, kind) }));
    // State panel
    s += `<rect x="40" y="606" width="1120" height="226" rx="14" fill="#fff" stroke="#E3E5EA" stroke-width="1.5" filter="url(#sh)"/>`;
    s += `<rect x="40" y="606" width="6" height="226" rx="3" fill="${C.navy}"/>`;
    s += txt(70, 646, 'State', { size:24, weight:800, fam:LAT, anchor:'start' });
    s += txt(146, 645, '노드는 바꿀 칸만 돌려주고, 그래프가 State에 합친다', { size:15, fill:C.ink2, anchor:'start' });
    const L = ['question','docs','context','answer'], R = ['docs_ok','relevance','retry_count'];
    const row = (key, i, x, kx, wd) => {
      const y = 692 + i * 36, h = F.hl && F.hl[key];
      let r = '';
      if (h) r += `<rect x="${x - 12}" y="${y - 23}" width="${wd}" height="32" rx="7" fill="${C.pink}" stroke="${C.red}" stroke-width="1.8"/>` +
        txt(x - 12 + wd - 14, y - 2, '← ' + h, { size:14.5, weight:700, fill:C.red, anchor:'end' });
      r += txt(x, y - 2, key, { size:15, weight:h ? 700 : 500, fill:h ? C.ink : C.ink2, fam:MONO, anchor:'start' });
      r += txt(kx, y - 2, val[key], { size:16, weight:h ? 700 : 500, fill:val[key] === '-' ? C.muted : C.ink, anchor:'start' });
      return r;
    };
    L.forEach((k, i) => s += row(k, i, 76, 210, 500));
    R.forEach((k, i) => s += row(k, i, 640, 780, 490));
    return s;
  },
};

/* ---------- Expo 구조 (정지 이미지 1장) ---------- */
SCENES.expo = {
  file:'expo_structure.png', w:1200, h:720, eb:'AIFFEL · Expo',
  title:'<b>Expo</b>란?', legend:[['llm','내가 만드는 것'],['code','Expo가 해 주는 것']],
  frames:[
    { n:'', cap:'Expo = <span class="k">React Native</span> 앱을 만들고, 폰에서 바로 실행하고, 빌드까지 해 주는 도구' },
  ],
  draw() {
    const T = 176, H = 432;
    let s = txt(40, 146, 'JavaScript 코드 하나로 iPhone · Android 앱을 같이 만든다', { size:17, weight:500, fill:C.ink2, anchor:'start' });
    const panel = (x, w, t, hl) => `<rect x="${x}" y="${T}" width="${w}" height="${H}" rx="14" fill="${hl ? '#FFF8F8' : 'rgba(255,255,255,.78)'}" stroke="${hl ? C.pinkbd : '#E3E5EA'}" stroke-width="1.5" ${hl ? 'stroke-dasharray="6 4"' : 'filter="url(#sh)"'}/>` +
      txt(x + 24, T + 38, t, { size:20, weight:700, fam:LAT, fill:hl ? C.red : C.ink, anchor:'start' });
    s += panel(40, 300, '① 내 코드') + panel(410, 380, '② Expo', 1) + panel(860, 300, '③ 폰');
    // arrows between columns
    s += edges([
      { p:[[340, T + 216], [410, T + 216]], st:'on' },
      { p:[[790, T + 150], [860, T + 150]], st:'hot', dash:1 },
      { p:[[790, T + 344], [860, T + 344]], st:'on' },
    ]);
    s += txt(825, T + 134, 'QR', { size:14, weight:700, fam:LAT, fill:C.red, halo:true });
    const box = { w:252, h:96, fs:20, subSize:14.5 };
    s += node({ ...box, x:64, y:T + 70, kind:'llm', t:'화면 · 기능 코드', sub:'React Native (JS)' });
    s += node({ ...box, x:64, y:T + 200, kind:'llm', t:'App.js', sub:'파일 하나에서 시작', subMono:0 });
    s += txt(190, T + 352, '코드는 한 벌만 작성', { size:15, weight:700, fill:C.ink2 });
    const ex = { w:332, h:96, fs:20, subSize:14.5 };
    s += node({ ...ex, x:434, y:T + 66, kind:'code', t:'개발 서버', sub:'npx expo start', subMono:1 });
    s += node({ ...ex, x:434, y:T + 182, kind:'code', t:'기본 기능 모음 (SDK)', sub:'카메라 · 위치 · 알림 · 저장' });
    s += node({ ...ex, x:434, y:T + 298, kind:'code', t:'앱 빌드', sub:'eas build → 설치 파일', subMono:0 });
    s += node({ ...box, w:252, x:884, y:T + 102, kind:'code', t:'Expo Go', sub:'개발 중 바로 실행' });
    s += node({ ...box, w:252, x:884, y:T + 296, kind:'llm', t:'iOS · Android 앱', sub:'스토어 출시용' });
    return s;
  },
};

/* ---------- Workflow vs Agent ---------- */
SCENES.wva = {
  file:'workflow_vs_agent.gif', w:1200, h:784, eb:'AIFFEL · Agent',
  title:'<b>Workflow</b>와 <b>Agent</b>의 차이점', legend:[['llm','LLM 호출'],['code','코드 · 도구']],
  frames:(() => {
    const L = (e, s, out) => ({ le:e, ls:s, lo:out || 'n' });
    const i = 'idle', h = 'hot', o = 'on';
    return [
      { ...L([i,i,i,i], ['n','n','n']), ri:i, llm:'n', k:0, n:'1/8', cap:'같은 요청을 두 방식으로 처리' },
      { ...L([h,i,i,i], ['act','n','n']), ri:h, llm:'act', k:0, think:1, n:'2/8', cap:'Workflow는 정해진 1단계부터 · Agent는 <span class="k">LLM이 먼저 판단</span>' },
      { ...L([o,h,i,i], ['n','act','n']), ri:o, llm:'n', k:1, tl:[0,'down'], n:'3/8', cap:'Agent: LLM이 <span class="k">검색</span> 도구를 고름' },
      { ...L([o,o,h,i], ['n','n','act']), ri:o, llm:'act', k:1, tl:[0,'up'], n:'4/8', cap:'검색 결과를 보고 다음 행동을 다시 정함' },
      { ...L([o,o,o,h], ['n','n','n'], 'done'), ri:o, llm:'n', k:2, tl:[1,'down'], n:'5/8', cap:'Workflow는 끝 · Agent는 <span class="k">계산</span>이 더 필요하다고 판단' },
      { ...L([o,o,o,o], ['n','n','n'], 'done'), ri:o, llm:'act', k:2, tl:[1,'up'], n:'6/8', cap:'도구 결과가 다시 LLM으로' },
      { ...L([o,o,o,o], ['n','n','n'], 'done'), ri:o, llm:'n', k:2, ro:h, out:'done', n:'7/8', cap:'LLM이 “이제 충분하다”고 판단하면 끝' },
      { ...L([o,o,o,o], ['n','n','n'], 'done'), ri:o, llm:'n', k:2, ro:o, out:'done', n:'끝', cap:'Workflow: <span class="k">개발자가</span> 흐름을 정함 · Agent: <span class="k">LLM이</span> 실행 중에 정함' },
    ];
  })(),
  draw(F) {
    const panel = (x, t, sub) => `<rect x="${x}" y="140" width="540" height="552" rx="14" fill="rgba(255,255,255,.78)" stroke="#E3E5EA" stroke-width="1.5" filter="url(#sh)"/>` +
      txt(x + 26, 178, t, { size:20, weight:700, anchor:'start' }) + txt(x + 26, 203, sub, { size:14.5, weight:500, fill:C.ink2, anchor:'start' });
    let s = panel(40, 'Workflow', '개발자가 코드로 순서를 정해 둠') + panel(620, 'Agent', 'LLM이 도구를 골라 쓰며 스스로 진행');

    // left: fixed chain
    const cx = 310, Y = [290, 370, 450];
    s += edges([
      { p:[[cx,268],[cx,290]], st:F.le[0] },
      { p:[[cx,346],[cx,370]], st:F.le[1] },
      { p:[[cx,426],[cx,450]], st:F.le[2] },
      { p:[[cx,506],[cx,530]], st:F.le[3] },
    ]);
    s += node({ x:cx - 50, y:228, w:100, h:40, t:'In', fs:17 });
    [['1단계 · 요약','llm'],['2단계 · 검수','llm'],['3단계 · 발행','code']].forEach(([t, k], j) =>
      s += node({ x:cx - 110, y:Y[j], w:220, h:56, kind:k, t, fs:18, st:F.ls[j] }));
    s += node({ x:cx - 50, y:530, w:100, h:40, t:'Out', fs:17, st:F.lo });
    s += txt(cx, 616, `순서: <tspan fill="${C.red}" font-weight="900">미리 정해짐</tspan>`, { size:21, weight:700, raw:1 });
    s += txt(cx, 644, '언제 실행해도 같은 길 · 예측하기 쉬움', { size:14.5, fill:C.ink2 });

    // right: agent loop
    const ax = 860, tools = [['검색', 768], ['계산', 860], ['파일', 952]];
    const E = [{ p:[[ax,268],[ax,300]], st:F.ri }, { p:[[980,332],[1040,332]], st:F.ro || 'idle', dash:1 }];
    tools.forEach(([, tx], j) => {
      const used = j < F.k, cur = F.tl && F.tl[0] === j;
      const down = cur && F.tl[1] === 'down' ? 'hot' : used ? 'on' : 'idle';
      const up = cur && F.tl[1] === 'up' ? 'hot' : (used && !(cur && F.tl[1] === 'down')) ? 'on' : 'idle';
      E.push({ p:[[tx - 9,364],[tx - 9,440]], st:down, dash:1 }, { p:[[tx + 9,440],[tx + 9,364]], st:up, dash:1 });
    });
    s += edges(E);
    s += node({ x:ax - 50, y:228, w:100, h:40, t:'In', fs:17 });
    s += node({ x:740, y:300, w:240, h:64, kind:'llm', t:'LLM', sub:'다음 행동 결정', fs:20, subSize:13.5, st:F.llm });
    if (F.think) s += badge(ax, 288, '무엇을 할까?', 'warn', 'middle', 13);
    tools.forEach(([t, tx], j) => {
      const cur = F.tl && F.tl[0] === j && F.tl[1] === 'down';
      s += node({ x:tx - 40, y:440, w:80, h:46, kind:'code', t, fs:15, st:cur ? 'act' : 'n' });
    });
    s += txt(ax, 518, '도구 상자 · LLM이 골라 씀', { size:13, fill:C.muted });
    s += node({ x:1040, y:312, w:96, h:40, t:'Out', fs:17, st:F.out || 'n' });
    s += txt(1088, 380, '끝낼지도', { size:13, fill:C.muted });
    s += txt(1088, 398, 'LLM이 판단', { size:13, fill:C.muted });
    s += txt(890, 616, `도구 호출: <tspan fill="${C.red}" font-weight="900">${F.k}회</tspan>`, { size:21, weight:700, raw:1 });
    s += txt(890, 644, '상황 보고 결정 · 실행마다 길이 달라질 수 있음', { size:14.5, fill:C.ink2 });
    return s;
  },
};
