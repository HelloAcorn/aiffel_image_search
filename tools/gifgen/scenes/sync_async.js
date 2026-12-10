/* ---------- 동기 vs 비동기 처리 ---------- */
SCENES.sync_async = {
  file:'sync_vs_async.gif', w:1200, h:784, eb:'AIFFEL · Serving',
  title:'<b>동기 vs 비동기</b> · 기다릴까, 접수하고 알릴까', legend:[['llm','LLM 처리'],['code','서버 · 작업 큐']],
  frames:(() => {
    const i = 'idle', o = 'on', h = 'hot';
    return [
      { L:{ rq:i, rs:i, llm:'n', k:0, u:'n' }, R:{ rq:i, rc:i, q:i, nt:i, sv:'n', wk:'ghost', k:0, u:'n' },
        lw:'0초', ls:'아직 요청 전', rw:'0초', rs:'아직 요청 전', n:'1/6', cap:'몇 분 걸리는 LLM 작업 하나를 <span class="k">두 방식</span>으로 처리' },
      { L:{ rq:h, rs:i, llm:'act', k:1, u:'n' }, R:{ rq:h, rc:i, q:i, nt:i, sv:'act', wk:'ghost', k:0, u:'n' },
        lw:'대기 중', ls:'응답이 올 때까지 기다림', rw:'대기 중', rs:'접수를 기다림', n:'2/6', cap:'두 쪽 모두 사용자가 <span class="k">요청</span>을 보냄' },
      { L:{ rq:o, rs:i, llm:'act', k:3, u:'n' }, R:{ rq:o, rc:h, q:i, nt:i, sv:'n', wk:'ghost', k:0, u:'n' },
        lw:'1분', ls:'화면을 떠나지 못함', rw:'1초', rs:'접수 응답을 받고 화면을 떠남', n:'3/6', cap:'비동기는 <span class="k">접수 응답</span>을 바로 돌려줌' },
      { L:{ rq:o, rs:i, llm:'act', k:6, u:'n' }, R:{ rq:o, rc:o, q:h, nt:i, sv:'n', wk:'act', k:5, u:'n' },
        lw:'2분', ls:'연결이 끊기면 결과도 잃음', rw:'1초', rs:'다른 일 하는 중', n:'4/6', cap:'동기는 계속 기다리고, 비동기는 <span class="k">워커가 뒤에서</span> 처리' },
      { L:{ rq:o, rs:h, llm:'n', k:8, u:'done' }, R:{ rq:o, rc:o, q:o, nt:h, sv:'n', wk:'n', k:8, u:'done' },
        lw:'3분', ls:'응답을 받고서야 다음 작업', rw:'1초', rs:'알림을 받고 결과 확인', n:'5/6', cap:'동기는 응답으로, 비동기는 <span class="k">완료 알림</span>으로 결과 전달' },
      { L:{ rq:o, rs:o, llm:'n', k:8, u:'done' }, R:{ rq:o, rc:o, q:o, nt:o, sv:'n', wk:'n', k:8, u:'done' },
        lw:'3분', ls:'짧은 작업에 맞음 (대화, 짧은 수정)', rw:'1초', rs:'긴 작업에 맞음 (긴 녹음 요약)', n:'끝', cap:'짧으면 동기, 몇 분 걸리면 <span class="k">비동기</span>로 접수하고 알림' },
    ];
  })(),
  draw(F) {
    const panel = (x, t, sub) => `<rect x="${x}" y="140" width="540" height="552" rx="14" fill="rgba(255,255,255,.78)" stroke="#E3E5EA" stroke-width="1.5" filter="url(#sh)"/>` +
      txt(x + 26, 178, t, { size:20, weight:700, anchor:'start' }) + txt(x + 26, 203, sub, { size:14.5, weight:500, fill:C.ink2, anchor:'start' });
    let s = panel(40, '동기 처리', '응답이 올 때까지 사용자가 기다림') + panel(620, '비동기 처리', '접수만 바로 응답하고, 작업은 뒤에서');
    const L = F.L, R = F.R, bl = (k, done) => ({ n:8, k, mode:done ? 'done' : 'run', label:done ? '완료' : Math.round(k / 8 * 100) + '%' });

    // left: sync
    s += edges([
      { p:[[270,316],[270,410]], st:L.rq, lab:{ t:'요청', x:256, y:368, a:'end' } },
      { p:[[350,410],[350,316]], st:L.rs, lab:{ t:'응답', x:364, y:368, a:'start' } },
    ]);
    s += node({ x:230, y:260, w:160, h:56, t:'사용자', fs:18, st:L.u });
    s += node({ x:200, y:410, w:220, h:80, kind:'llm', t:'LLM 처리', fs:18, st:L.llm, bar:bl(L.k, L.k === 8) });

    // right: async
    s += edges([
      { p:[[780,278],[930,278]], st:R.rq, lab:{ t:'요청', x:855, y:264 } },
      { p:[[930,300],[780,300]], st:R.rc, lab:{ t:'접수됐어요', x:855, y:326 } },
      { p:[[1030,316],[1030,410]], st:R.q, dash:1, lab:{ t:'작업 큐', x:1044, y:368, a:'start' } },
      { p:[[920,450],[720,450],[720,316]], st:R.nt, lab:{ t:'완료 알림', x:820, y:438 } },
    ]);
    s += node({ x:650, y:260, w:130, h:56, t:'사용자', fs:18, st:R.u });
    s += node({ x:930, y:260, w:200, h:56, kind:'code', t:'서버 · 접수', fs:18, st:R.sv });
    s += node({ x:920, y:410, w:220, h:80, kind:'llm', t:'워커 · LLM 처리', fs:18, st:R.wk, bar:bl(R.k, R.k === 8) });

    // bottom compare
    s += txt(310, 600, `사용자 대기: <tspan fill="${C.red}" font-weight="900">${F.lw}</tspan>`, { size:21, weight:700, raw:1 });
    s += txt(310, 628, F.ls, { size:14.5, fill:C.ink2 });
    s += txt(890, 600, `사용자 대기: <tspan fill="${C.red}" font-weight="900">${F.rw}</tspan>`, { size:21, weight:700, raw:1 });
    s += txt(890, 628, F.rs, { size:14.5, fill:C.ink2 });
    return s;
  },
};
