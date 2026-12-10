/* ---------- 리듀서: 같은 스텝에 두 노드가 같은 키에 쓸 때 ---------- */
SCENES.reducer = {
  file:'reducer_merge.gif', w:1200, h:784, eb:'AIFFEL · 6-1 LangGraph',
  title:'<b>리듀서</b> · 같은 키에 동시에 쓸 때', legend:[['code','노드'],['io','State · START']],
  frames:[
    { s:0, n:'1/7', cap:'두 노드가 <span class="k">같은 키</span> checks에 값을 쓰는 그래프' },
    { s:1, n:'2/7', cap:'스텝 1: 노드 A와 B가 <span class="k">동시에</span> 실행' },
    { s:2, n:'3/7', cap:'두 노드가 모두 checks에 <span class="k">리스트</span>를 돌려줌' },
    { s:3, n:'4/7', cap:'리듀서 없음: 둘 중 하나의 값으로 <span class="k">덮어씌워짐</span>' },
    { s:4, n:'5/7', cap:'리듀서 있음: <span class="k">operator.add</span>로 두 리스트를 이어 붙임' },
    { s:5, n:'6/7', cap:'스텝 2: <span class="k">aggregate</span>가 읽는 checks가 서로 다르다' },
    { s:6, n:'끝', cap:'같은 키에 여러 값이 오면 <span class="k">리듀서</span>가 합치는 법을 정한다' },
  ],
  draw(F) {
    const S = F.s, end = S === 6;
    const panel = (x, t, sub) => `<rect x="${x}" y="140" width="540" height="552" rx="14" fill="rgba(255,255,255,.78)" stroke="#E3E5EA" stroke-width="1.5" filter="url(#sh)"/>` +
      txt(x + 26, 178, t, { size:20, weight:700, anchor:'start' }) + txt(x + 26, 204, sub, { size:14.5, weight:500, fill:C.ink2, anchor:'start', fam:MONO });
    let s = panel(40, '리듀서 없음', 'checks: list') + panel(620, '리듀서 있음', 'checks: Annotated[list, operator.add]');
    const side = (x, good) => {
      const cx = x + 270, ax = cx - 120, bx = cx + 120;
      const eIn = S === 1 ? 'hot' : S > 1 ? 'on' : 'idle';
      const eOut = S === 2 ? 'hot' : S > 2 ? 'on' : 'idle';
      const merged = good ? S >= 4 : S >= 3;
      const eAg = S === 5 ? 'hot' : S > 5 ? 'on' : 'idle';
      let r = edges([
        { p:[[cx,266],[cx,276],[ax,276],[ax,300]], st:eIn }, { p:[[cx,266],[cx,276],[bx,276],[bx,300]], st:eIn },
        { p:[[ax,364],[ax,424]], st:eOut, lab:S >= 2 ? { t:'["' + 'A' + '"]', x:ax + 12, y:398, a:'start' } : null },
        { p:[[bx,364],[bx,424]], st:eOut, lab:S >= 2 ? { t:'["' + 'B' + '"]', x:bx + 12, y:398, a:'start' } : null },
        { p:[[cx,494],[cx,566]], st:eAg },
      ].map(o => (o.lab === null && delete o.lab, o)));
      r += node({ x:cx - 50, y:230, w:100, h:36, t:'START', fs:15 });
      r += txt(x + 26, 290, '스텝 1', { size:14, weight:700, fill:S === 1 ? C.red : C.muted, anchor:'start' });
      const ns = S === 1 ? 'act' : 'n';
      r += node({ x:ax - 85, y:300, w:170, h:64, kind:'code', t:'노드 A', fs:19, st:ns });
      r += node({ x:bx - 85, y:300, w:170, h:64, kind:'code', t:'노드 B', fs:19, st:ns });
      // State.checks box
      // no reducer: the last write simply replaces the value, so one result (A) is lost
      const lost = !good && merged, val = !merged ? (S >= 2 && S < 4 && good ? '병합 대기…' : '[]') : good ? '["A", "B"]' : '["B"]';
      const vcol = lost ? C.red : merged ? C.navy : C.muted;
      let ex = txt(cx - 200, 466, 'checks', { size:17, weight:700, fam:MONO, anchor:'start' }) +
        txt(cx + 200, 466, val, { size:18, weight:700, fill:vcol, fam:val.startsWith('병합') ? SANS : MONO, anchor:'end' }) +
        txt(cx - 200, 444, 'State', { size:13, weight:800, fam:LAT, fill:C.muted, anchor:'start' });
      if (lost) {  // the overwritten value, struck through
        const gx = cx + 120, gw = tw('["A"]', 18, 700, "'JetBrains Mono'");
        ex += txt(gx, 466, '["A"]', { size:18, weight:700, fill:C.muted, fam:MONO, anchor:'end' }) +
          `<line x1="${gx - gw - 3}" y1="460" x2="${gx + 3}" y2="460" stroke="${C.red}" stroke-width="2.5"/>`;
      }
      r += node({ x:cx - 220, y:424, w:440, h:70, t:'', st:(lost && S === 3) || (good && S === 4) ? 'act' : 'n', extra:ex });
      if (lost) r += badge(cx + 16, 530, 'A가 B로 덮어씌워짐', 'fail', 'start', 13.5);
      if (good && S >= 4) r += badge(cx + 16, 530, 'A + B 이어 붙임', 'pass', 'start', 13.5);
      r += txt(x + 26, 592, '스텝 2', { size:14, weight:700, fill:S === 5 ? C.red : C.muted, anchor:'start' });
      const agSt = S === 5 ? 'act' : S > 5 ? 'n' : 'ghost';
      r += node({ x:cx - 100, y:566, w:200, h:52, kind:'code', t:'aggregate', fs:18, st:agSt });
      if (!good && S >= 5) r += txt(cx, 650, 'B 결과만 읽음 · A는 사라짐', { size:15, weight:700, fill:C.red });
      if (good && S >= 5) r += txt(cx, 650, '두 결과를 모두 읽음', { size:15, weight:700, fill:C.navy });
      return r;
    };
    return s + side(40, false) + side(620, true);
  },
};
