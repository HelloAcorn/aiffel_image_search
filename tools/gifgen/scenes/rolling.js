// shared layout for the 7-8 deploy scenes (rolling / bluegreen / canary / health_check / graceful_shutdown)
// user → load balancer → 4 server slots, plus a bottom row (traffic ratio bar or serving list)
const rolling_SY = [170, 246, 356, 432], rolling_LBC = 333;
function rolling_lay(o) {
  let s = '';
  if (o.mode) s += txt(40, 142, o.mode, { size:16, weight:700, fill:o.modeCol || C.ink2, anchor:'start' });
  (o.groups || []).forEach(g => {
    const y0 = rolling_SY[g.a] - 14, y1 = rolling_SY[g.b] + 64 + 10;
    s += `<rect x="584" y="${y0}" width="576" height="${y1 - y0}" rx="12" fill="rgba(255,255,255,.5)" stroke="#B9BDC6" stroke-width="1.5" stroke-dasharray="6 4"/>`;
    s += txt(604, y0 + 5, g.t, { size:14, weight:700, fill:g.col || C.ink2, anchor:'start', halo:true });
  });
  const E = [{ p:[[170, rolling_LBC], [230, rolling_LBC]], st:o.ue || 'on' }];
  o.servers.forEach((sv, i) => {
    if (!sv || !sv.e) return;
    const cy = rolling_SY[i] + 32;
    E.push({ p:[[410, rolling_LBC], [500, cy], [600, cy]], st:sv.e, dash:sv.dash, lab:sv.lab ? { t:sv.lab, x:550, y:cy - 10 } : null });
  });
  s += edges(E);
  s += node({ x:40, y:rolling_LBC - 38, w:130, h:76, t:'사용자', sub:'요청', fs:20, st:o.user || 'n' });
  s += node({ x:230, y:rolling_LBC - 48, w:180, h:96, kind:'llm', t:'로드밸런서', sub:o.lbSub, subMono:o.lbMono, subSize:14, fs:20, st:o.lb || 'n' });
  o.servers.forEach((sv, i) => {
    if (!sv) return;
    const y = rolling_SY[i], cy = y + 32;
    s += node({ x:600, y, w:260, h:64, kind:'code', t:sv.t, sub:sv.sub, subSize:13, bar:sv.bar, fs:18, st:sv.st, ph:sv.ph });
    if (sv.v) s += badge(880, cy, sv.v, sv.v === 'v2' ? 'pass' : 'warn', 'start');
    const sx = sv.v ? 938 : 880;
    if (sv.s) s += Array.isArray(sv.s) ? badge(sx, cy, sv.s[0], sv.s[1], 'start', 13) : txt(sx, cy + 5, sv.s, { size:15, weight:500, fill:C.ink2, anchor:'start' });
  });
  if (o.ratio != null) s += rolling_ratio(o.ratio);
  if (o.serving) s += rolling_serving(o.serving);
  if (o.note) s += txt(230, 604, o.note, { size:15, weight:500, fill:C.ink2, anchor:'start' });
  return s;
}
// traffic ratio bar: p = share of v2 in %
function rolling_ratio(p) {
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
function rolling_serving(list) {
  let s = txt(40, 556, '요청 받는 서버', { size:16, weight:700, fill:C.ink2, anchor:'start' }), x = 230;
  list.forEach(([t, on]) => {
    if (on) { s += badge(x, 550, t, 'pass', 'start', 14); x += tw(t, 14, 700) + 34; }
    else { s += txt(x + 4, 555, t, { size:14, weight:500, fill:'#C4C8D0', anchor:'start' }); x += tw(t, 14, 500) + 26; }
  });
  return s;
}

// one server: v = version, m = on (serving) | hot (just started serving) | out (taken out, being replaced)
function rolling_sv(t, v, m) {
  if (m === 'out') return { t, ph:1, sub:'v2로 교체 중', e:'dim', s:['빼는 중', 'warn'] };
  return { t, v, e:m, st:m === 'hot' ? 'act' : 'n' };
}
SCENES.rolling = {
  file:'rolling_deploy.gif', w:1200, h:720, eb:'AIFFEL · Zero-downtime Deploy',
  title:'<b>롤링 배포</b> · 한 대씩 새 버전으로', legend:[['io','사용자 · 요청'],['llm','로드밸런서'],['code','서버']],
  frames:[
    { sv:[['v1','on'],['v1','on'],['v1','on'],['v1','on']], p:0, n:'1/8', cap:'서버 4대가 모두 v1으로 요청을 받는다' },
    { sv:[['v1','out'],['v1','on'],['v1','on'],['v1','on']], p:0, n:'2/8', cap:'서버 A를 로드밸런서에서 빼고 <span class="k">v2로 교체</span>한다' },
    { sv:[['v2','hot'],['v1','on'],['v1','on'],['v1','on']], p:25, n:'3/8', cap:'A가 v2로 돌아와 다시 요청을 받는다' },
    { sv:[['v2','on'],['v1','out'],['v1','on'],['v1','on']], p:33, n:'4/8', cap:'다음은 서버 B 차례 · 나머지 3대가 요청을 나눠 받는다' },
    { sv:[['v2','on'],['v2','hot'],['v1','on'],['v1','on']], p:50, n:'5/8', cap:'B도 v2로 · 이 동안은 <span class="k">v1과 v2가 함께</span> 응답한다' },
    { sv:[['v2','on'],['v2','on'],['v2','hot'],['v1','on']], p:75, n:'6/8', cap:'C도 같은 순서로 빼고, 바꾸고, 다시 넣는다' },
    { sv:[['v2','on'],['v2','on'],['v2','on'],['v2','hot']], p:100, n:'7/8', cap:'마지막 D까지 바꾸면 v2 100%' },
    { sv:[['v2','on'],['v2','on'],['v2','on'],['v2','on']], p:100, note:'서버를 더 두지 않아도 됨 · 바꾸는 동안 두 버전이 섞임', n:'끝', cap:'롤링 배포: 서버를 <span class="k">한 대씩</span> 새 버전으로 바꾼다' },
  ],
  draw(F) {
    return rolling_lay({ servers:F.sv.map(([v, m], i) => rolling_sv('서버 ' + 'ABCD'[i], v, m)), ratio:F.p, note:F.note,
      lbSub:'서버 4대에 나눔' });
  },
};
