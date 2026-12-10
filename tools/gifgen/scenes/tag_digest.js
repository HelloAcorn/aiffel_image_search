/* ---------- 태그 vs 다이제스트 (정지 이미지 1장) ---------- */
SCENES.tag_digest = {
  file:'tag_vs_digest.png', w:1200, h:760, eb:'AIFFEL · Image Name',
  title:'<b>태그</b> vs 다이제스트 · 이미지 이름 읽기', legend:[['code','이미지'],['io','이름 부분']],
  frames:[
    { n:'', cap:'태그는 옮겨 붙는 <span class="k">이름표</span>, 다이제스트는 내용에서 나온 고유값' },
  ],
  draw() {
    let s = txt(40, 146, '이미지 이름 = 네 부분을 / 로 잇고, : 뒤에 태그를 붙인다', { size:16, weight:500, fill:C.ink2, anchor:'start' });
    // image name chips
    const parts = [
      ['us-central1-docker.pkg.dev', '레지스트리', '리전 + Artifact Registry'],
      ['<프로젝트 ID>', '프로젝트', '내 Google Cloud 프로젝트'],
      ['my-repo', '저장소', '이미지를 모아 두는 곳'],
      ['my-app', '이미지 이름', '서비스 하나의 이미지'],
      ['v1', '태그', '사람이 붙이는 이름'],
    ];
    const fs = 17, pad = 18, sep = 30, Y = 172;
    const ws = parts.map(([c, l, d]) => Math.max(tw(c, fs, 700, "'JetBrains Mono'") + pad * 2, tw(d, 13, 500) + 16, 110));
    const total = ws.reduce((a, b) => a + b, 0) + sep * (parts.length - 1);
    let x = (1200 - total) / 2;
    parts.forEach(([c, l, d], i) => {
      const w = ws[i], tag = i === 4;
      s += `<rect x="${x}" y="${Y}" width="${w}" height="44" rx="8" fill="${tag ? C.pink : '#fff'}" stroke="${tag ? C.red : '#CFD3DA'}" stroke-width="${tag ? 2.4 : 1.5}" filter="url(#sh)"/>`;
      s += txt(x + w / 2, Y + 28, c, { size:fs, weight:700, fam:MONO, fill:tag ? C.red : C.ink });
      s += txt(x + w / 2, Y + 72, l, { size:16, weight:700, fill:tag ? C.red : C.ink });
      s += txt(x + w / 2, Y + 94, d, { size:13, weight:500, fill:C.ink2 });
      if (i < parts.length - 1) s += txt(x + w + sep / 2, Y + 30, i === 3 ? ':' : '/', { size:24, weight:700, fam:MONO, fill:i === 3 ? C.red : C.muted });
      x += w + sep;
    });

    // lower panel: tag moves, digest stays
    const T = 312, H = 324;
    s += `<rect x="40" y="${T}" width="1120" height="${H}" rx="14" fill="rgba(255,255,255,.85)" stroke="#E3E5EA" stroke-width="1.5" filter="url(#sh)"/>`;
    s += txt(66, T + 36, '새 이미지를 같은 태그로 올리면', { size:18, weight:700, anchor:'start' });
    const A = { x:90, y:T + 116, w:250, h:96 }, B = { x:420, y:T + 116, w:250, h:96 };
    // tag pills: old position (dashed ghost) and new position
    const pill = (cx, y, ghost) => {
      const w = tw('my-app:latest', 15, 700, "'JetBrains Mono'") + 28;
      return `<rect x="${cx - w / 2}" y="${y - 15}" width="${w}" height="30" rx="15" fill="${ghost ? '#fff' : C.red}" stroke="${ghost ? '#B9BDC6' : C.red}" stroke-width="1.5"${ghost ? ' stroke-dasharray="5 4"' : ''}/>` +
        txt(cx, y + 5, 'my-app:latest', { size:15, weight:700, fam:MONO, fill:ghost ? C.muted : '#fff' });
    };
    const ay = T + 84;
    s += edges([
      { p:[[A.x + A.w / 2, ay + 15], [A.x + A.w / 2, A.y]], st:'dim', arrow:false, dash:1 },
      { p:[[B.x + B.w / 2, ay + 15], [B.x + B.w / 2, B.y]], st:'on' },
      { p:[[A.x + A.w / 2 + 92, ay], [B.x + B.w / 2 - 92, ay]], st:'hot', dash:1, lab:{ t:'옮겨 붙음', x:(A.x + A.w + B.x) / 2, y:ay - 12 } },
    ]);
    s += pill(A.x + A.w / 2, ay, true) + pill(B.x + B.w / 2, ay, false);
    s += node({ ...A, kind:'code', t:'어제 만든 이미지', sub:'코드 A', fs:18, subSize:14, st:'ghost' });
    s += node({ ...B, kind:'code', t:'오늘 만든 이미지', sub:'코드 B', fs:18, subSize:14 });
    // digests stay with their images
    [[A, 'sha256:9c4e…'], [B, 'sha256:71ab…']].forEach(([N, d]) => {
      s += `<rect x="${N.x + 20}" y="${N.y + N.h + 14}" width="${N.w - 40}" height="30" rx="6" fill="#E9EEF7" stroke="#A9BBDA" stroke-width="1.2"/>`;
      s += txt(N.x + N.w / 2, N.y + N.h + 34, d, { size:15, weight:700, fam:MONO, fill:C.navy });
    });
    s += txt(380, T + H - 34, '다이제스트는 각 이미지에 고정 · 옮겨 가지 않음', { size:13.5, weight:500, fill:C.ink2 });

    // right: comparison notes
    const nx = 730;
    s += `<line x1="${nx - 24}" y1="${T + 60}" x2="${nx - 24}" y2="${T + H - 30}" stroke="#E6E8EE" stroke-width="1.5"/>`;
    const block = (y, head, code, col, lines) => {
      let r = txt(nx, y, `${head} <tspan font-family="${MONO}" font-size="15" fill="${C.ink2}">${code}</tspan>`, { size:19, weight:700, fill:col, anchor:'start', raw:1 });
      lines.forEach((l, i) => r += `<rect x="${nx + 2}" y="${y + 22 + i * 28}" width="7" height="7" rx="2" fill="${col}"/>` +
        txt(nx + 18, y + 30 + i * 28, l, { size:15, weight:500, fill:C.ink, anchor:'start' }));
      return r;
    };
    s += block(T + 84, '태그', 'latest · v1 · 커밋 SHA', C.red, ['사람이 붙이는 이름표', '다른 이미지로 옮겨 붙일 수 있음', '이름만 보고 어떤 코드인지 모를 수 있음']);
    s += block(T + 216, '다이제스트', 'sha256:…', C.navy, ['이미지 내용에서 계산된 고유값', '바뀌지 않음 · @sha256:… 로 정확히 하나']);
    return s;
  },
};
