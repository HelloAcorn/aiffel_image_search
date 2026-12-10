/* ---------- 이중화: 서버 한 대 / 액티브-스탠바이 / 액티브-액티브에서 하나가 고장 나면 ---------- */
function redundancy_panel(x, t, sub, note) {
  return `<rect x="${x}" y="140" width="360" height="470" rx="14" fill="rgba(255,255,255,.78)" stroke="#E3E5EA" stroke-width="1.5" filter="url(#sh)"/>` +
    txt(x + 24, 178, t, { size:20, weight:700, anchor:'start' }) + txt(x + 24, 202, sub, { size:13.5, weight:500, fill:C.ink2, anchor:'start' }) +
    `<line x1="${x + 24}" y1="556" x2="${x + 336}" y2="556" stroke="#E3E5EA" stroke-width="1.2"/>` +
    txt(x + 24, 584, note, { size:14, weight:500, fill:C.ink2, anchor:'start' });
}
// server box; fail = dimmed with a red '고장' badge
function redundancy_srv(x, y, t, sub, st, fail) {
  if (!fail) return node({ x, y, w:150, h:60, kind:'code', t, sub, fs:17, subSize:12.5, st });
  return node({ x, y, w:150, h:60, kind:'code', t:'', st:'dim' }) +
    txt(x + 75, y + 26, t, { size:16, weight:700, fill:C.muted }) + badge(x + 75, y + 43, '고장', 'fail', 'middle', 12);
}

SCENES.redundancy = {
  file:'redundancy.gif', w:1200, h:720, eb:'AIFFEL · Redundancy',
  title:'<b>이중화</b> · 서버 하나가 고장 나면 요청은 어디로', legend:[['io','사용자'],['code','서버']],
  frames:[
    { f:0, n:'1/6', cap:'같은 서비스를 <span class="k">세 가지 구성</span>으로 운영' },
    { f:1, n:'2/6', cap:'각 구성에서 서버 하나가 <span class="k">고장</span>' },
    { f:1, a:1, n:'3/6', cap:'서버 한 대: 요청을 받을 곳이 없어 <span class="k">서비스 중단</span>' },
    { f:1, a:1, b:1, n:'4/6', cap:'액티브-스탠바이: 고장을 감지하고 <span class="k">예비 서버</span>가 넘겨받음' },
    { f:1, a:1, b:1, c:1, n:'5/6', cap:'액티브-액티브: 남은 서버들이 <span class="k">몫을 나눠</span> 맡음' },
    { f:1, a:1, b:2, c:2, n:'끝', cap:'같은 일을 하는 서버를 하나 더 두기 = <span class="k">이중화</span>' },
  ],
  draw(F) {
    const P = [40, 420, 800], UY = 380;
    let s = redundancy_panel(P[0], '서버 한 대', '서버가 멈추면 서비스도 멈춘다', '서버 자체가 단일 장애점(SPOF)') +
      redundancy_panel(P[1], '액티브-스탠바이', '한 대가 일하고, 한 대는 기다린다', '장애 감지 → 장애 조치(failover)') +
      redundancy_panel(P[2], '액티브-액티브', '모두 함께 일하다 몫을 나눠 맡는다', '평소에도 일을 나눠 낭비가 적다');
    const E = [], fe = (x, y) => [[x + 124, UY], [x + 160, UY], [x + 160, y], [x + 186, y]];
    // panel 1
    E.push({ p:fe(P[0], UY), st:F.f ? (F.a ? 'hot' : 'dim') : 'on' });
    // panel 2: main 320, standby 440
    E.push({ p:fe(P[1], 320), st:F.f ? 'dim' : 'on' });
    E.push({ p:fe(P[1], 440), st:F.b === 1 ? 'hot' : F.b ? 'on' : 'idle', dash:1 });
    // panel 3: 280, 380, 480
    [270, 370, 470].forEach((y, j) => E.push({ p:fe(P[2], y), st:j === 1 && F.f ? 'dim' : F.c === 1 ? 'hot' : 'on' }));
    s += edges(E);
    P.forEach(x => s += node({ x:x + 24, y:UY - 24, w:100, h:48, t:'사용자', fs:16 }));
    // panel 1
    s += redundancy_srv(P[0] + 186, UY - 30, '서버', '혼자 응답', 'n', F.f);
    if (F.a) s += badge(P[0] + 180, 528, '서비스 중단', 'fail', 'middle', 15);
    // panel 2
    s += redundancy_srv(P[1] + 186, 290, '주 서버', '응답 중', 'n', F.f);
    s += redundancy_srv(P[1] + 186, 410, '예비 서버', F.b ? '넘겨받아 응답' : '대기 중', F.b === 1 ? 'act' : F.b ? 'n' : 'ghost', 0);
    if (F.b) s += badge(P[1] + 180, 528, '계속 응답', 'pass', 'middle', 15);
    // panel 3
    ['서버 1', '서버 2', '서버 3'].forEach((t, j) =>
      s += redundancy_srv(P[2] + 186, [240, 340, 440][j], t, F.c ? '나눠 맡음' : '응답 중', F.c === 1 ? 'act' : 'n', j === 1 && F.f));
    if (F.c) s += badge(P[2] + 180, 528, '계속 응답', 'pass', 'middle', 15);
    return s;
  },
};
