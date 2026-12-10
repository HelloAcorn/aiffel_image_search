// shared layout for the 7-8 deploy scenes (rolling / bluegreen / canary / health_check / graceful_shutdown)
// user → load balancer → 4 server slots, plus a bottom row (traffic ratio bar or serving list)
const bluegreen_SY = [170, 246, 356, 432], bluegreen_LBC = 333;
function bluegreen_lay(o) {
  let s = '';
  if (o.mode) s += txt(40, 142, o.mode, { size:16, weight:700, fill:o.modeCol || C.ink2, anchor:'start' });
  (o.groups || []).forEach(g => {
    const y0 = bluegreen_SY[g.a] - 14, y1 = bluegreen_SY[g.b] + 64 + 10;
    s += `<rect x="584" y="${y0}" width="576" height="${y1 - y0}" rx="12" fill="rgba(255,255,255,.5)" stroke="#B9BDC6" stroke-width="1.5" stroke-dasharray="6 4"/>`;
    s += txt(604, y0 + 5, g.t, { size:14, weight:700, fill:g.col || C.ink2, anchor:'start', halo:true });
  });
  const E = [{ p:[[170, bluegreen_LBC], [230, bluegreen_LBC]], st:o.ue || 'on' }];
  o.servers.forEach((sv, i) => {
    if (!sv || !sv.e) return;
    const cy = bluegreen_SY[i] + 32;
    E.push({ p:[[410, bluegreen_LBC], [500, cy], [600, cy]], st:sv.e, dash:sv.dash, lab:sv.lab ? { t:sv.lab, x:550, y:cy - 10 } : null });
  });
  s += edges(E);
  s += node({ x:40, y:bluegreen_LBC - 38, w:130, h:76, t:'사용자', sub:'요청', fs:20, st:o.user || 'n' });
  s += node({ x:230, y:bluegreen_LBC - 48, w:180, h:96, kind:'llm', t:'로드밸런서', sub:o.lbSub, subMono:o.lbMono, subSize:14, fs:20, st:o.lb || 'n' });
  o.servers.forEach((sv, i) => {
    if (!sv) return;
    const y = bluegreen_SY[i], cy = y + 32;
    s += node({ x:600, y, w:260, h:64, kind:'code', t:sv.t, sub:sv.sub, subSize:13, bar:sv.bar, fs:18, st:sv.st, ph:sv.ph });
    if (sv.v) s += badge(880, cy, sv.v, sv.v === 'v2' ? 'pass' : 'warn', 'start');
    const sx = sv.v ? 938 : 880;
    if (sv.s) s += Array.isArray(sv.s) ? badge(sx, cy, sv.s[0], sv.s[1], 'start', 13) : txt(sx, cy + 5, sv.s, { size:15, weight:500, fill:C.ink2, anchor:'start' });
  });
  if (o.ratio != null) s += bluegreen_ratio(o.ratio);
  if (o.serving) s += bluegreen_serving(o.serving);
  if (o.note) s += txt(230, 604, o.note, { size:15, weight:500, fill:C.ink2, anchor:'start' });
  return s;
}
// traffic ratio bar: p = share of v2 in %
function bluegreen_ratio(p) {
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
function bluegreen_serving(list) {
  let s = txt(40, 556, '요청 받는 서버', { size:16, weight:700, fill:C.ink2, anchor:'start' }), x = 230;
  list.forEach(([t, on]) => {
    if (on) { s += badge(x, 550, t, 'pass', 'start', 14); x += tw(t, 14, 700) + 34; }
    else { s += txt(x + 4, 555, t, { size:14, weight:500, fill:'#C4C8D0', anchor:'start' }); x += tw(t, 14, 500) + 26; }
  });
  return s;
}

SCENES.bluegreen = {
  file:'bluegreen_deploy.gif', w:1200, h:720, eb:'AIFFEL · Zero-downtime Deploy',
  title:'<b>블루그린 배포</b> · 두 벌 두고 한 번에 전환', legend:[['io','사용자 · 요청'],['llm','로드밸런서'],['code','서버']],
  frames:[
    { to:'블루', b:'on', g:null, p:0, n:'1/7', cap:'블루(v1) 묶음이 모든 요청을 받고 있다' },
    { to:'블루', b:'on', g:'idle', p:0, gs:'요청 0%', n:'2/7', cap:'그린 쪽에 <span class="k">v2</span>를 미리 다 띄운다 · 요청은 아직 0%' },
    { to:'블루', b:'on', g:'idle', p:0, gs:['확인 OK', 'pass'], n:'3/7', cap:'사용자 요청 없이 그린이 잘 도는지 먼저 확인한다' },
    { to:'그린', lb:'act', b:'dim', g:'hot', p:100, bs:'대기', n:'4/7', cap:'로드밸런서 설정 한 줄로 <span class="k">한 번에 전환</span>한다' },
    { to:'그린', b:'dim', g:'on', p:100, bs:'대기', gs:['오류 증가', 'fail'], n:'5/7', cap:'그런데 v2에서 문제가 보이면…' },
    { to:'블루', lb:'act', b:'hot', g:'dim', p:0, gs:'대기', n:'6/7', cap:'켜 둔 블루로 바로 되돌린다 (<span class="k">롤백</span>)' },
    { to:'그린', b:'dim', g:'on', p:100, bs:'롤백용 대기', note:'전환·롤백이 즉시 · 대신 서버가 두 배 필요', n:'끝', cap:'블루그린 배포: 두 벌을 두고 <span class="k">한 번에</span> 바꾼다' },
  ],
  draw(F) {
    const blue = t => ({ t, v:'v1', e:F.b, st:F.b === 'hot' ? 'act' : F.b === 'dim' ? 'ghost' : 'n', s:F.bs });
    const green = t => F.g ? { t, v:'v2', e:F.g, dash:F.g === 'idle', st:F.g === 'hot' ? 'act' : F.g === 'dim' ? 'ghost' : 'n', s:F.gs }
      : { t, ph:1, sub:'비어 있음' };
    return bluegreen_lay({ servers:[blue('서버 A'), blue('서버 B'), green('서버 C'), green('서버 D')], ratio:F.p, note:F.note,
      groups:[{ a:0, b:1, t:'블루 · v1' }, { a:2, b:3, t:'그린 · v2' }],
      lb:F.lb, lbSub:'upstream → ' + F.to });
  },
};
