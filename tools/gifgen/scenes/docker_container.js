/* ---------- 컨테이너 (정지 PNG): 이미지를 실행한 것 ---------- */
SCENES.docker_container = {
  file:'docker_container.png', w:1200, h:700, eb:'AIFFEL · Docker',
  title:'<b>컨테이너</b> · 이미지를 실행한 것', legend:[['code','이미지 (읽기 전용)'],['llm','쓰기 레이어']],
  frames:[
    { n:'', cap:'컨테이너 = 이미지 위에서 <span class="k">실행 중인</span> 앱, 지우면 실행 중 생긴 변경도 사라진다' },
  ],
  draw() {
    let s = txt(40, 146, '같은 이미지로 컨테이너를 여러 개 띄울 수 있고, 각자 따로 돌아간다', { size:16, weight:500, fill:C.ink2, anchor:'start' });
    const Y = 180, H = 300;
    // image
    s += node({ x:50, y:Y + 70, w:250, h:160, kind:'code', t:'my-app:v1', sub:'이미지 · 읽기 전용', fs:20, subSize:14, rx:14 });
    // run arrow
    s += edges([{ p:[[300, Y + H / 2], [478, Y + H / 2]], st:'on' }]);
    s += txt(389, Y + H / 2 - 14, 'docker run', { size:14, weight:700, fam:MONO, fill:C.red, halo:true });
    s += txt(389, Y + H / 2 + 28, '실행할 때 정함', { size:13, weight:500, fill:C.ink2, halo:true });
    s += txt(389, Y + H / 2 + 46, '환경변수 · 포트', { size:13, weight:700, fill:C.ink, halo:true });
    // two shadow cards behind = "여러 개"
    const cx = 480, cw = 680;
    [2, 1].forEach(k => s += `<rect x="${cx + k * 12}" y="${Y - k * 10}" width="${cw - 24}" height="${H}" rx="14" fill="#fff" stroke="#E3E5EA" stroke-width="1.5"/>`);
    // container
    s += `<rect x="${cx}" y="${Y}" width="${cw - 24}" height="${H}" rx="14" fill="#fff" stroke="${C.soft}" stroke-width="2.5" filter="url(#sh)"/>`;
    s += txt(cx + 26, Y + 40, '컨테이너 1', { size:21, weight:700, anchor:'start' });
    s += badge(cx + 150, Y + 33, '실행 중', 'sub', 'start', 13);
    // layer stack (left half)
    const lx = cx + 26, lw = 330;
    s += `<rect x="${lx}" y="${Y + 66}" width="${lw}" height="60" rx="8" fill="${C.pink}" stroke="${C.pinkbd}" stroke-width="1.5"/>`;
    s += txt(lx + 18, Y + 92, '쓰기 레이어', { size:16, weight:700, anchor:'start' });
    s += txt(lx + 18, Y + 113, '실행 중 생긴 파일 · 로그 · 임시 데이터', { size:13, weight:500, fill:'#B4585B', anchor:'start' });
    s += `<rect x="${lx}" y="${Y + 136}" width="${lw}" height="140" rx="8" fill="${KIND.code.fill}" stroke="${KIND.code.bd}" stroke-width="1.5" stroke-dasharray="6 4"/>`;
    s += txt(lx + 18, Y + 164, '이미지 레이어', { size:16, weight:700, anchor:'start' });
    s += txt(lx + 18, Y + 185, '이미지를 그대로 씀 · 고치지 않음', { size:13, weight:500, fill:'#4F6A9C', anchor:'start' });
    ['시작 명령 · 앱 코드', '라이브러리 · Python · OS'].forEach((t, i) =>
      s += `<rect x="${lx + 16}" y="${Y + 202 + i * 34}" width="${lw - 32}" height="26" rx="6" fill="#fff" stroke="#A9BBDA"/>` +
        txt(lx + 30, Y + 220 + i * 34, t, { size:13, weight:500, anchor:'start' }));
    // runtime facts (right half)
    const rx = lx + lw + 30;
    [['프로세스', 'python app.py'], ['환경변수', 'LLM_API_KEY=…'], ['포트', '8080'], ['메모리 · 파일', '컨테이너마다 따로']].forEach(([k, v], i) => {
      const y = Y + 90 + i * 50;
      s += txt(rx, y, k, { size:13, weight:700, fill:C.muted, anchor:'start' });
      s += txt(rx, y + 22, v, { size:15.5, weight:700, fam:i < 3 ? MONO : SANS, anchor:'start' });
    });
    // properties
    const py = 512, props = [['이미지 하나로 여러 개 실행', '서로의 메모리 · 파일을 모름'], ['지우면 쓰기 레이어도 사라짐', '남길 데이터는 DB · 스토리지에'], ['Cloud Run의 인스턴스', '= 실행 중인 컨테이너']];
    props.forEach(([a, b], i) => {
      const x = 40 + i * 380;
      s += `<rect x="${x}" y="${py}" width="360" height="72" rx="12" fill="#fff" stroke="#E3E5EA" stroke-width="1.5" filter="url(#sh)"/>`;
      s += `<rect x="${x}" y="${py}" width="6" height="72" rx="3" fill="${C.red}"/>`;
      s += txt(x + 26, py + 32, a, { size:17, weight:700, anchor:'start' });
      s += txt(x + 26, py + 56, b, { size:13.5, weight:500, fill:C.ink2, anchor:'start' });
    });
    return s;
  },
};
