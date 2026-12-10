// shared layout for the 7-8 deploy scenes (rolling / bluegreen / canary / health_check / graceful_shutdown)
// user → load balancer → 4 server slots, plus a bottom row (traffic ratio bar or serving list)
const canary_SY = [170, 246, 356, 432], canary_LBC = 333;
function canary_lay(o) {
  let s = '';
  if (o.mode) s += txt(40, 142, o.mode, { size:16, weight:700, fill:o.modeCol || C.ink2, anchor:'start' });
  (o.groups || []).forEach(g => {
    const y0 = canary_SY[g.a] - 14, y1 = canary_SY[g.b] + 64 + 10;
    s += `<rect x="584" y="${y0}" width="576" height="${y1 - y0}" rx="12" fill="rgba(255,255,255,.5)" stroke="#B9BDC6" stroke-width="1.5" stroke-dasharray="6 4"/>`;
    s += txt(604, y0 + 5, g.t, { size:14, weight:700, fill:g.col || C.ink2, anchor:'start', halo:true });
  });
  const E = [{ p:[[170, canary_LBC], [230, canary_LBC]], st:o.ue || 'on' }];
  o.servers.forEach((sv, i) => {
    if (!sv || !sv.e) return;
    const cy = canary_SY[i] + 32;
    E.push({ p:[[410, canary_LBC], [500, cy], [600, cy]], st:sv.e, dash:sv.dash, lab:sv.lab ? { t:sv.lab, x:550, y:cy - 10 } : null });
  });
  s += edges(E);
  s += node({ x:40, y:canary_LBC - 38, w:130, h:76, t:'사용자', sub:'요청', fs:20, st:o.user || 'n' });
  s += node({ x:230, y:canary_LBC - 48, w:180, h:96, kind:'llm', t:'로드밸런서', sub:o.lbSub, subMono:o.lbMono, subSize:14, fs:20, st:o.lb || 'n' });
  o.servers.forEach((sv, i) => {
    if (!sv) return;
    const y = canary_SY[i], cy = y + 32;
    s += node({ x:600, y, w:260, h:64, kind:'code', t:sv.t, sub:sv.sub, subSize:13, bar:sv.bar, fs:18, st:sv.st, ph:sv.ph });
    if (sv.v) s += badge(880, cy, sv.v, sv.v === 'v2' ? 'pass' : 'warn', 'start');
    const sx = sv.v ? 938 : 880;
    if (sv.s) s += Array.isArray(sv.s) ? badge(sx, cy, sv.s[0], sv.s[1], 'start', 13) : txt(sx, cy + 5, sv.s, { size:15, weight:500, fill:C.ink2, anchor:'start' });
  });
  if (o.ratio != null) s += canary_ratio(o.ratio);
  if (o.serving) s += canary_serving(o.serving);
  if (o.note) s += txt(230, 604, o.note, { size:15, weight:500, fill:C.ink2, anchor:'start' });
  return s;
}
// traffic ratio bar: p = share of v2 in %
function canary_ratio(p) {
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
function canary_serving(list) {
  let s = txt(40, 556, '요청 받는 서버', { size:16, weight:700, fill:C.ink2, anchor:'start' }), x = 230;
  list.forEach(([t, on]) => {
    if (on) { s += badge(x, 550, t, 'pass', 'start', 14); x += tw(t, 14, 700) + 34; }
    else { s += txt(x + 4, 555, t, { size:14, weight:500, fill:'#C4C8D0', anchor:'start' }); x += tw(t, 14, 500) + 26; }
  });
  return s;
}

SCENES.canary = {
  file:'canary_deploy.gif', w:1200, h:720, eb:'AIFFEL · Zero-downtime Deploy',
  title:'<b>카나리 배포</b> · 일부 요청만 먼저 새 버전으로', legend:[['io','사용자 · 요청'],['llm','로드밸런서'],['code','서버']],
  frames:[
    { p:0, g:null, n:'1/7', cap:'v1이 모든 요청을 받고 있다' },
    { p:5, g:'hot', lb:'act', n:'2/7', cap:'v2를 띄우고 요청의 <span class="k">5%</span>만 보낸다' },
    { p:5, g:'on', gs:['오류율 정상', 'pass'], n:'3/7', cap:'v2의 오류율과 응답 시간을 지켜본다' },
    { p:25, g:'hot', lb:'act', gs:['오류율 정상', 'pass'], n:'4/7', cap:'괜찮으면 비율을 <span class="k">25%</span>로 올린다' },
    { p:100, g:'hot', lb:'act', b:'dim', gs:['오류율 정상', 'pass'], n:'5/7', cap:'계속 괜찮으면 100%까지 올린다' },
    { p:0, g:'dim', b:'hot', lb:'act', gs:['오류 증가', 'fail'], mode:'만약 지표가 나빴다면', n:'6/7', cap:'문제가 보이면 <span class="k">0%로 되돌린다</span> · 겪은 요청은 일부뿐' },
    { p:100, g:'on', b:'dim', note:'비율을 단계로 올림 · 넘어갈 조건을 미리 정해 둠', n:'끝', cap:'카나리 배포: <span class="k">조금씩</span> 비율을 올리며 확인한다' },
  ],
  draw(F) {
    const b = F.b || 'on';
    const v1 = t => ({ t, v:'v1', e:b, st:b === 'hot' ? 'act' : b === 'dim' ? 'ghost' : 'n' });
    const v2 = t => F.g ? { t, v:'v2', e:F.g, st:F.g === 'hot' ? 'act' : F.g === 'dim' ? 'ghost' : 'n', s:F.gs }
      : { t, ph:1, sub:'아직 없음' };
    return canary_lay({ servers:[v1('서버 A'), v1('서버 B'), v2('서버 C'), v2('서버 D')], ratio:F.p, note:F.note,
      mode:F.mode, modeCol:C.red,
      groups:[{ a:0, b:1, t:`v1 · ${100 - F.p}%` }, { a:2, b:3, t:`v2 · ${F.p}%` }],
      lb:F.lb, lbSub:`가중치 ${100 - F.p} : ${F.p}`, lbMono:1 });
  },
};
