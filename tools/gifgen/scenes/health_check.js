// shared layout for the 7-8 deploy scenes (rolling / bluegreen / canary / health_check / graceful_shutdown)
// user → load balancer → 4 server slots, plus a bottom row (traffic ratio bar or serving list)
const health_check_SY = [170, 246, 356, 432], health_check_LBC = 333;
function health_check_lay(o) {
  let s = '';
  if (o.mode) s += txt(40, 142, o.mode, { size:16, weight:700, fill:o.modeCol || C.ink2, anchor:'start' });
  (o.groups || []).forEach(g => {
    const y0 = health_check_SY[g.a] - 14, y1 = health_check_SY[g.b] + 64 + 10;
    s += `<rect x="584" y="${y0}" width="576" height="${y1 - y0}" rx="12" fill="rgba(255,255,255,.5)" stroke="#B9BDC6" stroke-width="1.5" stroke-dasharray="6 4"/>`;
    s += txt(604, y0 + 5, g.t, { size:14, weight:700, fill:g.col || C.ink2, anchor:'start', halo:true });
  });
  const E = [{ p:[[170, health_check_LBC], [230, health_check_LBC]], st:o.ue || 'on' }];
  o.servers.forEach((sv, i) => {
    if (!sv || !sv.e) return;
    const cy = health_check_SY[i] + 32;
    E.push({ p:[[410, health_check_LBC], [500, cy], [600, cy]], st:sv.e, dash:sv.dash, lab:sv.lab ? { t:sv.lab, x:550, y:cy - 10 } : null });
  });
  s += edges(E);
  s += node({ x:40, y:health_check_LBC - 38, w:130, h:76, t:'사용자', sub:'요청', fs:20, st:o.user || 'n' });
  s += node({ x:230, y:health_check_LBC - 48, w:180, h:96, kind:'llm', t:'로드밸런서', sub:o.lbSub, subMono:o.lbMono, subSize:14, fs:20, st:o.lb || 'n' });
  o.servers.forEach((sv, i) => {
    if (!sv) return;
    const y = health_check_SY[i], cy = y + 32;
    s += node({ x:600, y, w:260, h:64, kind:'code', t:sv.t, sub:sv.sub, subSize:13, bar:sv.bar, fs:18, st:sv.st, ph:sv.ph });
    if (sv.v) s += badge(880, cy, sv.v, sv.v === 'v2' ? 'pass' : 'warn', 'start');
    const sx = sv.v ? 938 : 880;
    if (sv.s) s += Array.isArray(sv.s) ? badge(sx, cy, sv.s[0], sv.s[1], 'start', 13) : txt(sx, cy + 5, sv.s, { size:15, weight:500, fill:C.ink2, anchor:'start' });
  });
  if (o.ratio != null) s += health_check_ratio(o.ratio);
  if (o.serving) s += health_check_serving(o.serving);
  if (o.note) s += txt(230, 604, o.note, { size:15, weight:500, fill:C.ink2, anchor:'start' });
  return s;
}
// traffic ratio bar: p = share of v2 in %
function health_check_ratio(p) {
  const x = 230, y = 534, W = 930, h = 32, g = p > 0 && p < 100 ? 4 : 0;
  const w2 = p >= 100 ? W : p <= 0 ? 0 : Math.max(14, (W - g) * p / 100), w1 = W - w2 - g;
  let s = txt(40, y + 22, '트래픽', { size:16, weight:700, fill:C.ink2, anchor:'start' });
  if (w1 > 0) s += `<rect x="${x}" y="${y}" width="${w1}" height="${h}" rx="7" fill="${C.pink}" stroke="${C.pinkbd}" stroke-width="1.5"/>`;
  if (w2 > 0) s += `<rect x="${x + w1 + g}" y="${y}" width="${w2}" height="${h}" rx="7" fill="${C.navy}"/>`;
  const l1 = `v1 ${100 - p}%`, l2 = `v2 ${p}%`;
  if (w1 > 0) s += txt(x + w1 / 2, y + 22, l1, { size:15, weight:700, fill:C.red, fam:MONO });
  if (w2 > 0) {
    if (w2 > 110) s += txt(x + w1 + g + w2 / 2, y + 22, l2, { size:15, weight:700, fill:'#fff', fam:MONO });
    else s += txt(x + W, y - 8, l2, { size:15, weight:700, fill:C.navy, fam:MONO, anchor:'end' });
  }
  return s;
}
// list of servers that currently receive traffic: [[name, on(bool)], ...]
function health_check_serving(list) {
  let s = txt(40, 556, '요청 받는 서버', { size:16, weight:700, fill:C.ink2, anchor:'start' }), x = 230;
  list.forEach(([t, on]) => {
    if (on) { s += badge(x, 550, t, 'pass', 'start', 14); x += tw(t, 14, 700) + 34; }
    else { s += txt(x + 4, 555, t, { size:14, weight:500, fill:'#C4C8D0', anchor:'start' }); x += tw(t, 14, 500) + 26; }
  });
  return s;
}

