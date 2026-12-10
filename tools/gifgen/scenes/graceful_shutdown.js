// shared layout for the 7-8 deploy scenes (rolling / bluegreen / canary / health_check / graceful_shutdown)
// user → load balancer → 4 server slots, plus a bottom row (traffic ratio bar or serving list)
const graceful_shutdown_SY = [170, 246, 356, 432], graceful_shutdown_LBC = 333;
function graceful_shutdown_lay(o) {
  let s = '';
  if (o.mode) s += txt(40, 142, o.mode, { size:16, weight:700, fill:o.modeCol || C.ink2, anchor:'start' });
  (o.groups || []).forEach(g => {
    const y0 = graceful_shutdown_SY[g.a] - 14, y1 = graceful_shutdown_SY[g.b] + 64 + 10;
    s += `<rect x="584" y="${y0}" width="576" height="${y1 - y0}" rx="12" fill="rgba(255,255,255,.5)" stroke="#B9BDC6" stroke-width="1.5" stroke-dasharray="6 4"/>`;
    s += txt(604, y0 + 5, g.t, { size:14, weight:700, fill:g.col || C.ink2, anchor:'start', halo:true });
  });
  const E = [{ p:[[170, graceful_shutdown_LBC], [230, graceful_shutdown_LBC]], st:o.ue || 'on' }];
  o.servers.forEach((sv, i) => {
    if (!sv || !sv.e) return;
    const cy = graceful_shutdown_SY[i] + 32;
    E.push({ p:[[410, graceful_shutdown_LBC], [500, cy], [600, cy]], st:sv.e, dash:sv.dash, lab:sv.lab ? { t:sv.lab, x:550, y:cy - 10 } : null });
  });
  s += edges(E);
  s += node({ x:40, y:graceful_shutdown_LBC - 38, w:130, h:76, t:'사용자', sub:'요청', fs:20, st:o.user || 'n' });
  s += node({ x:230, y:graceful_shutdown_LBC - 48, w:180, h:96, kind:'llm', t:'로드밸런서', sub:o.lbSub, subMono:o.lbMono, subSize:14, fs:20, st:o.lb || 'n' });
  o.servers.forEach((sv, i) => {
    if (!sv) return;
    const y = graceful_shutdown_SY[i], cy = y + 32;
    s += node({ x:600, y, w:260, h:64, kind:'code', t:sv.t, sub:sv.sub, subSize:13, bar:sv.bar, fs:18, st:sv.st, ph:sv.ph });
    if (sv.v) s += badge(880, cy, sv.v, sv.v === 'v2' ? 'pass' : 'warn', 'start');
    const sx = sv.v ? 938 : 880;
    if (sv.s) s += Array.isArray(sv.s) ? badge(sx, cy, sv.s[0], sv.s[1], 'start', 13) : txt(sx, cy + 5, sv.s, { size:15, weight:500, fill:C.ink2, anchor:'start' });
  });
  if (o.ratio != null) s += graceful_shutdown_ratio(o.ratio);
  if (o.serving) s += graceful_shutdown_serving(o.serving);
  if (o.note) s += txt(230, 604, o.note, { size:15, weight:500, fill:C.ink2, anchor:'start' });
  return s;
}
// traffic ratio bar: p = share of v2 in %
function graceful_shutdown_ratio(p) {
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
function graceful_shutdown_serving(list) {
  let s = txt(40, 556, '요청 받는 서버', { size:16, weight:700, fill:C.ink2, anchor:'start' }), x = 230;
  list.forEach(([t, on]) => {
    if (on) { s += badge(x, 550, t, 'pass', 'start', 14); x += tw(t, 14, 700) + 34; }
    else { s += txt(x + 4, 555, t, { size:14, weight:500, fill:'#C4C8D0', anchor:'start' }); x += tw(t, 14, 500) + 26; }
  });
  return s;
}

SCENES.graceful_shutdown = {
  file:'graceful_shutdown.gif', w:1200, h:720, eb:'AIFFEL · Zero-downtime Deploy',
  title:'<b>그레이스풀 셧다운</b> · 하던 요청을 마치고 끄기', legend:[['io','사용자 · 요청'],['llm','로드밸런서'],['code','서버']],
  frames:[
    { e:'on', k:3, st:'n', on:1, n:'1/7', cap:'서버 B가 시간이 걸리는 요청 하나를 처리하는 중' },
    { e:'on', k:3, st:'act', s:['SIGTERM', 'warn'], on:1, n:'2/7', cap:'B에 <span class="k">종료 신호(SIGTERM)</span>가 온다' },
    { e:'dim', k:5, st:'act', s:'새 요청 받지 않음', hot:1, n:'3/7', cap:'① 새 요청은 그만 받는다 · 새 요청은 A, C로' },
    { e:'dim', k:8, st:'act', s:['응답 보냄', 'pass'], n:'4/7', cap:'② 처리 중이던 요청은 <span class="k">끝까지 마친다</span>' },
    { e:'dim', k:8, st:'dim', s:'종료', n:'5/7', cap:'③ 하던 일이 다 끝나면 그때 끈다' },
    { e:'dim', k:3, st:'dim', s:['연결 끊김', 'fail'], cut:1, mode:'만약 바로 꺼 버리면', n:'6/7', cap:'바로 끄면 답을 보내던 도중 <span class="k">연결이 끊긴다</span>' },
    { e:'dim', k:8, st:'dim', s:'종료', note:'새 요청 그만 받기 → 처리 중인 요청 마치기 → 끄기', n:'끝', cap:'그레이스풀 셧다운: <span class="k">하던 요청을 마친 뒤</span> 끈다' },
  ],
  draw(F) {
    const o = F.hot ? 'hot' : 'on';
    const lab = F.k >= 8 && !F.cut ? '완료' : Math.round(F.k / 8 * 100) + '%';
    const b = { t:'서버 B', v:'v1', e:F.e, st:F.st, s:F.s, bar:{ n:8, k:F.k, mode:F.k >= 8 && !F.cut ? 'done' : 'run', label:F.cut ? '중단' : lab } };
    return graceful_shutdown_lay({ servers:[{ t:'서버 A', v:'v1', e:o, st:'n' }, b, { t:'서버 C', v:'v1', e:o, st:'n' }, null],
      serving:[['서버 A', 1], ['서버 B', !!F.on], ['서버 C', 1]], note:F.note,
      mode:F.mode, modeCol:C.red, lbSub:'서버 3대에 나눔' });
  },
};
