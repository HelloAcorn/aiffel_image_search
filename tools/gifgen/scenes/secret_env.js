/* ---------- Secret Manager vs 환경변수 (정지 이미지 1장) ---------- */
SCENES.secret_env = {
  file:'secret_vs_env.png', w:1200, h:740, eb:'AIFFEL · Secret Manager',
  title:'<b>Secret Manager</b> vs 환경변수 · 키 값이 남는 곳', legend:[['code','Secret Manager'],['llm','앱 · 서비스']],
  frames:[
    { n:'', cap:'Secret Manager에 두면 서비스에는 <span class="k">이름만</span> 남고 키 값은 한 곳에만 있다' },
  ],
  draw() {
    const T = 168, H = 352;
    let s = txt(40, 146, '앱은 두 방식 모두 LLM_API_KEY 환경변수를 읽는다 · 다른 건 키 값이 어디에 기록되느냐', { size:16, weight:500, fill:C.ink2, anchor:'start' });
    const panel = (x, t, sub, bd) => `<rect x="${x}" y="${T}" width="540" height="${H}" rx="14" fill="rgba(255,255,255,.85)" stroke="${bd}" stroke-width="2" filter="url(#sh)"/>` +
      txt(x + 26, T + 38, t, { size:20, weight:700, anchor:'start' }) + txt(x + 26, T + 62, sub, { size:14.5, weight:500, fill:C.ink2, anchor:'start' });
    s += panel(40, '일반 환경변수로 넣기', '배포 명령에 키 값을 그대로 적음', C.red);
    s += panel(620, 'Secret Manager 참조로 넣기', '키는 Secret Manager에, 서비스엔 이름만', C.navy);
    s += badge(505, T + 32, '값이 그대로', 'fail', 'middle', 13);
    s += badge(1110, T + 32, '이름만', 'pass', 'middle', 13);

    // mock "서비스 설정 화면" box
    const screen = (x, key, val, col, note) => {
      let r = `<rect x="${x + 26}" y="${T + 82}" width="488" height="74" rx="10" fill="#F8F9FB" stroke="#E3E5EA" stroke-width="1.5"/>`;
      r += txt(x + 42, T + 106, '서비스 설정 화면 · 리비전 상세', { size:13, weight:500, fill:C.muted, anchor:'start' });
      r += txt(x + 42, T + 138, `${key} <tspan fill="${C.muted}">=</tspan> <tspan fill="${col}" font-weight="700">${val}</tspan>`, { size:17, weight:500, fam:MONO, anchor:'start', raw:1 });
      r += txt(x + 500, T + 106, note, { size:13, weight:700, fill:col, anchor:'end' });
      return r;
    };
    s += screen(40, 'LLM_API_KEY', 'sk-proj-Abc1…9xyz', C.red, '누구나 읽힘');
    s += screen(620, 'LLM_API_KEY', 'llm-api-key:latest', C.navy, '참조 이름');

    // rows
    const rows = (x, list, col) => list.map(([k, v, c], i) => {
      const y = T + 200 + i * 48;
      return `<line x1="${x + 26}" y1="${y - 24}" x2="${x + 514}" y2="${y - 24}" stroke="#E6E8EE" stroke-width="1.2"/>` +
        txt(x + 26, y + 4, k, { size:15, weight:500, fill:C.ink2, anchor:'start' }) +
        txt(x + 196, y + 4, v, { size:15.5, weight:c ? 700 : 500, fill:c ? col : C.ink, anchor:'start' });
    }).join('');
    s += rows(40, [
      ['리비전 기록', '키를 바꿔도 옛 리비전마다 옛 키가 남음', 1],
      ['명령 · 대화 기록', '배포 명령에 키 값이 들어감', 1],
      ['키를 읽을 수 있는 쪽', '프로젝트를 볼 수 있는 모든 사람', 0],
    ], C.red);
    s += rows(620, [
      ['리비전 기록', '이름만 남음 · 교체는 새 버전 추가', 1],
      ['명령 · 대화 기록', '이름만 다룸 · 값은 콘솔에서 직접 입력', 1],
      ['키를 읽을 수 있는 쪽', '읽기 권한을 받은 서비스 계정만', 0],
    ], C.navy);

    // bottom flow: how the secret reaches the app
    const Y = 548, bh = 64;
    s += edges([
      { p:[[400, Y + bh / 2], [470, Y + bh / 2]], st:'on' },
      { p:[[790, Y + bh / 2], [860, Y + bh / 2]], st:'on' },
    ]);
    s += txt(435, Y + 14, '읽기 권한', { size:13, weight:700, fill:C.ink2, halo:true });
    s += txt(825, Y + 14, '환경변수로', { size:13, weight:700, fill:C.ink2, halo:true });
    s += node({ x:80, y:Y, w:320, h:bh, kind:'code', t:'Secret Manager', sub:'llm-api-key', subMono:1, fs:19, subSize:14 });
    s += node({ x:470, y:Y, w:320, h:bh, kind:'io', t:'인스턴스 시작', sub:'Cloud Run이 이름으로 값을 가져옴', fs:19, subSize:13.5 });
    s += node({ x:860, y:Y, w:260, h:bh, kind:'llm', t:'앱', sub:'LLM_API_KEY 를 읽음 (로컬과 같음)', fs:19, subSize:13 });
    return s;
  },
};
