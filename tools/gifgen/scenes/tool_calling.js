/* ---------- 도구 호출: 모델과 우리 코드가 주고받는 순서 (시퀀스) ---------- */
SCENES.tool_calling = {
  file:'tool_calling.gif', w:1200, h:784, eb:'AIFFEL · 6-4 고객 응대 에이전트',
  title:'<b>도구 호출</b> · 모델과 코드가 주고받는 순서', legend:[['io','사용자'],['code','우리 코드'],['llm','모델']],
  frames:[
    { k:0, n:'1/9', cap:'사용자 · 우리 코드 · 모델, 셋이 <span class="k">순서대로</span> 주고받는다' },
    { k:1, n:'2/9', cap:'사용자의 질문이 우리 코드에 도착' },
    { k:2, n:'3/9', cap:'질문과 함께 쓸 수 있는 <span class="k">도구 명세</span>를 모델에 보냄' },
    { k:3, n:'4/9', cap:'모델은 답 대신 <span class="k">tool_call</span>로 호출을 요청만 한다' },
    { k:4, n:'5/9', cap:'함수를 실제로 실행하는 건 <span class="k">우리 코드</span>' },
    { k:5, n:'6/9', cap:'실행 결과를 <span class="k">모델에 다시</span> 보냄' },
    { k:6, n:'7/9', cap:'결과를 본 모델이 <span class="k">최종 답변</span>을 작성' },
    { k:7, n:'8/9', cap:'우리 코드가 답변을 사용자에게 전달' },
    { k:7, loop:1, n:'끝', cap:'모델은 요청만, 실행은 <span class="k">우리 코드</span> · 더 필요하면 반복' },
  ],
  draw(F) {
    const X = { u:160, c:520, m:900 }, TOP = 140, HH = 56, BOT = 668;
    const Y = [250, 312, 374, 436, 498, 560, 622];
    const M = [
      ['u', 'c', '“A 상품 배송비 얼마예요?”'],
      ['c', 'm', '질문 + 도구 명세'],
      ['m', 'c', 'tool_call: get_shipping(item="A")', 1],
      ['c', 'c', 'get_shipping() 실행'],
      ['c', 'm', '결과: 배송비 3,000원'],
      ['m', 'c', '최종 답변 (tool_call 없음)'],
      ['c', 'u', '“배송비는 3,000원입니다”'],
    ];
    const cur = F.loop ? -1 : F.k - 1, actor = cur >= 0 ? M[cur][0] : null;
    let s = '';
    // lifelines
    Object.values(X).forEach(x => s += `<path d="M${x},${TOP + HH} L${x},${BOT}" stroke="#CFD3DA" stroke-width="2" stroke-dasharray="4 5" fill="none"/>`);
    // loop bracket (summary frame)
    if (F.loop) {
      const y0 = Y[2] - 30, y1 = Y[4] + 16, bx = 1000;
      s += `<path d="M${bx - 14},${y0} L${bx},${y0} L${bx},${y1} L${bx - 14},${y1}" stroke="${C.red}" stroke-width="2.4" stroke-dasharray="6 5" fill="none"/>`;
      s += txt(bx + 14, (y0 + y1) / 2 - 6, '더 조회할 게', { size:14.5, weight:700, fill:C.red, anchor:'start' });
      s += txt(bx + 14, (y0 + y1) / 2 + 16, '있으면 반복', { size:14.5, weight:700, fill:C.red, anchor:'start' });
    }
    // messages
    const E = []; let L = '';
    M.slice(0, F.k).forEach(([a, b, t, mono], j) => {
      const st = j === cur ? 'hot' : 'on', y = Y[j];
      if (a === b) {
        L += node({ x:X.c - 120, y:y - 21, w:240, h:42, kind:'code', t, fs:15.5, st:j === cur ? 'act' : 'n' });
        return;
      }
      const dir = X[b] > X[a] ? 1 : -1;
      E.push({ p:[[X[a] + dir * 6, y],[X[b] - dir * 6, y]], st });
      L += txt((X[a] + X[b]) / 2, y - 11, t, { size:mono ? 14 : 15.5, weight:j === cur ? 700 : 500, fill:j === cur ? C.red : C.ink2, fam:mono ? MONO : SANS, halo:true });
    });
    s += edges(E) + L;
    // headers
    [['u', 'io', '사용자'], ['c', 'code', '우리 코드'], ['m', 'llm', '모델']].forEach(([id, kind, t]) =>
      s += node({ x:X[id] - 100, y:TOP, w:200, h:HH, kind, t, fs:19, st:actor === id ? 'act' : 'n' }));
    return s;
  },
};
