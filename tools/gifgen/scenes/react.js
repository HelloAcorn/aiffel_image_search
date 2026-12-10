/* ---------- ReAct: agent ↔ tools 도구 사용 루프 ---------- */
SCENES.react = {
  file:'react_loop.gif', w:1200, h:600, eb:'AIFFEL · 6-1 LangGraph',
  title:'<b>ReAct</b> · 도구 사용 루프', legend:[['llm','LLM 호출'],['code','도구 실행']],
  frames:[
    { e:{}, a:'n', t:'n', end:'n', k:0, n:'1/8', cap:'agent와 tools를 오가는 <span class="k">도구 사용 루프</span>' },
    { e:{ in:'hot' }, a:'act', t:'n', end:'n', k:0, say:['tool_calls: search()', 'warn'], n:'2/8', cap:'질문을 받은 agent가 답 대신 <span class="k">도구 호출</span>을 요청' },
    { e:{ in:'on', go:'hot' }, a:'n', t:'act', end:'n', k:1, run:'search() 실행', n:'3/8', cap:'tool_calls가 있으니 <span class="k">tools</span>로 가서 도구 실행' },
    { e:{ in:'on', go:'on', back:'hot' }, a:'act', t:'n', end:'n', k:1, say:['tool_calls: calc()', 'warn'], n:'4/8', cap:'결과를 본 agent가 <span class="k">다음 도구</span>를 스스로 고름' },
    { e:{ in:'on', go:'hot', back:'on' }, a:'n', t:'act', end:'n', k:2, run:'calc() 실행', n:'5/8', cap:'다시 <span class="k">tools</span>로 가서 도구 실행' },
    { e:{ in:'on', go:'on', back:'hot' }, a:'act', t:'n', end:'n', k:2, say:['tool_calls 없음 → 답변', 'pass'], n:'6/8', cap:'이번엔 더 부를 도구가 없어서 <span class="k">답변</span>을 씀' },
    { e:{ in:'on', go:'on', back:'on', end:'hot' }, a:'n', t:'n', end:'done', k:2, n:'7/8', cap:'tool_calls가 비었으니 <span class="k">END</span>로 종료' },
    { e:{ in:'on', go:'on', back:'on', end:'on' }, a:'n', t:'n', end:'done', k:2, n:'끝', cap:'관찰하고 다시 행동하기를 반복하는 <span class="k">ReAct</span> 루프' },
  ],
  draw(F) {
    const Y = 222, AX = 600; let s = '';
    const e = id => F.e[id] || 'idle';
    s += edges([
      { p:[[220,Y],[470,Y]], st:e('in') },
      { p:[[AX - 40,Y + 40],[AX - 40,Y + 130]], st:e('go'), dash:1, lab:{ t:'tool_calls 있음', x:AX - 56, y:Y + 90, a:'end' } },
      { p:[[AX + 40,Y + 130],[AX + 40,Y + 40]], st:e('back'), lab:{ t:'실행 결과', x:AX + 56, y:Y + 90, a:'start' } },
      { p:[[730,Y],[960,Y]], st:e('end'), dash:1, lab:{ t:'tool_calls 없음', x:845, y:Y - 14 } },
    ]);
    s += node({ x:90, y:Y - 28, w:130, h:56, t:'START', fs:18 });
    s += node({ x:470, y:Y - 40, w:260, h:80, kind:'llm', t:'agent', sub:'LLM 호출 · 다음 행동 결정', fs:22, subSize:13.5, st:F.a });
    s += node({ x:470, y:Y + 130, w:260, h:80, kind:'code', t:'tools', sub:'ToolNode · 도구 실행', fs:22, subSize:13.5, st:F.t });
    s += node({ x:960, y:Y - 28, w:130, h:56, t:'END', fs:18, st:F.end });
    if (F.say) s += badge(AX, Y - 66, F.say[0], F.say[1], 'middle', 14);
    if (F.run) s += badge(AX + 150, Y + 170, F.run, 'pass', 'start', 14);
    s += txt(AX, Y + 262, `도구 호출: <tspan fill="${C.red}" font-weight="900">${F.k}회</tspan>`, { size:20, weight:700, raw:1 });
    return s;
  },
};
