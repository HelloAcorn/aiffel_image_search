/* ---------- ReAct: Reason → Act → Observe 를 반복하다 Provide result ---------- */
// layout follows the classic ReAct diagram: LLM with a self-loop (Reason), Tool below (Act ↓ / Observe ↑), Result on the right.
SCENES.react = {
  file:'react_loop.gif', w:1200, h:600, eb:'AIFFEL · 6-1 LangGraph',
  title:'<b>ReAct</b> · Reason → Act → Observe', legend:[['llm','LLM'],['code','도구'],['io','결과']],
  frames:[
    { e:{}, l:'n', t:'n', r:'n', n:'1/7', cap:'LLM이 생각·행동·관찰을 반복하는 <span class="k">ReAct</span> 에이전트' },
    { e:{ rs:'hot' }, l:'act', t:'n', r:'n', think:'생각: 서울 날씨를 찾아봐야겠다', n:'2/7', cap:'1. Reason: 질문을 보고 무엇을 할지 <span class="k">생각</span>한다' },
    { e:{ rs:'on', act:'hot' }, l:'n', t:'act', r:'n', call:"search('서울 날씨')", n:'3/7', cap:'2. Act: 생각한 대로 <span class="k">도구</span>를 호출한다' },
    { e:{ rs:'on', act:'on', obs:'hot' }, l:'act', t:'n', r:'n', seen:'결과: 맑음, 3℃', n:'4/7', cap:'3. Observe: 도구 결과를 LLM이 <span class="k">관찰</span>한다' },
    { e:{ rs:'hot', act:'on', obs:'on' }, l:'act', t:'n', r:'n', think:'생각: 이제 답할 수 있다', loop:1, n:'5/7', cap:'다시 Reason: 부족하면 Act로, <span class="k">충분하면</span> 답으로' },
    { e:{ rs:'on', act:'on', obs:'on', out:'hot' }, l:'n', t:'n', r:'done', ans:1, n:'6/7', cap:'4. Provide result: <span class="k">최종 답</span>을 낸다' },
    { e:{ rs:'on', act:'on', obs:'on', out:'on' }, l:'n', t:'n', r:'done', ans:1, n:'끝', cap:'생각 → 행동 → 관찰을 반복하다 답을 내는 <span class="k">ReAct</span>' },
  ],
  draw(F) {
    const L = { x:335, y:170, w:260, h:96 }, T = { x:335, y:372, w:260, h:90 }, R = { x:815, y:178, w:230, h:80 };
    const ly = L.y + L.h / 2, e = id => F.e[id] || 'idle';
    let s = '';
    s += edges([
      // 1. Reason: self-loop on the LLM's left side
      { p:[[L.x, ly - 22], [L.x - 56, ly - 22], [L.x - 56, ly + 22], [L.x, ly + 22]], st:e('rs'),
        lab:{ t:'1. Reason', x:L.x - 72, y:ly + 6, a:'end' } },
      // 2. Act: LLM → Tool
      { p:[[L.x + 90, L.y + L.h], [L.x + 90, T.y]], st:e('act'), lab:{ t:'2. Act', x:L.x + 74, y:322, a:'end' } },
      // 3. Observe: Tool → LLM
      { p:[[L.x + 170, T.y], [L.x + 170, L.y + L.h]], st:e('obs'), lab:{ t:'3. Observe', x:L.x + 186, y:322, a:'start' } },
      // 4. Provide result: LLM → Result
      { p:[[L.x + L.w, ly], [R.x, ly]], st:e('out'), lab:{ t:'4. Provide result', x:(L.x + L.w + R.x) / 2, y:ly - 14 } },
    ]);
    s += node({ ...L, kind:'llm', t:'LLM', sub:'생각하고 다음 행동을 정한다', fs:24, subSize:14, st:F.l });
    s += node({ ...T, kind:'code', t:'Tool', sub:'검색 · 계산 · API 등', fs:24, subSize:14, st:F.t });
    s += node({ ...R, t:'Result', sub:F.ans ? '"서울은 맑고 3℃예요"' : '최종 답', fs:22, subSize:14, st:F.r });
    if (F.think) s += badge(L.x + L.w / 2, L.y - 24, F.think, 'warn', 'middle', 14);
    if (F.call) s += badge(T.x + T.w + 18, T.y + T.h / 2, F.call, 'pass', 'start', 14);
    if (F.seen) s += badge(L.x + 186, 350, F.seen, 'warn', 'start', 14);
    if (F.loop) s += txt(L.x - 72, ly + 30, '부족하면 다시 2로', { size:13.5, weight:500, fill:C.ink2, anchor:'end', halo:true });
    return s;
  },
};
