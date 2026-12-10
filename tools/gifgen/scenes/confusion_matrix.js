/* ---------- 혼동 행렬 (confusion matrix) 읽는 법 ---------- */
const confusion_matrix_LB = ['주문', '상품 문의', '배송'];
const confusion_matrix_M = [[15, 12, 3], [3, 25, 2], [0, 2, 28]];

SCENES.confusion_matrix = {
  file:'confusion_matrix.gif', w:1200, h:680, eb:'AIFFEL · Evaluation',
  title:'<b>혼동 행렬</b> · 행으로 읽고, 열로 읽기', legend:[['code','맞힘 (대각선)'],['eval','틀림 (오분류)']],
  frames:[
    { hl:null, n:'1/6', cap:'행은 <span class="k">정답</span>, 열은 모델이 예측한 라벨',
      card:['표 읽는 법', ['행 = 정답 라벨', '열 = 예측한 라벨', '칸 = 그 조합의 건수'], null] },
    { hl:'row', n:'2/6', cap:'주문 행을 가로로 읽으면 <span class="k">재현율</span>',
      card:['행으로 읽기 → 재현율', ['정답이 주문인 30건 중', '주문으로 맞힌 비율'], '15 ÷ (15+12+3) = 0.50'] },
    { hl:'col', n:'3/6', cap:'주문 열을 세로로 읽으면 <span class="k">정밀도</span>',
      card:['열로 읽기 → 정밀도', ['주문으로 예측한 18건 중', '실제로 주문인 비율'], '15 ÷ (15+3+0) = 0.83'] },
    { hl:'diag', diag:1, n:'4/6', cap:'대각선은 정답과 예측이 같은 칸, 곧 <span class="k">맞힌 건수</span>',
      card:['대각선 = 맞힘', ['정답과 예측이 같은 칸', '모두 더하면 정확도'], '(15+25+28) ÷ 90 = 0.76'] },
    { hl:'off', diag:1, err:1, n:'5/6', cap:'대각선 밖은 오분류, 가장 큰 칸부터 <span class="k">고친다</span>',
      card:['대각선 밖 = 오분류', ['주문인데 상품 문의로', '보낸 12건이 가장 많음'], '→ 두 라벨 구분 기준부터'] },
    { hl:null, diag:1, err:1, n:'끝', cap:'정확도 하나로는 안 보이는 <span class="k">어디서 틀렸는지</span>가 보인다',
      card:['정리', ['행 → 재현율 · 열 → 정밀도', '대각선 → 맞힘', '대각선 밖 → 오분류'], null] },
  ],
  draw(F) {
    const X0 = 330, Y0 = 250, CW = 140, CH = 90, GX = 150, GY = 100, M = confusion_matrix_M, LB = confusion_matrix_LB;
    let s = txt(X0 + 220, 196, '예측 (열) →', { size:16, weight:700, fill:C.ink2 });
    s += txt(300, 236, '정답 (행) ↓', { size:16, weight:700, fill:C.ink2, anchor:'end' });
    LB.forEach((t, c) => s += txt(X0 + c * GX + CW / 2, 236, t, { size:16, weight:700, fill:C.ink2 }));
    LB.forEach((t, r) => s += txt(316, Y0 + r * GY + CH / 2 + 6, t, { size:16, weight:700, fill:C.ink2, anchor:'end' }));
    const inHL = (r, c) => F.hl === 'row' ? r === 0 : F.hl === 'col' ? c === 0 : F.hl === 'diag' ? r === c : F.hl === 'off' ? r !== c : true;
    let top = '';
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
      const x = X0 + c * GX, y = Y0 + r * GY, v = M[r][c], diag = r === c;
      let fill = '#FFFFFF', bd = '#CFD3DA', tx = C.ink, sw = 1.5;
      if (F.diag && diag) { fill = KIND.code.fill; bd = KIND.code.bd; tx = C.navy; }
      if (F.err && !diag && v > 0) { fill = C.pink; bd = C.pinkbd; tx = C.red; }
      if (F.err && r === 0 && c === 1) { fill = C.soft; bd = '#F0686C'; tx = '#fff'; }
      const on = F.hl && inHL(r, c), op = F.hl && !on ? .35 : 1;
      if (on && (F.hl === 'row' || F.hl === 'col')) { bd = C.red; sw = 3; }
      const cell = `<g opacity="${op}"><rect x="${x}" y="${y}" width="${CW}" height="${CH}" rx="10" fill="${fill}" stroke="${bd}" stroke-width="${sw}"` +
        `${on && sw === 3 ? ' filter="url(#glow)"' : ' filter="url(#sh)"'}/>` + txt(x + CW / 2, y + CH / 2 + 12, v, { size:34, weight:900, fill:tx, fam:LAT }) + '</g>';
      if (sw === 3) top += cell; else s += cell;
    }
    s += top;
    if (F.hl === 'col') s += badge(X0 + CW / 2, Y0 + 3 * GY + 4, '합계 18건', 'fail', 'middle', 13);
    // explanation card
    const [t, lines, f] = F.card, cx = 830, cy = 250, cwid = 330, ch = 290;
    s += `<rect x="${cx}" y="${cy}" width="${cwid}" height="${ch}" rx="14" fill="#fff" stroke="#E3E5EA" stroke-width="1.5" filter="url(#sh)"/>`;
    s += `<rect x="${cx}" y="${cy}" width="6" height="${ch}" rx="3" fill="${C.red}"/>`;
    s += txt(cx + 28, cy + 46, t, { size:21, weight:700, anchor:'start' });
    lines.forEach((l, i) => s += txt(cx + 28, cy + 92 + i * 30, l, { size:16.5, fill:C.ink2, anchor:'start' }));
    if (f) {
      s += `<rect x="${cx + 22}" y="${cy + ch - 80}" width="${cwid - 44}" height="50" rx="8" fill="${C.halo}" stroke="#E3E5EA"/>`;
      s += txt(cx + cwid / 2, cy + ch - 49, f, { size:17, weight:700, fill:C.red, fam:f.includes('=') ? MONO : SANS });
    }
    return s;
  },
};
