/* ---------- 요청 타임아웃 (request timeout) ---------- */
// timeline 0–5초: phases of one request; two rows with different request timeouts
const timeout_PH = [['도구 선택', 0, 1.3, 'llm'], ['답 준비', 1.3, 2.2, 'llm'], ['답 스트리밍', 2.2, 3.4, 'eval'], ['기억 저장', 3.4, 4.4, 'code']];
const timeout_ANS = '내일 서울은 맑다가 오후부터 비가 와, 우산 챙겨!';
const timeout_X = t => 300 + t * 160;  // 0초 → x300, 5초 → x1100

SCENES.timeout = {
  file:'request_timeout.gif', w:1200, h:700, eb:'AIFFEL · Request Timeout',
  title:'<b>요청 타임아웃</b> · request timeout', legend:[['llm','LLM 대기'],['eval','답 스트리밍'],['code','기억 저장']],
  frames:[
    { t:0, n:'1/8', cap:'같은 요청 · 요청 타임아웃만 300초와 3초로 다르게' },
    { t:1.3, n:'2/8', cap:'요청이 들어오면 <span class="k">타이머</span>가 돌기 시작한다' },
    { t:2.2, n:'3/8', cap:'LLM 응답을 기다리는 동안에도 시간은 흐른다' },
    { t:2.9, a:6, plan:1, n:'4/8', cap:'답이 만들어지는 대로 조금씩 보낸다 (스트리밍)' },
    { t:3.0, a:10, plan:1, n:'5/8', cap:'3초 쪽은 제한 시간이 되자 <span class="k">연결이 끊김</span>' },
    { t:3.4, a:99, n:'6/8', cap:'300초 쪽은 답을 끝까지 보냄' },
    { t:4.4, a:99, n:'7/8', cap:'답을 보낸 뒤에도 같은 요청 안에서 기억을 저장한다' },
    { t:4.4, a:99, n:'끝', cap:'요청 타임아웃은 <span class="k">요청 전체</span>보다 길게 잡는다' },
  ],
  draw(F, idx) {
    const last = idx === this.frames.length - 1;
    let s = '';
    // time axis
    for (let k = 0; k <= 5; k++) {
      const x = timeout_X(k);
      s += txt(x, 146, k + '초', { size:13, weight:500, fill:C.muted, fam:MONO });
    }
    const row = (T, lim, limTxt, sub) => {
      const t = Math.min(F.t, lim), cut = F.t >= lim;
      let r = `<rect x="40" y="${T}" width="1120" height="196" rx="14" fill="rgba(255,255,255,.85)" stroke="#E3E5EA" stroke-width="1.5" filter="url(#sh)"/>`;
      r += txt(64, T + 42, limTxt, { size:20, weight:700, anchor:'start' });
      r += txt(64, T + 66, sub, { size:13.5, weight:500, fill:C.ink2, anchor:'start' });
      // timer
      r += txt(64, T + 104, `경과 <tspan fill="${cut && lim < 100 ? C.red : C.ink}" font-weight="700">${t.toFixed(1)}초</tspan> / ${lim}초`, { size:14, weight:500, fill:C.ink2, fam:MONO, anchor:'start', raw:1 });
      r += bar(64, T + 116, 200, { n:10, k:Math.min(10, Math.floor(t / lim * 10 + 1e-9)), mode:(!cut && F.t >= 4.4) ? 'done' : 'run' });
      // track
      const ty = T + 22, th = 50;
      r += `<rect x="${timeout_X(0)}" y="${ty}" width="${timeout_X(5) - timeout_X(0)}" height="${th}" rx="10" fill="#F8F9FB" stroke="#E3E5EA" stroke-width="1.2"/>`;
      timeout_PH.forEach(([name, a, b, kind]) => {
        if (t <= a) return;
        // while streaming (frames 4–5) the streaming block shows its whole span, past the 3-second line
        const whole = F.plan && kind === 'eval' && !cut;
        const e = whole ? b : Math.min(t, b), x0 = timeout_X(a) + 2, w = timeout_X(e) - timeout_X(a) - 4;
        const running = (whole || (!cut && F.t < b && F.t > a)) && !last && F.t < 4.4;
        r += node({ x:x0, y:ty, w, h:th, kind, t:w > tw(name, 15) + 40 ? name : w > tw(name.split(' ').pop(), 15) + 40 ? name.split(' ').pop() : '', fs:15, rx:8, st:running ? 'act' : 'n' });
      });
      if (cut) {  // part that never happened: the rest of the stream (cut off) and the memory save
        const [, sa, sb] = timeout_PH[2], [, ma, mb] = timeout_PH[3];
        const c0 = timeout_X(lim) + 4, c1 = timeout_X(sb) - 2;
        r += `<rect x="${c0}" y="${ty}" width="${c1 - c0}" height="${th}" rx="8" fill="${C.pink}" fill-opacity=".45" stroke="${C.red}" stroke-width="2" stroke-dasharray="5 4"/>`;
        r += txt((c0 + c1) / 2, ty + th + 16, '끊긴 답', { size:12.5, weight:700, fill:C.red });
        const m0 = timeout_X(ma) + 2, m1 = timeout_X(mb) - 2;
        r += node({ x:m0, y:ty, w:m1 - m0, h:th, t:'기억 저장 안 됨', fs:14, rx:8, ph:1 });
      }
      // limit line
      if (lim < 100) {
        const lx = timeout_X(lim);
        r += `<line x1="${lx}" y1="${ty - 10}" x2="${lx}" y2="${T + 184}" stroke="${C.red}" stroke-width="2.4" stroke-dasharray="6 4"/>`;
        r += badge(lx, ty - 8, cut ? '연결 끊김' : '제한 3초', cut ? 'fail' : 'warn', 'middle', 13);
      } else {
        r += txt(1100, ty - 6, '제한 300초 → 아직 한참 남음', { size:12.5, weight:500, fill:C.muted, anchor:'end' });
      }
      if (!cut && F.t >= 4.4) r += badge(1130, ty + th / 2, '완료', 'pass', 'middle', 13);
      // user screen
      const n = F.a ? Math.min(timeout_ANS.length, F.a === 99 ? (cut ? 10 : 99) : F.a) : 0;
      const shown = timeout_ANS.slice(0, n);
      r += txt(timeout_X(0), T + 104, '사용자 화면', { size:13, weight:500, fill:C.muted, anchor:'start' });
      r += `<rect x="${timeout_X(0)}" y="${T + 116}" width="800" height="46" rx="8" fill="#fff" stroke="#CFD3DA" stroke-width="1.5"/>`;
      r += txt(timeout_X(0) + 16, T + 145, shown || '…', { size:17, weight:700, fill:shown ? C.ink : C.muted, anchor:'start' });
      if (cut && shown) r += badge(timeout_X(0) + 30 + tw(shown, 17), T + 139, '여기서 멈춤', 'warn', 'start', 13);
      return r;
    };
    s += row(164, 300, '타임아웃 300초', '기본값');
    s += row(384, 3, '타임아웃 3초', '요청 전체보다 짧음');
    return s;
  },
};
