// 브라우저 안에서만 도는 아주 단순한 키워드 검색.
// 검색어를 공백으로 나눈 뒤, 각 단어를 제목·키워드·노드·설명·파일명과 비교해 점수를 더한다.
// 키워드와 파일명은 검색에만 쓰고 화면에는 보여 주지 않는다.

const $q = document.getElementById("q");
const $grid = document.getElementById("grid");
const $status = document.getElementById("status");
let items = [];

const norm = (s) => s.toLowerCase().normalize("NFC").replace(/[\s\-_:·()"'.,]+/g, "");

// 글자 2개씩 묶은 집합의 겹침 비율(Dice). "병렬" ↔ "병렬화"처럼 비슷한 말에 부분 점수를 준다.
function bigrams(s) {
  const out = new Set();
  if (s.length < 2) { if (s) out.add(s); return out; }
  for (let i = 0; i < s.length - 1; i++) out.add(s.slice(i, i + 2));
  return out;
}
function dice(a, b) {
  const A = bigrams(a), B = bigrams(b);
  if (!A.size || !B.size) return 0;
  let n = 0;
  for (const x of A) if (B.has(x)) n++;
  return (2 * n) / (A.size + B.size);
}

function scoreItem(item, terms) {
  const title = norm(item.title);
  const desc = norm(item.description);
  const file = norm(item.file);
  const node = norm(item.node || "");
  const kws = item.keywords.map(norm);
  let total = 0;

  for (const t of terms) {
    let best = 0;
    if (title === t) best = Math.max(best, 10);
    else if (title.includes(t)) best = Math.max(best, 6);

    kws.forEach((k) => {
      let s = 0;
      if (k === t) s = 8;
      else if (k.includes(t)) s = 5 * Math.min(1, t.length / k.length + 0.4);
      else if (t.includes(k) && k.length >= 2) s = 4;
      else {
        const d = dice(t, k);
        if (d >= 0.5) s = 3 * d;
      }
      best = Math.max(best, s);
    });

    if (node && (node.includes(t) || t.includes(node))) best = Math.max(best, 4);
    if (desc.includes(t)) best = Math.max(best, 2);
    if (file.includes(t)) best = Math.max(best, 2);
    total += best;
  }
  return total;
}

function render(list) {
  $grid.innerHTML = "";
  for (const item of list) {
    const card = document.createElement("article");
    card.className = "card";
    const src = "gifs/" + encodeURIComponent(item.file);
    card.innerHTML = `
      <a class="img" href="${src}" target="_blank" rel="noopener"><img loading="lazy" alt=""></a>
      <div class="body">
        <span class="node"></span>
        <h2></h2>
        <p></p>
        <div class="meta"><a download>다운로드</a></div>
      </div>`;
    card.querySelector("img").src = src;
    card.querySelector("img").alt = item.title;
    const node = card.querySelector(".node");
    if (item.node) {
      node.textContent = "노드 " + item.node;
      node.onclick = () => { $q.value = item.node; update(); };
    } else node.remove();
    card.querySelector("h2").textContent = item.title;
    card.querySelector("p").textContent = item.description;
    card.querySelector("a[download]").href = src;
    $grid.appendChild(card);
  }
}

function update() {
  const raw = $q.value.trim();
  const url = new URL(location.href);
  if (raw) url.searchParams.set("q", raw); else url.searchParams.delete("q");
  history.replaceState(null, "", url);

  if (!raw) {
    $status.textContent = `전체 ${items.length}개`;
    render(items);
    return;
  }
  const terms = raw.split(/\s+/).map(norm).filter(Boolean);
  const ranked = items
    .map((it, i) => ({ it, i, s: scoreItem(it, terms) }))
    .filter((r) => r.s > 0)
    .sort((a, b) => b.s - a.s || a.i - b.i)
    .map((r) => r.it);

  $status.textContent = ranked.length
    ? `"${raw}" 검색 결과 ${ranked.length}개 (비슷한 순)`
    : `"${raw}"와 맞는 GIF가 없습니다. 다른 키워드를 써 보세요.`;
  render(ranked);
}

// 데이터는 gifs.js(window.GIFS)에서 온다. fetch를 쓰지 않아 index.html을 더블클릭해 열어도 동작한다.
items = window.GIFS || [];
const q0 = new URL(location.href).searchParams.get("q");
if (q0) $q.value = q0;
$q.addEventListener("input", update);
update();
