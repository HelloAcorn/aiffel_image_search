/* ---------- GitHub Actions 워크플로: yml 한 줄이 무엇을 일으키나 ---------- */
const gha_workflow_LINES = [
  'name: deploy',
  'on:',
  '  push:',
  '    branches: [main]',
  'jobs:',
  '  deploy:',
  '    runs-on: ubuntu-latest',
  '    steps:',
  '      - uses: actions/checkout@v4',
  '      - uses: actions/setup-python@v5',
  '      - run: pip install -r requirements.txt',
  '      - run: pytest',
  '      - run: ./deploy.sh',
];
const gha_workflow_STEPS = [['checkout', '코드 받기', 8], ['setup-python', '파이썬 설치', 9], ['pip install', '패키지 설치', 10], ['pytest', '테스트', 11], ['./deploy.sh', '배포', 12]];
const gha_workflow_ly = k => 214 + k * 29;  // baseline of yml line k

SCENES.gha_workflow = {
  file:'github_actions_workflow.gif', w:1200, h:720, eb:'AIFFEL · GitHub Actions',
  title:'<b>GitHub Actions</b> · 워크플로 yml 한 줄씩 읽기', legend:[['io','이벤트'],['code','러너 · step']],
  frames:[
    { hl:[], k:-1, n:'1/9', cap:'yml 파일 하나가 <span class="k">언제 · 어디서 · 무엇을</span> 할지 정한다' },
    { hl:[1,2,3], k:-1, trig:'act', to:'trig', n:'2/9', cap:'<span class="k">on: push</span> → main에 커밋이 들어오면 워크플로 시작' },
    { hl:[4,5,6], k:-1, run:1, to:'run', n:'3/9', cap:'<span class="k">runs-on</span> → GitHub이 빈 우분투 VM(러너)을 하나 빌려 줌' },
    { hl:[7,8], k:0, run:1, to:0, n:'4/9', cap:'<span class="k">steps</span>는 위에서부터 · checkout으로 저장소 코드를 VM에 받음' },
    { hl:[9], k:1, run:1, to:1, n:'5/9', cap:'setup-python → 빈 VM에 <span class="k">파이썬</span>을 설치' },
    { hl:[10], k:2, run:1, to:2, n:'6/9', cap:'run: pip install → 필요한 <span class="k">패키지</span> 설치' },
    { hl:[11], k:3, run:1, to:3, fail:1, n:'7/9', cap:'run: pytest → <span class="k">테스트</span> · 실패하면 여기서 멈추고 배포 안 함' },
    { hl:[12], k:4, run:1, to:4, n:'8/9', cap:'run: ./deploy.sh → 통과한 코드만 서버에 <span class="k">배포</span>' },
    { hl:[], k:5, run:1, gone:1, n:'끝', cap:'yml 한 줄 = 러너가 할 일 하나 · 끝나면 <span class="k">VM은 지워짐</span>' },
  ],
  draw(F) {
    let s = '';
    // left: code card
    s += `<rect x="40" y="140" width="540" height="470" rx="14" fill="#fff" stroke="#E3E5EA" stroke-width="1.5" filter="url(#sh)"/>`;
    s += txt(64, 178, '.github/workflows/deploy.yml', { size:14, weight:700, fill:C.ink2, anchor:'start', fam:MONO });
    s += `<line x1="56" y1="192" x2="564" y2="192" stroke="#E3E5EA" stroke-width="1.2"/>`;
    gha_workflow_LINES.forEach((l, k) => {
      const y = gha_workflow_ly(k), on = F.hl.includes(k);
      if (on) s += `<rect x="52" y="${y - 20}" width="516" height="28" rx="5" fill="${C.pink}"/><rect x="52" y="${y - 20}" width="4" height="28" rx="2" fill="${C.red}"/>`;
      const ind = l.length - l.trimStart().length;
      s += txt(92 + ind * tw(' ', 15.5, 500, "'JetBrains Mono'"), y, l.trimStart(), { size:15.5, weight:on ? 700 : 500, fill:on ? C.ink : (F.hl.length ? C.muted : C.ink), anchor:'start', fam:MONO });
      s += txt(80, y, String(k + 1), { size:12, weight:500, fill:'#C4C8D0', anchor:'end', fam:MONO });
    });
    // right: what it causes
    const tx = 890, RY = 252, rowY = j => 312 + j * 52;
    const E = [{ p:[[tx,200],[tx,RY]], st:F.trig ? 'hot' : F.run ? 'on' : 'idle' }];
    if (F.to !== undefined) {
      const y0 = gha_workflow_ly(F.hl[F.hl.length - 1]) - 6;
      const ty = F.to === 'trig' ? 175 : F.to === 'run' ? RY + 30 : rowY(F.to) + 21;
      const tx0 = F.to === 'trig' ? 760 : F.to === 'run' ? 640 : 666;
      E.push({ p:[[572,y0],[608,y0],[608,ty],[tx0,ty]], st:'hot', dash:1 });
    }
    // runner box
    const rb = F.run ? (F.to === 'run' ? C.red : '#A9BBDA') : '#C4C8D0';
    s += `<rect x="640" y="${RY}" width="500" height="330" rx="14" fill="${F.run ? (F.gone ? 'rgba(233,238,247,.45)' : '#F4F7FC') : 'rgba(255,255,255,.55)'}" stroke="${rb}" stroke-width="${F.to === 'run' ? 3 : 1.6}"${F.run && !F.gone ? '' : ' stroke-dasharray="7 5"'}/>`;
    s += txt(664, RY + 34, '러너', { size:18, weight:700, anchor:'start', fill:F.run ? C.ink : C.muted });
    s += txt(712, RY + 34, 'ubuntu-latest', { size:15, weight:700, anchor:'start', fam:MONO, fill:F.run ? C.navy : C.muted });
    s += txt(1116, RY + 34, F.run ? 'GitHub이 빌려 준 빈 VM' : '아직 없음', { size:13, weight:500, anchor:'end', fill:C.ink2 });
    gha_workflow_STEPS.forEach(([key, ko], j) => {
      const y = rowY(j), cur = F.k === j, done = j < F.k;
      const stt = !F.run ? 'dim' : cur ? 'act' : done ? 'n' : 'ghost';
      s += node({ x:666, y, w:448, h:42, kind:'code', t:'', st:stt, extra:
        txt(684, y + 27, `${j + 1}`, { size:13, weight:700, fill:C.muted, anchor:'start', fam:MONO }) +
        txt(708, y + 27, key, { size:15, weight:700, fill:C.ink, anchor:'start', fam:MONO }) +
        txt(860, y + 27, ko, { size:15, weight:500, fill:C.ink2, anchor:'start' }) });
      if (done) s += badge(1060, y + 21, '완료', 'pass', 'middle', 12.5);
      if (cur) s += badge(1060, y + 21, '실행 중', 'fail', 'middle', 12.5);
    });
    if (F.fail) s += badge(890, RY + 330 + 22, '실패하면 다음 step은 실행 안 함', 'warn', 'middle', 13);
    if (F.gone) s += badge(890, RY + 330 + 22, '작업 끝 → VM 삭제', 'pass', 'middle', 13);
    s += edges(E);
    // trigger event
    s += node({ x:760, y:150, w:260, h:50, t:'main에 push', sub:'GitHub 이벤트', fs:17, subSize:12, st:F.trig || 'n' });
    return s;
  },
};
