// gifs.js 검증 + 검색 미리보기. 의존성 없음.
//   node tools/check_gifs.mjs                 → gifs.js와 gifs/ 폴더 검증
//   node tools/check_gifs.mjs 라우팅 evaluator → 검증 후, 각 검색어의 상위 결과(사이트와 같은 점수 계산)
// 문제가 있으면 exit code 1.
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const errors = [];
const warns = [];

// 1) gifs.js 읽기
const ctx = { window: {} };
try {
  vm.runInNewContext(fs.readFileSync(path.join(root, "gifs.js"), "utf8"), ctx);
} catch (e) {
  console.error("✗ gifs.js를 읽지 못했습니다 (문법 오류):", e.message);
  process.exit(1);
}
const GIFS = ctx.window.GIFS;
if (!Array.isArray(GIFS)) {
  console.error("✗ gifs.js에 window.GIFS 배열이 없습니다.");
  process.exit(1);
}

// 2) 항목 검사
const seen = new Set();
for (const [i, g] of GIFS.entries()) {
  const at = `#${i} (${g.file ?? "?"})`;
  // node는 선택: 특정 AIFFEL 노드에 속하지 않는 자료는 빼도 된다 (카드에 노드 칩이 안 보임)
  // 여러 노드에 쓰이는 자료는 문자열 배열로 적는다 (노드마다 칩이 하나씩 보임)
  if (g.node !== undefined) {
    const list = Array.isArray(g.node) ? g.node : [g.node];
    if (!list.length || list.some((n) => typeof n !== "string" || !n.trim()))
      errors.push(`${at}: 'node'는 빈 값이 아닌 문자열 또는 문자열 배열이어야 합니다 (없으면 필드를 빼세요)`);
  }
  for (const k of ["file", "title", "description"]) {
    if (typeof g[k] !== "string" || !g[k].trim()) errors.push(`${at}: '${k}' 값이 비어 있습니다`);
  }
  if (!Array.isArray(g.keywords) || g.keywords.length === 0) errors.push(`${at}: 'keywords'가 비어 있습니다`);
  if (g.file) {
    if (seen.has(g.file)) errors.push(`${at}: 같은 file이 두 번 들어 있습니다`);
    seen.add(g.file);
    if (!fs.existsSync(path.join(root, "gifs", g.file))) errors.push(`${at}: gifs/${g.file} 파일이 없습니다`);
    // 프레임 뷰어: frames/<파일명>/01.png ~ NN.png 가 정확히 frames 장 있어야 한다
    const fdir = path.join(root, "frames", g.file.replace(/\.[^.]+$/, ""));
    if (g.frames !== undefined) {
      if (!Number.isInteger(g.frames) || g.frames < 2) errors.push(`${at}: 'frames'는 2 이상의 정수여야 합니다`);
      else {
        for (let k = 1; k <= g.frames; k++) {
          const f = String(k).padStart(2, "0") + ".png";
          if (!fs.existsSync(path.join(fdir, f))) errors.push(`${at}: frames/${path.basename(fdir)}/${f} 가 없습니다`);
        }
        const extra = fs.existsSync(fdir) ? fs.readdirSync(fdir).filter((f) => f.endsWith(".png")).length - g.frames : 0;
        if (extra > 0) warns.push(`${at}: frames 폴더에 PNG가 ${extra}장 더 있습니다 (frames 값과 다름)`);
      }
    } else if (g.file.toLowerCase().endsWith(".gif")) {
      warns.push(`${at}: 'frames'가 없어 한 장씩 넘겨 보기가 안 됩니다 (build.py로 프레임을 만들고 frames 값을 넣으세요)`);
    }
  }
  const text = `${g.title ?? ""} ${g.description ?? ""}`;
  if (/도트/.test(text)) errors.push(`${at}: title/description에 옛 스타일 표현 '도트'가 있습니다`);
  if (g.description && (g.description.length > 30 || /→|->/.test(g.description)))
    warns.push(`${at}: description은 10~20자 정도의 짧은 한 구절이어야 합니다 ("${g.description}")`);
}

// 3) gifs/ 폴더에만 있고 목록에 없는 파일
for (const f of fs.readdirSync(path.join(root, "gifs"))) {
  if (f.toLowerCase().endsWith(".gif") && !seen.has(f)) warns.push(`gifs/${f}: gifs.js에 항목이 없습니다 (사이트에 안 보임)`);
}

for (const w of warns) console.log("⚠", w);
for (const e of errors) console.log("✗", e);
console.log(errors.length ? `✗ 오류 ${errors.length}개` : `✓ GIF ${GIFS.length}개 검증 통과`);

// 4) 검색 미리보기: search.js의 점수 함수를 그대로 가져와 쓴다
const queries = process.argv.slice(2);
if (queries.length) {
  const src = fs.readFileSync(path.join(root, "search.js"), "utf8");
  const start = src.indexOf("const norm");
  const end = src.indexOf("function render(");
  if (start < 0 || end < 0) {
    console.log("⚠ search.js에서 점수 함수를 찾지 못해 검색 미리보기를 건너뜁니다.");
  } else {
    const sctx = {};
    vm.runInNewContext(src.slice(start, end) + "\nthis.norm = norm; this.scoreItem = scoreItem;", sctx);
    for (const q of queries) {
      const terms = q.split(/\s+/).map(sctx.norm).filter(Boolean);
      const ranked = GIFS.map((g) => ({ g, s: sctx.scoreItem(g, terms) }))
        .filter((r) => r.s > 0)
        .sort((a, b) => b.s - a.s)
        .slice(0, 3);
      console.log(`\n🔎 "${q}"`);
      if (!ranked.length) console.log("   (결과 없음)");
      for (const [i, r] of ranked.entries()) console.log(`   ${i + 1}. ${r.g.title}  [${r.g.file}]  점수 ${r.s.toFixed(1)}`);
    }
  }
}

process.exit(errors.length ? 1 : 0);