SCENES.health_check = {
  file:'health_check.gif', w:1200, h:720, eb:'AIFFEL · Load Balancer',
  title:'<b>헬스체크</b> · 정상인 서버에만 요청 보내기', legend:[['io','사용자 · 요청'],['llm','로드밸런서'],['code','서버']],
  frames:[
    { m:['on','on','on',null], n:'1/8', cap:'로드밸런서 뒤에서 서버 3대가 요청을 받는다' },
    { m:['ok','ok','ok',null], n:'2/8', cap:'로드밸런서가 몇 초마다 <span class="k">/health</span>로 먼저 묻는다' },
    { m:['ok','bad','ok',null], n:'3/8', cap:'서버 B가 답하지 않는다' },
    { m:['hot','out','hot',null], n:'4/8', cap:'실패한 서버는 <span class="k">트래픽에서 뺀다</span>' },
    { m:['on','out','on','boot'], n:'5/8', cap:'새 서버 D(v2)가 켜지는 중 · 헬스체크 실패라 요청은 아직 안 보낸다' },
    { m:['on','out','on','ok'], n:'6/8', cap:'D가 준비되어 /health에 200으로 답한다' },
    { m:['on','out','on','hot'], n:'7/8', cap:'헬스체크를 통과한 뒤에야 D에 <span class="k">요청을 보낸다</span>' },
    { m:['on','out','on','on'], n:'끝', cap:'헬스체크: <span class="k">정상이라고 답한 서버</span>에만 요청을 보낸다' },
  ],
  draw(F) {
    const sv = (t, v, m) => {
      if (!m) return null;
      if (m === 'ok') return { t, v, e:'hot', dash:1, lab:'/health', s:['200 OK', 'pass'] };
      if (m === 'bad') return { t, v, e:'hot', dash:1, lab:'/health', st:'act', s:['응답 없음', 'fail'] };
      if (m === 'out') return { t, v, e:'dim', st:'dim', s:'트래픽에서 제외' };
      if (m === 'boot') return { t, ph:1, sub:'켜지는 중', e:'hot', dash:1, lab:'/health', s:['503 준비 중', 'fail'] };
      return { t, v, e:m, st:m === 'hot' ? 'act' : 'n' };
    };
    const names = ['A', 'B', 'C', 'D'];
    const serving = names.map((n, i) => [F.m[i] === null ? null : '서버 ' + n, ['on', 'hot', 'ok', 'bad'].includes(F.m[i]) && !(i === 3 && F.m[i] === 'ok')]).filter(x => x[0]);
    return health_check_lay({ servers:F.m.map((m, i) => sv('서버 ' + names[i], i === 3 ? 'v2' : 'v1', m)),
      serving, lbSub:'GET /health', lbMono:1 });
  },
};
