/* ---------- TLS 1.3 핸드셰이크 ---------- */
// sequence diagram: browser ↔ server. k = how far the handshake has gone (0..6)
const tls_CX = 250, tls_SX = 950;
SCENES.tls = {
  file:'tls_handshake.gif', w:1200, h:720, eb:'AIFFEL · Network · TLS 1.3',
  title:'<b>TLS 핸드셰이크</b>', legend:[['code','브라우저 · 서버'],['llm','암호화 구간']],
  frames:[
    { k:0, n:'1/7', cap:'HTTPS 통신 전에 암호 방식과 <span class="k">세션 키</span>를 맞추는 과정' },
    { k:1, n:'2/7', cap:'ClientHello: 쓸 수 있는 <span class="k">암호 방식 목록</span>과 키 교환 값을 보낸다' },
    { k:2, n:'3/7', cap:'ServerHello: 서버가 <span class="k">암호 방식</span>을 하나 고르고 자기 키 교환 값을 보낸다' },
    { k:3, n:'4/7', cap:'두 값으로 양쪽이 <span class="k">같은 세션 키</span>를 각자 계산한다' },
    { k:4, n:'5/7', cap:'서버가 <span class="k">인증서</span>를 보내 신원을 증명한다 (여기부터 암호화)' },
    { k:5, n:'6/7', cap:'브라우저가 인증서를 검증하고 Finished로 <span class="k">핸드셰이크</span>를 마친다' },
    { k:6, n:'끝', cap:'이후 세션 키로 <span class="k">암호화된 데이터</span>를 주고받는다 · 왕복 1번(1-RTT)' },
  ],
  draw(F) {
    const k = F.k, st = i => k === i ? 'hot' : k > i ? 'on' : null;
    let s = '';
    // encrypted zone (from the server's Certificate on)
    if (k >= 4) {
      s += `<rect x="${tls_CX - 70}" y="352" width="${tls_SX - tls_CX + 140}" height="${k >= 6 ? 210 : 150}" rx="12" fill="${C.pink}" fill-opacity=".45" stroke="${C.pinkbd}" stroke-width="1.5" stroke-dasharray="6 4"/>`;
      s += txt(tls_CX - 56, 374, '여기부터 암호화', { size:13, weight:700, fill:C.red, anchor:'start' });
    }
    // lifelines + actors
    [tls_CX, tls_SX].forEach(x => s += `<line x1="${x}" y1="196" x2="${x}" y2="590" stroke="#C4C8D0" stroke-width="1.5" stroke-dasharray="5 5"/>`);
    s += node({ x:tls_CX - 110, y:140, w:220, h:56, kind:'code', t:'브라우저', sub:'Client', subMono:1, fs:18, subSize:12.5 });
    s += node({ x:tls_SX - 110, y:140, w:220, h:56, kind:'code', t:'웹 서버', sub:'Server', subMono:1, fs:18, subSize:12.5 });
    // messages: [y, dir(1 = →), step, label, note]
    const M = [
      [236, 1, 1, '① ClientHello', '암호 방식 목록 + 키 교환 값'],
      [290, -1, 2, '② ServerHello', '고른 암호 방식 + 키 교환 값'],
      [408, -1, 4, '③ Certificate · CertificateVerify · Finished', '인증서 + 인증서 주인임을 증명하는 서명'],
      [466, 1, 5, '④ Finished', '인증서 검증 완료'],
    ];
    M.forEach(([y, d, i, t, note]) => {
      const e = st(i); if (!e) return;
      const [a, b] = d > 0 ? [tls_CX, tls_SX] : [tls_SX, tls_CX];
      s += edge({ p:[[a, y], [b, y]], st:e });
      s += txt(600, y - 12, t, { size:15, weight:700, fam:MONO, fill:e === 'hot' ? C.red : C.ink2, halo:true });
      if (e === 'hot') s += txt(600, y + 22, note, { size:13.5, weight:500, fill:C.ink2, halo:true });
    });
    // both sides compute the same session key
    if (k >= 3) {
      const sty = k === 3 ? 'fail' : 'warn';
      s += badge(tls_CX, 334, '세션 키 계산', sty, 'middle', 13) + badge(tls_SX, 334, '세션 키 계산', sty, 'middle', 13);
      if (k === 3) s += txt(600, 338, '키 자체는 네트워크로 오가지 않는다', { size:13.5, weight:500, fill:C.ink2 });
    }
    // application data, both ways
    if (k >= 6) {
      s += `<path d="M${tls_CX + 12},530 L${tls_SX - 12},530" stroke="${C.navy}" stroke-width="3"/>` +
        `<path d="M${tls_SX},530 l-12,-6 l0,12 z M${tls_CX},530 l12,-6 l0,12 z" fill="${C.navy}"/>`;
      s += txt(600, 518, 'Application Data (HTTP 요청 · 응답)', { size:15, weight:700, fam:MONO, fill:C.navy, halo:true });
      // 1-RTT bracket: ClientHello → server's Finished
      s += `<path d="M1100,236 h12 v172 h-12" fill="none" stroke="${C.navy}" stroke-width="2"/>`;
      s += txt(1122, 318, '1-RTT', { size:15, weight:700, fam:MONO, fill:C.navy, anchor:'start' });
      s += txt(1122, 338, '왕복 1번', { size:12.5, weight:500, fill:C.ink2, anchor:'start' });
    }
    return s;
  },
};
