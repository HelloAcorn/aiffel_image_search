/* ---------- Human in the loop: 위험한 건만 사람이 승인 ---------- */
const hitl_REQ = [['R1', '환불 1만 원'], ['R2', '환불 31만 원'], ['R3', '환불 2만 원'], ['R4', '환불 45만 원']];
const hitl_ST = {
  wait:['대기', C.muted], auto:['자동 실행', C.navy], hold:['승인 대기 · 멈춤', C.red], ok:['승인 → 실행', C.navy], no:['거절 → 반려', C.ink2],
};

SCENES.hitl = {
  file:'human_in_the_loop.gif', w:1200, h:780, eb:'AIFFEL · HITL',
  title:'<b>Human in the loop</b> · 위험한 건만 사람이 승인', legend:[['llm','AI 판정'],['code','코드 · 실행'],['eval','사람 확인']],
  frames:(() => {
    const i = 'idle', o = 'on', h = 'hot';
    const E = (inn, ac, auto, toH, ap, rj) => ({ inn, ac, auto, toH, ap, rj });
    return [
      { c:['wait','wait','wait','wait'], e:E(i,i,i,i,i,i), s:{}, hc:0, n:'1/7', cap:'AI가 처리하되 <span class="k">위험한 건</span>에서만 사람에게 묻는다' },
      { c:['auto','wait','wait','wait'], cur:0, e:E(o,o,h,i,i,i), s:{ ai:'n', exe:'act' }, hc:0, n:'2/7', cap:'R1 (1만 원): 기준에 안 걸려 <span class="k">자동 실행</span>' },
      { c:['auto','hold','wait','wait'], cur:1, e:E(o,o,o,h,i,i), s:{ hum:'act' }, hold:'R2', hc:1, n:'3/7', cap:'R2 (31만 원): 기준에 걸려 사람 앞에서 <span class="k">멈춤</span> (interrupt)' },
      { c:['auto','hold','auto','wait'], cur:2, e:E(o,o,h,o,i,i), s:{ exe:'act' }, hold:'R2', hc:1, n:'4/7', cap:'R2가 기다리는 동안 R3는 <span class="k">자동</span>으로 끝남' },
      { c:['auto','ok','auto','wait'], cur:1, e:E(o,o,o,o,h,i), s:{ hum:'act', exe:'act' }, hc:1, n:'5/7', cap:'사람이 승인하면 멈춘 자리부터 <span class="k">이어서 실행</span> (resume)' },
      { c:['auto','ok','auto','no'], cur:3, e:E(o,o,o,o,o,h), s:{ hum:'act', rej:'act' }, hc:2, n:'6/7', cap:'R4 (45만 원): 사람이 거절하면 <span class="k">반려</span>, 돈은 나가지 않음' },
      { c:['auto','ok','auto','no'], e:E(o,o,o,o,o,o), s:{}, hc:2, n:'끝', cap:'위험한 건만 사람이 보고, 나머지는 <span class="k">자동</span>으로 처리' },
    ];
  })(),
  draw(F) {
    const st = F.s;
    // request list
    let s = `<rect x="50" y="150" width="232" height="400" rx="14" fill="rgba(255,255,255,.78)" stroke="#E3E5EA" stroke-width="1.5" filter="url(#sh)"/>`;
    s += txt(72, 186, '요청 4건', { size:19, weight:700, anchor:'start' });
    hitl_REQ.forEach(([id, t], j) => {
      const y = 208 + j * 82, cur = F.cur === j, [lab, col] = hitl_ST[F.c[j]];
      s += `<rect x="66" y="${y}" width="200" height="66" rx="10" fill="#fff" stroke="${cur ? C.red : '#CFD3DA'}" stroke-width="${cur ? 3 : 1.5}" filter="url(#${cur ? 'glow' : 'sh'})"/>`;
      s += txt(84, y + 28, id, { size:16, weight:700, fill:C.red, fam:MONO, anchor:'start' });
      s += txt(118, y + 28, t, { size:16, weight:700, anchor:'start' });
      s += txt(84, y + 52, lab, { size:14, weight:700, fill:col, anchor:'start' });
    });
    // graph
    s += edges([
      { p:[[282,355],[340,355]], st:F.e.inn },
      { p:[[500,355],[560,355]], st:F.e.ac },
      { p:[[740,355],[980,355]], st:F.e.auto, dash:1, lab:{ t:'안 걸림', x:860, y:341 } },
      { p:[[650,390],[650,470]], st:F.e.toH, dash:1, lab:{ t:'걸림', x:664, y:436, a:'start' } },
      { p:[[740,505],[1065,505],[1065,390]], st:F.e.ap, lab:{ t:'승인', x:900, y:491 } },
      { p:[[650,540],[650,600]], st:F.e.rj, lab:{ t:'거절', x:664, y:576, a:'start' } },
    ]);
    s += node({ x:340, y:320, w:160, h:70, kind:'llm', t:'AI 판정', sub:'환불 가능?', fs:19, st:st.ai || 'n' });
    s += node({ x:560, y:320, w:180, h:70, kind:'code', t:'멈춤 기준', sub:'10만 원 이상?', fs:19, st:st.crit || 'n' });
    s += node({ x:980, y:320, w:170, h:70, kind:'code', t:'실행', sub:'환불 집행', fs:19, st:st.exe || 'n' });
    s += node({ x:560, y:470, w:180, h:70, kind:'eval', t:'사람 확인', sub:'interrupt · 멈춤', fs:19, st:st.hum || 'n' });
    s += node({ x:590, y:600, w:120, h:48, t:'반려', fs:17, st:st.rej || 'n' });
    if (F.hold) s += badge(470, 505, F.hold + ' 승인 대기', 'warn', 'middle', 14);
    s += txt(1000, 616, `사람이 본 건: <tspan fill="${C.red}" font-weight="900">${F.hc}건</tspan> / 4건`, { size:21, weight:700, raw:1 });
    s += txt(1000, 644, '나머지는 기다리지 않고 자동 처리', { size:14.5, fill:C.ink2 });
    return s;
  },
};
