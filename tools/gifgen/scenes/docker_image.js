/* ---------- 이미지 (정지 PNG): Dockerfile → build → 이미지 → 레지스트리 ---------- */
SCENES.docker_image = {
  file:'docker_image.png', w:1200, h:700, eb:'AIFFEL · Docker',
  title:'<b>이미지</b> · 실행에 필요한 것을 묶은 틀', legend:[['code','이미지'],['io','파일 · 저장소']],
  frames:[
    { n:'', cap:'이미지 = 앱 실행에 필요한 것을 묶어 둔 <span class="k">바뀌지 않는 틀</span>' },
  ],
  draw() {
    let s = txt(40, 146, 'Dockerfile에 적은 순서대로 쌓아서 이미지 하나를 만든다', { size:16, weight:500, fill:C.ink2, anchor:'start' });
    const Y = 180, H = 300;
    // Dockerfile
    const dl = [['FROM python:3.12-slim', 0], ['WORKDIR /app', -1], ['COPY requirements.txt .', -1], ['RUN pip install -r requirements.txt', 1], ['COPY . .', 2], ['CMD ["python", "app.py"]', 3]];
    s += `<rect x="50" y="${Y}" width="390" height="${H}" rx="12" fill="#fff" stroke="#CFD3DA" stroke-width="1.5" filter="url(#sh)"/>`;
    s += txt(72, Y + 34, 'Dockerfile', { size:15, weight:700, fam:MONO, fill:C.ink2, anchor:'start' });
    s += `<line x1="66" y1="${Y + 50}" x2="424" y2="${Y + 50}" stroke="#E3E5EA" stroke-width="1.5"/>`;
    dl.forEach(([l, k], i) => s += txt(72, Y + 86 + i * 34, l, { size:13.5, weight:500, fam:MONO, fill:k >= 0 ? C.ink : C.muted, anchor:'start' }));
    // build arrow
    s += edges([{ p:[[440, Y + H / 2], [548, Y + H / 2]], st:'on' }]);
    s += txt(494, Y + H / 2 - 14, 'docker build', { size:14, weight:700, fam:MONO, fill:C.red, halo:true });
    // image with stacked layers (bottom = first line)
    const ix = 550, iw = 360;
    s += node({ x:ix, y:Y, w:iw, h:H, kind:'code', t:'', rx:14 });
    s += txt(ix + 24, Y + 38, 'my-app:v1', { size:21, weight:700, fam:MONO, anchor:'start' });
    s += badge(ix + iw - 24 - (tw('읽기 전용', 13) + 22), Y + 32, '읽기 전용', 'pass', 'start', 13);
    const layers = [['시작 명령', 'CMD'], ['앱 코드', 'COPY'], ['라이브러리', 'RUN pip'], ['Python · 기본 OS', 'FROM']];
    layers.forEach(([t, k], i) => {
      const ly = Y + 64 + i * 56;
      s += `<rect x="${ix + 22}" y="${ly}" width="${iw - 44}" height="46" rx="8" fill="#fff" stroke="#A9BBDA" stroke-width="1.5"/>`;
      s += txt(ix + 42, ly + 29, t, { size:16, weight:700, anchor:'start' });
      s += txt(ix + iw - 40, ly + 29, k, { size:13, weight:700, fam:MONO, fill:C.navy, anchor:'end' });
    });
    // push to registry
    s += edges([{ p:[[ix + iw, Y + H / 2], [978, Y + H / 2]], st:'on' }]);
    s += txt(945, Y + H / 2 - 14, 'push', { size:14, weight:700, fam:MONO, fill:C.red, halo:true });
    s += node({ x:980, y:Y + H / 2 - 60, w:180, h:120, t:'레지스트리', sub:'이미지 저장소', fs:19, subSize:13.5 });
    s += txt(1070, Y + H / 2 + 84, 'Artifact Registry', { size:12.5, weight:500, fill:C.muted, fam:MONO });
    s += txt(1070, Y + H / 2 + 102, 'Docker Hub', { size:12.5, weight:500, fill:C.muted, fam:MONO });
    // properties
    const py = 512, props = [['한 번 만들면 바뀌지 않는다', '고치려면 새로 빌드'], ['어디서 실행해도 같은 환경', '내 노트북 = 서버'], ['태그로 버전을 구분한다', 'my-app:v1 · v2']];
    props.forEach(([a, b], i) => {
      const x = 40 + i * 380;
      s += `<rect x="${x}" y="${py}" width="360" height="72" rx="12" fill="#fff" stroke="#E3E5EA" stroke-width="1.5" filter="url(#sh)"/>`;
      s += `<rect x="${x}" y="${py}" width="6" height="72" rx="3" fill="${C.navy}"/>`;
      s += txt(x + 26, py + 32, a, { size:17, weight:700, anchor:'start' });
      s += txt(x + 26, py + 56, b, { size:13.5, weight:500, fill:C.ink2, anchor:'start' });
    });
    return s;
  },
};
