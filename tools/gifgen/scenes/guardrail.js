/* ---------- 가드레일 (guardrail): 답변 속 숫자의 출처 검사 ---------- */
// one line of text with inline number chips. parts: strings and {n, st:'n'|'ok'|'bad'}
function guardrail_line(x, y, parts, size = 18) {
  let s = '', cx = x;
  parts.forEach(p => {
    if (typeof p === 'string') { s += txt(cx, y, p, { size, weight:500, anchor:'start' }); cx += tw(p, size, 500); return; }
    const w = tw(p.n, size, 700, "'JetBrains Mono'") + 16;
    const S = { n:['#fff', '#CFD3DA', C.ink], ok:[KIND.code.fill, KIND.code.bd, C.navy], bad:[C.red, C.red, '#fff'] }[p.st || 'n'];
    s += `<rect x="${cx + 2}" y="${y - size - 2}" width="${w}" height="${size + 12}" rx="6" fill="${S[0]}" stroke="${S[1]}" stroke-width="1.5"/>`;
    s += txt(cx + 2 + w / 2, y - 1, p.n, { size:size - 1, weight:700, fill:S[2], fam:MONO });
    cx += w + 4;
  });
  return s;
}

SCENES.guardrail = {
  file:'guardrail.gif', w:1200, h:740, eb:'AIFFEL · Guardrail',
  title:'<b>가드레일</b> · 답변을 내보내기 전에 검사', legend:[['llm','LLM 호출'],['code','코드 · 도구'],['eval','가드레일']],
  frames:(() => {
    const o = 'on', h = 'hot', i = 'idle';
    const E = (q, t, l, p, f) => ({ e:{ q, t, l, p, f } });
    return [
      { ...E(i,i,i,i,i), n:'1/9', cap:'답변을 고객에게 보내기 전에 <span class="k">가드레일</span>이 한 번 더 검사' },
      { ...E(h,i,i,i,i), s:{ tool:'act' }, tool:1, n:'2/9', cap:'도구로 상품 정보를 <span class="k">조회</span>한다' },
      { ...E(o,h,i,i,i), s:{ llm:'act' }, tool:1, ans:'good', n:'3/9', cap:'LLM이 조회 결과를 보고 <span class="k">답변</span>을 쓴다' },
      { ...E(o,o,h,i,i), s:{ gr:'act' }, tool:1, ans:'good', chk:1, n:'4/9', cap:'답변 속 숫자마다 <span class="k">조회 결과에 있는지</span> 확인' },
      { ...E(o,o,o,h,i), s:{ ok:'done' }, tool:1, ans:'good', chk:1, vd:'PASS', n:'5/9', cap:'숫자 모두 출처가 있으니 <span class="k">통과</span> → 고객에게 전달' },
      { ...E(o,h,i,i,i), s:{ llm:'act' }, tool:1, ans:'bad', n:'6/9', cap:'그런데 LLM이 <span class="k">40,000원</span>이라고 썼다면?' },
      { ...E(o,o,h,i,i), s:{ gr:'act' }, tool:1, ans:'bad', chk:1, n:'7/9', cap:'40,000은 조회 결과 어디에도 <span class="k">없다</span>' },
      { ...E(o,o,o,i,h), s:{ ng:'act' }, tool:1, ans:'bad', chk:1, vd:'FAIL', n:'8/9', cap:'위반이면 보내지 않고 <span class="k">다시 생성</span>하거나 상담원에게 넘긴다' },
      { ...E(o,o,o,i,o), s:{}, tool:1, ans:'bad', chk:1, vd:'FAIL', n:'끝', cap:'문장이 그럴듯해도 숫자의 <span class="k">출처</span>가 없으면 내보내지 않는다' },
    ];
  })(),
  draw(F) {
    const Y = 172, H = 76, cy = Y + H / 2, st = F.s || {};
    let s = edges([
      { p:[[190,cy],[240,cy]], st:F.e.q },
      { p:[[410,cy],[460,cy]], st:F.e.t },
      { p:[[630,cy],[680,cy]], st:F.e.l },
      { p:[[860,cy],[905,cy],[905,166],[950,166]], st:F.e.p, lab:{ t:'통과', x:918, y:150, a:'start' } },
      { p:[[860,cy],[905,cy],[905,256],[950,256]], st:F.e.f, dash:1, lab:{ t:'위반', x:918, y:282, a:'start' } },
    ]);
    s += node({ x:60, y:Y, w:130, h:H, t:'질문', fs:19 });
    s += node({ x:240, y:Y, w:170, h:H, kind:'code', t:'도구 조회', sub:'상품 정보', fs:19, st:st.tool || 'n' });
    s += node({ x:460, y:Y, w:170, h:H, kind:'llm', t:'답변 생성', sub:'LLM', fs:19, st:st.llm || 'n' });
    s += node({ x:680, y:Y, w:180, h:H, kind:'eval', t:'가드레일', sub:'숫자 출처 검사', fs:19, st:st.gr || 'n' });
    s += node({ x:950, y:140, w:200, h:52, t:'고객에게 전달', fs:17, st:st.ok || (F.vd === 'FAIL' ? 'dim' : 'n') });
    s += node({ x:950, y:230, w:200, h:52, kind:'code', t:'재생성 · 상담원 이관', fs:16, st:st.ng || (F.vd === 'PASS' ? 'dim' : 'n') });

    // lower cards
    const T = 340, CH = 250;
    const card = (x, w, t, sub) => `<rect x="${x}" y="${T}" width="${w}" height="${CH}" rx="14" fill="rgba(255,255,255,.85)" stroke="#E3E5EA" stroke-width="1.5" filter="url(#sh)"/>` +
      txt(x + 24, T + 38, t, { size:19, weight:700, anchor:'start' }) + txt(x + 24, T + 62, sub, { size:14, fill:C.ink2, anchor:'start' });
    s += card(60, 300, '① 조회 결과', '도구가 돌려준 값') + card(390, 440, '② 답변', 'LLM이 쓴 문장') + card(860, 290, '③ 숫자 검사', '답변 속 숫자가 ①에 있나?');
    // ① tool result
    if (F.tool) {
      [['무료배송 기준', '100000'], ['배송비', '2500']].forEach(([k, v], j) => {
        const y = T + 112 + j * 48;
        s += txt(84, y, k, { size:17, fill:C.ink2, anchor:'start' });
        s += txt(336, y, v, { size:19, weight:700, fill:C.navy, fam:MONO, anchor:'end' });
      });
    } else s += txt(210, T + 140, '아직 없음', { size:16, fill:C.muted });
    // ② answer
    const nums = F.ans === 'bad' ? [['40,000', false], ['2,500', true]] : [['100,000', true], ['2,500', true]];
    const cs = ok => F.chk ? (ok ? 'ok' : 'bad') : 'n';
    if (F.ans) {
      s += guardrail_line(414, T + 120, ['"무료배송은 ', { n:nums[0][0], st:cs(nums[0][1]) }, '원 이상 구매 시,']);
      s += guardrail_line(414, T + 166, ['배송비는 ', { n:nums[1][0], st:cs(nums[1][1]) }, '원입니다."']);
    } else s += txt(610, T + 140, '아직 없음', { size:16, fill:C.muted });
    // ③ check
    if (F.chk) {
      nums.forEach(([n, ok], j) => {
        const y = T + 114 + j * 46;
        s += txt(884, y, n, { size:18, weight:700, fill:ok ? C.navy : C.red, fam:MONO, anchor:'start' });
        s += badge(1080, y - 6, ok ? '①에 있음' : '출처 없음', ok ? 'pass' : 'fail', 'middle', 13);
      });
    } else s += txt(1005, T + 140, '대기', { size:16, fill:C.muted });
    if (F.vd) s += badge(1005, T + 214, F.vd === 'PASS' ? 'PASS · 내보냄' : 'FAIL · 차단', F.vd === 'PASS' ? 'pass' : 'fail', 'middle', 15);
    return s;
  },
};
