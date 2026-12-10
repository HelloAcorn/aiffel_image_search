/* ---------- 이미지 vs 컨테이너 (정지 이미지 1장) ---------- */
SCENES.image_container = {
  file:'image_vs_container.png', w:1200, h:740, eb:'AIFFEL · Docker',
  title:'<b>이미지</b> vs 컨테이너', legend:[['code','이미지'],['worker','컨테이너']],
  frames:[
    { n:'', cap:'이미지는 바뀌지 않는 <span class="k">틀</span>이고, 컨테이너는 그 틀로 실행한 것이다' },
  ],
  draw() {
    let s = txt(40, 146, '이미지 하나로 컨테이너를 여러 개 실행할 수 있다', { size:16, weight:500, fill:C.ink2, anchor:'start' });
    // image (left)
    const ix = 60, iy = 176, iw = 400, ih = 344;
    const items = ['운영체제 기본 파일', 'Python', '라이브러리', '앱 코드', '시작 명령'];
    let ex = txt(ix + 28, iy + 92, 'my-app:v1', { size:22, weight:700, fam:MONO, anchor:'start' });
    items.forEach((t, i) => {
      const y = iy + 136 + i * 34;
      ex += `<rect x="${ix + 30}" y="${y - 11}" width="8" height="8" rx="2" fill="${C.navy}"/>` + txt(ix + 50, y - 2, t, { size:16, weight:500, fill:C.ink, anchor:'start' });
    });
    ex += txt(ix + 28, iy + ih - 22, '만든 뒤에는 바뀌지 않음 · 시크릿은 넣지 않음', { size:13.5, weight:500, fill:C.ink2, anchor:'start' });
    s += node({ x:ix, y:iy, w:iw, h:ih, kind:'code', t:'', rx:14, extra:ex });
    s += badge(ix + 28, iy + 40, '이미지 · 실행 틀', 'pass', 'start', 14);

    // containers (right)
    const cx = 760, cw = 380, ch = 92, cys = [176, 302, 428];
    s += edges(cys.map(y => ({ p:[[ix + iw, iy + ih / 2], [600, iy + ih / 2], [600, y + ch / 2], [cx, y + ch / 2]], st:'on' })));
    s += txt(530, iy + ih / 2 - 14, 'docker run', { size:17, weight:700, fam:MONO, fill:C.red, halo:true });
    s += txt(530, iy + ih / 2 + 30, '실행할 때', { size:13, weight:500, fill:C.ink2, halo:true });
    s += txt(530, iy + ih / 2 + 48, '환경변수 · 포트', { size:13, weight:500, fill:C.ink2, halo:true });
    cys.forEach((y, i) => s += node({ x:cx, y, w:cw, h:ch, kind:'worker', t:'컨테이너 ' + (i + 1), sub:'실행 중 · 자기 메모리와 파일 변경을 따로 가짐', fs:20, subSize:13.5 }));

    // Cloud Run mapping
    const by = 552;
    s += `<rect x="40" y="${by}" width="1120" height="74" rx="12" fill="#fff" stroke="#E3E5EA" stroke-width="1.5" filter="url(#sh)"/>`;
    s += `<rect x="40" y="${by}" width="6" height="74" rx="3" fill="${C.navy}"/>`;
    s += txt(70, by + 44, 'Cloud Run에서는', { size:18, weight:700, anchor:'start' });
    s += txt(260, by + 44, `<tspan fill="${C.navy}" font-weight="700">리비전</tspan> = 이미지 + 설정(환경변수, 요청 타임아웃 등)`, { size:17, weight:500, anchor:'start', raw:1 });
    s += txt(760, by + 44, `<tspan fill="${C.red}" font-weight="700">인스턴스</tspan> = 리비전으로 실행 중인 컨테이너`, { size:17, weight:500, anchor:'start', raw:1 });
    return s;
  },
};
