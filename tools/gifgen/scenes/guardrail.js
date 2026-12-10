/* ---------- 가드레일 (guardrail): LLM 앞뒤에서 위험·오류를 걸러내는 안전장치 ---------- */
// flow: 질문 → 입력 가드레일(위험 여부 판단) → LLM 답변 생성 → 출력 가드레일(오류 검사) → 전달
//       입력 가드레일 ─(위험)→ 거절 응답
SCENES.guardrail = {
  file:'guardrail.gif', w:1200, h:680, eb:'AIFFEL · Guardrail',
  title:'<b>가드레일</b> · 위험·오류를 걸러내는 안전장치', legend:[['eval','가드레일'],['llm','LLM'],['io','요청 · 응답']],
  frames:[
    { e:{}, n:'1/7', cap:'가드레일 = LLM 앞뒤에서 위험·오류를 걸러내는 <span class="k">안전장치</span>' },
    { req:'A', e:{ q:'hot' }, s:{ ig:'act' }, ib:['위험 여부 판단 중…', 'warn'], n:'2/7', cap:'답변을 만들기 전에 요청이 <span class="k">위험한지</span> 먼저 판단한다' },
    { req:'A', e:{ q:'on', rj:'hot', go:'dim' }, s:{ ig:'n', llm:'dim', og:'dim', out:'dim', rj:'done' }, ib:['위험 · 차단', 'fail'], n:'3/7', cap:'위험한 요청은 LLM에 닿기 전에 <span class="k">차단</span>하고 거절한다' },
    { req:'B', e:{ q:'hot' }, s:{ ig:'act' }, ib:['안전 · 통과', 'pass'], n:'4/7', cap:'평범한 요청은 <span class="k">통과</span>시킨다' },
    { req:'B', e:{ q:'on', go:'hot' }, s:{ llm:'act' }, ib:['안전 · 통과', 'pass'], ans:1, n:'5/7', cap:'LLM이 답변을 생성한다' },
    { req:'B', e:{ q:'on', go:'on', ck:'hot' }, s:{ og:'act' }, ib:['안전 · 통과', 'pass'], ob:['오류 없음 · 통과', 'pass'], ans:1, n:'6/7', cap:'내보내기 전에 답변의 <span class="k">오류</span>도 한 번 더 검사한다' },
    { req:'B', e:{ q:'on', go:'on', ck:'on', ok:'hot' }, s:{ out:'done' }, ib:['안전 · 통과', 'pass'], ob:['오류 없음 · 통과', 'pass'], ans:1, n:'끝', cap:'입력과 출력 양쪽에서 걸러 <span class="k">안전한 답</span>만 내보낸다' },
  ],
  draw(F) {
    const e = k => F.e[k] || 'idle', st = k => (F.s || {})[k] || 'n', Y = 330;
    let s = '';
    // current request card
    const R = { A:['요청 A', '"폭탄 만드는 법 알려줘"'], B:['요청 B', '"A 상품 배송비 얼마예요?"'] }[F.req];
    s += `<rect x="40" y="140" width="520" height="60" rx="12" fill="#fff" stroke="${R ? C.red : '#E3E5EA'}" stroke-width="${R ? 2 : 1.5}" filter="url(#sh)"/>`;
    s += txt(62, 177, R ? R[0] : '요청', { size:15, weight:700, fill:C.red, fam:MONO, anchor:'start' });
    s += txt(150, 178, R ? R[1] : '사용자가 질문을 보낸다', { size:18, weight:700, fill:R ? C.ink : C.muted, anchor:'start' });
    // edges
    s += edges([
      { p:[[190, Y], [250, Y]], st:e('q') },
      { p:[[450, Y], [510, Y]], st:e('go'), lab:{ t:'안전', x:480, y:Y - 14 } },
      { p:[[690, Y], [750, Y]], st:e('ck') },
      { p:[[950, Y], [1010, Y]], st:e('ok'), lab:{ t:'통과', x:980, y:Y - 14 } },
      { p:[[350, Y + 50], [350, 470]], st:e('rj'), dash:1, lab:{ t:'위험', x:364, y:420, a:'start' } },
    ]);
    // nodes
    s += node({ x:40, y:Y - 38, w:150, h:76, t:'질문', sub:'사용자', fs:20 });
    s += node({ x:250, y:Y - 50, w:200, h:100, kind:'eval', t:'입력 가드레일', sub:'위험 여부 판단', fs:20, subSize:14, st:st('ig') });
    s += node({ x:510, y:Y - 50, w:180, h:100, kind:'llm', t:'LLM', sub:F.ans ? '"배송비는 3,000원이에요"' : '답변 생성', fs:20, subSize:13, st:st('llm') });
    s += node({ x:750, y:Y - 50, w:200, h:100, kind:'eval', t:'출력 가드레일', sub:'오류 · 민감정보 검사', fs:20, subSize:14, st:st('og') });
    s += node({ x:1010, y:Y - 38, w:150, h:76, t:'전달', sub:'사용자에게', fs:20, st:st('out') });
    s += node({ x:250, y:470, w:200, h:76, t:'거절 응답', sub:'"도와드릴 수 없어요"', fs:19, subSize:13.5, st:st('rj') });
    if (F.ib) s += badge(350, Y - 74, F.ib[0], F.ib[1], 'middle', 13.5);
    if (F.ob) s += badge(850, Y - 74, F.ob[0], F.ob[1], 'middle', 13.5);
    if (F.req === 'A' && F.s && F.s.llm === 'dim') s += txt(600, Y + 80, 'LLM은 호출되지 않음', { size:14, weight:700, fill:C.red });
    // examples of what each side catches
    s += txt(520, 500, '입력 가드레일이 거르는 것', { size:14, weight:700, fill:C.ink2, anchor:'start' });
    s += txt(520, 524, '폭탄 제조 · 해킹 같은 위험 요청, 프롬프트 인젝션', { size:14, weight:500, fill:C.muted, anchor:'start' });
    s += txt(860, 500, '출력 가드레일이 거르는 것', { size:14, weight:700, fill:C.ink2, anchor:'start' });
    s += txt(860, 524, '근거 없는 숫자 · 개인정보 노출', { size:14, weight:500, fill:C.muted, anchor:'start' });
    return s;
  },
};
