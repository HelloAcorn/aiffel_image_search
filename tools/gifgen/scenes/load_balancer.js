/* ---------- 로드밸런서: 주소 하나로 받아 서버 여러 대에 나누기 (라운드 로빈) ---------- */
const load_balancer_CY = i => 192 + i * 68;    // request chip centers
const load_balancer_SY = [220, 362, 504];      // server centers

SCENES.load_balancer = {
  file:'load_balancer.gif', w:1200, h:680, eb:'AIFFEL · Load Balancer',
  title:'<b>로드밸런서</b> · 주소 하나로 받아 서버 여러 대에 나누기', legend:[['io','사용자 요청'],['llm','로드밸런서'],['code','서버']],
  frames:[
    { go:[], sent:0, cnt:[0,0,0], next:0, n:'1/8', cap:'사용자는 <span class="k">주소 하나</span>만 안다 · 뒤에는 서버 3대' },
    { go:[[0,0]], sent:0, cnt:[1,0,0], next:1, n:'2/8', cap:'요청 1 → 로드밸런서가 <span class="k">서버 1</span>로 보냄' },
    { go:[[1,1]], sent:1, cnt:[1,1,0], next:2, n:'3/8', cap:'요청 2 → 다음 차례인 <span class="k">서버 2</span>로' },
    { go:[[2,2]], sent:2, cnt:[1,1,1], next:0, n:'4/8', cap:'요청 3 → <span class="k">서버 3</span>으로' },
    { go:[[3,0]], sent:3, cnt:[2,1,1], next:1, n:'5/8', cap:'요청 4 → 다시 서버 1부터 = <span class="k">라운드 로빈</span>' },
    { go:[], back:[3,0], sent:3, cnt:[2,1,1], next:1, n:'6/8', cap:'서버의 응답은 <span class="k">로드밸런서</span>가 받아 사용자에게 돌려줌' },
    { go:[[4,1],[5,2]], sent:4, cnt:[2,2,2], next:0, n:'7/8', cap:'요청 5 · 6도 서버 2 · 3으로 <span class="k">차례대로</span>' },
    { go:[], sent:6, cnt:[2,2,2], next:0, end:1, n:'끝', cap:'<span class="k">로드밸런서</span>: 주소 하나로 받아 서버 여러 대에 고르게 나눔' },
  ],
  draw(F) {
    const LX = 470, LW = 260, MY = 362, cy = load_balancer_CY, SY = load_balancer_SY;
    const cur = new Set(F.go.map(g => g[0])), tgt = new Set(F.go.map(g => g[1]));
    const E = [];
    for (let i = 0; i < 6; i++) E.push({ p:[[220,cy(i)],[300,cy(i)],[300,MY],[LX,MY]], st:cur.has(i) ? 'hot' : i < F.sent ? 'on' : 'idle' });
    SY.forEach((y, j) => E.push({ p:[[LX + LW,MY],[810,MY],[810,y],[900,y]], st:tgt.has(j) ? 'hot' : F.cnt[j] ? 'on' : 'idle' }));
    if (F.back) {
      const [r, sv] = F.back, y = SY[sv];
      E.push({ p:[[900,y + 16],[826,y + 16],[826,MY + 18],[LX + LW,MY + 18]], st:'hot', dash:1, lab:{ t:'응답', x:862, y:y + 40 } });
      E.push({ p:[[LX,MY + 18],[316,MY + 18],[316,cy(r) + 10],[220,cy(r) + 10]], st:'hot', dash:1, lab:{ t:'응답', x:390, y:MY + 46 } });
    }
    let s = edges(E);
    s += txt(145, 150, '사용자 요청', { size:14, weight:700, fill:C.ink2 });
    for (let i = 0; i < 6; i++)
      s += node({ x:70, y:cy(i) - 22, w:150, h:44, t:`요청 ${i + 1}`, fs:16, st:cur.has(i) || (F.back && F.back[0] === i) ? 'act' : i < F.sent && !F.end ? 'dim' : 'n' });
    s += node({ x:LX, y:MY - 55, w:LW, h:110, kind:'llm', t:'로드밸런서', sub:'api.myapp.com', subMono:1, subSize:14, fs:22, st:F.go.length ? 'act' : 'n' });
    s += txt(LX + LW / 2, MY - 76, '사용자가 아는 주소는 여기', { size:13.5, fill:C.muted });
    s += txt(LX + LW / 2, MY + 90, '규칙: 라운드 로빈 1 → 2 → 3 → 1', { size:15, weight:700, fill:C.ink2 });
    if (!F.end) s += txt(LX + LW / 2, MY + 116, `다음 차례: 서버 ${F.next + 1}`, { size:15, weight:700, fill:C.red });
    SY.forEach((y, j) => s += node({ x:900, y:y - 45, w:230, h:90, kind:'code', t:`서버 ${j + 1}`, sub:`처리 ${F.cnt[j]}건`, fs:20, subSize:14, st:tgt.has(j) ? 'act' : 'n' }));
    return s;
  },
};
