/* ---------- CI/CD: push 한 번이 어디서 어떻게 배포되나 ---------- */
function cicd_panel(x, w, t, sub, on) {
  return `<rect x="${x}" y="140" width="${w}" height="470" rx="14" fill="rgba(255,255,255,.78)" stroke="${on ? C.red : '#E3E5EA'}" stroke-width="${on ? 2.5 : 1.5}" filter="url(#sh)"/>` +
    txt(x + 22, 176, t, { size:19, weight:700, anchor:'start', fill:on ? C.red : C.ink }) +
    txt(x + 22, 199, sub, { size:13.5, weight:500, fill:C.ink2, anchor:'start' });
}

SCENES.cicd = {
  file:'cicd.gif', w:1200, h:720, eb:'AIFFEL · CI/CD',
  title:'<b>CI/CD</b> · push 하나로 테스트부터 배포까지', legend:[['io','사람 · 사용자'],['llm','GitHub Actions'],['code','코드 · 서버']],
  frames:(() => {
    const B0 = [[0],[0],[0],[0]];
    const base = { z:-1, e:{}, s:{}, b:B0, ver:'v1 · 지금 버전' };
    const D = [8,'done'];
    return [
      { ...base, rg:1, n:'1/9', cap:'push 한 번이 <span class="k">네 곳</span>을 거쳐 서비스까지 간다' },
      { ...base, rg:1, z:0, e:{ ed:'on', pr:'hot' }, s:{ push:'act', repo:'act' }, n:'2/9', cap:'내 컴퓨터에서 <span class="k">git push</span> (또는 PR 머지) → main에 커밋 도착' },
      { ...base, rg:1, z:1, e:{ ed:'on', pr:'on', ra:'hot' }, s:{ act:'act' }, n:'3/9', cap:'<span class="k">GitHub Actions</span>가 main의 새 커밋을 감지' },
      { ...base, z:2, e:{ ed:'on', pr:'on', ra:'on', ar:'hot' }, s:{ s1:'act' }, b:[[4,'run'],[0],[0],[0]], n:'4/9', cap:'GitHub이 빈 리눅스 VM(<span class="k">러너</span>)을 빌려 코드를 받음' },
      { ...base, z:2, e:{ ed:'on', pr:'on', ra:'on', ar:'on', s12:'hot' }, s:{ s2:'act' }, b:[D,[4,'run'],[0],[0]], n:'5/9', cap:'러너에서 테스트 실행 = <span class="k">CI</span> (실패하면 여기서 멈춤)' },
      { ...base, z:2, e:{ ed:'on', pr:'on', ra:'on', ar:'on', s12:'on', s23:'hot' }, s:{ s3:'act' }, b:[D,D,[4,'run'],[0]], n:'6/9', cap:'테스트를 통과하면 서버에 올릴 이미지로 <span class="k">빌드</span>' },
      { ...base, z:3, e:{ ed:'on', pr:'on', ra:'on', ar:'on', s12:'on', s23:'on', s34:'on', dep:'hot' }, s:{ s4:'act', srv:'act' }, b:[D,D,D,[5,'run']], ver:'v2 올리는 중…', n:'7/9', cap:'빌드한 결과를 클라우드 서버에 올림 = <span class="k">CD</span>' },
      { ...base, z:3, e:{ ed:'on', pr:'on', ra:'on', ar:'on', s12:'on', s23:'on', s34:'on', dep:'on', usr:'hot' }, s:{ user:'act' }, b:[D,D,D,D], ver:'v2 · 새 버전', url:1, n:'8/9', cap:'같은 서비스 URL로 접속하면 이제 <span class="k">새 버전</span>이 응답' },
      { ...base, e:{ ed:'on', pr:'on', ra:'on', ar:'on', s12:'on', s23:'on', s34:'on', dep:'on', usr:'on' }, b:[D,D,D,D], ver:'v2 · 새 버전', url:1, gone:1, n:'끝', cap:'내가 한 일은 <span class="k">push</span> 하나 · 나머지는 러너가 자동으로' },
    ];
  })(),
  draw(F) {
    const X = [40, 326, 612, 898], W = 262, cx = X.map(x => x + W / 2);
    let s = cicd_panel(X[0], W, '① 내 컴퓨터', '개발자의 로컬 환경', F.z === 0) +
      cicd_panel(X[1], W, '② GitHub', '저장소 + Actions', F.z === 1) +
      cicd_panel(X[2], W, '③ 러너', 'GitHub이 빌려 준 임시 VM', F.z === 2) +
      cicd_panel(X[3], W, '④ 클라우드 서버', '서비스가 실제로 도는 곳', F.z === 3);
    const e = k => F.e[k] || 'idle', st = (k, d = 'n') => F.s[k] || d;
    const SY = [250, 330, 410, 490];  // runner step centers
    s += edges([
      { p:[[cx[0],306],[cx[0],360]], st:e('ed') },
      { p:[[cx[0] + 100,388],[313,388],[313,278],[cx[1] - 100,278]], st:e('pr') },
      { p:[[cx[1],306],[cx[1],360]], st:e('ra') },
      { p:[[cx[1] + 100,388],[599,388],[599,SY[0]],[cx[2] - 95,SY[0]]], st:e('ar'), dash:1 },
      { p:[[cx[2],SY[0] + 31],[cx[2],SY[1] - 31]], st:e('s12') },
      { p:[[cx[2],SY[1] + 31],[cx[2],SY[2] - 31]], st:e('s23') },
      { p:[[cx[2],SY[2] + 31],[cx[2],SY[3] - 31]], st:e('s34') },
      { p:[[cx[2] + 95,SY[3]],[885,SY[3]],[885,285],[cx[3] - 100,285]], st:e('dep') },
      { p:[[cx[3],446],[cx[3],320]], st:e('usr') },
    ]);
    // ① local
    s += node({ x:cx[0] - 100, y:250, w:200, h:56, t:'코드 수정', fs:18 });
    s += node({ x:cx[0] - 100, y:360, w:200, h:56, kind:'code', t:'git push', fs:18, st:st('push') });
    s += txt(cx[0], 470, '여기서 하는 일은', { size:14, fill:C.muted }) + txt(cx[0], 492, '여기까지', { size:14, fill:C.muted });
    // ② GitHub
    s += node({ x:cx[1] - 100, y:250, w:200, h:56, kind:'code', t:'저장소', sub:'main 브랜치', fs:18, st:st('repo') });
    s += node({ x:cx[1] - 100, y:360, w:200, h:56, kind:'llm', t:'GitHub Actions', sub:'.github/workflows/*.yml', subMono:1, subSize:11.5, fs:17, st:st('act') });
    s += txt(cx[1], 470, '새 커밋이 오면', { size:14, fill:C.muted }) + txt(cx[1], 492, '워크플로를 시작', { size:14, fill:C.muted });
    // ③ runner
    [['코드 받기','s1'],['테스트 · CI','s2'],['빌드','s3'],['배포 · CD','s4']].forEach(([t, k], j) => {
      const b = F.b[j];
      s += node({ x:cx[2] - 95, y:SY[j] - 31, w:190, h:62, kind:'code', t, fs:17, st:st(k, b[0] ? 'n' : 'ghost'), bar:{ n:8, k:b[0], mode:b[1] || 'run' } });
    });
    if (F.gone) s += txt(cx[2], 566, '끝나면 VM은 지워짐', { size:14, weight:700, fill:C.red });
    // ④ cloud
    s += node({ x:cx[3] - 100, y:250, w:200, h:70, kind:'code', t:'서비스', sub:F.ver, fs:19, subSize:13.5, st:st('srv') });
    s += txt(cx[3], 372, 'https://my-app.example.com', { size:12.5, weight:500, fill:F.url ? C.navy : C.ink2, fam:MONO });
    s += txt(cx[3], 394, 'URL은 그대로', { size:13, fill:C.muted });
    s += node({ x:cx[3] - 60, y:446, w:120, h:46, t:'사용자', fs:17, st:st('user') });
    return s;
  },
};
