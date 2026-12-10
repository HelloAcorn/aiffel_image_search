/* ---------- 증강된 LLM (정지 이미지 1장) ---------- */
SCENES.augmented_llm = {
  file:'augmented_llm.png', w:1200, h:720, eb:'AIFFEL · 6-1 LangGraph',
  title:'<b>증강된 LLM</b> · Augmented LLM', legend:[['llm','LLM'],['code','검색 · 도구 · 메모리'],['io','입력 · 출력']],
  frames:[
    { n:'', cap:'LLM에 검색 · 도구 · 메모리를 붙인 <span class="k">증강된 LLM</span>이 에이전트의 최소 단위' },
  ],
  draw() {
    const LY = 186, LH = 96, MY = 452, MH = 88;
    let s = txt(40, 146, 'LLM이 필요할 때 스스로 꺼내 쓰는 세 가지 기능', { size:17, weight:500, fill:C.ink2, anchor:'start' });
    // group frame around the three add-ons
    s += `<rect x="190" y="${MY - 40}" width="820" height="${MH + 112}" rx="14" fill="rgba(255,255,255,.6)" stroke="#CFD3DA" stroke-width="1.5" stroke-dasharray="6 4"/>`;
    s += txt(990, MY + MH + 62, '붙이는 기능 (augmentation)', { size:13.5, weight:700, fill:C.muted, anchor:'end' });
    const M = [
      { cx:360, t:'검색', sub:'Retrieval', down:'질의', up:'문서', note:'모르는 정보 찾기' },
      { cx:600, t:'도구', sub:'Tools', down:'호출', up:'결과', note:'바깥 세계에 행동하기' },
      { cx:840, t:'메모리', sub:'Memory', down:'쓰기', up:'읽기', note:'이전 내용 기억하기' },
    ];
    const E = [{ p:[[210, LY + LH / 2],[330, LY + LH / 2]], st:'on' }, { p:[[870, LY + LH / 2],[990, LY + LH / 2]], st:'on' }];
    M.forEach(m => {
      E.push({ p:[[m.cx - 16, LY + LH],[m.cx - 16, MY]], st:'on' }, { p:[[m.cx + 16, MY],[m.cx + 16, LY + LH]], st:'on' });
    });
    s += edges(E);
    M.forEach(m => {
      const my = (LY + LH + MY) / 2 + 2;
      s += txt(m.cx - 26, my, m.down + ' ↓', { size:15, weight:700, fill:C.ink2, anchor:'end', halo:true });
      s += txt(m.cx + 26, my, '↑ ' + m.up, { size:15, weight:700, fill:C.ink2, anchor:'start', halo:true });
      s += node({ x:m.cx - 105, y:MY, w:210, h:MH, kind:'code', t:m.t, sub:m.sub, fs:22, subSize:14, subMono:1 });
      s += txt(m.cx, MY + MH + 30, m.note, { size:15, weight:500, fill:C.ink2 });
    });
    s += node({ x:90, y:LY + LH / 2 - 28, w:120, h:56, t:'In', fs:20 });
    s += node({ x:990, y:LY + LH / 2 - 28, w:120, h:56, t:'Out', fs:20 });
    s += node({ x:330, y:LY, w:540, h:LH, kind:'llm', t:'LLM', sub:'무엇이 필요한지 판단하고 답을 만든다', fs:28, subSize:15 });
    return s;
  },
};
